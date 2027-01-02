// Runs a short made of many shots in one town. A shot is plain data:
//   { at, night, cam, size, people, fx(u, T), rank, shake, light }
//   at      start time in seconds; the shot lasts until the next one starts
//   cam     [[k, [x,y,z], [look x,y,z], fov], ...]  with k from 0 to 1 across the shot
//   people  [{ who, x, y, z, ry, s, clip, hold, move(u) }]  clip: 'Walk' or [[time, 'Pull', speed], ...]
//   fx      called every sub-frame; T has use() for props and glow/puff/chunk/ring/beam for particles
// u is seconds since the shot began. Motion blur never reaches across a cut.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { clone } from '../vendor/jsm/utils/SkeletonUtils.js';
import { compile } from '../rig.js';
import { animations } from '../animations.js';
import { popWord } from './signs.js';

export const smooth = (k, a = 0, b = 1) => (k = Math.min(1, Math.max(0, (k - a) / (b - a)))) * k * (3 - 2 * k);
export const rand = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const NIGHT = { sunDir: new THREE.Vector3(-.5, .75, .55), sunColor: 0x9db4ff, sun: 1.25, skyLight: 0x5068d8, sky: .95, fillSky: 0x4a5cc0, fillGround: 0x3a3560, fill: .5, bloom: .55, glowFrom: .8, exposure: 1.05 };
const ONCE = new Set(['Swing', 'Hit', 'Jump']);

