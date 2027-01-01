// Shot: "in this town gravity turns off every day at noon" (4 seconds, one take).
// Drone dive down main street; the clock strikes noon; everything floats away.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { clone } from '../vendor/jsm/utils/SkeletonUtils.js';
import { compile } from '../rig.js';
import { animations } from '../animations.js';
import { createTown, rng } from './town.js';
import { loadFont, text, panel, flipCard, popWord } from './signs.js';

// All timing hangs off the narration, so a new voice take retimes the shot.
export const words = await (await fetch('./gravity.words.json')).json();
export const DURATION = 4, NOON = words.find(w => w.text === 'OFF').start, WHOA = words.at(-1).end + .03;
export const look = {
  sunDir: new THREE.Vector3(-.52, .8, .5), sunColor: 0xfff0d2, sun: 3.5, skyLight: 0x9cc4ff, sky: 2.3,
  fillSky: 0xa9ccff, fillGround: 0xd9b48c, fill: .85, exposure: .86, saturation: 1.16, contrast: .3,
};
// camera: [time, position, look-at, field of view]
const PATH = [
  [0, [8, 70, 182], [0, 14, -20], 52], [NOON * .33, [6, 50, 134], [0, 15, -34], 53], [NOON * .68, [2.6, 19, 74], [0, 18, -45], 56],
  [NOON - .03, [.5, 5.6, 38], [0, 12.5, -30], 60], [NOON + .55, [-.3, 4.0, 34.5], [0, 12.0, -14], 60], [4, [-2.2, 3.0, 32.5], [.1, 14.2, -6], 60],
];
const smooth = k => (k = Math.min(1, Math.max(0, k))) * k * (3 - 2 * k);
function along(t, get) {                                  // smooth curve through the keys
  let i = PATH.findIndex(k => k[0] > t); i = i < 0 ? PATH.length - 1 : Math.max(1, i);
  const at = n => PATH[Math.min(PATH.length - 1, Math.max(0, n))], [a, b] = [at(i - 1), at(i)];
  const slope = n => { const p = at(n - 1), q = at(n + 1); return (get(q) - get(p)) / (q[0] - p[0]); };
  const d = b[0] - a[0], k = Math.min(1, (t - a[0]) / d), k2 = k * k, k3 = k2 * k;
  return get(a) * (2 * k3 - 3 * k2 + 1) + slope(i - 1) * d * (k3 - 2 * k2 + k) + get(b) * (3 * k2 - 2 * k3) + slope(i) * d * (k3 - k2);
}

