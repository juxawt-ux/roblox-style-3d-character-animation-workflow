// Lays out the town from the Blender kit: main street, clock tower plaza,
// suburbs, skyline, mountains and sky. Reusable by any shot set in this town.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';

export const rng = (seed = 1) => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const NOISE = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++){ s += a * vn(p); p = p * 2.03 + 17.; a *= .5; } return s; }`;
// paint detail onto a flat ground material from its world position
export function ground(color, body, roughness = .85) {
  const m = new THREE.MeshStandardMaterial({ color, roughness });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwp = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec2 p = wp.xz; float far = smoothstep(60., 260., distance(cameraPosition, wp)); vec3 c = diffuseColor.rgb; ${body} diffuseColor.rgb = c; }`);
  };
  m.customProgramCacheKey = () => body;
  return m;
}
export const GROUND = {
  asphalt: ground(0x565f78, 'c *= .9 + .2 * fbm(p * .12); c *= 1. + (.16 * vn(p * 7.) - .08) * (1. - far); c = mix(c, c * .8, .5 * smoothstep(.62, .66, vn(p * vec2(.11, .07) + 9.)));'),
  grass: ground(0x5fc22d, 'c *= .82 + .36 * fbm(p * .09); c *= 1. + (.34 * vn(p * vec2(6., 3.)) - .17) * (1. - far); c.r *= 1. + .25 * vn(p * .05 + 4.);'),
  walk: ground(0xece5dc, 'vec2 q = p / 4.; vec2 g = abs(fract(q) - .5); c *= .94 + .1 * h21(floor(q)); c *= 1. - .28 * smoothstep(.478, .49, max(g.x, g.y)) * (1. - far);', .7),
  plaza: ground(0xffffff, 'vec2 q = p / 7.; vec2 g = abs(fract(q) - .5); float k = mod(floor(q.x) + floor(q.y), 2.); c = mix(vec3(.93, .87, .76), vec3(.36, .66, .9), k); c *= .96 + .08 * h21(floor(q)); c *= 1. - .22 * smoothstep(.482, .49, max(g.x, g.y));', .45),
  white: ground(0xffffff, 'c *= .93 + .1 * vn(p * 3.);'), yellow: ground(0xffc61a, 'c *= .93 + .1 * vn(p * 3.);'),
};

