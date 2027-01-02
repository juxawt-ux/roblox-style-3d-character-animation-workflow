// Short: every huss pays a dollar, the boy who husses most is the richest, the money
// floods the town, and he saves it by hussing backwards (about 48 seconds).
import * as THREE from 'three';
import { createTown } from './town.js';
import { loadFont, text, panel, flipCard } from './signs.js';
import { createDirector, smooth, rand } from './director.js';
import { look as base } from './hammer.js';
import { createRooms, moods } from './dungeon-rooms.js';
import { createSea, H } from './sea.js';
import { oldTown, dusk } from './oldtown.js';

export const words = await (await fetch('./flood.words.json')).json();
export const DURATION = Math.ceil((words.at(-1).end + 1.4) * 30) / 30, look = { ...base, ...dusk };
const clean = s => s.toLowerCase().replace(/[^a-z']/g, '');
const at = (w, n = 1) => { const hit = words.filter(x => clean(x.text) === w)[n - 1]; if (!hit) throw new Error('Not in the script: ' + w); return hit.start - .04; };
const list = words.map(w => clean(w.text));
const on = (s, k = 0) => { const q = s.split(' '), i = list.findIndex((_, i) => q.every((w, j) => list[i + j] === w)); if (i < 0) throw new Error('Not in the script: ' + s); return words[i + k].start - .04; };
const PI = Math.PI, GREEN = '#3ddc5a', RED = '#ff3b2f';

export async function createShot(aspect, renderer) {
  const town = await createTown({ packs: ['dungeon', 'flood', 'oldtown'], layout: oldTown }); await loadFont();
  const folk = ['max', 'dana', 'ruby', 'leo', 'ivy', 'bob', 'grant'];
  const d = await createDirector({ town, aspect, renderer, duration: DURATION, cast: [...folk, 'milo', 'rich', 'gus', 'mayor', 'cab'] });
  for (const [n, k] of [['Bill', 620], ['Coin', 70], ['CashPile', 3], ['CashHeap', 6], ['Podium', 1], ['Bed', 1], ['Breakfast', 1], ['DonutRing', 1], ['Balcony', 1], ['Sedan', 4], ['Taxi', 1], ['GoldTaxi', 2]]) d.prop(n, k);
  ['#ff5b9c', '#4fa8ff', '#ff9a2e', '#7bd24e'].forEach((c, i) => { d.props.Sedan[i].tint = c; }); d.props.Taxi.forEach(h => { h.tint = '#ffc81f'; });
  town.finish(); const rooms = createRooms(town), sea = createSea(d.scene);
  const board = panel(31, 17, .9, '#232a3d', '#f2b21c', 1.2); board.position.set(0, 34, -78 + 10.2);
  const head = text('1 HUSS =', 4.2, '#ffffff', { glow: .3 }); head.position.set(0, 4.4, board.userData.front); board.add(head);
  const cards = [flipCard(20, 8, ['$0', '#4a5068', '#ffffff'], ['+$1', '#27b04a', '#ffffff']), flipCard(20, 8, ['+$1', '#27b04a', '#ffffff'], ['-$1', '#e8352b', '#ffffff'])];
  cards.forEach(c => { c.position.set(0, -3, 1.9); board.add(c); }); d.scene.add(board);
  d.onCull = s => { rooms.show(s.room, [board]); if (!s.room) board.visible = !s.rank && !s.clear; for (const b of town.balloons) b.s = s.room || s.night ? 0 : 1.1; };
  const PAYS = at('pays'), COSTS = on('minus one dollar');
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
  const rain = (T, u, n, { x = 0, z = 0, w = 26, l = 50, h = 26, y0 = 0, up = 1, v = 6, s = 1, seed = 0 } = {}) => T.each(n, (i, r) => { const k = ((r(seed + 1) + u * v * (.7 + .6 * r(2)) / h) % 1 + 1) % 1, y = up > 0 ? h * (1 - k) : h * k; bill(T, { x: x + (r(seed + 3) - .5) * w + 1.3 * Math.sin(u * 2.3 + i), y: y0 + y + .1, z: z + (r(seed + 4) - .5) * l + Math.cos(u * 2 + i), rx: .9 * Math.sin(u * 3.1 + i), ry: u * 1.5 + i, rz: .9 * Math.cos(u * 2.7 + 2 * i), s }); });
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


  // ---- the flood ----
  const home = { room: 'Home', night: 1, look: moods.Home }, BY = 45.5;
  const R = (word, c, t = .1, o = {}) => ({ word, colors: [c].flat(), t, fit: Math.min(.92, 4.6 / word.length), y: .7, ...o });
  const balcony = T => T.use('Balcony', { y: BY, z: -65.2 });
  const swim = (c, who, x, z, dip = 2.9) => ({ who, x, z, clip: 'Swim', offset: rand(x + z), ry: -x * .03, move: u => ({ y: H(c, x, z, u) - dip, rx: .1 * Math.sin(u * 2.1 + x), rz: .1 * Math.sin(u * 1.7 + z) }) });
  // loose notes riding on the surface
  const afloat = (T, c, u, n, { x = 0, z = 0, w = 30, l = 40, s = 1, toss = 0, avoid, seed = 20 } = {}) => T.each(n, (i, r) => { const px = x + (r(seed) - .5) * w, pz = z + (r(seed + 1) - .5) * l; if (avoid && Math.hypot(px - avoid[0], pz - avoid[1]) < avoid[2]) return;
    const y = H(c, px, pz, u); if (y < .1) return; const e = .8, hop = toss * Math.abs(Math.sin(u * 7 + i)) * 2; bill(T, { x: px, y: y + .12 + .25 * r(seed + 4) + hop, z: pz, rx: Math.atan((H(c, px, pz + e, u) - y) / -e) * .8 + .5 * (r(seed + 2) - .5) + hop * Math.sin(u * 9 + i), rz: Math.atan((H(c, px + e, pz, u) - y) / e) * .8 + .5 * (r(seed + 3) - .5), ry: r(seed + 5) * 6.3 + .2 * Math.sin(u + i), s }); });
  // notes thrown off the crest of a rolling wave
  const spray = (T, c, u, n) => T.each(n, (i, r) => { const k = (u * 1.7 + r(1)) % 1, f = c.front(u) - 5, x = (r(2) - .5) * 30; bill(T, { x: x + (r(3) - .5) * 6 * k, y: H(c, x, f, u) + 9 * k * (1 + r(4)) - 13 * k * k, z: f + 9 * k, rx: u * 8 + i, ry: i, rz: u * 6 + i, s: 1.1 }); });
  const confetti = (T, u, n) => T.each(n, (i, r) => { const q = u + r(1) * 3; T.chunk((r(3) - .5) * 28 + Math.sin(q * 2 + i), 19 - (q * (3.2 + 2 * r(2))) % 19, 6 + (r(4) - .5) * 26, [.3, .03, .2], ['#ffd02e', '#ff5b9c', '#4fd1ff', '#8be04a', '#ffffff'][i % 5], [q * 3 + i, q * 2, q * 4]); });
  // a shout that runs in reverse: rings and sparks rush in instead of out
  const inhale = (T, q, [x, y, z], color) => { if (q < 0) return; for (let k = 0; k < 3; k++) { const p = (q * 1.6 + k / 3) % 1; T.ring(x, y, z - 1.5, 11 * (1 - p) + .5, color, p * (1 - p) * 3); } T.each(40, (i, r) => { const p = (q * 1.8 + r(1)) % 1, a = r(2) * 6.3 + p * 2, l = 11 * (1 - p) ** 1.4; T.glow(x + Math.cos(a) * l, y + Math.sin(a) * l * .9, z - 1 + 2 * r(3), .2 * Math.min(1, p * 4), color, 1.6); }); };
  const ssuh = (t, cam, n, size) => ({ at: t, clear: 1, size: 40, ahead: .5, shake: u => .3 * Math.exp(-7 * u), cam, people: [{ who: 'milo', s: 1.3, y: BY, z: -62.2, clip: shout(-1.3), offset: .85 }],
    fx: (u, T) => { balcony(T); FACE(0, BY + 6, -62); inhale(T, u + .1, [0, BY + 4.6, -61], '#c77bff'); T.word('m' + n, '-$1', 0, BY + 8.0, -61, size, RED, u - .04, 1.2); T.each(26 + 12 * n, (i, r) => { const k = Math.max(0, u - .25 * r(1)), a = r(2) * 6.3; if (k > 0) bill(T, { x: Math.cos(a) * (1.8 + 2.2 * r(3)), y: BY + 2 + 34 * k * k + 9 * k, z: -62.8 - 1.8 * r(4), rx: k * 9 + i, ry: i, rz: k * 7, s: .9 }); }); } });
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
      people: [{ who: 'gus', x: SHOP[0], y: 2.3, z: SHOP[1] + 2.2, ry: -PI / 2 + .45, clip: 'Proud' }, { who: 'ivy', x: 18.4, y: .35, z: 126, ry: .9, clip: 'Cheer' }, { who: 'max', x: 21, y: .35, z: 138.5, ry: 2.6, clip: 'Cheer', offset: .4 }],
      fx: (u, T) => { FACE(SHOP[0], 7, SHOP[1] + 2.2); T.use('CashHeap', { x: SHOP[0], y: .35, z: SHOP[1] + 2.2, s: 1.45 }); T.use('CashHeap', { x: SHOP[0] + 1, y: .35, z: SHOP[1] - 4, s: 1.3, ry: 2 }); rain(T, u, 70, { x: 22, z: 133, w: 20, l: 20, h: 18 }); } },
    // taxi
    { at: at('the', 2), size: 40, ahead: .5, cam: [[0, [6.5, 3.4, 27], [.2, 3.6, 9], 52], [1, [4, 3.2, 26.5], [.2, 4.2, 9], 52]], shake: u => { const q = u - (at('turned') - at('the', 2)); return q > 0 ? .5 * Math.exp(-6 * q) : .04; },
      people: [{ who: 'cab', x: 3.4, z: 12.5, ry: .15, clip: [[0, 'Huss', 2.6], [at('turned') - at('the', 2) + .1, 'Cheer', 1, .12]] }],
      fx: (u, T) => { const q = u - (at('turned') - at('the', 2)); FACE(3.4, 4.8, 12.5); plus(T, u, 9, [3.0, 6.2, 12], .2, '+$1', GREEN, .5, 1.2); const s = q < 0 ? 1 + .012 * Math.sin(u * 60) : 1 + .35 * Math.exp(-5 * q) * Math.cos(16 * q); T.use(q < 0 ? 'Taxi' : 'GoldTaxi', { x: -2.6, z: 7.5, y: q > 0 ? Math.max(0, 9 * q - 18 * q * q) : 0, ry: .62 + (q > 0 ? 2 * PI * smooth(q, 0, .55) : 0), s, tint: '#ffc81f' });
        if (q > 0) { T.ring(-2.6, 3, 8, 15 * (1 - Math.exp(-5 * q)), '#ffe98a', 1 - 2 * q); T.each(50, (i, r) => { const a = r(1) * 6.3, v = 15 * (.4 + .6 * r(2)) * (1 - Math.exp(-3 * q)) / 3; T.glow(-2.6 + Math.cos(a) * v * 2, 3 + v * 1.6 * r(3), 8 + Math.sin(a) * v * 2, .22 * Math.max(0, 1 - q * 1.1), '#ffd23a', 2); }); T.light(0, -1, 8, 14, '#ffd870', 420); COIN(T, q, 30, [-2.6, 4, 8], 12); } } },
    // ---------- the boy ----------
    { at: on('but nobody'), size: 34, ahead: .5, shake: () => .06, cam: [[0, [-3.4, 2.4, 27], [0, 4.4, 14], 50], [1, [-1.4, 2.6, 24], [0, 5.0, 14], 48]],
      people: [{ who: 'milo', z: 16, s: 1.05, clip: shout(3.2) }, ...crowd(shout(1.4), 2)],
      fx: (u, T) => { FACE(0, 5, 16); const k = smooth(u, 0, 1.4); [[-4, 14], [4.1, 14], [-.4, 11]].forEach(([x, z], i) => T.use('CashHeap', { x, z, ry: i, s: .2 + 1.3 * k })); plus(T, u, 18, [0, 6.6, 15], .09, '+$1', GREEN, .62, 1.9); COIN(T, u % .4, 16, [0, 5, 15], 10); COIN(T, (u + .2) % .4, 16, [0, 5, 15], 10, { seed: 5 }); rain(T, u, 50, { z: 6, l: 20, w: 22, h: 18 }); } },
    { at: on('i hussed at'), ...home, size: 24, ahead: .6, look: { ...moods.Home, sunColor: 0xfff0d0, sun: 2.3, exposure: 1.12, skyLight: 0xaac4ff }, cam: [[0, [3.6, 6.8, 11.6], [-3.6, 4.5, -.6], 46], [1, [2.2, 6.4, 10], [-3.7, 4.7, -.8], 44]],
      people: [{ who: 'milo', x: -4, z: -2.6, ry: .35, clip: shout(2.2) }],
      fx: (u, T) => { FACE(-4, 4.8, -2.6); T.use('Breakfast', { x: -3.4, z: 1.2, ry: .2 }); plus(T, u, 9, [-4, 6.5, -2.4], .13, '+$1', GREEN, .6, 1.5); COIN(T, u % .5, 12, [-4, 4.6, -1.6], 7); floor(T, 26, { x: -3, z: 2, w: 18, l: 12 }); T.light(0, 0, 9, 9, '#ffe2b0', 420); } },
    { at: on('i hussed in'), ...home, size: 26, ahead: .6, cam: [[0, [5.4, 12.5, 14], [1.4, 4.6, -1], 50], [1, [3.8, 11, 13], [1.8, 5.2, -.6], 48]],
      people: [{ who: 'milo', x: 2.3, y: 3.3, z: 3.2, rx: -PI / 2 + .16, asleep: true, clip: shout(1.7) }],
      fx: (u, T) => { T.use('Bed', { x: 2.3, z: 1.2, s: 1.05 }); [[-4.2, 2], [7.6, 4.5], [-3, -4.6]].forEach(([x, z], i) => T.use('CashHeap', { x, z, ry: i, s: 1.2 })); plus(T, u, 8, [1.6, 7.0, -1.2], .17, '+$1', GREEN, .7, 1.7); COIN(T, u % .6, 12, [2.3, 5.2, -.8], 7); rain(T, u, 30, { x: 2, z: 0, w: 20, l: 14, h: 14 }); T.light(0, -2, 8, 8, '#ffd0a8', 260); } },
    { at: on('i was the biggest'), clear: 1, size: 46, ahead: .5, rank: R('RICHEST', ['#ffd23a', '#ffe98a'], on('i was the biggest', 3) - on('i was the biggest')), cam: [[0, [-5, 1.8, 26], [0, 7.4, 8], 58], [1, [-1.5, 1.6, 23], [0, 8.2, 8], 56]],
      people: [{ who: 'rich', y: 2.85, z: 8, clip: 'Proud' }, ...row('Cheer', [['gus', -7.4, 13, .5], ['cab', 7.6, 13, -.5], ['mayor', -10.4, 9, .4], ['dana', 10.4, 9, -.4]])],
      fx: (u, T) => { FACE(0, 7.6, 8); T.use('CashPile', { z: 8 }); T.use('CashHeap', { x: -6.2, z: 4, s: 1.5 }); T.use('CashHeap', { x: 6.2, z: 4, s: 1.5, ry: 2 }); T.use('GoldTaxi', { x: -8, z: -3, ry: .6 }); T.use('GoldTaxi', { x: 8, z: -3, ry: -.6 }); rain(T, u, 90, { z: 6, l: 20, w: 26, h: 22 }); T.each(16, i => { const a = i / 16 * 2 * PI + u * .4; T.chunk(Math.cos(a) * 16, 8 + Math.sin(a) * 16, -8, [24, 1.2, .1], i % 2 ? '#ffd23a' : '#fff0a8', [0, 0, a], .9); }); } },
    // ---------- the others huss along ----------
    close('dana', 5, 0, 1), close('mayor', 6, -1, -1),
    { at: at('huss', 7), size: 60, ahead: .5, shake: u => .5 * Math.exp(-6 * Math.max(0, u - .1)) + .05, cam: [[0, [7, 15, 34], [0, 5, -2], 54], [1, [4, 12, 29], [0, 6, -2], 54]],
      people: [...crowd(shout(1.5), 6), { who: 'rich', z: 15, s: 1.05, clip: shout(3) }], fx: (u, T) => { FACE(0, 5, 15); plus(T, u, 20, [0, 7.5, 5], .03, '+$1', GREEN, 1.0, 3.6); burst(T, u - .05, 130, [0, 5, 2], 26, { s: 1.1 }); rain(T, u, 110, { z: 0, l: 34, w: 28, h: 24, v: 8 }); } },
    // ---------- the flood ----------
    (() => { const t = on('but the money'), q = on('but the money', 3) - t, c = { level: u => 1.7 * smooth(u, .1, 1.6), amp: .25 }; return { at: t, clear: 1, size: 44, ahead: .5, cam: [[0, [-3.4, 3.4, 29], [0, 6.0, 8], 56], [1, [-1.6, 3.8, 26], [0, 6.2, 10], 54]],
      people: [{ who: 'rich', z: 15, clip: [[0, 'Cheer', 1], [q, 'Panic', 1, .15]] }, ...crowd([[0, 'Cheer', 1], [q + .1, 'Panic', 1, .15]], 2)], fx: (u, T) => { FACE(0, 4.8, 15); sea.set(c, u, 0, 6); afloat(T, c, u, 130, { z: 10, w: 22, l: 24 }); rain(T, u, 300, { z: 4, l: 40, w: 28, h: 26, v: 11, s: 1.1 }); } }; })(),
    (() => { const t = on('it filled'), c = { level: 9, front: u => -24 + 40 * u, amp: .8 }; return { at: t, clear: 1, size: 60, ahead: .55, shake: () => .16, cam: [[0, [2.4, 4.6, 50], [0, 7.4, 0], 60], [1, [1.4, 5.4, 53], [0, 8.6, 10], 60]],
      people: row('Flee', [['dana', -4.6, 19], ['cab', 2.2, 17], ['leo', 6.6, 20], ['max', -8.6, 16], ['ivy', -.8, 14], ['grant', 9.4, 15]]).map((p, i) => ({ ...p, move: u => ({ z: p.z + 8 + (13 + i % 3) * u }) })),
      fx: (u, T) => { sea.set(c, u, 0, 10); afloat(T, c, u, 240, { z: -6 + 30 * u, w: 30, l: 34, toss: .5 }); rain(T, u, 110, { z: 4, l: 50, w: 30, h: 28, v: 9 }); spray(T, c, u, 90); } }; })(),
    (() => { const t = on('it buried'), c = { level: u => .5 + 4.3 * smooth(u, .1, 1.3), amp: .4 }; return { at: t, clear: 1, size: 40, ahead: .5, shake: () => .06, cam: [[0, [10, 9, 30], [-.6, 2.6, 8], 50], [1, [8, 11.4, 28], [-.6, 4.6, 8], 50]],
      fx: (u, T) => { [['GoldTaxi', -4.8, 12, .3], ['Sedan', 4.4, 9, -.25, '#ff5b9c'], ['Sedan', -4, -3, .1, '#4fa8ff'], ['Sedan', 5, -6, .2, '#ff9a2e'], ['Taxi', 0, -17, .4]].forEach(([n, x, z, ry, tint], i) => T.use(n, { x, z, ry, rz: .05 * Math.sin(u * 9 + i), rx: -.14 * smooth(u, .2, 1) + .03 * Math.sin(u * 8 + i), y: .5 * smooth(u, 0, .5), tint: tint ?? '#ffc81f' })); sea.set(c, u, 0, 6); afloat(T, c, u, 240, { z: 6, w: 26, l: 40 }); rain(T, u, 160, { z: 4, l: 36, w: 28, h: 26, v: 10 }); } }; })(),
    (() => { const t = on('grandpa floated'), c = { level: 8, amp: 1.1 }, X = u => -2.6 + 3.4 * u, ZZ = u => 15 - 5 * u * u; return { at: t, clear: 1, size: 44, ahead: .5, cam: [[0, [-2, 13.4, 30], [-.8, 10.6, 12], 50], [1, [1.2, 14.4, 28], [1.2, 10.6, 8], 50]],
      people: [{ who: 'gus', clip: [[0, 'Swim', 1.2]], move: u => ({ x: X(u), z: ZZ(u), y: H(c, X(u), ZZ(u), u) - 1.9, rz: .14 * Math.sin(u * 4), ry: .3 * Math.sin(u * 2) }) }, ...[['bob', -7.4, 2], ['ruby', 6.8, 1], ['grant', -2, -5]].map(a => swim(c, ...a))],
      fx: (u, T) => { const x = X(u), z = ZZ(u), y = H(c, x, z, u); FACE(x, y + 2.8, z); T.use('DonutRing', { x, z, y: y + .55, rz: .14 * Math.sin(u * 4), ry: u, s: .92 }); sea.set(c, u, 0, 6); afloat(T, c, u, 260, { z: 4, w: 28, l: 44 }); rain(T, u, 80, { z: 0, l: 30, w: 26, h: 20, y0: 9, v: 8 }); } }; })(),
    (() => { const t = on('soon'), c = { level: u => 9 + 3.5 * smooth(u, 0, 2), amp: 1.5 }; return { at: t, clear: 1, size: 90, cam: [[0, [22, 46, 72], [0, 12, -24], 54], [1, [8, 31, 52], [0, 19, -44], 56]],
      people: [['max', -5, 24], ['dana', 4, 20], ['leo', 9, 30], ['ivy', -9, 12], ['bob', 0, 8], ['grant', 7, 4], ['cab', -4, -4], ['mayor', 3, 33], ['ruby', -10, 32], ['max', 10, -12], ['leo', -9, -16]].map(a => swim(c, ...a)),
      fx: (u, T) => { sea.set(c, u, 0, 10); T.use('Taxi', { x: -2, z: 15, y: H(c, -2, 15, u) - 3, rx: -.5, rz: .2 * Math.sin(u * 2), ry: .7, tint: '#ffc81f' }); T.use('Sedan', { x: 7, z: 12, y: H(c, 7, 12, u) - 2.6, rx: .4, rz: .2 * Math.sin(u * 2 + 2), ry: -.6, tint: '#ff5b9c' }); afloat(T, c, u, 330, { z: 8, w: 48, l: 84, s: 1.25 }); rain(T, u, 240, { z: 0, l: 90, w: 60, h: 34, y0: 11, v: 9, s: 1.3 }); } }; })(),
    (() => { const t = on('and most'), c = { level: 8, amp: .7 }; return { at: t, clear: 1, size: 36, ahead: .5, cam: [[0, [2.2, 12.2, 31], [0, 9.8, 18], 46], [1, [1.0, 11.6, 27.6], [0, 10.2, 18], 42]],
      people: [{ ...swim(c, 'milo', 0, 18, 2.2), clip: 'Sad' }, ...[['dana', -5.2, 8], ['cab', 5.4, 7], ['max', -1.9, 4.6], ['ivy', 2.6, 2], ['bob', -8, 2], ['ruby', 8.4, 0]].map(a => ({ ...swim(c, ...a, 2.4), clip: 'Sad' }))],
      fx: (u, T) => { FACE(0, H(c, 0, 18, u) + 2.8, 18); sea.set(c, u, 0, 10); afloat(T, c, u, 260, { z: 10, w: 26, l: 36, avoid: [0, 18, 2.4] }); } }; })(),
    // ---------- the clock tower ----------
    (() => { const t = on('so i climbed'), c = { level: 13, amp: 1.2 }, Y = u => 19 + 17 * u; return { at: t, clear: 1, size: 60, ahead: .8, cam: [[0, [15, 27, -40], [5.4, 24, -68], 54], [1, [13, 37, -40], [4.6, 43, -68], 56]],
      people: [{ who: 'milo', s: 1.45, ry: PI, clip: [[0, 'Climb', 1.25]], move: u => ({ y: Y(u), z: -67.3, x: 7.9 + .15 * Math.sin(u * 9) }) }],
      fx: (u, T) => { balcony(T); sea.set(c, u, 0, -20); afloat(T, c, u, 250, { z: -50, w: 50, l: 44, s: 1.3 }); rain(T, u, 90, { z: -56, l: 30, w: 44, h: 40, y0: 14, v: 6, s: 1.1 }); } }; })(),
    (() => { const t = on('and did something'), c = { level: 13, amp: 1.4 }; return { at: t, clear: 1, size: 120, ahead: .6, cam: [[0, [21, 53, -59], [0, 48.5, -61.4], 54], [1, [22, 55, -58], [0, 47.5, -60.6], 58]],
      people: [{ who: 'milo', s: 1.35, y: BY, z: -63, x: 1, ry: .75, clip: 'Proud' }],
      fx: (u, T) => { balcony(T); sea.set(c, u, 0, 0); afloat(T, c, u, 300, { z: 5, w: 90, l: 130, s: 1.7 }); rain(T, u, 200, { z: -10, l: 90, w: 70, h: 50, y0: 12, v: 7, s: 1.3 }); } }; })(),
    (() => { const t = on('i hussed backwards'), b = on('i hussed backwards', 2) - t; return { at: t, clear: 1, size: 40, ahead: .55, rank: R('BACKWARDS', ['#c77bff', '#ffffff'], b), cam: [[0, [-3.4, 51, -43], [0, 51.0, -62], 50], [1, [-1.6, 50.4, -45.5], [0, 51.4, -62], 48]],
      people: [{ who: 'milo', s: 1.3, y: BY, z: -62.2, clip: [[0, 'Huss', .01], [b + .42, 'Huss', -.4, .1]], offset: .05, move: u => ({ ry: -4 * PI * smooth(u, b - .05, b + .55) }) }],
      fx: (u, T) => { balcony(T); FACE(0, BY + 6, -62); inhale(T, u - b, [0, BY + 4, -61], '#c77bff'); } }; })(),
    ssuh(at('ssuh'), [[0, [2.2, 50.4, -47], [0, 51.2, -62], 44], [1, [1.2, 50.2, -49], [0, 51.4, -62], 42]], 0, 1.05),
    { at: COSTS, size: 60, ahead: .7, shake: u => { const q = u - .16; return q > 0 ? .8 * Math.exp(-6 * q) : 0; }, cam: [[0, [-7, 36, -24], [0, 39.5, -68], 56], [1, [-2, 38, -27], [0, 40, -68], 56]],
      people: [{ who: 'milo', s: 1.3, y: BY, z: -62.2, clip: shout(-1.5) }], fx: (u, T) => { balcony(T); const q = u - .16; if (q > 0) T.ring(0, 31, -64, 26 * Math.exp(-3 * q), '#ff6a5a', 1 - 1.3 * q); rain(T, u, 110, { up: -1, z: -58, l: 16, w: 44, h: 44, y0: 16, v: 16, s: 1.1 }); } },
    ssuh(at('ssuh', 2), [[0, [-5, 49, -49], [-.2, 51.2, -62], 46], [1, [-4.4, 49, -50], [-.2, 51.4, -62], 42]], 1, 1.1),
    ssuh(at('ssuh', 3), [[0, [5, 52.5, -50], [.2, 51.2, -62], 44], [1, [4.4, 52.3, -51], [.2, 51.4, -62], 40]], 2, 1.2),
    ssuh(at('ssuh', 4), [[0, [0, 48.6, -50], [0, 51.4, -62], 50], [1, [0, 48.4, -48], [0, 52, -62], 54]], 3, 1.45),
    (() => { const t = on('every backwards'), a = on('a thousand') - t, m = on('a million') - t, c = { level: 12, amp: 1.5 }; return { at: t, clear: 1, size: 60, ahead: .6, shake: u => .08 + (u > m ? .5 * Math.exp(-4 * (u - m)) : 0), rank: [R('-$1,000', RED, a, { until: m }), R('-$1,000,000', RED, m, { fit: .62 })], cam: [[0, [-7, 50, -38], [0, 51, -62], 54], [.5, [-3, 48.4, -40], [0, 52, -62], 54], [1, [1, 47, -37], [0, 53.4, -62], 58]],
      people: [{ who: 'milo', s: 1.3, y: BY, z: -62.2, clip: shout(-3) }],
      fx: (u, T) => { balcony(T); FACE(0, BY + 6, -62); sea.set(c, u, 0, -30); const k = .4 + .6 * smooth(u, a, m + .3); T.each(Math.round(330 * k), (i, r) => { const p = (r(1) + u * (.35 + .25 * r(2))) % 1, an = r(3) * 2 * PI + u * 2.6 + p * 5, q = 9 + 13 * p + 3 * r(4); bill(T, { x: Math.cos(an) * q, y: 14 + 70 * p, z: -66 + Math.sin(an) * q, rx: u * 4 + i, ry: an, rz: u * 3 + i, s: 1.25 * Math.min(1, p * 8) }); });
        inhale(T, (u * 1.7) % 1, [0, BY + 4, -61], '#ff6a5a'); } }; })(),
    (() => { const t = on('and the money flew'), c = { level: u => 12.5 * (1 - smooth(u, .1, 1.5)) ** 1.2, amp: 1.5 }; return { at: t, clear: 1, size: 90, ahead: .7, shake: () => .1, cam: [[0, [10, 26, 62], [0, 16, -30], 58], [1, [4, 9, 56], [0, 25, -50], 64]],
      people: [['max', -5, 24], ['dana', 4, 20], ['leo', 8, 28], ['ivy', -9, 12], ['bob', 0, 8], ['grant', 7, 4], ['cab', -4, -4]].map(a => { const p = swim(c, ...a); return { ...p, move: u => { const m = p.move(u); return { ...m, y: Math.max(.05, m.y) }; } }; }),
      fx: (u, T) => { sea.set(c, u, 0, 0); balcony(T); T.each(600, (i, r) => { const p = (r(1) + u * (.5 + .3 * r(2))) % 1, h = H(c, 0, 0, u), an = r(3) * 2 * PI + u * 1.6 + p * 4, q = (1 - p) ** 1.5 * 46 * Math.sqrt(r(4)) + 4 + 7 * p; bill(T, { x: Math.cos(an) * q * .6, y: Math.max(0, h) + 75 * p * p + 10 * p, z: -12 + Math.sin(an) * q, rx: u * 4 + i, ry: an, rz: u * 3 + i, s: 1.35 * Math.min(1, p * 9) }); }); } }; })(),
    // ---------- home free ----------
    { at: on('the town was saved'), size: 50, ahead: .5, clear: 1, rank: R('SAVED', ['#7be04a', '#ffe14a', '#4fd1ff'], on('the town was saved', 3) - on('the town was saved')), cam: [[0, [4, 4.4, 30], [0, 6, 4], 58], [1, [2, 4.2, 27], [0, 6.4, 4], 56]],
      people: [...crowd('Cheer', 4), { who: 'gus', x: -3, z: 9.5, y: .1, clip: 'Cheer' }, { who: 'mayor', x: 2.9, z: 12, clip: 'Dance' }], fx: (u, T) => { T.use('DonutRing', { x: -3, z: 9.5, y: 2.5, s: .92, rz: .08 * Math.sin(u * 10) }); confetti(T, u, 130); } },
    (() => { const t = on('i lost'), e = on('i lost', 3) - t; return { at: t, clear: 1, size: 30, ahead: .5, cam: [[0, [2.4, 3.8, 31], [0, 5.2, 18], 48], [1, [1.4, 4.0, 28], [0, 4.6, 18], 44]],
      people: [{ who: 'milo', z: 18, clip: [[0, 'Reach', 1.2], [e + .15, 'Sad', 1, .25]] }], fx: (u, T) => { T.use('Bill', { x: .6 + .7 * Math.sin(u * 3), y: 6.4 + 1.2 * u + 5.5 * Math.max(0, u - .3) ** 1.6, z: 18.6, rx: .6 * Math.sin(u * 5), ry: u * 2, rz: .5 * Math.cos(u * 4), s: .9 }); } }; })(),
    { at: on('but the whole town cheered'), clear: 1, size: 44, ahead: .5, cam: [[0, [-4, 3.6, 31], [0, 7.4, 12], 54], [1, [-1.6, 3.4, 28.5], [0, 7.8, 12], 54]],
      people: [{ who: 'milo', z: 12, clip: 'Cheer', move: u => ({ y: 5.2 + 3.4 * Math.abs(Math.sin(u * 4.2)), rz: .12 * Math.sin(u * 4.2) }) }, ...row('Reach', [['max', -2.3, 12.6, .6], ['leo', 2.3, 12.6, -.6], ['cab', -1.2, 9.6], ['dana', 1.6, 9.4]]), ...crowd('Cheer', 1)], fx: (u, T) => confetti(T, u, 130) },
    { at: on('so i smiled'), clear: 1, size: 26, ahead: .45, cam: [[0, [1.8, 4.8, 27], [0, 4.7, 18], 42], [1, [.9, 4.8, 25], [0, 4.9, 18], 38]],
      people: [{ who: 'milo', z: 18, clip: 'Idle' }, ...row('Cheer', [['grant', -4.6, 10], ['cab', 4.4, 9], ['dana', -1.7, 6], ['bob', 7.4, 4], ['max', -8, 5], ['gus', 2, 4]])], fx: (u, T) => confetti(T, u, 70) },
    { at: at('huss', 9), clear: 1, size: 26, ahead: .45, shake: u => .35 * Math.exp(-6 * Math.max(0, u - .1)), cam: [[0, [.9, 4.6, 26.4], [0, 5.0, 18], 46], [1, [.5, 4.5, 26], [0, 5.3, 18], 50]],
      people: [{ who: 'milo', z: 18, clip: shout(1), offset: .2 }, ...row([[0, 'Cheer', 1], [.3, 'Panic', 1, .08]], [['grant', -4.6, 10], ['cab', 4.4, 9], ['dana', -1.7, 6], ['bob', 7.4, 4], ['max', -8, 5], ['gus', 2, 4]])],
      fx: (u, T) => { FACE(0, 4.8, 18); T.word('last', '+$1', 0, 5.9, 18, .95, GREEN, u - .12, .8); burst(T, u - .1, 30, [0, 4.8, 17], 10); COIN(T, u - .1, 20, [0, 4.6, 17], 9); } },
    (() => { const t = on('oh no'), c = { level: 17, front: u => -26 + 24 * u, amp: 1 }; return { at: t, clear: 1, size: 60, ahead: .45, shake: u => .08 + .14 * u, cam: [[0, [.4, 4.0, 28], [0, 6.2, 12], 50], [1, [0, 3.2, 30], [0, 8.6, 6], 58]],
      people: [{ who: 'milo', z: 18, clip: 'Panic' }, ...row('Flee', [['grant', -5, 8], ['cab', 5, 8], ['dana', -7.6, 4], ['bob', 7.8, 3], ['max', -3, 2], ['gus', 3.2, 2]]).map(p => ({ ...p, move: u => ({ z: p.z + 7 * u }) }))],
      fx: (u, T) => { FACE(0, 4.8, 18); sea.set(c, u, 0, -6); afloat(T, c, u, 300, { z: -30 + 22 * u, w: 40, l: 40, toss: .6, s: 1.2 }); spray(T, c, u, 120); rain(T, u, 120, { z: 0, l: 30, w: 30, h: 28, v: 10 }); } }; })(),
  ]);
  const { update } = d; d.update = t => { face = null; sea.hide(); sign(t); update(t); rooms.update(t); };
  const pm = new THREE.PMREMGenerator(renderer), env = new THREE.Scene(); env.add(town.sky.clone());
  env.add(new THREE.Mesh(new THREE.CircleGeometry(1300, 32).rotateX(-PI / 2).translate(0, -12, 0), new THREE.MeshBasicMaterial({ color: 0xa9a294 })));
  d.scene.environment = pm.fromScene(env, 0, .1, 2000).texture; d.scene.environmentIntensity = .32;
  return d;
}
