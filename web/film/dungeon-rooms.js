// The dungeon halls (water, fire, ice, cave) and the bedroom, built around the
// origin. Showing one hides the town. The hall runs along z from 36 to -48.
import * as THREE from 'three';
import { ground } from './town.js';
const PI = Math.PI;
const TILE = 'vec2 q = p / 5.; vec2 g = abs(fract(q) - .5); float k = h21(floor(q)); c *= .82 + .3 * k; c *= .92 + .16 * fbm(p * .7); c *= 1. - .5 * smoothstep(.465, .485, max(g.x, g.y));';
const LOOK = {
  Water: { floor: 0x3d8ea0, fog: 0x0d4560, look: { sunDir: new THREE.Vector3(.25, .9, .5), sunColor: 0xd8f4ff, sun: 2.1, skyLight: 0x58c8f0, sky: 1.5, fillSky: 0x4fb8e0, fillGround: 0x1f5a70, fill: .8, bloom: .5, glowFrom: .9, exposure: 1.02 }, a: '#1487d8', b: '#d6f8ff' },
  Fire: { floor: 0x5a434c, fog: 0x4a160c, look: { sunDir: new THREE.Vector3(-.25, .9, .5), sunColor: 0xffd8b0, sun: 2.2, skyLight: 0xff8a4a, sky: 1.2, fillSky: 0xff9a62, fillGround: 0x8a2a14, fill: .9, bloom: .5, glowFrom: .9, exposure: 1.02 }, a: '#ff4a08', b: '#ffd23a' },
  Ice: { floor: 0xa8d8f2, fog: 0x6fb0e0, look: { sunDir: new THREE.Vector3(.3, .9, .5), sunColor: 0xffffff, sun: 2.2, skyLight: 0x8cc8ff, sky: 1.5, fillSky: 0xa8d8ff, fillGround: 0x6fa0d0, fill: .7, bloom: .42, glowFrom: 1.3, exposure: .86 } },
  Earth: { floor: 0x8a7450, fog: 0x3a2c18, look: { sunDir: new THREE.Vector3(.3, .9, .5), sunColor: 0xfff0c8, sun: 2.3, skyLight: 0xe0c088, sky: 1.3, fillSky: 0xe8d0a0, fillGround: 0x5a4a28, fill: .9, bloom: .5, glowFrom: .9, exposure: 1.0 } },
  Poison: { floor: 0x4a3a5e, fog: 0x1c2a14, look: { sunDir: new THREE.Vector3(-.3, .9, .5), sunColor: 0xe0ffc0, sun: 2.0, skyLight: 0x8ad040, sky: 1.2, fillSky: 0x9ad860, fillGround: 0x3a2a58, fill: .9, bloom: .5, glowFrom: .9, exposure: 1.05 }, a: '#3f9a10', b: '#c8ff5a' },
  Cave: { floor: 0x5f5a78, fog: 0x171026, look: { sunDir: new THREE.Vector3(.25, .8, -.6), sunColor: 0xd8ccff, sun: 1.8, skyLight: 0x8a6ae0, sky: 1.2, fillSky: 0x7a62c8, fillGround: 0x3a2a58, fill: .7, bloom: .5, glowFrom: .9, exposure: 1 } },
  Void: { fog: 0x2a1150, near: 110, far: 520, look: { sunDir: new THREE.Vector3(-.45, .8, .55), sunColor: 0xe6d2ff, sun: 2.3, skyLight: 0x9a5cff, sky: 1.3, fillSky: 0x8a5cf0, fillGround: 0xb070ff, fill: 1.15, bloom: .5, glowFrom: .95, exposure: 1.0 } },
  Dawn: { fog: 0xffb26a, near: 110, far: 520, look: { sunDir: new THREE.Vector3(-.3, .8, .6), sunColor: 0xffe0a0, sun: 3.0, skyLight: 0xffb070, sky: 1.5, fillSky: 0xffc890, fillGround: 0xe09060, fill: 1.0, bloom: .5, glowFrom: 1.1, exposure: .95 } },
  Home: { fog: 0x0c1030, look: { sunDir: new THREE.Vector3(.5, .8, .6), sunColor: 0xb8c8ff, sun: 1.5, skyLight: 0x6a78e0, sky: 1.1, fillSky: 0x6a74d0, fillGround: 0x5a4a70, fill: .7, bloom: .45, glowFrom: .9, exposure: 1.05 } },
};
export const moods = Object.fromEntries(Object.entries(LOOK).map(([k, v]) => [k, v.look]));
const fluid = (a, b, dir) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: new THREE.Color(a) }, b: { value: new THREE.Color(b) } },
  vertexShader: 'varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
  fragmentShader: `uniform float t; uniform vec3 a, b; varying vec3 w;
    float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){ vec2 p = ${dir === 'fall' ? 'vec2((w.x + w.z) * 1.1, w.y * .32 + t * 2.6)' : 'vec2(w.x * .55, w.z * .4 + t * .5)'};
      float v = n(p) * .6 + n(p * 2.3 + 4.) * .4, s = smoothstep(.5, .56, v), e = smoothstep(.66, .7, v); vec3 c = mix(a, mix(a, b, .5), s); c = mix(c, b, e); gl_FragColor = vec4(c * 1.35, 1.); }` });

