// The sea of the octopus town: waves, foam around the octopus and its wake above,
// a rippling bright ceiling, light shafts and a blue dome below.
import * as THREE from 'three';
const NOISE = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 17.; a *= .5; } return s; }
vec2 h22(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float web(vec2 p, float t){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = h22(i + g); o = .5 + .38 * sin(t + 6.28 * o); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }`;
export const wave = (x, z, t, a = 1) => a * (.5 * Math.sin(.11 * x + 1.1 * t) + .55 * Math.sin(.09 * z - 1.3 * t + .04 * x) + .22 * Math.sin(.27 * x + .2 * z + 1.9 * t));
export function createOcean(scene) {
  const N = 150, geo = new THREE.PlaneGeometry(2, 2, N, N).rotateX(-Math.PI / 2), p = geo.attributes.position, far = s => s * 90 + s ** 5 * 1500;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, far(p.getX(i)), 0, far(p.getZ(i)));
  const U = { t: { value: 0 }, mid: { value: new THREE.Vector2() }, near: { value: new THREE.Color() }, deep: { value: new THREE.Color() }, sky: { value: new THREE.Color() }, glint: { value: new THREE.Color() }, foam: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) },
    haze: { value: new THREE.Color() }, w1: { value: new THREE.Vector4(0, 0, 1, 0) }, w2: { value: new THREE.Vector4(0, 0, 0, 0) }, calm: { value: 1 }, clear: { value: .86 }, go: { value: 1 }, ripple: { value: 0 } };
  const top = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.FrontSide,
    vertexShader: `uniform float t, calm; uniform vec2 mid; varying vec3 w; void main(){ vec3 q = position; q.xz += mid; float a = calm * smoothstep(700., 120., length(position.xz));
      q.y = a * (.5 * sin(.11 * q.x + 1.1 * t) + .55 * sin(.09 * q.z - 1.3 * t + .04 * q.x) + .22 * sin(.27 * q.x + .2 * q.z + 1.9 * t)); w = q; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: `uniform float t, calm, clear, go, ripple; uniform vec3 near, deep, sky, glint, foam, sunDir, haze; uniform vec4 w1, w2; varying vec3 w; ${NOISE}
      // x: foam, y: shallow glow around an octopus placed by v = (x, z, size, turn)
      vec2 octo(vec4 v, vec2 p){ if (v.z < .001) return vec2(0.); p -= v.xy; float c = cos(v.w), s = sin(v.w); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) / v.z;
        float d = (length(p / vec2(84., 92.)) - 1.) * 88.;
        float n = vn(p * .22 + vec2(0., t * 1.6 * go)), e = smoothstep(4.6 + 5. * n, .8 + 2.2 * n, d) * smoothstep(-9., -3., d);
        e = max(e, .55 * smoothstep(.55, .8, vn(p * vec2(.28, .09) + vec2(0., t * .9 * go))) * smoothstep(26., 4., d));
        float b = -60. - p.y; if (b > 0.) { float wid = 74. + b * .10, edge = exp(-pow((abs(p.x) - wid) / (3.5 + b * .018), 2.)), in_ = smoothstep(wid, wid * .5, abs(p.x));
          float f = smoothstep(.38, .75, fbm(vec2(p.x * .16, p.y * .05 + t * 2.2 * go))); e = max(e, go * smoothstep(10., 50., b) * smoothstep(900., 60., b) * max(edge * (.45 + .6 * f), in_ * f * .8)); }
        return vec2(e, smoothstep(190., 0., d) * .8 + smoothstep(40., 0., d) * .2); }
      void main(){ vec2 p = w.xz; float dist = distance(cameraPosition, w), fade = smoothstep(900., 60., dist);
        vec2 q = p + vec2(0., t * 9. * go); float e = .6, h0 = fbm(q * .16 + t * .35) + .5 * vn(q * .55 - t * .7), hx = fbm((q + vec2(e, 0.)) * .16 + t * .35) + .5 * vn((q + vec2(e, 0.)) * .55 - t * .7), hz = fbm((q + vec2(0., e)) * .16 + t * .35) + .5 * vn((q + vec2(0., e)) * .55 - t * .7);
        float g = mix(.22, 1.15, fade) * calm; vec3 n = normalize(vec3((h0 - hx) * g - calm * .05 * cos(.11 * p.x + 1.1 * t), 1., (h0 - hz) * g - calm * .05 * cos(.09 * p.y - 1.3 * t))), v = normalize(cameraPosition - w);
        vec2 a = octo(w1, p), b = octo(w2, p); float f = max(a.x, b.x), s = max(a.y, b.y);
        float fr = pow(1. - max(dot(n, v), 0.), 4.); vec3 c = mix(deep, near, clamp(s + .12 * (h0 - .6), 0., 1.)); c *= .86 + .3 * h0;
        float lines = smoothstep(.10, .0, web(q * .055 + .4 * vec2(vn(q * .1), vn(q * .1 + 9.)), t * .8)) * fade * .22; c += lines * near * 1.6;
        c = mix(c, sky, fr * .62); vec3 hh = normalize(v + sunDir); c += glint * (pow(max(dot(n, hh), 0.), 260.) * 2.2 + .25 * pow(max(dot(n, hh), 0.), 40.));
        float cap = smoothstep(.80, .9, vn(q * vec2(.045, .09) + 3.) * (.6 + .5 * h0)) * smoothstep(1100., 200., dist) * .6; f = clamp(max(f, cap), 0., 1.);
        if (ripple > 0.) { float r = length(p - w1.xy); f = max(f, .35 * ripple * smoothstep(.82, 1., sin(r * .22 - t * 9.)) * smoothstep(260., 40., r)); }
        c = mix(c, foam, f); c = mix(c, haze, smoothstep(420., 1500., dist)); float al = mix(clear, 1., clamp(fr * 2. + f + (clear > .4 ? smoothstep(150., 500., dist) : smoothstep(200., 330., distance(cameraPosition.xz, p))), 0., 1.)); gl_FragColor = vec4(c, al); }` }));
  const V = { t: U.t, near: { value: new THREE.Color() }, line: { value: new THREE.Color() }, mid: U.mid, dim: { value: 1 } };
  const under = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: V, side: THREE.BackSide, vertexShader: `uniform vec2 mid; varying vec3 w; void main(){ vec3 q = position; q.xz += mid; w = q; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: `uniform float t, dim; uniform vec3 near, line; varying vec3 w; ${NOISE} void main(){ vec2 p = w.xz; p += 5. * vec2(vn(p * .07 + t * .2), vn(p * .07 + 9. - t * .2)); float a = web(p * .05, t * 1.1), b = web(p * .027 + 4., t * .7); float l = smoothstep(.16, .0, a) * .8 + smoothstep(.12, .0, b) * .6; float d = distance(cameraPosition, w);
      gl_FragColor = vec4(mix(near, line, clamp(l, 0., 1.) * dim * smoothstep(520., 60., d)), 1.); }` }));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1300, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { near: V.near, low: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 near, low; varying vec3 d; void main(){ gl_FragColor = vec4(mix(low, near, smoothstep(-.75, .22, normalize(d).y)), 1.); }' }));
  const shaftGeo = new THREE.CylinderGeometry(5, 26, 260, 28, 1, true).translate(0, -130, 0), shaftMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 n, v; varying float h; void main(){ h = -position.y / 260.; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = -normalize(p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 c; varying vec3 n, v; varying float h; void main(){ float k = pow(abs(dot(normalize(n), normalize(v))), 3.); gl_FragColor = vec4(c * k * pow(1. - h, 1.4), 1.); }' });
  const shafts = Array.from({ length: 11 }, (_, i) => { const m = new THREE.Mesh(shaftGeo, shaftMat); m.userData.i = i; m.renderOrder = 4; m.frustumCulled = false; scene.add(m); return m; });
  for (const m of [top, under, dome]) { m.frustumCulled = false; scene.add(m); } dome.renderOrder = -1; top.renderOrder = 1;
  const MOODS = {
    day: { near: '#16c6c9', deep: '#0a5fc4', sky: '#9fdcff', glint: '#fff6dc', foam: '#ffffff', haze: '#7fc6f2', fog: [.50, .78, .97, 320, 1800] },
    dusk: { near: '#f08a7a', deep: '#5a3aa0', sky: '#ffb27a', glint: '#ffd28a', foam: '#ffe6dc', haze: '#f09a7a', fog: [.96, .62, .48, 260, 1700] },
    night: { near: '#1a4fa8', deep: '#08154a', sky: '#31459a', glint: '#cfe0ff', foam: '#9fb8f0', haze: '#141c50', fog: [.07, .09, .30, 260, 1500] },
    ink: { near: '#0a1638', deep: '#03061c', sky: '#1b2560', glint: '#9fb0ff', foam: '#5a6bb0', haze: '#0b1036', fog: [.05, .07, .22, 260, 1500] },
    blue: { near: '#1aa3cf', low: '#053a78', line: '#d8fbff', shaft: '#2f90b0', fog: [.05, .30, .48, 30, 620] },
    abyss: { near: '#0c3f86', low: '#020824', line: '#3f8fd8', shaft: '#123a66', fog: [.008, .036, .14, 30, 520] },
    glow: { near: '#1f6fc8', low: '#0a1a5c', line: '#9fe8ff', shaft: '#2a6a9a', fog: [.03, .11, .33, 40, 760] },
  };
  return {
    top, U,
    set(mood, t, cam, { w1, w2, calm = 1, clear = .86, go = 1, sun, mix, ripple = 0 } = {}) {
      const m = MOODS[mood], m2 = mix && MOODS[mix[0]], wet = !!m.line, col = (u, k) => { u.value.set(m[k]); if (m2?.[k]) u.value.lerp(new THREE.Color(m2[k]), mix[1]); };
      U.t.value = t; U.mid.value.set(Math.round(cam.position.x / 6) * 6, Math.round(cam.position.z / 6) * 6);
      top.visible = !wet; under.visible = dome.visible = wet; for (const s of shafts) s.visible = wet;
      const f = m.fog.map((a, i) => m2 ? a + (m2.fog[i] - a) * mix[1] : a); scene.fog.color.setRGB(f[0], f[1], f[2]); scene.fog.near = f[3]; scene.fog.far = f[4];
      if (wet) { col(V.near, 'near'); col(V.line, 'line'); col(dome.material.uniforms.low, 'low'); col(shaftMat.uniforms.c, 'shaft'); dome.position.copy(cam.position);
        for (const s of shafts) { const i = s.userData.i; s.position.set(cam.position.x + ((i * 61) % 210) - 105, 1, cam.position.z - 20 - ((i * 47) % 190)); s.rotation.set(0, 0, .22 + .06 * Math.sin(t * .5 + i)); s.scale.setScalar(.7 + .3 * Math.sin(t * .7 + i * 2)); } }
      else { for (const k of ['near', 'deep', 'sky', 'glint', 'foam', 'haze']) col(U[k], k); U.w1.value.set(...(w1 ?? [0, 0, 0, 0])); U.w2.value.set(...(w2 ?? [0, 0, 0, 0])); U.calm.value = calm; U.clear.value = clear; U.go.value = go; U.ripple.value = ripple; if (sun) U.sunDir.value.copy(sun).normalize(); }
    },
  };
}
