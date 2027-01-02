// The two octopuses: the coral one with the town on his head and his huge, glowing mama.
// Each is a group in its own coordinates: face at z = +92, sea level at y = 0, head 168 wide and 50 high.
import * as THREE from 'three';
import { rand, smooth } from './director.js';
const PI = Math.PI;
const PAINT = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
vec2 h22(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
vec3 stone(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; vec2 id; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = .5 + .36 * (h22(i + g) - .5) * 2.; float d = length(g + o - f); if (d < a) { b = a; a = d; id = i + g; } else if (d < b) b = d; } return vec3(b - a, h21(id), h21(id + 5.)); }`;
// skin with freckles; town: paved streets and gardens painted onto the back, country: meadows, fields and roads
function hide({ color, spot, glow = '#000000', land }) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: .34, envMapIntensity: .7 }), U = { glow: { value: 0 }, gc: { value: new THREE.Color(glow) }, sp: { value: new THREE.Color(spot) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 lp, ln; ${land === 'arm' ? 'attribute vec3 rest, restN;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nlp = ${land === 'arm' ? 'rest' : 'position'}; ln = ${land === 'arm' ? 'restN' : 'normal'};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float glow; uniform vec3 gc, sp; varying vec3 lp, ln; float onland = 0., star = 0.;' + PAINT)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 c = diffuseColor.rgb; vec2 p = lp.xz; float up = lp.y;
        vec2 q = ${land === 'arm' ? 'vec2(lp.x, lp.z * 1.6 + lp.y)' : 'vec2(atan(lp.x / 84., lp.z / 92.) * 80., lp.y * 1.15 + 40. * (1. - smoothstep(.55, 1., length(lp.xz / vec2(84., 92.)))))'}; c *= .88 + .2 * vn(q * .05); c = mix(c, c * 1.22, smoothstep(6., 30., up) * .55);
        vec2 g = q / ${land === 'arm' ? '7.' : '10.'}, i = floor(g), f = fract(g); vec2 o = .5 + .5 * (h22(i) - .5); float r = .08 + .22 * h21(i + 3.), on = step(.48, h21(i + 9.)); float d = length(f - o); star = on * smoothstep(r, r - .05, d) * smoothstep(-.3, .1, ln.y); ${land === 'none' ? 'star = 0.;' : ''} c = mix(c, sp, star * .8);
        float e = length(vec2(p.x / 60., (p.y + 3.) / 66.)) + .03 * (vn(p * .12) - .5); float inl = smoothstep(1.0, .985, e) * step(.45, ln.y);
        ${land === 'town' ? `if (inl > 0.) { onland = inl; vec3 s = stone(p * .42); vec3 pave = mix(vec3(.93, .80, .60), vec3(1., .91, .74), s.y); pave *= 1. - .42 * smoothstep(.10, .03, s.x);
          float ax = abs(p.x), street = smoothstep(7.4, 7., ax); street = max(street, smoothstep(2.9, 2.5, abs(ax - 24.6))); street = max(street, smoothstep(2.3, 1.9, abs(ax - 42.))); for (int k = 0; k < 4; k++) street = max(street, smoothstep(3.1, 2.7, abs(p.y - (41.5 - 29. * float(k))))); street = max(street, smoothstep(.86, .875, e)); street = max(street, smoothstep(57., 58., p.y)); street = max(street, smoothstep(17., 16.5, length(p - vec2(0., -36.))));
          vec3 lawn = mix(vec3(.16, .50, .12), vec3(.34, .68, .18), vn(p * .5)) * (.8 + .4 * vn(p * vec2(5., 3.))); vec2 fl = p * .9; float b = step(.86, h21(floor(fl))) * smoothstep(.22, .14, length(fract(fl) - .5)); lawn = mix(lawn, h21(floor(fl) + 2.) < .5 ? vec3(1., .35, .6) : vec3(1., .95, .7), b);
          vec3 t = mix(lawn, pave, street); t = mix(t, vec3(.96, .93, .86), smoothstep(.955, .962, e)); c = mix(c, t, inl); }` : land === 'country' ? `if (inl > 0.) { onland = inl; vec2 k = p / 9.; vec3 s = stone(k); vec3 t = s.y < .3 ? vec3(.93, .78, .28) : s.y < .62 ? vec3(.30, .62, .16) : s.y < .82 ? vec3(.47, .74, .22) : vec3(.20, .50, .15); t *= .88 + .2 * sin(dot(p, s.z < .5 ? vec2(3.2, 0.) : vec2(1.6, 2.8))); t = mix(vec3(.90, .84, .70), t, smoothstep(.05, .09, s.x));
          float rv = abs(p.x - 14. * sin(p.y * .05) - 4.); t = mix(vec3(.10, .55, .90), t, smoothstep(2.2, 2.6, rv)); t = mix(t, vec3(.98, .90, .68), smoothstep(.94, .96, e)); c = mix(c, t, inl); }` : ''}
        diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .85, onland);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gc * glow * (star * 1.5 + .05) * (1. - onland);');
  };
  m.customProgramCacheKey = () => 'hide' + land; m.userData.U = U; return m;
}
export function createOcto(kit, style) {
  const root = new THREE.Group(), glow = new THREE.Color(style.glow ?? '#000000'), skin = hide(style), armSkin = hide({ ...style, land: 'arm' }), faceSkin = hide({ ...style, land: 'none' }), mats = {};
  const swap = (m, arm) => m.name === 'Hide' ? (arm === true ? armSkin : arm === 'head' ? skin : faceSkin) : mats[m.name] ??= (() => { const c = m.clone(); if (style.tint?.[m.name]) c.color.set(style.tint[m.name]); return c; })();
  const part = (n, parent = root, arm) => { const g = new THREE.Group(); for (const s of kit[n]) { const o = new THREE.Mesh(arm === true ? s.geometry.clone() : s.geometry, swap(s.material, arm)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); } parent.add(g); return g; };
  const head = part('OctoHead', root, 'head'), ray = new THREE.Raycaster(), from = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0); root.updateMatrixWorld(true);
  // height of the head under (x, z)
  const top = (x, z) => 50 * Math.sqrt(Math.max(0, 1 - Math.hypot(x / 84, z / 92) ** 6));
  // ---- arms: the straight model is bent along a curve given by a heading and a pitch for every point ----
  const SEG = 56, LEN = 150, arms = Array.from({ length: 8 }, (_, i) => {
    const g = part('OctoArm', root, true), th = (i + .5) / 8 * 2 * PI;
    for (const m of g.children) { const p = m.geometry.attributes.position, n = m.geometry.attributes.normal; m.userData.p = p.array.slice(); m.userData.n = n.array.slice(); m.geometry.setAttribute('rest', new THREE.BufferAttribute(m.userData.p, 3)); m.geometry.setAttribute('restN', new THREE.BufferAttribute(m.userData.n, 3)); }
    return { g, th, base: [Math.sin(th) * 68, -14, Math.cos(th) * 75], F: new Float32Array((SEG + 1) * 9) }; });
  const bend = (a, f) => {
    const F = a.F; let [x, y, z] = a.base;
    for (let i = 0; i <= SEG; i++) { const [yaw, pit] = f(i / SEG), h = a.th + yaw, cp = Math.cos(pit), sp = Math.sin(pit), sh = Math.sin(h), ch = Math.cos(h), o = i * 9, d = LEN / SEG;
      F[o] = x; F[o + 1] = y; F[o + 2] = z; F[o + 3] = -sp * sh; F[o + 4] = cp; F[o + 5] = -sp * ch; F[o + 6] = -ch; F[o + 7] = 0; F[o + 8] = sh; x += cp * sh * d; y += sp * d; z += cp * ch * d; }
    for (const m of a.g.children) { const P = m.userData.p, N = m.userData.n, p = m.geometry.attributes.position, n = m.geometry.attributes.normal, q = p.array, w = n.array;
      for (let i = 0; i < P.length; i += 3) { const k = Math.min(SEG - .001, Math.max(0, P[i] / LEN * SEG)), j = k | 0, e = k - j, o = j * 9, v = P[i + 1], u = P[i + 2];
        const nx = F[o + 3] + (F[o + 12] - F[o + 3]) * e, ny = F[o + 4] + (F[o + 13] - F[o + 4]) * e, nz = F[o + 5] + (F[o + 14] - F[o + 5]) * e, bx = F[o + 6] + (F[o + 15] - F[o + 6]) * e, bz = F[o + 8] + (F[o + 17] - F[o + 8]) * e;
        q[i] = F[o] + (F[o + 9] - F[o]) * e + nx * v + bx * u; q[i + 1] = F[o + 1] + (F[o + 10] - F[o + 1]) * e + ny * v; q[i + 2] = F[o + 2] + (F[o + 11] - F[o + 2]) * e + nz * v + bz * u;
        const tx = ny * bz, ty = nz * bx - nx * bz, tz = -ny * bx, a0 = N[i], a1 = N[i + 1], a2 = N[i + 2]; w[i] = tx * a0 + nx * a1 + bx * a2; w[i + 1] = ty * a0 + ny * a1; w[i + 2] = tz * a0 + nz * a1 + bz * a2; }
      p.needsUpdate = n.needsUpdate = true; } };
  const S = smooth, rest = (i, t, k = 1) => s => [.55 * (i % 2 ? 1 : -1) * S(s, .15, .7) + k * .22 * Math.sin(t * 1.1 - s * 4 + i * 1.7), .34 * (1 - S(s, .12, .3)) + .12 * k * Math.sin(t * 1.7 - s * 6 + i * 2.1) + .5 * S(s, .42, .62) + (3.4 + .5 * Math.sin(t + i)) * S(s, .58, 1.02)];
  const swim = (i, t) => s => [.25 * Math.sin(t * .8 + i - 2 * s), -.95 + .75 * S(s, .05, .5) + .28 * Math.sin(t * 1.4 - s * 4.5 + i * .5) + 2.2 * S(s, .7, 1.05)];
  // ---- face ----
  const ex = 31, ey = 25, ez = 76, eyes = [1, -1].map(s => { const g = new THREE.Group(); g.position.set(s * ex, ey, ez); g.rotation.order = 'YXZ'; root.add(g); part('OctoSocket', g); const ball = part('OctoEye', g), lid = part('OctoLid', g); g.scale.setScalar(1.95); g.rotation.set(-.06, s * .30, 0); return { s, g, ball, lid }; });
  const mouth = part('OctoMouth'), smile = part('OctoSmile'); mouth.position.set(0, 9, 91.6); smile.position.set(0, 4, 91.9);
  { const p = smile.children; for (const m of p) { m.geometry = m.geometry.clone(); const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) + 92 * ((1 - ((a.getX(i)) / 84) ** 2) ** .5 - 1)); } }
  const P0 = new THREE.Vector3();
  const api = { top, arms, mats, skin,
    // where a point of arm i is, in world space: s 0..1
    arm: (i, s, up = 0) => { const a = arms[i].F, o = Math.min(SEG, Math.round(s * SEG)) * 9; return root.localToWorld(P0.set(a[o] + a[o + 3] * up, a[o + 1] + a[o + 4] * up, a[o + 2] + a[o + 5] * up)).toArray(); },
    at: (x, y, z) => root.localToWorld(P0.set(x, y, z)).toArray(),
    // mouth 0..1, lid 0 open..1 shut, sad 0..1, joy 0..1 (happy squint), t clock, look [x, y], glow 0..1, pose { arm number: s => [yaw, pitch] }
    set({ mouth: mo = 0, lid = 0, sad = 0, joy = 0, t = 0, look = [0, 0], glow: gl = 0, pose = {}, style: st = 'rest', plain = false, lively = 1, blink = true }) {
      const bl = blink ? Math.max(0, 1 - Math.abs(((t + .6) % 3.3) - .12) / .11) : 0, L = lid + (1 - lid) * bl;
      for (const { s, ball, lid: l } of eyes) { ball.rotation.set(-look[1], look[0] - s * .30, 0); l.rotation.set(-1.0 + L * 2.45, 0, -s * (sad * .55 + joy * .14), 'ZXY'); }
      const m = Math.max(.001, mo); mouth.visible = mo > .03; smile.visible = !mouth.visible && !plain; mouth.scale.set(.55 + .65 * m, 1.15 * m, .5 + .9 * m); smile.scale.set(1, sad > .5 ? -.8 : 1, 1); smile.position.y = sad > .5 ? 8 : 4;
      arms.forEach((a, i) => bend(a, pose[i] ?? (st === 'swim' ? swim(i, t) : rest(i, t, lively))));
      skin.userData.U.glow.value = armSkin.userData.U.glow.value = faceSkin.userData.U.glow.value = gl;
      for (const n of ['Iris', 'Iris2']) if (mats[n]) { mats[n].emissive.set(mats[n].color); mats[n].emissiveIntensity = .1 + (style.irisGlow ?? 0) * gl; }
      if (mats.Sucker) { mats.Sucker.emissive.copy(glow); mats.Sucker.emissiveIntensity = .5 * gl; } } };
  root.rotation.order = 'YXZ'; api.set({}); return Object.assign(root, { octo: api });
}
// streets of white houses; returns where things stand
export function buildTown(town, octo) {
  const { place } = town, h = (x, z) => octo.octo.top(x, z), inside = (x, z, k = .9) => Math.hypot(x / 60, (z + 3) / 66) < k, R = n => rand(n * 3.7 + 2);
  const names = ['Isle1', 'Isle2', 'Isle3', 'Isle4', 'Isle5', 'Isle6'], order = [[1, 5, 3, 2, 4, 1, 3, 2], [3, 2, 6, 1, 4, 5, 1, 4]]; let n = 0;
  for (const s of [-1, 1]) for (const x of [15, 34.2, 50]) for (let b = 0; b < 4; b++) for (let k = 0; k < 2; k++) {
    const z = 41.5 - 29 * b + (k ? 9.3 : -9.3); if (!inside(x, z, .93) || (x < 20 && z < -28) || z > 52) continue;
    const big = s < 0 && x > 20 && x < 40 && b === 1 && k === 0, i = n++; place(big ? 'Chapel' : names[order[s < 0 ? 0 : 1][(i * 5 + b + (x > 20 ? 3 : 0)) % 8] - 1], s * x, z, { ry: -s * PI / 2, y: h(s * x, z) - .1, s: [1, .9 + .25 * R(i), 1] }); }
  place('School', 0, -54, { y: h(0, -50) });
  for (const s of [-1, 1]) for (let z = 52, i = 0; z > -30; z -= 9.67, i++) { if ([41.5, 12.5, -16.5].some(c => Math.abs(c - z) < 3)) continue; place(i % 2 ? 'IsleLamp' : 'Bloom', s * 6.6, z, { y: h(s * 6.6, z), s: i % 2 ? 1 : .8, tint: ['#ff3f93', '#ffb02e', '#ff6fb0', '#ffffff'][(i + (s > 0 ? 1 : 0)) % 4] }); }
  for (let i = 0; i < 48; i++) { const a = i / 48 * 2 * PI, x = Math.cos(a) * 57.6, z = -3 + Math.sin(a) * 63.4; if (Math.abs(x) < 9 && z > 0) continue; place('Quay', x, z, { ry: Math.atan2(Math.cos(a) * 63.4, Math.sin(a) * 57.6), y: h(x, z) + .9 }); if (i % 2 === 0) place(i % 4 ? 'Palm' : 'Bloom', x * .93, -3 + (z + 3) * .93, { y: h(x * .93, z * .93) - .2, ry: i, s: .85 + .3 * R(i), tint: i % 8 ? '#ff6fb0' : '#ffb02e' }); }
  for (const [x, z] of [[-11, 57], [11, 57], [-18.5, -40], [18.5, -40], [-21, 53], [21, 53]]) place('Palm', x, z, { y: h(x, z) - .2, ry: x, s: 1.05 });
  return { h };
}
export function buildCountry(kit, octo) {
  const g = new THREE.Group(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), lists = {}, h = (x, z) => octo.octo.top(x, z);
  const put = (n, x, z, s = 1, ry = 0, dy = -.6) => (lists[n] ??= []).push([x, h(x, z) + dy, z, s, ry]);
  put('Peaks', -4, -36, 1.25, .1, -1); put('Peaks', 32, -20, .55, 1.2, -1);
  const city = (cx, cz, n, r, s) => { for (let i = 0; i < n; i++) { const a = i * 2.4, d = r * Math.sqrt((i + .5) / n); put('Mini' + (1 + i % 4), cx + Math.cos(a) * d, cz + Math.sin(a) * d, [s, s * (1.25 - .7 * d / r + .4 * rand(i + cx)), s], (i % 4) * PI / 2); } };
  city(-14, 36, 34, 15, 1); city(27, 14, 18, 10, .8); city(-30, -14, 15, 9, .75);
  for (let i = 0; i < 60; i++) { const a = rand(i) * 2 * PI, d = Math.sqrt(rand(i + 70)) * .86, x = Math.cos(a) * 60 * d, z = -3 + Math.sin(a) * 66 * d; if ([[-14, 36, 17], [27, 14, 12], [-30, -14, 11], [-4, -36, 26]].some(([p, q, r]) => Math.hypot(x - p, z - q) < r)) continue; put(i % 3 ? 'Wood' : 'Hamlet', x, z, .8 + .4 * rand(i + 9), i, -.3); }
  for (const [n, l] of Object.entries(lists)) for (const src of kit[n]) { const im = new THREE.InstancedMesh(src.geometry, src.material, l.length); l.forEach(([x, y, z, s, ry], i) => { const v = Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s); im.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), v)); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); }
  octo.add(g); return g;
}
export { smooth };