export async function createTown({ packs = [], layout } = {}) {
  const scene = new THREE.Scene(), r = rng(7), kit = {}, lists = {};
  const gltf = await new GLTFLoader().loadAsync('../models/town.glb');
  for (const o of gltf.scene.children) {
    kit[o.name] = []; o.updateMatrixWorld();
    o.traverse(m => { if (m.isMesh) kit[o.name].push(m); });
  }
  for (const p of packs) for (const o of (await new GLTFLoader().loadAsync(`../models/${p}.glb`)).scene.children) { kit[o.name] = []; o.updateMatrixWorld(); o.traverse(m => { if (m.isMesh) kit[o.name].push(m); }); }
  // place(name, x, z, {ry, s, y, tint}) queues a copy and returns a handle that can be moved later
  const place = (name, x, z, { ry = 0, s = 1, y = 0, tint, live = false } = {}) => {
    const h = { name, x, y, z, ry, rx: 0, rz: 0, s, tint, live };
    (lists[name + (live ? '*' : '')] ??= []).push(h);
    return h;
  };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const matrix = h => M.compose(P.set(h.x, h.y, h.z), Q.setFromEuler(E.set(h.rx, h.ry, h.rz, 'YXZ')), Array.isArray(h.s) ? S.set(...h.s) : S.setScalar(h.s));

  const slab = (kind, x, z, w, d, y = 0, t = 0) => {
    const g = t ? new THREE.BoxGeometry(w, t, d).translate(0, -t / 2, 0) : new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, GROUND[kind]); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m;
  };
  let balloons = [];
  if (layout) layout({ scene, place, slab, r, lists });
  else {
  // ---- ground ----
  slab('grass', 0, -200, 2400, 2000, -.25);
  const CROSS = [52, 150];
  slab('asphalt', 0, 90, 26, 260, 0);
  for (const z of CROSS) slab('asphalt', 0, z, 460, 18, .004);
  for (const s of [-1, 1]) {
    for (const [a, b] of [[-40, 43], [61, 141], [159, 220]]) {
      slab('walk', s * 34.5, (a + b) / 2, 43, b - a, .35, .6);
      slab('white', s * 12.2, (a + b) / 2, .45, b - a - 6, .015);
    }
    for (const x of [72, 128, 186]) slab('asphalt', s * x, 40, 13, 380, 0);
    for (const z of [-20, 100]) slab('asphalt', s * 130, z, 148, 12, .004);
  }
  for (let z = 212; z > -28; z -= 9) if (!CROSS.some(c => Math.abs(c - z) < 17) && Math.abs(z - 13) > 8) slab('yellow', 0, z, .55, 4.6, .015);
  for (const z of [13, 38, 66, 136, 164]) for (let x = -10.5; x <= 10.6; x += 3) slab('white', x, z, 1.6, 6.5, .02);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(52, 72).rotateX(-Math.PI / 2), GROUND.plaza);
  disc.position.set(0, .03, -78); disc.receiveShadow = true; scene.add(disc);

  // ---- main street ----
  const W = { Shop1: 17, Shop2: 18, Shop3: 16, Shop4: 15, Shop5: 17, Shop6: 15, Shop7: 18, Shop8: 15 };
  const rows = { '-1': [[2, 6, 1, 4], [7, 8, 5, 3], [1, 2, 6, 4]], 1: [[3, 4, 5, 7], [1, 6, 2, 8], [7, 3, 8, 5]] };
  for (const s of [-1, 1]) [[43, -34], [141, 62], [214, 160]].forEach(([top, bottom], b) => {
    let z = top - 1;
    for (const k of rows[s][b].concat(rows[-s][b])) {
      const n = 'Shop' + k; if (z - W[n] < bottom) break;
      place(n, s * 34.6, z - W[n] / 2, { ry: -s * Math.PI / 2 }); z -= W[n] + .5;
    }
  });
  const LEAF = ['#3fb233', '#58c832', '#2f9f3c', '#79d23a'], BLOOM = ['#ff8fc0', '#ffb13d'];
  const leaf = () => r() < .14 ? BLOOM[r() * 2 | 0] : LEAF[r() * 4 | 0];
  for (const s of [-1, 1]) for (let z = 208, i = 0; z > -32; z -= 13, i++) {
    if (CROSS.some(c => Math.abs(c - z) < 12)) continue;
    if (i % 2) place('Lamp', s * 14.6, z); else place('Tree', s * 15.6, z, { s: .78 + .2 * r(), ry: r() * 6, tint: leaf(), y: .3 });
  }
  for (const z of [-20, -36, 92]) place('Bunting', 0, z, { y: 13.4 });
  // ---- plaza ----
  place('ClockTower', 0, -78, { y: .1 });
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const x = Math.cos(a) * 47, z = -78 + Math.sin(a) * 47; if (Math.abs(x) < 17) continue; place('Tree', x, z, { s: 1.0 + .3 * r(), ry: r() * 6, tint: i % 3 ? leaf() : '#ff8fc0' }); place('Hedge', x * .9, -78 + (z + 78) * .9, { ry: -a + Math.PI / 2, tint: '#37a53a', s: 1.5 }); }
  for (const x of [-24, 24, -30, 30]) place('Cafe', x, -48 - Math.abs(x) * .3, {});
  // ---- suburbs ----
  const WALL = ['#ffffff', '#ffe08a', '#a7dcff', '#ffc2cf', '#c9f0c4', '#ffd0a0', '#d9ccff'];
  for (const s of [-1, 1]) for (const [x, face] of [[88, -1], [112, 1], [144, -1], [168, 1], [203, -1]]) for (let z = 200; z > -130; z -= 23) {
    if ([52, 150, 100, -20].some(c => Math.abs(c - z) < 17)) continue;
    place('House' + (1 + (r() * 3 | 0)), s * x, z, { ry: s * face * Math.PI / 2, tint: WALL[r() * 7 | 0] });
    place('Tree', s * (x - face * 11) + r() * 3, z + 11.5, { s: .7 + .45 * r(), ry: r() * 6, tint: leaf() });
    if (r() < .5) slab('pool', s * (x - face * 13), z - 2, 8, 6, .1, .2);
  }
  for (let i = 0; i < 110; i++) { const a = -Math.PI * r(), d = 255 + 190 * r(); place('Tree', Math.cos(a) * d, Math.sin(a) * d + 20, { s: 1 + 1.3 * r(), tint: LEAF[r() * 4 | 0], ry: r() * 6 }); }
  // ---- skyline ----
  for (let i = 0; i < 46; i++) {
    const x = (i % 23 - 11) * 27 + 9 * r(), z = -195 - 62 * (i / 23 | 0) - 45 * r();
    if (Math.abs(x) < 24 && i < 23) continue;
    place('Tower' + (1 + (r() * 4 | 0)), x, z, { s: [1, .42 + .62 * r() * r() * (1 - Math.abs(x) / 480), 1], ry: 0 });
  }
  const mountains = place('Mountains', 0, 60);
  for (let i = 0; i < 13; i++) place('Cloud', (i % 7 - 3) * 105 + 50 * r(), -330 - 150 * r(), { y: 150 + 105 * r(), s: 2.6 + 2.4 * r() });
  balloons = [[-62, 78, -120, '#2f6bff'], [70, 92, -150, '#ff4f5e'], [-120, 105, -210, '#ffb51f'], [38, 112, -240, '#9a5bf0'], [120, 74, -110, '#18b8a0']]
    .map(([x, y, z, tint]) => place('Balloon', x, z, { y, tint, s: 1.1, live: true }));
  lists.Mountains = [mountains];
  }

  // ---- sky: blue gradient with soft drifting cloud wisps ----
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1400, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { moon: { value: 1 }, dusk: { value: layout ? 1 : 0 }, t: { value: 0 }, night: { value: 0 }, ember: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float t, night, ember, moon, dusk; varying vec3 d; ${NOISE}
      void main(){ vec3 n = normalize(d); float y = max(n.y, 0.);
        vec3 c = mix(vec3(.50, .80, .98), vec3(.055, .33, .86), pow(smoothstep(0., .62, y), .62));
        vec2 p = n.xz / (y + .22) * 1.5 + vec2(t * .004, 0.);
        float f = smoothstep(.54, .84, fbm(p * vec2(1.2, 2.1) + 3.1)) * smoothstep(.05, .2, y);
        if (dusk > 0.) c = mix(mix(vec3(1.0, .62, .34), vec3(.98, .44, .46), smoothstep(0., .22, y)), mix(vec3(.62, .36, .68), vec3(.16, .20, .56), smoothstep(.35, .95, y)), smoothstep(.16, .55, y)) + vec3(1., .55, .2) * .7 * exp(-distance(n, normalize(vec3(-.42, .10, -.9))) * 5.);
        c = mix(c, mix(vec3(1.), vec3(1., .74, .62), dusk), f * .85);
        if (night > 0.) {
          vec3 k = mix(vec3(.075, .10, .30), vec3(.012, .018, .085), smoothstep(0., .6, y));
          vec2 g = vec2(atan(n.x, -n.z) * 60., n.y * 70.), ce = floor(g); float s = h21(ce); vec2 o = fract(g) - .5 - .6 * (vec2(h21(ce + 3.), h21(ce + 7.)) - .5);
          k += step(.86, s) * smoothstep(.11, .03, length(o)) * vec3(.9, .95, 1.2) * (.5 + .8 * h21(ce + 1.)) * smoothstep(.02, .2, y);
          float m = distance(n, normalize(vec3(.34, .50, -.8))); k += moon * (smoothstep(.066, .058, m) * vec3(1.9, 1.8, 1.35) + .22 * exp(-m * 9.) * vec3(.5, .6, 1.));
          k = mix(k, vec3(.10, .12, .32), f * .5); k += ember * vec3(.9, .20, .05) * exp(-abs(n.x + .2) * 3.5) * smoothstep(.75, 0., y);
          c = mix(c, k, night); }
        gl_FragColor = vec4(c, 1.); }` }));
  sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky);
  const haze = layout ? [.96, .62, .48] : [.50, .80, .98];
  scene.fog = new THREE.Fog(new THREE.Color().setRGB(...haze), 230, 1700);

  // ---- turn the queued copies into instanced meshes ----
  const ground0 = scene.children.filter(o => o !== sky), statics = [...ground0];      // everything that makes up the town
  const live = [], NO_SHADOW = /Volcano|Tower\d|Mountains|Hills|Castle|Windmill|Cloud|Balloon/;
  const c = new THREE.Color();
  const build = (key, hs) => {
    const name = key.replace('*', ''); if (!kit[name]) throw new Error('No kit part ' + name);
    return kit[name].map(src => {
      const mat = src.material; mat.envMapIntensity = .9;
      if (name === 'Cloud') { mat.name = 'Cloud'; mat.emissive.set(0xbfd9ff); mat.emissiveIntensity = .3; }
      if (/Lamp/.test(mat.name)) { mat.emissive.set(0xffe9a8); mat.emissiveIntensity = .5; }
      const im = new THREE.InstancedMesh(src.geometry, mat, hs.length);
      hs.forEach((h, i) => { im.setMatrixAt(i, matrix(h)); if (mat.name === 'Tint') im.setColorAt(i, c.set(h.tint ?? '#ffffff')); });
      im.castShadow = im.receiveShadow = !NO_SHADOW.test(name); im.frustumCulled = !key.endsWith('*');
      im.name = name; scene.add(im); return im;
    });
  };
  return {
    scene, place, balloons, sky, kit, statics,
    finish() {
      for (const [key, hs] of Object.entries(lists)) {
        if (key.endsWith('*')) { live.push([hs, build(key, hs)]); continue; }
        const blocks = {};                               // split by city block so unseen blocks are skipped
        for (const h of hs) (blocks[`${Math.floor(h.z / 64)},${Math.sign(Math.round(h.x / 50))}`] ??= []).push(h);
        for (const b of Object.values(blocks)) statics.push(...build(key, b));
      }
    },
    // 0 day, 1 night: sky, haze, windows and lamps
    setNight(k, ember = 0) {
      sky.material.uniforms.night.value = k; sky.material.uniforms.ember.value = ember;
      scene.fog.color.setRGB(haze[0] + (.06 - haze[0]) * k + .10 * ember * k, haze[1] + (.08 - haze[1]) * k, haze[2] + (.24 - haze[2]) * k);
      for (const ms of Object.values(kit)) for (const { material: m } of ms) {
        if (m.name === 'Glass') { m.emissive.set(0xffb648); m.emissiveIntensity = .85 * k; }
        if (/Lamp/.test(m.name)) m.emissiveIntensity = .5 + 1.9 * k;
        if (m.name === 'Glow_ff7419') { m.emissiveIntensity = 2.4 * k; m.color.set(k ? 0xff7419 : 0x6b4a5e); }
        if (m.name === 'Cloud') m.emissiveIntensity = .3 * (1 - k);
      }
    },
    sync() {                                             // push moved live objects to the GPU
      for (const [hs, ims] of live) for (const im of ims) { hs.forEach((h, i) => im.setMatrixAt(i, matrix(h))); im.instanceMatrix.needsUpdate = true; }
    },
  };
}
GROUND.pool = new THREE.MeshStandardMaterial({ color: 0x22b8f0, roughness: .1 });