const rnd = n => { const x = Math.sin(n * 91.7 + 3.1) * 9173.3; return x - Math.floor(x); };
export function createRooms(town, { voids = false } = {}) {
  const { scene, kit } = town, rooms = {}, flows = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  const many = (g, name, list) => { for (const src of kit[name]) { const im = new THREE.InstancedMesh(src.geometry, src.material, list.length); list.forEach(([x, y, z, ry = 0, s = 1, rz = 0], i) => im.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, ry, rz)), S.setScalar(s)))); im.castShadow = !/Wall|Arch/.test(name); im.receiveShadow = true; im.frustumCulled = false; g.add(im); } };
  const add = (g, geo, mat, x, y, z, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = shadow; g.add(m); return m; };
  const std = (color, roughness = .7) => new THREE.MeshStandardMaterial({ color, roughness });
  for (const n of Object.keys(LOOK).filter(n => LOOK[n].floor && kit['Wall' + n])) {
    const g = rooms[n] = new THREE.Group(), L = LOOK[n], walls = [], pillars = [], arches = [];
    for (let z = 30; z >= -42; z -= 12) for (const s of [-1, 1]) walls.push([s * 19, 0, z, -s * PI / 2]);
    for (const x of [-18, -6, 6, 18]) { walls.push([x, 0, -48, 0]); walls.push([x, 0, 37, PI]); }
    for (let z = 27; z >= -45; z -= 18) { for (const s of [-1, 1]) pillars.push([s * 15.6, 0, z, -s * PI / 2 * .8]); arches.push([0, 0, z]); }
    many(g, 'Wall' + n, walls); many(g, 'Pillar' + n, pillars); many(g, 'Arch' + n, arches);
    add(g, new THREE.PlaneGeometry(40, 88).rotateX(-PI / 2), ground(L.floor, TILE, n === 'Ice' ? .18 : .7), 0, 0, -6);
    if (L.a) {
      const flat = fluid(L.a, L.b), fall = fluid(L.a, L.b, 'fall'); flows.push(flat, fall);
      for (const s of [-1, 1]) {
        add(g, new THREE.PlaneGeometry(3.8, 84).rotateX(-PI / 2), flat, s * 11.1, .07, -6, false);
        for (const x of [9, 13.2]) add(g, new THREE.BoxGeometry(.5, .55, 84), std({ Water: 0x8fe0ea, Fire: 0x8a5a4a, Poison: 0x6a4a86 }[n]), s * x, .2, -6);
        for (const z of [18, 0, -18, -36]) add(g, new THREE.PlaneGeometry(7, 24).rotateY(-s * PI / 2), fall, s * 17.9, 12, z, false);
        add(g, new THREE.PlaneGeometry(5, 24), fall, s * 9.5, 12, -46.9, false);
      }
    }
    if (n === 'Earth') { many(g, 'RockTeeth', [[-12, 0, 20, 0, 1], [12.4, 0, 14, 1, .8], [-12.5, 0, 2, 2, .9], [12, 0, -2, 3, 1.15], [-12, 0, -16, 4, 1.2], [12.5, 0, -20, 5, .9], [-11, 0, -36, 1, 1.6], [11, 0, -37, 2, 1.7], ...[-9, -3, 4, 9].map((x, i) => [x, 27, -6 - 9 * i, i, 1.2, PI])]);
      for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const b = add(g, new THREE.IcosahedronGeometry(1, 2), std(i % 3 ? 0x5fa838 : 0x7a6a52, .9), s * (14 + 2 * Math.sin(i * 3)), -.3, 32 - i * 6); b.scale.set(3, 1.5 + .6 * Math.sin(i * 2), 3.2); } }
    if (n === 'Poison') many(g, 'Web', [-30, -12, 6, 24].flatMap((z, i) => [[-17, 27, z, 0, 1.15, -PI / 2], [17, 27, z, 0, 1.15, PI]]));
    if (n === 'Ice') {
      many(g, 'Icicles', arches.flatMap(([, , z]) => [-9, -4.5, 0, 4.5, 9].map((x, i) => [x, 21 + 8.4 * Math.sqrt(1 - (x / 15) ** 2), z, i, 1.1])));
      many(g, 'Crystal', [[-12, 0, 20, 0, 1], [12.4, 0, 14, 1, .8], [-12.5, 0, 2, 2, .8], [12, 0, -2, 3, 1.15], [-12, 0, -16, 4, 1.2], [12.5, 0, -20, 5, .9], [-11, 0, -36, 1, 1.5], [11, 0, -37, 2, 1.6]]);
      for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const b = add(g, new THREE.IcosahedronGeometry(1, 3), std(0xf4faff, .9), s * (13.5 + 2 * Math.sin(i * 3)), -.3, 32 - i * 7); b.scale.set(3.2, 1.3 + .5 * Math.sin(i * 2), 3.6); }
    }
  }
  { const g = rooms.Home = new THREE.Group();                 // a small bedroom at night
    add(g, new THREE.PlaneGeometry(34, 30).rotateX(-PI / 2), ground(0xa8714a, 'float b = floor(p.x / 1.6); c *= .85 + .25 * h21(vec2(b, 3.)); c *= 1. - .35 * smoothstep(.46, .49, abs(fract(p.x / 1.6) - .5));', .6), 0, 0, 0);
    add(g, new THREE.BoxGeometry(34, 20, .6), std(0x5b6fd0), 0, 10, -11); add(g, new THREE.BoxGeometry(.6, 20, 30), std(0x6a7ce0), -14, 10, 0); add(g, new THREE.BoxGeometry(.6, 20, 30), std(0x6a7ce0), 14, 10, 0);
    add(g, new THREE.BoxGeometry(33, 1, .5), std(0xffffff), 0, .5, -10.5); const pane = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x2b3f9a).multiplyScalar(1.3) });
    add(g, new THREE.BoxGeometry(7.6, 7.6, .5), std(0xffffff), 5.5, 10.5, -10.6); add(g, new THREE.PlaneGeometry(6.6, 6.6), pane, 5.5, 10.5, -10.3, false); add(g, new THREE.CircleGeometry(1.3, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0b8).multiplyScalar(1.8) }), 6.6, 11.6, -10.25, false);
    add(g, new THREE.BoxGeometry(.35, 6.8, .4), std(0xffffff), 5.5, 10.5, -10.2); add(g, new THREE.BoxGeometry(6.8, .35, .4), std(0xffffff), 5.5, 10.5, -10.2);
    add(g, new THREE.CylinderGeometry(5, 5, .12, 48), std(0xff8f5a, .95), 1, .06, 3); add(g, new THREE.CylinderGeometry(3.8, 3.8, .14, 48), std(0xffe0b0, .95), 1, .07, 3); }
  let sky, sun, shell, portal;
  if (voids) {                                                // the shadow world: a dark island under a town that hangs from the sky
    const g = rooms.Void = rooms.Dawn = new THREE.Group(), N = `float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); } float fb(vec2 p){ return n(p) * .5 + n(p * 2.1 + 3.) * .3 + n(p * 4.3 + 7.) * .2; }`;
    sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, day: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float t, day; varying vec3 d; ${N} void main(){ vec3 q = normalize(d); float a = atan(q.x, -q.z), y = q.y; vec2 p = vec2(a * 1.6 + y * 1.5 + t * .03, y * 3. - t * .02);
        float f = fb(p * 1.3 + fb(p * 2.) * 1.4); vec3 c = mix(vec3(.30, .07, .52), vec3(.045, .02, .16), smoothstep(-.1, .8, y)); c = mix(c, vec3(.72, .16, .80), smoothstep(.5, .8, f) * .7); c = mix(c, vec3(.10, .35, .75), smoothstep(.55, .85, fb(p * .8 + 9.)) * .55);
        vec2 s = vec2(a * 50., y * 60.), i = floor(s); c += step(.9, h(i)) * smoothstep(.16, .03, length(fract(s) - .5)) * vec3(1.2, 1., 1.5);
        vec3 e = mix(vec3(1., .74, .36), vec3(.98, .42, .46), smoothstep(0., .5, y)); e = mix(e, vec3(1., .9, .65), smoothstep(.5, .8, f) * .6); gl_FragColor = vec4(mix(c, e, day), 1.); }` }));
    sky.renderOrder = -1; sky.frustumCulled = false; g.add(sky);
    const tile = add(g, new THREE.CircleGeometry(54, 64).rotateX(-PI / 2), ground(0x5a4690, TILE, .5), 0, 0, -8); tile.castShadow = false;
    const rim = []; for (let i = 0; i < 46; i++) { const a = i / 46 * 2 * PI; rim.push([Math.cos(a) * 53, -2.5, -8 + Math.sin(a) * 53, i * 1.7, 1.1 + .5 * Math.sin(i * 5)]); } many(g, 'RockTeeth', rim);
    many(g, 'Islet', [[-70, 14, -70, 0, 2.2], [66, 24, -84, 1, 2.6], [-46, 34, -112, 2, 1.8], [44, 8, -66, 3, 1.5], [-88, 32, -30, 4, 2], [92, 12, -40, 5, 2.4], [22, 40, -140, 1, 3], [-30, 6, -86, 2, 1.4]]);
    many(g, 'DeadTree', [[-27, 0, -26, 0, 1.2], [29, 0, -20, 2, 1.1], [-33, 0, 2, 3, 1], [33, 0, 6, 1, .9], [-17, 0, -46, 4, 1.3], [19, 0, -44, 5, 1.2], [-70, 14, -70, 1, 1.4], [66, 24, -84, 2, 1.5]]);
    const cr = []; for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 24 + 24 * rnd(i); cr.push([Math.cos(a) * r, 0, -8 + Math.sin(a) * r, i, .5 + .5 * rnd(i + 50)]); } many(g, 'Islet', cr.map(([x, y, z, q, s]) => [x, -.2, z, q, s * .45]));
    const hang = new THREE.Group(), violet = new Map(), tint = m => { if (!violet.has(m)) { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; if (c.color) c.color.multiply(new THREE.Color(.62, .5, 1.0)); violet.set(m, c); } return violet.get(m); };
    for (const o of town.statics) { if (/Cloud|Mountains|Balloon|Hills|Tower\d/.test(o.name)) continue; o.geometry.computeBoundingSphere(); if (!o.isInstancedMesh && o.geometry.boundingSphere.radius > 400) continue; if (!o.isMesh) continue; const c = o.clone(); c.material = Array.isArray(o.material) ? o.material.map(tint) : tint(o.material); c.castShadow = false; hang.add(c); }
    hang.rotation.z = PI; hang.position.y = 104; g.add(hang);
    sun = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc23a).multiplyScalar(2.2), fog: false })); shell = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ color: 0x0a0614, roughness: .5, fog: false }));
    portal = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float t; varying vec2 p; ${N} void main(){ float r = length(p), a = atan(p.y, p.x); float s = .5 + .5 * sin(a * 5. + 9. * log(r + .05) - t * 7.); vec3 c = mix(vec3(.02, .0, .06), vec3(.62, .18, 1.6), s * smoothstep(.1, .9, r)); c += vec3(1.5, .8, 2.2) * smoothstep(.86, .97, r); c += vec3(.5, .2, 1.) * fb(p * 5. + t); gl_FragColor = vec4(c, smoothstep(1., .96, r)); }` }));
    for (const o of [sun, shell, portal]) { o.visible = false; scene.add(o); }
  }
  for (const g of Object.values(rooms)) { g.visible = false; scene.add(g); }
  return {
    show(name, outside = []) {
      for (const [k, g] of Object.entries(rooms)) if (!(name === 'Dawn' && k === 'Void') && !(name === 'Void' && k === 'Dawn')) g.visible = k === name;
      if (voids) { rooms.Void.visible = name === 'Void' || name === 'Dawn'; for (const o of [sun, shell, portal]) o.visible = false; sky.material.uniforms.day.value = name === 'Dawn' ? 1 : 0; }
      for (const o of [...town.statics, ...outside]) o.visible = !name; town.sky.visible = !name;
      if (name) { scene.background = new THREE.Color(LOOK[name].fog); scene.fog.color.set(LOOK[name].fog); scene.fog.near = LOOK[name].near ?? 34; scene.fog.far = LOOK[name].far ?? 130; } else { scene.background = null; scene.fog.near = 230; scene.fog.far = 1700; }
    },
    // a ball in the sky: lit (the sun) or black (an eclipse, a black hole)
    ball(x, y, z, r, lit = false) { const o = lit ? sun : shell; o.visible = true; o.position.set(x, y, z); o.scale.setScalar(r); },
    portal(x, y, z, r, t) { portal.visible = r > .01; portal.position.set(x, y, z); portal.scale.setScalar(r); portal.material.uniforms.t.value = t; },
    hide() { if (voids) for (const o of [sun, shell, portal]) o.visible = false; },
    day(k) { sky.material.uniforms.day.value = k; },
    update(t) { if (voids) sky.material.uniforms.t.value = t; for (const m of flows) m.uniforms.t.value = t; },
  };
}