export async function createDirector({ town, aspect, renderer, cast, duration }) {
  const { scene } = town, camera = new THREE.PerspectiveCamera(50, aspect, 1, 1700), loader = new GLTFLoader(), kinds = {};
  await Promise.all(cast.map(async n => {
    const model = (await loader.loadAsync(`../models/cast/${n}.glb`)).scene;
    model.traverse(o => { if (o.isMesh && /^Glow/.test(o.material.name)) o.material.emissiveIntensity = 2.6; });
    kinds[n] = { model, clips: Object.fromEntries(animations.map(a => [a.name, compile(model, a)])), pool: [] };
  }));
  for (const ms of Object.values(town.kit)) for (const { material: m } of ms) if (/^Glow/.test(m.name)) m.emissiveIntensity = 2.6;

  // ---- actors ----
  const shade = o => o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } });
  const newActor = who => {
    const model = clone(kinds[who].model), group = new THREE.Group(); shade(model); group.add(model); scene.add(group);
    group.rotation.order = 'YXZ';
    const held = {}; return { who, group, model, mixer: new THREE.AnimationMixer(model), acts: {}, held, hand: model.getObjectByName('HandR'), handL: model.getObjectByName('HandL') };
  };
  const hammer = name => { const g = new THREE.Group(); for (const m of town.kit[name]) g.add(new THREE.Mesh(m.geometry, m.material)); shade(g); scene.add(g); return g; };
  const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  function pose(a, p, u) {
    const m = { x: 0, y: 0, z: 0, ry: 0, rx: 0, rz: 0, s: 1, show: true, ...p, ...p.move?.(u) };
    a.group.visible = m.show;
    for (const h of Object.values(a.held)) h.visible = false;
    if (!m.show) return;
    a.group.position.set(m.x, m.y, m.z); a.group.rotation.set(m.rx, m.ry, m.rz); a.group.scale.setScalar(m.s);
    const list = typeof p.clip === 'string' ? [[0, p.clip]] : p.clip, off = p.offset ?? 0;
    for (const k in a.acts) a.acts[k].setEffectiveWeight(0);
    let i = list.findLastIndex(c => c[0] <= u); i = Math.max(0, i);
    const w = i ? smooth((u - list[i][0]) / (list[i][3] ?? .1)) : 1;
    for (const [j, weight] of [[i - 1, 1 - w], [i, w]]) {
      if (j < 0 || weight <= 0) continue;
      const [t0, name, rate = 1] = list[j], clip = kinds[a.who].clips[name]; if (!clip) throw new Error('No clip ' + name);
      const act = a.acts[name] ??= a.mixer.clipAction(clip).play(), t = (u - t0) * rate;
      act.time = ONCE.has(name) ? Math.min(Math.max(t, 0), clip.duration - .001) : (((t + off * clip.duration) % clip.duration) + clip.duration) % clip.duration;
      act.setEffectiveWeight(weight);
    }
    const eyes = a.eyes ??= ['EyeL', 'EyeR'].map(n => a.model.getObjectByName(n)); if (a.slept) eyes.forEach(e => e.scale.setScalar(1));
    a.mixer.update(0); if ((a.slept = !!p.asleep)) eyes.forEach(e => e.scale.set(1.15, .14, 1));
    a.group.updateMatrixWorld(true);
    for (const h of [p.hold ?? []].flat()) {
      const key = h.key ?? h.name, o = a.held[key] ??= hammer(h.name), c = { s: 1, show: true, ...h, ...h.move?.(u) };
      o.visible = c.show; if (!c.show) continue;
      (c.left ? a.handL : a.hand).localToWorld(V.set(0, -.12, 0));
      o.quaternion.setFromEuler(E.set(...(c.rot ?? [0, 0, 0]))).premultiply(Q.setFromEuler(E.set(0, m.ry, 0)));
      if (c.swing) o.quaternion.copy(a.hand.getWorldQuaternion(new THREE.Quaternion())).multiply(new THREE.Quaternion().setFromEuler(E.set(c.swing === true ? 2.35 : c.swing, 0, 0)));
      o.userData.now = { name: h.name, born: h.born }; o.scale.setScalar(c.s * m.s); o.position.copy(V); if (c.lift) o.position.add(W.set(...c.lift));
    }
  }

  // ---- particles and props ----
  const pool = (geo, mat, n, shadow) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = shadow; m.setColorAt(0, new THREE.Color()); scene.add(m); return { m, n: 0, max: n }; };
  const drop = new THREE.IcosahedronGeometry(1, 2), pools = {
    glow: pool(drop, Object.assign(new THREE.MeshBasicMaterial({ toneMapped: false }), { onBeforeCompile: s => {      // soft shading so blobs look round
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 nn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nnn = normalize(normalMatrix * mat3(instanceMatrix) * normal);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 nn;').replace('#include <opaque_fragment>', 'vec3 q = normalize(nn); outgoingLight *= .42 + .42 * (q.y * .5 + .5) + .3 * max(0., dot(q, normalize(vec3(-.4, .6, .7)))); outgoingLight += diffuseColor.rgb * .25 * pow(1. - abs(q.z), 2.) + .35 * smoothstep(.93, .97, dot(q, normalize(vec3(-.4, .6, .7))));\n#include <opaque_fragment>'); } }), 900, false),
    puff: pool(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshStandardMaterial({ roughness: .95 }), 520, true),
    chunk: pool(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .6 }), 420, true),
  };
  const M = new THREE.Matrix4(), S = new THREE.Vector3(), C = new THREE.Color(), colors = {};
  const put = (p, x, y, z, s, color, gain, rot) => {
    if (s <= .002 || p.n >= p.max) return;
    M.compose(V.set(x, y, z), rot ? Q.setFromEuler(E.set(...rot)) : Q.identity(), Array.isArray(s) ? S.set(...s) : S.setScalar(s));
    p.m.setMatrixAt(p.n, M); p.m.setColorAt(p.n, C.copy(colors[color] ??= new THREE.Color(color)).multiplyScalar(gain)); p.n++;
  };
  const clear = (o, opacity = 1) => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, opacity, fog: false });
  const extra = (geo, n, mat) => Array.from({ length: n }, () => { const o = new THREE.Mesh(geo, mat()); o.visible = false; o.renderOrder = 5; scene.add(o); return o; });
  const ringGeo = new THREE.RingGeometry(.86, 1, 64), beamGeo = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true).translate(0, .5, 0);
  { const g = beamGeo, n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.fill(1 - g.attributes.position.getY(i), i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  const rings = extra(ringGeo, 9, clear), beams = extra(beamGeo, 4, () => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending, uniforms: { color: { value: new THREE.Color() }, a: { value: 1 } },
    vertexShader: 'varying vec3 n, v; varying float h; void main(){ h = position.y; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = -normalize(p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 color; uniform float a; varying vec3 n, v; varying float h; void main(){ float k = pow(abs(dot(normalize(n), normalize(v))), 2.2); gl_FragColor = vec4(color * k * a * pow(1. - h, 1.6), 1.); }' }); m.color = m.uniforms.color.value; return m; });
  let ringN = 0, beamN = 0, propN = {};
  const props = {}, lights = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 0, 1.6); scene.add(l); return l; });
  const spoken = {};
  const T = {
    // a 3D word in the world that springs up facing the camera: key, text, position, letter size, colour, seconds since it appeared
    word: (key, str, x, y, z, size, color, t, rise = 1.2) => {
      const g = spoken[key] ??= (() => { const w = popWord(str, size, [color], { rimColor: '#15131f', gap: .02, arch: .04, fan: .02, glow: .7 }); scene.add(w); return w; })();
      if (t < 0) return; g.visible = true; g.userData.set(t); g.position.set(x, y + rise * (1 - Math.exp(-3 * t)), z); g.quaternion.copy(camera.quaternion); },
    glow: (x, y, z, s, color = '#ffffff', gain = 2, rot) => put(pools.glow, x, y, z, s, color, gain, rot),
    puff: (x, y, z, s, color = '#ffffff') => put(pools.puff, x, y, z, s, color, 1),
    chunk: (x, y, z, s, color, rot, gain = 1) => put(pools.chunk, x, y, z, s, color, gain, rot),
    ring: (x, y, z, r, color = '#ffffff', a = 1, flat = false) => { const o = rings[ringN++]; if (!o) return; o.visible = a > 0; o.position.set(x, y, z); o.scale.setScalar(Math.max(.01, r)); o.material.color.set(color).multiplyScalar(1.6); o.material.opacity = Math.max(0, a); flat ? o.rotation.set(-Math.PI / 2, 0, 0) : o.quaternion.copy(camera.quaternion); },
    beam: (x, y, z, r, h, color, a = 1) => { const o = beams[beamN++]; if (!o) return; o.visible = a > 0; o.position.set(x, y, z); o.scale.set(r, h, r); o.material.color.set(color); o.material.uniforms.a.value = Math.max(0, a) * .7; },
    light: (i, x, y, z, color, power) => { lights[i].position.set(x, y, z); lights[i].color.set(color); lights[i].intensity = power * .12; },
    use: (name, o) => { const h = props[name]?.[propN[name] = (propN[name] ?? -1) + 1]; if (!h) throw new Error('Too few of prop ' + name); Object.assign(h, { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 }, o); },
    // burst(u, n, draw): n particles; draw(i, age, r) with r(k) a fixed random number for that particle
    each: (n, f) => { for (let i = 0; i < n; i++) f(i, k => rand(i * 17.3 + k * 5.1 + 1)); },
    camera,
    // where the head of a held hammer is: person number, hammer name, studs above the grip
    // every hammer seen right now: [{ name, born, at: centre of its head, s }]
    held: () => cur.actors.flatMap(a => a.group.visible ? Object.values(a.held).filter(o => o.visible).map(o => ({ ...o.userData.now, s: o.scale.x, side: new THREE.Vector3(-1, 0, 0).applyQuaternion(o.quaternion).toArray(), at: new THREE.Vector3(0, 2.7, 0).applyMatrix4(o.matrixWorld.compose(o.position, o.quaternion, o.scale)).toArray() })) : []),
    tip: (i, name, h) => { const o = cur.actors[i].held[name]; return new THREE.Vector3(0, h, 0).applyMatrix4(o.matrixWorld.compose(o.position, o.quaternion, o.scale)).toArray(); },
  };

  // ---- rarity title, fixed to the camera but still a lit 3D object ----
  const titles = {};
  const title = ({ word, colors: cs, stars = 0, size = .5 }) => titles[word] ??= (() => {
    const g = new THREE.Group(), w = popWord(word, size, cs, { rimColor: '#15131f', gap: .025, arch: .07, fan: .035, glow: .75 }); g.add(w);
    const gems = Array.from({ length: stars ? 5 : 0 }, (_, i) => { const on = i < stars, o = new THREE.Group(), q = (s, c, e, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, .08), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: .3 })); m.rotation.z = Math.PI / 4; m.position.z = z; o.add(m); };
      q(.17, '#15131f', .2, 0); q(.105, on ? cs[0] : '#4a4658', on ? .9 : .2, .05); o.position.set((i - 2) * .3, -size * 1.25, 0); g.add(o); return o; });
    g.userData.set = t => { w.userData.set(t); gems.forEach((o, i) => { const q = t - .16 - i * .05; o.scale.setScalar(q <= 0 ? .001 : 1 - Math.exp(-10 * q) * Math.cos(22 * q)); }); };
    scene.add(g); return g;
  })();

  let shots = [], cur, now = { u: 0 }, centre = new THREE.Vector3(), look = new THREE.Vector3(), size = 40;
  const api = {
    scene, camera, T, props,
    prop(name, n = 1) { props[name] = Array.from({ length: n }, () => town.place(name, 0, 0, { live: true, s: 0 })); },
    shots(list) { shots = list.sort((a, b) => a.at - b.at); shots.forEach((s, i) => { s.len = (shots[i + 1]?.at ?? duration) - s.at; s.people ??= []; s.ranks = [s.rank ?? []].flat(); s.ranks.forEach(title); }); },
    focus: () => ({ centre, size }),
    mood: () => ({ ...(cur.night ? NIGHT : {}), ...cur.look }),
    cull(t) {
      cur = shots.findLast(s => s.at <= t + 1e-6) ?? shots[0];
      for (const k of Object.values(kinds)) { k.used = 0; for (const a of k.pool) { a.group.visible = false; Object.values(a.held).forEach(h => h.visible = false); } }
      cur.actors = cur.people.map(p => { const k = kinds[p.who]; return k.pool[k.used] ?? (k.pool[k.used] = newActor(p.who)), k.pool[k.used++]; });
      for (const g of Object.values(titles)) g.visible = false;
      if (api.sign) api.sign.visible = !cur.rank;
      town.setNight(cur.night ?? 0, cur.ember ?? 0); api.onCull?.(cur);
    },
    update(t) {
      const u = Math.min(cur.len, Math.max(0, t - cur.at)), k = u / cur.len; now = { u, k };
      for (const hs of Object.values(props)) for (const h of hs) h.s = 0;
      propN = {}; ringN = beamN = 0; for (const o of [...rings, ...beams]) o.visible = false; for (const p of Object.values(pools)) p.n = 0; for (const l of lights) l.intensity = 0;
      for (const g of Object.values(spoken)) g.visible = false;
      // camera first: titles and rings face it
      const keys = cur.cam; let i = keys.findIndex(c => c[0] > k); i = i < 0 ? keys.length - 1 : Math.max(1, i);
      const a = keys[i - 1], b = keys[i] ?? a, e = b[4] === 'lin' ? Math.min(1, Math.max(0, (k - a[0]) / (b[0] - a[0]))) : smooth(k, a[0], b[0]), mix = n => [0, 1, 2].map(j => a[n][j] + (b[n][j] - a[n][j]) * e);
      const [px, py, pz] = mix(1), sh = (cur.shake?.(u) ?? 0) * 1, drift = .05;
      camera.position.set(px + sh * Math.sin(t * 71) + drift * Math.sin(t * 1.3), py + sh * Math.sin(t * 93 + 1) + drift * Math.sin(t * 1.7 + 2), pz);
      camera.fov = a[3] + (b[3] - a[3]) * e; camera.updateProjectionMatrix(); camera.up.set((cur.roll ?? 0) + sh * .04 * Math.sin(t * 57), 1, 0);
      camera.lookAt(look.set(...mix(2))); camera.updateMatrixWorld();
      cur.people.forEach((p, j) => pose(cur.actors[j], p, u));
      cur.fx?.(u, T); api.onAfter?.(u, T);
      for (const p of Object.values(pools)) { p.m.count = p.n; p.m.instanceMatrix.needsUpdate = true; p.m.instanceColor.needsUpdate = true; }
      for (const rk of cur.ranks) { const g = title(rk), q = u - (rk.t ?? .1); if (u >= (rk.until ?? 1e9)) continue; const D = 3, H = Math.tan(camera.fov * Math.PI / 360) * D; g.visible = q > 0; g.userData.set(q);
        g.quaternion.copy(camera.quaternion); g.scale.setScalar(H / 2.9 * Math.min(1, rk.fit ?? 1)); g.position.set(0, H * (rk.y ?? .66), -D).applyMatrix4(camera.matrixWorld); g.rotateZ(-.03); g.rotateX(.1); }
      town.balloons.forEach((b, j) => { b.ry = .15 * t + j; }); town.sky.material.uniforms.t.value = t; town.sync();
      size = cur.size ?? 40; W.copy(look).sub(camera.position).setY(0).normalize(); centre.copy(camera.position).setY(0).addScaledVector(W, size * (cur.ahead ?? .8));
    },
  };
  return api;
}
