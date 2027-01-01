// Offline-quality renderer. Each video frame is the average of many sub-frames.
// Between sub-frames we nudge the camera (smooth edges), the sun (soft shadow
// edges), a sky light (true sky occlusion) and the clock (motion blur).
import * as THREE from 'three';

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const SHUTTER = .45 / 30;                                // 160 degree shutter at 30 fps

export class Film {
  constructor(canvas, w, h, look) {
    Object.assign(this, { w, h, look });
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(w, h, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.autoClear = false;
    const opt = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    // sub-frames are smaller than the output; their shifted grids add up to full detail
    const sw = this.sw = Math.round(w * .667), sh = this.sh = Math.round(h * .667);
    this.one = new THREE.WebGLRenderTarget(sw, sh, opt);
    this.sum = new THREE.WebGLRenderTarget(w, h, { ...opt, type: THREE.FloatType, depthBuffer: false });
    const light = (color, size) => {
      const l = new THREE.DirectionalLight(color, 1);
      l.castShadow = true; l.shadow.mapSize.set(size, size);
      Object.assign(l.shadow.camera, { near: 1, far: 1100 });
      return l;
    };
    this.sun = light(look.sunColor, 2048); this.sky = light(look.skyLight, 1024);
    this.fill = new THREE.HemisphereLight(look.fillSky, look.fillGround, look.fill);
    this.lights = [this.sun, this.sun.target, this.sky, this.sky.target, this.fill];
    const quad = (frag, uniforms, extra) => {
      const s = new THREE.Scene();
      s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
        uniforms, depthTest: false, depthWrite: false, toneMapped: false,
        vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: frag, ...extra })));
      return s;
    };
    // glow: bright parts are shrunk, blurred and added back (only when look.bloom is set)
    const bw = Math.round(w / 5), bh = Math.round(h / 5), soft = { type: THREE.HalfFloatType, depthBuffer: false };
    this.ping = new THREE.WebGLRenderTarget(bw, bh, soft); this.pong = new THREE.WebGLRenderTarget(bw, bh, soft);
    this.blur = quad(`uniform sampler2D a; uniform vec2 d; uniform float cut; varying vec2 u; void main(){ vec3 s = vec3(0.); float n = 0.;
      for (int i = -9; i <= 9; i++) { float k = exp(-float(i * i) / 32.); vec3 c = texture2D(a, u + d * float(i)).rgb; s += max(c - cut, 0.) * k; n += k; } gl_FragColor = vec4(min(s / n, vec3(6.)), 1.); }`,
      { a: { value: null }, d: { value: new THREE.Vector2() }, cut: { value: 1 } });
    this.flat = new THREE.Camera();
    this.addPass = quad('uniform sampler2D a; uniform float k; uniform vec2 o; varying vec2 u; void main(){ gl_FragColor = vec4(min(texture2D(a, u + o).rgb, vec3(4.)) * k, 1.); }',
      { a: { value: this.one.texture }, k: { value: 1 }, o: { value: new THREE.Vector2() } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    this.grade = quad(`uniform sampler2D a, b; uniform float exposure, sat, contrast, bloom; varying vec2 u;
      float luma(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
      void main(){
        vec3 c = (texture2D(a, u).rgb + texture2D(b, u).rgb * bloom) * exposure;
        c = mix(vec3(luma(c)), c, sat);
        c = max(c, 0.);
        if (bloom > 0.) {                                                         // glowing colours keep their hue
          float m = max(c.r, max(c.g, c.b)); if (m > .62) { float n = .62 + .38 * (1. - exp(-(m - .62) / .7)); c = mix(c * n / m, 1. - exp(-c * 1.15), .8 * smoothstep(.9, 2.2, m)); } }
        else c = mix(c, .62 + .38 * (1. - exp(-(c - .62) / .38)), step(.62, c));       // soft highlight shoulder
        c = pow(c, vec3(1. / 2.2));
        c = mix(c, c * c * (3. - 2. * c), contrast);
        gl_FragColor = vec4(c, 1.);
      }`, { a: { value: this.sum.texture }, b: { value: this.ping.texture }, bloom: { value: look.bloom ?? 0 }, exposure: { value: look.exposure }, sat: { value: look.saturation }, contrast: { value: look.contrast } });
  }

  aim(light, dir, centre, size, jitter) {
    light.target.position.copy(centre).add(jitter); light.target.updateMatrixWorld();
    light.position.copy(light.target.position).addScaledVector(dir, 500);
    const c = light.shadow.camera;
    if (c.right !== size) { c.left = c.bottom = -size; c.right = c.top = size; c.updateProjectionMatrix(); }
    light.shadow.normalBias = size / light.shadow.mapSize.x * 2.2; light.shadow.bias = -.0003;
  }

  // shot.update(t) poses everything; shot.focus() says which area needs shadows
  render(shot, t, samples) {
    const { renderer: r } = this, { scene, camera } = shot;
    if (!this.ready) { scene.add(...this.lights); this.ready = true; }
    r.setRenderTarget(this.sum); r.setClearColor(0, 0); r.clear();
    shot.cull?.(t);                                        // a film with several shots picks the current one here
    const look = { ...this.look, ...shot.mood?.(t) };      // and may change the light (night, glow)
    this.sun.color.set(look.sunColor); this.sky.color.set(look.skyLight);
    this.fill.color.set(look.fillSky); this.fill.groundColor.set(look.fillGround); this.fill.intensity = look.fill;
    const d = new THREE.Vector3(), j = new THREE.Vector3(), base = look.sunDir.clone().normalize();
    for (let i = 0; i < samples; i++) {
      const h = [2, 3, 5, 7].map(b => halton(i + 1, b));
      shot.update(Math.max(0, t + ((i + .5) / samples - .5) * SHUTTER));
      const { centre, size } = shot.focus();
      const { sw, sh } = this, ox = h[0] - .5, oy = h[1] - .5;
      camera.setViewOffset(sw, sh, ox, oy, sw, sh);
      j.set(h[2] - .5, 0, h[3] - .5).multiplyScalar(size / 300);
      const a = h[2] * Math.PI * 2, q = .02 * Math.sqrt(h[3]);
      d.copy(base).add({ x: Math.cos(a) * q, y: 0, z: Math.sin(a) * q }).normalize();
      this.aim(this.sun, d, centre, size, j); this.sun.intensity = look.sun;
      const y = .06 + .94 * (i + .5) / samples, az = i * 2.39996;            // even spread over the sky dome
      d.set(Math.cos(az) * Math.sqrt(1 - y * y), y, Math.sin(az) * Math.sqrt(1 - y * y));
      this.aim(this.sky, d, centre, size, j); this.sky.intensity = look.sky;
      r.setRenderTarget(this.one); r.clear(); r.render(scene, camera);
      const un = this.addPass.children[0].material.uniforms;
      un.k.value = 1 / samples; un.o.value.set(-ox / sw, oy / sh);
      r.setRenderTarget(this.sum); r.render(this.addPass, this.flat);
    }
    camera.clearViewOffset();
    const g = this.grade.children[0].material.uniforms, b = this.blur.children[0].material.uniforms;
    g.exposure.value = look.exposure; g.bloom.value = look.bloom ?? 0;
    if (look.bloom) for (const [from, to, x, y, cut] of [[this.sum, this.pong, 1, 0, look.glowFrom ?? 1], [this.pong, this.ping, 0, 1, 0], [this.ping, this.pong, 2.6, 0, 0], [this.pong, this.ping, 0, 2.6, 0]]) {
      b.a.value = from.texture; b.d.value.set(x / this.ping.width, y / this.ping.height); b.cut.value = cut; r.setRenderTarget(to); r.clear(); r.render(this.blur, this.flat);
    }
    r.setRenderTarget(null); r.render(this.grade, this.flat);
  }
}