export async function createShot(aspect, renderer) {
  const town = await createTown(), { scene, place } = town, r = rng(21);
  const camera = new THREE.PerspectiveCamera(55, aspect, 1, 1700);
  // ---- things that float: v = rise speed, spin = radians per second ----
  await loadFont();
  const floaters = [];
  const drop = (name, x, z, o = {}) => {
    const h = place(name, x, z, { live: true, ...o });
    floaters.push({ h, x, z, y: h.y, ry: h.ry, rx: 0, rz: 0, v: o.v ?? 2.6 + 2.6 * r(), vx: o.vx ?? 0, drive: o.drive ?? 0,
      spin: [0, 1, 2].map(() => (r() - .5) * (o.turn ?? 1.5)), t0: NOON + Math.hypot(x, z + 78) / 480 });
  };
  const CAR = ['#ff4b3e', '#2f7bff', '#ffffff', '#18b8a0', '#ff9a2a', '#8f5bea'];
  const car = (n, x, z, tint, drive, v) => drop(n, x, z, { ry: x < 0 ? 0 : Math.PI, tint, drive, v, turn: .5 });
  car('Taxi', -6.9, -20, '#ffc81f', 5, 2.0); car('Sedan', 6.9, -16, '#ff4b3e', -5, 3.3); car('Van', -7, -38, '#2f9bff', 5, 2.4);
  car('Sedan', 6.6, 76, '#2f7bff', -9); car('Van', -6.6, 88, '#ff8a2a', 9); car('Sedan', 6.6, 112, '#ffffff', -9); car('Taxi', -6.6, 126, '#ffc81f', 9); car('Sedan', -6.6, 176, '#18b8a0', 9);
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) drop('Sedan', s * (72 + (i % 2 ? 3 : -3) + 56 * (i % 3 === 2)), 190 - i * 27, { ry: i % 2 ? Math.PI : 0, tint: CAR[r() * 6 | 0], turn: .5 });
  for (const s of [-1, 1]) for (const z of [20, 4, -12, 74, 96, 118]) {
    drop('Bench', s * 21.3, z + 5, { ry: -s * Math.PI / 2, y: .35 }); drop(['Hydrant', 'Mailbox'][+(r() < .5)], s * 15.3, z + 2.5, { y: .35, ry: -s * 1.57 });
    drop('Cafe', s * 19.2, z - 2, { y: .35, turn: .8 });
  }
  for (const [n, x, z, v, s, vx] of [['Ball', 2.0, 19, 1.5, .5, .5], ['Cone', -4.9, 15.6, 1.5, .75, -.35], ['Cone', 7.3, 5, 3.9, .9], ['Pizza', -2.3, 15.6, 1.7, .8, .1], ['Briefcase', 4.9, 14, 1.3, .9, .3], ['Cone', -8.5, 2, 4.4, .9], ['Ball', -9.8, 9, 5, .8]])
    drop(n, x, z, { v, s, vx, turn: 2.6, ry: r() * 6 });
  const hands = ['HandMinute', 'HandHour'].map((n, i) => place(n, 0, -78 + 10.35 + .3 * i, { y: 53.1, live: true }));
  town.finish();

  // ---- words, signs and cards inside the scene ----
  const board = panel(31, 15, .9, '#232a3d', '#f2b21c', 1.2); board.position.set(0, 35, -78 + 10.2);
  const title = text('GRAVITY', 4.3, '#ffffff', { glow: .25 }); title.position.set(0, 3.6, board.userData.front);
  const status = flipCard(15, 6.2, ['ON', '#27b04a', '#ffffff'], ['OFF', '#e8352b', '#ffffff']); status.position.set(0, -2.9, 1.6);
  board.add(title, status); scene.add(board);
  // pavement card: painted warning that floats off with everything else
  const card = new THREE.Group(), face = panel(5.2, 6.6, .25, '#ffd02e', '#1f2330', .5); face.position.y = 3.9; face.rotation.x = -.1;
  [['HOLD', .95, 1.9], ['ON!', 1.15, .45], ['12:00', .95, -1.35]].forEach(([w, size, y], i) => { const t = text(w, size, i === 2 ? '#e8352b' : '#1f2330', { depth: .1 }); t.position.set(0, y, face.userData.front); face.add(t); });
  const leg = face.clone(); leg.rotation.set(.1, Math.PI, 0, 'YXZ'); leg.position.z = -.9; card.add(face, leg); scene.add(card);
  floaters.push({ h: Object.assign(card.userData, { set: true }), x: -8.4, z: 1, y: 0, ry: .3, rx: 0, rz: 0, v: 3.6, drive: 0, spin: [-.12, .3, -.3], t0: NOON + .2, obj: card });
  const whoa = popWord('WHOAA!', 2.05, ['#ffd02e', '#ff6fb0', '#4fd1ff', '#ff8a2a', '#8be04a', '#ffd02e', '#ff4b3e']);
  whoa.position.set(-.5, 21.2, 7); whoa.rotation.x = .42; scene.add(whoa);

  // ---- cast ----
  const names = ['max', 'ruby', 'bob', 'dana', 'grant', 'leo', 'ivy'], loader = new GLTFLoader(), cast = {};
  await Promise.all(names.map(async n => {
    const model = (await loader.loadAsync(`../models/cast/${n}.glb`)).scene;
    cast[n] = { model, clips: Object.fromEntries(animations.map(a => [a.name, compile(model, a)])) };
  }));
  const people = [];
  const person = (who, x, z, clip, { ry = 0, v = 2.4 + 2 * r(), offset = r(), tip = [(r() - .5) * .9, (r() - .5) * 1.2, (r() - .5) * .9], delay = r() * .12 } = {}) => {
    const model = clone(cast[who].model); model.rotation.order = 'YXZ';
    model.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
    const group = new THREE.Group(); group.add(model); scene.add(group);
    const mixer = new THREE.AnimationMixer(model), { clips } = cast[who];
    const a = mixer.clipAction(clips[clip]).play(), b = mixer.clipAction(clips.Float).play();
    people.push({ group, model, mixer, a, b, clip: clips[clip], x, y: Math.abs(x) > 13.2 ? .35 : 0, z, ry, v, offset, tip, t0: NOON + delay + Math.hypot(x, z + 78) / 480 });
  };
  // the three leads, on the crosswalk
  person('ruby', .1, 15.2, 'Wave', { v: 2.5, offset: .1, tip: [-.12, .35, .2], delay: .03 });
  person('max', -4.1, 11.8, 'Idle', { ry: .22, v: 3.3, offset: .05, tip: [-.1, .5, .34], delay: 0 });
  person('bob', 4.2, 11.0, 'Idle', { ry: -.2, v: 2.9, offset: .3, tip: [.12, -.5, -.36], delay: .07 });
  for (const [who, x, z] of [['dana', -10.4, -8], ['grant', 9.4, -1], ['leo', 1.6, -4], ['ivy', -3.8, -19], ['dana', 3.2, -27], ['leo', -12, -28], ['max', 10.5, -30], ['grant', -1, -36]])
    person(who, x, z, r() < .6 ? 'Walk' : 'Idle', { ry: (r() - .5) * 1.6 + (r() < .3 ? Math.PI : 0) });
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) person(names[(i * 3 + (s > 0) * 2) % 7], s * (16.9 + 2.2 * (i % 2)), [24, 10, -3, -18, -28, 72, 84, 104, 120][i] + 3 * r(), 'Walk', { ry: i % 2 ? Math.PI : 0 });
  for (let i = 0; i < 6; i++) person(names[(i * 2) % 7], -9 + 3.6 * i, 64 + (i % 3) * 1.4, 'Walk', { ry: i % 2 ? 1.57 : -1.57 });

  // reflections come from the sky itself
  const pm = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene(); envScene.add(town.sky.clone());
  envScene.add(new THREE.Mesh(new THREE.CircleGeometry(1300, 32).rotateX(-Math.PI / 2).translate(0, -12, 0), new THREE.MeshBasicMaterial({ color: 0xa9a294 })));
  scene.environment = pm.fromScene(envScene, 0, .1, 2000).texture; scene.environmentIntensity = .32;

  const rise = (tau, v) => v * (tau - (1 - Math.exp(-3.2 * tau)) / 3.2) * 1.15;
  const target = new THREE.Vector3(), centre = new THREE.Vector3(); let size = 80;
  return {
    scene, camera,
    focus: () => ({ centre, size }),
    cull(t) { const z = along(t, k => k[1][2]); for (const p of people) p.group.visible = p.z < z + 12; },
    update(t) {
      for (const f of floaters) {
        const tau = Math.max(0, t - f.t0), k = tau * tau / (tau + .5), h = f.h;
        h.z = f.z + f.drive * (Math.min(t, f.t0) + (1 - Math.exp(-1.5 * tau)) / 1.5);
        h.y = f.y + rise(tau, f.v); h.x = f.x + (f.vx ?? 0) * tau; h.rx = f.spin[0] * k; h.ry = f.ry + f.spin[1] * k; h.rz = f.spin[2] * k;
        if (f.obj) { f.obj.position.set(h.x, h.y, h.z); f.obj.rotation.set(h.rx, h.ry, h.rz, 'YXZ'); }
      }
      // 11:59 ticks over to 12:00 with a little overshoot
      const q = t - NOON + .06, tick = q < 0 ? 1 : Math.exp(-9 * q) * Math.cos(26 * q);
      hands[0].rz = .105 * 2.2 * tick; hands[1].rz = .02 * tick;
      const flip = t - NOON;                                    // ON flips to OFF and bounces
      status.userData.set(flip <= 0 ? 0 : flip < .13 ? (flip / .13) ** 2 : 1 + .16 * Math.exp(-9 * (flip - .13)) * Math.sin(30 * (flip - .13)));
      whoa.userData.set(t - WHOA);
      town.balloons.forEach((b, i) => { b.y += 0; b.ry = .15 * t + i; });
      town.sky.material.uniforms.t.value = t;
      town.sync();
      for (const p of people) {
        const tau = Math.max(0, t - p.t0), w = smooth(tau / .28), before = Math.min(t, p.t0), sp = p.clip.userData.speed;
        p.a.time = (p.offset * p.clip.duration + t) % p.clip.duration; p.a.setEffectiveWeight(1 - w);
        p.b.time = (p.offset * 1.6 + tau * 1.15) % 1.6; p.b.setEffectiveWeight(w);
        p.mixer.update(0);
        const go = sp * (before - p.t0 + (1 - Math.exp(-3 * tau)) / 3), k = tau * tau / (tau + .6);
        p.group.position.set(p.x + Math.sin(p.ry) * go, p.y + rise(tau, p.v), p.z + Math.cos(p.ry) * go);
        p.group.rotation.y = p.ry;
        // tumble around the chest, not the feet
        p.model.rotation.set(p.tip[0] * k, p.tip[1] * k, p.tip[2] * k);
        p.model.position.set(0, 3, 0).sub(centre.set(0, 3, 0).applyEuler(p.model.rotation));
      }
      const pos = [0, 1, 2].map(i => along(t, k => k[1][i])), at = [0, 1, 2].map(i => along(t, k => k[2][i]));
      const s = t > NOON ? Math.exp(-5 * (t - NOON)) * .22 : 0;               // jolt as the bell strikes
      camera.position.set(pos[0] + s * Math.sin(t * 71), pos[1] + s * Math.sin(t * 93), pos[2]);
      camera.fov = along(t, k => k[3]); camera.updateProjectionMatrix();
      camera.up.set(.05 * Math.sin(t * 1.4) * (1 - smooth(t / 2)) - .03 * smooth((t - 2) / 2), 1, 0);
      camera.lookAt(target.set(...at));
      size = Math.round(Math.max(72, pos[1] * 3.1)); centre.set(0, 0, pos[2] - size * .82);
    },
  };
}
