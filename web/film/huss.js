// Short: in this town every huss pays one dollar (about 30 seconds).
import * as THREE from 'three';
import { createTown } from './town.js';
import { loadFont, text, panel, flipCard } from './signs.js';
import { createDirector, smooth, rand } from './director.js';
import { look as base } from './hammer.js';

export const words = await (await fetch('./huss.words.json')).json();
export const DURATION = Math.ceil((words.at(-1).end + 1.4) * 30) / 30, look = base;
const clean = s => s.toLowerCase().replace(/[^a-z']/g, '');
const at = (w, n = 1) => { const hit = words.filter(x => clean(x.text) === w)[n - 1]; if (!hit) throw new Error('Not in the script: ' + w); return hit.start - .04; };
const PI = Math.PI, GREEN = '#3ddc5a', RED = '#ff3b2f';

export async function createShot(aspect, renderer) {
  const town = await createTown(); await loadFont();
  const folk = ['max', 'dana', 'ruby', 'leo', 'ivy', 'bob', 'grant'];
  const d = await createDirector({ town, aspect, renderer, duration: DURATION, cast: [...folk, 'milo', 'rich', 'gus', 'mayor', 'cab'] });
  for (const [n, k] of [['Bill', 230], ['Coin', 70], ['CashPile', 3], ['CashHeap', 6], ['Podium', 1], ['GiantPizza', 1], ['Bank', 1], ['Taxi', 1], ['GoldTaxi', 2]]) d.prop(n, k);
  town.finish();
  const board = panel(31, 17, .9, '#232a3d', '#f2b21c', 1.2); board.position.set(0, 34, -78 + 10.2);
  const head = text('1 HUSS =', 4.2, '#ffffff', { glow: .3 }); head.position.set(0, 4.4, board.userData.front); board.add(head);
  const cards = [flipCard(20, 8, ['$0', '#4a5068', '#ffffff'], ['+$1', '#27b04a', '#ffffff']), flipCard(20, 8, ['+$1', '#27b04a', '#ffffff'], ['-$1', '#e8352b', '#ffffff'])];
  cards.forEach(c => { c.position.set(0, -3, 1.9); board.add(c); }); d.scene.add(board);
  const PAYS = at('pays'), COSTS = at('costs');
  const flip = q => q <= 0 ? 0 : q < .16 ? (q / .16) ** 2 : 1 + .14 * Math.exp(-8 * (q - .16)) * Math.sin(28 * (q - .16));
  const sign = t => { cards[0].visible = t < COSTS - .5; cards[1].visible = !cards[0].visible; cards[0].userData.set(flip(t - PAYS)); cards[1].userData.set(flip(t - COSTS)); };

  // ---- money in motion ----
  // notes shrink away when they come too close to the lens or cross the line between lens and face
  const A = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3(); let face = null;
  const FACE = (...p) => { face = p; };
  const bill = (T, o, name = 'Bill') => { P.set(o.x, o.y, o.z); A.copy(T.camera.position); let k = smooth(P.distanceTo(A), 6, 9);
    if (face) { B.set(...face).sub(A); const len = B.length(); B.divideScalar(len); P.sub(A); const along = P.dot(B); if (along < len + .8) k *= smooth(P.addScaledVector(B, -along).length(), 1.3, 2.3); }
    if (k > .02) T.use(name, { ...o, s: o.s * k }); };
  const COIN = (T, u, n, [x, y, z], v, { s = .55, seed = 0 } = {}) => { if (u < 0 || u > 1.6) return; T.each(n, (i, r) => { const a = r(seed) * 2 * PI, q = v * (.4 + .6 * r(seed + 1)); bill(T, { x: x + Math.cos(a) * q * u * .7, y: Math.max(.3, y + v * (.5 + .5 * r(seed + 2)) * u - 11 * u * u), z: z - Math.abs(Math.sin(a)) * q * u * .7, ry: u * 9 + i, rx: u * 5 * r(3), s }, 'Coin'); }); };
  const rain = (T, u, n, { x = 0, z = 0, w = 26, l = 50, h = 26, up = 1, v = 6, s = 1, seed = 0 } = {}) => T.each(n, (i, r) => { const k = ((r(seed + 1) + u * v * (.7 + .6 * r(2)) / h) % 1 + 1) % 1, y = up > 0 ? h * (1 - k) : h * k; bill(T, { x: x + (r(seed + 3) - .5) * w + 1.3 * Math.sin(u * 2.3 + i), y: y + .1, z: z + (r(seed + 4) - .5) * l + Math.cos(u * 2 + i), rx: .9 * Math.sin(u * 3.1 + i), ry: u * 1.5 + i, rz: .9 * Math.cos(u * 2.7 + 2 * i), s }); });
  const burst = (T, u, n, [x, y, z], v, { up = 1, s = .8, seed = 0 } = {}) => { if (u < 0) return; T.each(n, (i, r) => { const a = r(seed + 1) * 2 * PI, q = v * (.3 + .7 * r(seed + 2)), k = (1 - Math.exp(-2 * u)) / 2; bill(T, { x: x + Math.cos(a) * q * k, y: Math.max(.15, y + up * v * (.4 + .6 * r(seed + 3)) * k - 2.2 * u * u), z: z - Math.abs(Math.sin(a)) * q * k, rx: u * 4 + i, ry: u * 3 * r(4) + i, rz: u * 3, s }); }); };
  const floor = (T, n, { x = 0, z = 0, w = 24, l = 40, seed = 50 } = {}) => T.each(n, (i, r) => bill(T, { x: x + (r(seed) - .5) * w, y: .06, z: z + (r(seed + 1) - .5) * l, ry: r(seed + 2) * 6, s: .9 }));
  const row = (clip, list, o = {}) => list.map(([who, x, z, ry = 0], i) => ({ who, x, z, ry, y: Math.abs(x) > 13 ? .35 : 0, clip, offset: rand(i * 3 + 1), ...o }));
  const CROWD = [['max', -6.6, 2, .1], ['dana', -3.2, .2], ['leo', .4, 1.2], ['ivy', 3.8, .2], ['bob', 7, 2, -.1], ['grant', -8.4, -3.4, .1], ['ruby', -4.9, -3.6], ['cab', -1.4, -3], ['gus', 2.2, -3.2], ['max', 5.6, -3.4], ['dana', 9, -3.6], ['leo', -7, -7], ['ivy', -3, -6.8], ['bob', 1, -7], ['ruby', 4.6, -6.8], ['grant', 8.2, -7.2]];
  const crowd = (clip, z = 0, o) => row(clip, CROWD.map(([w, x, q, r]) => [w, x, z + q, r]), o);
  const shout = (rate = 1) => [[0, 'Huss', rate]];

  const close = (who, n, x, side, fov = 42) => ({ at: at('huss', n), size: 24, ahead: .4, shake: u => .22 * Math.exp(-9 * Math.max(0, u - .1)), cam: [[0, [x + side * 2.2, 4.6, 27.4], [x + side * -.1, 4.9, 20], fov + 6], [1, [x + side * 1.8, 4.5, 26.4], [x, 5.0, 20], fov + 2]],
    people: [{ who, x, z: 20, ry: side * .18, clip: shout(1.15), offset: .2 }, ...row('Cheer', [['grant', x - 4.4, 11], ['cab', x + 4.2, 10], ['dana', x - 1.4, 7], ['bob', x + 7.4, 4], ['max', x - 8, 5]])],
    fx: (u, T) => { FACE(x, 4.8, 20); T.word('p' + n, '+$1', x + side * .2, 5.9, 20, .68, GREEN, u - .06, .75); COIN(T, u - .05, 16, [x, 4.6, 19], 9); burst(T, u - .05, 5, [x, 4.8, 19], 7, { seed: n }); } });
  const plus = (T, u, n, [x, y, z], every, str, color, size, spread = 1.5, t0 = 0, key = str) => T.each(n, (i, r) => { const q = u - t0 - i * every; if (q > 0 && q < 1.1) T.word(key + size + '_' + i, str, x + ((i * 2) % 3 - 1) * spread + (r(1) - .5) * .5, y + (r(2) - .5) * .7 + q * .9, z - .5 * (i % 3), size, color, q, .7); });

  const SHOP = [23, 131.5];                               // in front of DONUTS
  d.shots([
    { at: 0, size: 72, cam: [[0, [15, 48, 84], [0, 14, -40], 50], [.5, [7, 30, 40], [0, 18, -50], 52], [1, [1, 17, 2], [0, 32, -68], 46]], shake: u => .12 * Math.exp(-7 * Math.abs(u - PAYS - .16)),
      people: [...crowd('Cheer', 4), ...row('Walk', [['milo', -18, 20, PI], ['mayor', 18, 24, PI], ['gus', 17, 6]])], fx: (u, T) => { if (u > PAYS + .1) rain(T, u, 90, { z: -10, l: 60 }); } },
    close('ruby', 2, 0, 1), close('leo', 3, -1, -1), close('bob', 4, 1, 1),
    // grandpa
    { at: at('grandpa'), size: 30, ahead: .5, shake: () => .05, cam: [[0, [-2.6, 4.2, 23], [0, 4.2, 12], 46], [1, [-1.4, 4.4, 21.4], [0, 4.6, 12], 44]],
      people: [{ who: 'gus', z: 13, clip: shout(2.2) }, ...row('Cheer', [['ivy', -6, 4], ['max', 6.4, 3], ['dana', 2.6, 0]])],
      fx: (u, T) => { const k = smooth(u, 0, 1.4); [[-3.3, 12.2], [3.4, 12], [-.3, 8.6]].forEach(([x, z], i) => T.use('CashHeap', { x, z, ry: i, s: .25 + 1.15 * k })); FACE(0, 4.8, 13); plus(T, u, 9, [0, 6.0, 12.4], .2, '+$1', GREEN, .5); rain(T, u, 24, { z: 12, w: 12, l: 8, h: 12 }); COIN(T, u % .5, 10, [0, 4.5, 12], 8); } },
    { at: at('and'), size: 44, ahead: .5, cam: [[0, [8, 3.4, 145], [26, 7.6, 130.5], 54], [1, [9.4, 3.8, 142.6], [26, 8.0, 130.8], 50]],
      people: [{ who: 'gus', x: SHOP[0], y: 3.15, z: SHOP[1], ry: -PI / 2 + .45, clip: 'Proud' }, { who: 'ivy', x: 18.4, y: .35, z: 126, ry: .9, clip: 'Cheer' }, { who: 'max', x: 21, y: .35, z: 138.5, ry: 2.6, clip: 'Cheer', offset: .4 }],
      fx: (u, T) => { FACE(SHOP[0], 7.8, SHOP[1]); T.use('CashPile', { x: SHOP[0], y: .35, z: SHOP[1] }); rain(T, u, 70, { x: 22, z: 133, w: 20, l: 20, h: 18 }); } },
    // taxi
    { at: at('the', 2), size: 40, ahead: .5, cam: [[0, [6.5, 3.4, 27], [.2, 3.6, 9], 52], [1, [4, 3.2, 26.5], [.2, 4.2, 9], 52]], shake: u => { const q = u - (at('turned') - at('the', 2)); return q > 0 ? .5 * Math.exp(-6 * q) : .04; },
      people: [{ who: 'cab', x: 3.4, z: 12.5, ry: .15, clip: [[0, 'Huss', 2.6], [at('turned') - at('the', 2) + .1, 'Cheer', 1, .12]] }],
      fx: (u, T) => { const q = u - (at('turned') - at('the', 2)); FACE(3.4, 4.8, 12.5); plus(T, u, 9, [3.0, 6.2, 12], .2, '+$1', GREEN, .5, 1.2); const s = q < 0 ? 1 + .012 * Math.sin(u * 60) : 1 + .35 * Math.exp(-5 * q) * Math.cos(16 * q); T.use(q < 0 ? 'Taxi' : 'GoldTaxi', { x: -2.6, z: 7.5, y: q > 0 ? Math.max(0, 9 * q - 18 * q * q) : 0, ry: .62 + (q > 0 ? 2 * PI * smooth(q, 0, .55) : 0), s, tint: '#ffc81f' });
        if (q > 0) { T.ring(-2.6, 3, 8, 15 * (1 - Math.exp(-5 * q)), '#ffe98a', 1 - 2 * q); T.each(50, (i, r) => { const a = r(1) * 6.3, v = 15 * (.4 + .6 * r(2)) * (1 - Math.exp(-3 * q)) / 3; T.glow(-2.6 + Math.cos(a) * v * 2, 3 + v * 1.6 * r(3), 8 + Math.sin(a) * v * 2, .22 * Math.max(0, 1 - q * 1.1), '#ffd23a', 2); }); T.light(0, -1, 8, 14, '#ffd870', 420); COIN(T, q, 30, [-2.6, 4, 8], 12); } } },
    // me
    { at: at('but'), size: 34, ahead: .5, cam: [[0, [2.4, 3.6, 30], [0, 3.6, 18], 46], [1, [1.5, 3.7, 27.6], [0, 3.8, 18], 42]],
      people: [{ who: 'milo', z: 18, clip: 'Sad' }, ...crowd('Cheer', 2)], fx: (u, T) => { FACE(0, 4.8, 18); rain(T, u, 70, { z: -2, l: 18, w: 24, h: 20 }); floor(T, 20, { z: 0, l: 14 }); } },
    { at: at('because'), size: 24, ahead: .4, cam: [[0, [-2.6, 4.3, 25], [.1, 4.2, 18], 42], [1, [-1.8, 4.5, 23.8], [.1, 4.4, 18], 38]],
      people: [{ who: 'milo', z: 18, clip: 'Shy' }, ...crowd(shout(1.6), 2)], fx: (u, T) => { plus(T, u, 8, [0, 6.3, 8], .22, '+$1', GREEN, .75, 2.4); } },
    // mayor
    { at: at('then'), size: 34, ahead: .5, shake: () => .04, cam: [[0, [3.2, 3.0, -15], [0, 5.3, -28], 50], [1, [1.8, 3.2, -17.4], [0, 5.6, -28], 46]],
      people: [{ who: 'mayor', y: 1.6, z: -29.6, clip: shout(2.8) }, ...row('Cheer', [['grant', -5.6, -32], ['dana', 5.6, -32], ['bob', -9, -34], ['ivy', 9, -34]])],
      fx: (u, T) => { FACE(0, 6.4, -29.6); T.chunk(0, .8, -29, [12, 1.6, 7], '#b9794a', [0, 0, 0]); T.use('Podium', { y: 1.6, z: -27.4, s: .92 }); plus(T, u, 12, [0, 8.0, -29.6], .16, '+$1', GREEN, .5, 1.5); COIN(T, u % .45, 14, [0, 6, -28], 9); } },
    { at: at('and', 2), size: 62, ahead: .5, cam: [[0, [-3, 2.6, 25], [0, 11, -8], 64], [1, [2, 4.2, 22], [0, 9, -10], 62]],
      people: [...crowd('Reach', 6), ...row('Cheer', [['mayor', 0, 12.4, .1], ['cab', -11, 10, .3], ['gus', 11, 9, -.3]])], fx: (u, T) => { FACE(0, 4.8, 12.4); rain(T, u, 200, { z: 2, l: 44, w: 30, h: 28, v: 9, s: 1.15 }); COIN(T, (u + .2) % 1.2, 40, [0, 12, 4], 9); } },
    { at: at('but', 2), size: 50, ahead: .5, shake: u => .25 * Math.exp(-5 * Math.abs(u - .9)), cam: [[0, [5, 4, 2], [0, 8.6, -26], 62], [1, [2.4, 3.8, -3], [0, 8.2, -26], 60]],
      people: [{ who: 'grant', x: -1.9, z: -14.6, y: 0, clip: [[0, 'Panic', 1]] }, ...row('Reach', [['max', 4.6, -12.5, 2.7], ['ruby', -7.6, -11, -2.6], ['cab', 8.2, -14.4, 2.3]])],
      fx: (u, T) => { T.use('Bank', { z: -27 }); T.word('zero', '$0', 2.0, 7.6, -18, 1.9, RED, u - .75, 0); T.each(5, (i, r) => { const q = u * 2 + i; T.puff(Math.sin(q) * 2.5 + 1, 6.4 + .7 * Math.sin(q * 2.3), -17.8 + Math.cos(q), .13, '#4b5160'); }); } },
    // the rule flips
    { at: at('so', 2), size: 60, ahead: .6, shake: u => { const q = u - (COSTS - at('so', 2)) - .16; return q > 0 ? .9 * Math.exp(-6 * q) : 0; }, cam: [[0, [-9, 24, -26], [0, 33, -68], 52], [.7, [-3, 25, -24], [0, 33.4, -68], 50], [1, [0, 26, -26], [0, 33, -68], 50]],
      fx: (u, T) => { const q = u - (COSTS - at('so', 2)) - .16; if (q > 0) { T.ring(0, 31, -64, 26 * (1 - Math.exp(-4 * q)), '#ff6a5a', 1 - 1.6 * q); burst(T, q, 50, [0, 30, -62], 26, { s: 1.2 }); } } },
    { at: at('and', 3), size: 44, ahead: .5, shake: () => .06, cam: [[0, [-5, 3.4, 19], [0, 6, 0], 56], [1, [4.5, 3.6, 18], [0, 6.6, 0], 54]],
      people: crowd([[0, 'Huss', 1.9]], 2), fx: (u, T) => { FACE(.4, 4.8, 3.2); plus(T, u, 16, [0, 6.9, 2], .13, '-$1', RED, .85, 2.9); rain(T, u, 130, { up: -1, z: 0, l: 18, w: 22, h: 24, v: 13 }); } },
    { at: at('ten'), size: 52, ahead: .5, cam: [[0, [6, 3.4, 23], [0, 4.0, 2], 52], [1, [-4, 3.0, 21], [0, 4.2, 2], 50]], look: { saturation: .72, exposure: .78 },
      people: [...crowd('Sad', 2), ...row('Sad', [['mayor', -1.5, 8.4, .1], ['gus', 11, 6.6, -.3]])], fx: (u, T) => { T.use('Bill', { x: -10 + 7 * u, y: 1.2 + .8 * Math.abs(Math.sin(u * 4)), z: 12, rx: u * 3, ry: u * 2, rz: u * 4, s: 1 }); T.each(14, (i, r) => T.puff(-14 + (r(1) * 28 + 5 * u) % 28, .1 + .2 * r(2), 9 + 3 * r(3), .1 + .12 * r(4), '#cfc3b0')); } },
    // rich
    { at: at('except'), size: 30, ahead: .45, cam: [[0, [1.8, 3.2, 27.4], [0, 4.0, 17], 46], [1, [1.0, 3.2, 25], [0, 4.5, 17], 42]], people: [{ who: 'milo', z: 17, clip: 'Proud' }, ...crowd('Sad', 1)], fx: () => {} },
    { at: at('so', 3), size: 46, ahead: .5, cam: [[0, [-5, 1.8, 25], [0, 6.4, 8], 56], [1, [-1.5, 1.6, 21], [0, 7.6, 8], 54]],
      people: [{ who: 'rich', y: 2.85, z: 8, clip: 'Proud' }, ...row('Reach', [['gus', -7, 13, 2.2], ['cab', 7.2, 13, -2.2], ['mayor', -10, 9, 1.7], ['dana', 10, 9, -1.7]])],
      fx: (u, T) => { FACE(0, 7.6, 8); T.use('CashPile', { z: 8 }); T.use('CashHeap', { x: -6.2, z: 4, s: 1.5 }); T.use('CashHeap', { x: 6.2, z: 4, s: 1.5, ry: 2 }); T.use('GoldTaxi', { x: -8, z: -3, ry: .6 }); T.use('GoldTaxi', { x: 8, z: -3, ry: -.6 }); rain(T, u, 90, { z: 6, l: 20, w: 26, h: 22 }); T.each(16, (i) => { const a = i / 16 * 2 * PI + u * .4; T.chunk(Math.cos(a) * 16, 8 + Math.sin(a) * 16, -8, [24, 1.2, .1], i % 2 ? '#ffd23a' : '#fff0a8', [0, 0, a], .9); }); } },
    { at: at('so', 4), size: 56, ahead: .5, shake: u => u > .35 ? .7 * Math.exp(-5 * (u - .35)) : 0, cam: [[0, [5, 2.2, 32], [0, 8, 2], 54], [1, [2.5, 2.0, 27], [0, 9, 2], 54]],
      people: [{ who: 'rich', z: 12, x: -.4, clip: [[0, 'Cheer', 1]] }, ...row('Cheer', [['ruby', -8.4, 8, .5], ['leo', 8.4, 8, -.5], ['bob', -10.4, 4, .5], ['ivy', 10.6, 4, -.5]])],
      fx: (u, T) => { const q = u - .35; T.use('GiantPizza', { z: 1, rx: -.12, y: q < 0 ? 46 * (1 - (u / .35) ** 2) : 1.6 * Math.abs(Math.sin(q * 9)) * Math.exp(-4 * q) }); if (q > 0) T.each(30, (i, r) => { const a = r(1) * 6.3, v = 9 * (1 - Math.exp(-3 * q)); T.puff(Math.cos(a) * (5 + v), .6 + r(2) * 2, 2 + Math.sin(a) * (3 + v * .6), 1.3 * r(3) * Math.max(0, 1 - q), '#fff8ec'); }); } },
    { at: at('took'), size: 22, ahead: .4, cam: [[0, [1.9, 4.7, 21.5], [0, 4.5, 12], 40], [1, [1.1, 4.7, 19.6], [0, 4.6, 12], 36]],
      people: [{ who: 'rich', z: 12, clip: [[0, 'Bite', 1.1], [at('and', 4) - at('took'), 'Idle', 1, .15]], offset: .1, hold: { name: 'Slice', s: .85, rot: [.5, .5, .2], lift: [.7, -.35, .5], move: u => ({ show: u < at('and', 4) - at('took') + .1 }) } }], fx: (u, T) => { T.use('GiantPizza', { z: 1, rx: -.12 }); } },
    { at: at('huss', 7), size: 24, ahead: .4, shake: u => .35 * Math.exp(-6 * Math.max(0, u - .1)), cam: [[0, [.9, 4.5, 20.4], [0, 4.8, 12], 46], [1, [.6, 4.4, 20], [0, 5.3, 12], 50]],
      people: [{ who: 'rich', z: 12, clip: shout(1.0), offset: .2 }], fx: (u, T) => { T.use('GiantPizza', { z: 1, rx: -.12 }); FACE(0, 4.8, 12); T.word('last', '-$1', 0, 5.9, 12, .95, RED, u - .12, .8); burst(T, u - .1, 26, [0, 4.8, 11], 10); } },
    { at: at('oh'), size: 30, ahead: .45, shake: u => .06, cam: [[0, [.4, 4.2, 23.5], [0, 4.7, 12], 48], [.35, [.2, 4.6, 18.8], [0, 4.9, 12], 40], [1, [0, 4.7, 18], [0, 5.0, 12], 38]],
      people: [{ who: 'rich', z: 12, clip: 'Panic' }], fx: (u, T) => { T.use('GiantPizza', { z: 1, rx: -.12 }); FACE(0, 4.8, 12); rain(T, u, 90, { up: -1, z: 9, l: 9, w: 14, h: 20, v: 14 }); plus(T, u, 9, [0, 5.9, 11.4], .18, '-$1', RED, .48, 1.2); } },
  ]);
  const { update } = d; d.update = t => { face = null; sign(t); update(t); };
  const pm = new THREE.PMREMGenerator(renderer), env = new THREE.Scene(); env.add(town.sky.clone());
  env.add(new THREE.Mesh(new THREE.CircleGeometry(1300, 32).rotateX(-PI / 2).translate(0, -12, 0), new THREE.MeshBasicMaterial({ color: 0xa9a294 })));
  d.scene.environment = pm.fromScene(env, 0, .1, 2000).texture; d.scene.environmentIntensity = .32;
  return d;
}
