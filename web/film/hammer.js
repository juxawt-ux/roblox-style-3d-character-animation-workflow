// Short: every kid in town pulls a hammer out of the giant anvil (about 45 seconds).
// All cuts come from the narration: at('word') is the moment that word is spoken.
import * as THREE from 'three';
import { createTown } from './town.js';
import { loadFont, text, panel } from './signs.js';
import { createDirector, smooth, rand } from './director.js';

export const words = await (await fetch('./hammer.words.json')).json();
export const DURATION = Math.ceil((words.at(-1).end + 1.5) * 30) / 30;
export const look = {
  sunDir: new THREE.Vector3(-.52, .8, .5), sunColor: 0xfff0d2, sun: 3.5, skyLight: 0x9cc4ff, sky: 2.3,
  fillSky: 0xa9ccff, fillGround: 0xd9b48c, fill: .85, exposure: .86, saturation: 1.16, contrast: .3, bloom: .32, glowFrom: 1.9,
};
const clean = s => s.toLowerCase().replace(/[^a-z']/g, '');
const at = (w, n = 1) => { const hit = words.filter(x => clean(x.text) === w)[n - 1]; if (!hit) throw new Error('Not in the script: ' + w); return hit.start - .04; };
const PI = Math.PI, Z = -30, TOP = 4.1;                     // the anvil stands at the end of main street; TOP is its surface

export async function createShot(aspect, renderer) {
  const town = await createTown(); await loadFont();
  const extras = ['max', 'dana', 'grant', 'cab', 'mayor', 'gus'];
  const d = await createDirector({ town, aspect, renderer, duration: DURATION, cast: [...extras, 'milo', 'ruby', 'leo', 'ivy', 'bob', 'giant', 'statue'] });
  town.place('Volcano', -95, -330, { y: -6 });
  d.prop('Anvil'); d.prop('Handle'); d.prop('HandOpen'); d.prop('HandGrab'); for (const n of ['HamWood', 'HamGold', 'Cone', 'Mailbox']) d.prop(n, 3);
  d.prop('Taxi'); d.prop('Sedan', 2);
  town.finish();
  // seats for the crowd and the sign on the clock tower
  const wood = new THREE.MeshStandardMaterial({ color: 0xb9794a, roughness: .7 });
  for (const [y, z, w] of [[1.7, -40, 30], [3.5, -43.4, 34]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, y, 3.3), wood); m.position.set(0, y / 2, z); m.castShadow = m.receiveShadow = true; d.scene.add(m); }
  const board = panel(31, 13, .9, '#232a3d', '#f2b21c', 1.2); board.position.set(0, 35, -78 + 10.2);
  [['HAMMER', 4.4, 2.5, '#ffffff'], ['DAY', 4, -3, '#ffc81f']].forEach(([w, s, y, c]) => { const t = text(w, s, c, { glow: .3 }); t.position.set(0, y, board.userData.front); board.add(t); }); d.scene.add(board); d.sign = board;

  // ---- building blocks ----
  const crowd = (clip, { n = 15, rate = 1, skip = [] } = {}) => Array.from({ length: n }, (_, i) => {
    const row = i % 2, c = Math.floor(i / 2), who = extras[(i * 5 + (i > 7)) % 6], x = (c - (n / 2 - 1) / 2) * 3.55 + row * 1.7;
    return { who, x, y: row ? 3.5 : 1.7, z: row ? -43.2 : -39.8, ry: -x * .03, clip: [[0, Array.isArray(clip) ? clip[i % clip.length] : clip, rate * (.9 + .25 * rand(i))]], offset: rand(i + 3) };
  }).filter((_, i) => !skip.includes(i));
  const street = (clip, list, o = {}) => list.map(([who, x, z, ry = 0], i) => ({ who, x, z, ry, y: Math.abs(x) > 13 ? .35 : 0, clip, offset: rand(i * 3), ...o }));
  const anvil = (T, o = {}) => T.use('Anvil', { z: Z, ...o });
  const confetti = (T, u, n = 70, cx = 0, cz = Z) => T.each(n, (i, r) => { const q = u + r(1) * 3, y = 19 - (q * (3.2 + 2 * r(2))) % 19; T.chunk(cx + (r(3) - .5) * 26 + Math.sin(q * 2 + i), y, cz + (r(4) - .5) * 20, [.3, .03, .2], ['#ffd02e', '#ff5b9c', '#4fd1ff', '#8be04a', '#ffffff'][i % 5], [q * 3 + i, q * 2, q * 4]); });
  // things thrown out from a point: age follows simple gravity
  const burst = (T, kind, u, n, [x, y, z], v, size, colors, { g = 14, life = .8, seed = 0, up = .5, gain = 2.2 } = {}) => { if (u < 0) return; T.each(n, (i, r) => {
    const a = r(1 + seed) * PI * 2, s = v * (.45 + .75 * r(2 + seed)), e = (r(3 + seed) - .2) * up * 2, k = u / (life * (.6 + .6 * r(4 + seed))); if (k > 1) return;
    const drag = (1 - Math.exp(-2.4 * u)) / 2.4, px = x + Math.cos(a) * s * drag, py = Math.max(.1, y + e * s * drag - g * u * u / 2), pz = z + Math.sin(a) * s * drag, q = size * (.5 + .8 * r(5 + seed)) * (kind === 'puff' ? Math.sqrt(k) * 1.6 * (1 - k ** 3) : 1 - k * k), c = colors[i % colors.length];
    kind === 'chunk' ? T.chunk(px, py, pz, q, c, [u * 7 * r(6) + i, u * 6, i]) : kind === 'puff' ? T.puff(px, py, pz, q, c) : T.glow(px, py, pz, q, c, gain); }); };
  const flames = (T, u, n, [x, y, z], r0, h, colors, size = .5) => T.each(n, (i, r) => { const k = (u * (1.3 + r(1)) + r(2)) % 1, a = r(3) * PI * 2 + u, q = r0 * (.35 + .65 * r(4)) * (1 - k * .55); T.glow(x + Math.cos(a) * q, y + k * h * (.6 + .6 * r(5)), z + Math.sin(a) * q, [size * (1 - k) * .8, size * (1 - k) * 1.5, size * (1 - k) * .8], colors[Math.min(colors.length - 1, k * colors.length | 0)], 2.3); });
  // a stream from a to b, as a stack of moving blobs
  const jet = (T, u, t0, a, b, n, size, colors, kind, arc = 2) => T.each(n, (i, r) => { const head = (u - t0) * 3.4, k = (i / n + u * 2.6) % 1; if (k > head) return; const w = .25 + 1.0 * k; const p = [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * k + (r(j) - .5) * w * 1.5); p[1] += Math.sin(k * PI) * arc; const s = size * (.6 + .7 * r(5)) * (.6 + .8 * k); kind === 'puff' ? T.puff(...p, s, colors[i % colors.length]) : T.glow(...p, s, colors[i % colors.length], 2); });
  const night = { night: 1, ember: .5 }, volcano = (T, u, big = 1) => {
    T.each(46, (i, r) => { const k = (u * (.28 + .2 * r(1)) + r(2)) % 1, a = r(3) * 6.3; T.glow(-95 + Math.cos(a) * 60 * k * r(4), 142 + 150 * big * (k * 1.7 - k * k * 1.5) * (.5 + .6 * r(5)), -330 + Math.sin(a) * 40 * k, 5.5 * (1 - k * .7), ['#ffc02e', '#ff7a1a', '#ff4a10'][i % 3], 2.4); });
    T.each(26, (i, r) => { const k = (u * .12 + r(1)) % 1; T.puff(-95 + (r(2) - .5) * 60 + 70 * k, 165 + 120 * k, -345 + 20 * r(3), 12 + 26 * k, ['#4b3c58', '#5d4a66', '#3d2f45'][i % 3]); }); };
  const giantLight = (T, x, y, z, k = 1) => T.light(0, x, y, z, '#ff7a2a', 900 * k);

  // one kid, one element: hammer comes free, jumps up, rarity title
  const reveal = (start, who, hammer, rank, side, fx, { hs = 1.15, hammerRot = [0, 0, -.12], clip = [[0, 'Pull', 1.5], [.14, 'Raise', 1, .12]] } = {}) => ({
    at: start, size: 26, ahead: .55, shake: u => .5 * Math.exp(-9 * Math.max(0, u - .12)) * (u > .12),
    cam: [[0, [side * 2.6, 6.2, -19], [0, 7.8, -31], 50], [.35, [side * 3.0, 5.2, -18.6], [side * .1, 8.9, -31], 55], [1, [side * 2.2, 5.0, -19.6], [side * .1, 8.9, -31], 53]],
    people: [{ who, y: TOP, z: -31.2, ry: side * .12, clip, hold: { name: hammer, s: hs, rot: hammerRot, move: u => ({ s: hs * Math.min(1, .2 + u * 6) }) }, move: u => ({ y: TOP + (u > .1 && u < .42 ? 1.5 * Math.sin((u - .1) / .32 * PI) : 0) }) }, ...crowd(['Cheer', 'Cheer', 'Raise'], { n: 15 })],
    rank, fx: (u, T) => { anvil(T); T.ring(0, 7, -31.5, 12 * (1 - Math.exp(-6 * Math.max(0, u - .1))), rank.colors[0], .9 * (1 - u / .6)); fx(u, T, [-2.1, TOP + 6.6, -31]); },
  });
  const R = (word, c, stars, o) => ({ word, colors: [c], stars, t: .14, ...o });

  d.shots([
    // ---------- act 1: hammer day ----------
    { at: 0, size: 62, cam: [[0, [16, 50, 62], [0, 8, -34], 50], [.45, [9, 26, 22], [0, 8, -34], 52], [1, [1.4, 7.2, -14.5], [0, 6.6, -31], 50]],
      people: [...crowd(['Cheer', 'Idle', 'Cheer', 'Wave']), { who: 'max', y: TOP, z: -31.2, clip: [[0, 'Pull', 1.1]] },
        ...street('Cheer', [['ruby', -7, -19, 2.9], ['leo', 7.4, -20, -2.8], ['ivy', 10, -23, -2.3], ['bob', -10.4, -23, 2.3], ['dana', -12, -12, 2.9], ['cab', 11.5, -11, 3.4]])],
      fx: (u, T) => { anvil(T); T.use('Handle', { y: TOP + 1.3, z: -29.8 }); T.beam(0, TOP, -29.8, .9, 70, '#8fe8ff', .4 + .1 * Math.sin(u * 5)); T.beam(0, TOP, -29.8, .4, 70, '#ffffff', .4); confetti(T, u, 90); } },
    reveal(at('ruby'), 'ruby', 'HamWater', R('UNCOMMON', '#54e06a', 2, { fit: .66 }), 1, (u, T, h) => {
      const C = ['#39b8ff', '#8fe0ff', '#1f8df0', '#e8fbff']; burst(T, 'glow', u - .1, 90, [0, TOP + 1, -30.5], 17, .36, C, { up: .9, life: .9, gain: 1.15 });
      T.each(70, (i, r) => { const a = i * .42 + u * 7, y = TOP + .3 + i * .085, q = 2.5 + .5 * Math.sin(i * .6); T.glow(Math.cos(a) * q, y, -31.2 + Math.sin(a) * q, .2 + .14 * r(1), C[i % 4], 1.2); }); T.light(0, 0, 8, -27, '#4fc0ff', 160); }),
    reveal(at('leo'), 'leo', 'HamFire', R('RARE', '#4aa8ff', 3), -1, (u, T, h) => {
      const C = ['#ffd84a', '#ff9a1f', '#ff5a10']; burst(T, 'glow', u - .1, 60, [0, TOP + 1, -30.5], 15, .4, C, { g: -3, life: .8 }); flames(T, u, 60, [-3, TOP, -31.6], 1.0, 4, C, .75); flames(T, u + 3, 60, [3, TOP, -31.6], 1.0, 4, C, .75); flames(T, u + 5, 50, [0, TOP, -33], 3, 3.4, C, .7); T.light(0, 0, 7, -27.5, '#ff8a2a', 260); }),
    reveal(at('ivy'), 'ivy', 'HamLava', R('EPIC', '#c77bff', 4), 1, (u, T, h) => {
      const C = ['#ff5a10', '#ff8a1f', '#ffc02e']; burst(T, 'chunk', u - .1, 46, [0, TOP + .5, -31], 15, .6, ['#3b2c36', '#4b3640', '#5a4450'], { up: 1, life: 1.3 }); burst(T, 'glow', u - .1, 70, [0, TOP + 1, -31], 13, .34, C, { up: 1.2, life: 1.1 });
      T.each(5, (i, r) => { const x = (i - 2) * 1.55, q = (u * 1.1 + r(1)) % 1; for (let k = 0; k < 8; k++) T.glow(x + .1 * Math.sin(k + i), TOP - .05 - k * .4 * Math.min(1, u * 2.5), -27.7, [.3, .34, .16], C[k % 2], 2); }); T.light(0, 0, 6.5, -26.5, '#ff6a1a', 260); }),
    { at: at('and'), size: 26, ahead: .55, cam: [[0, [-1.6, 6.2, -17.5], [-.3, 7.4, -31], 46], [.45, [-1.3, 6.3, -18.6], [-.5, 7.9, -31], 45], [1, [-.9, 6.4, -19.4], [-.6, 8.0, -31], 45]],
      rank: R('COMMON', '#e9e9f2', 1, { t: at('squeaky') - at('and'), fit: .74, y: .74 }),
      people: [{ who: 'bob', y: TOP, z: -31.2, ry: -.06, clip: [[0, 'Pull', 1.4], [.5, 'Show', 1, .12]], hold: { name: 'HamToy', rot: [-.25, 0, .1], move: u => { const q = u - (at('toy') - at('and')); return { show: u > .5, s: q > 0 ? .92 * (1 + .22 * Math.exp(-7 * q) * Math.sin(38 * q)) : .92 }; } } }, ...crowd(['Idle', 'Laugh', 'Idle'])],
      fx: (u, T) => { anvil(T); if (u < .5) T.use('Handle', { y: TOP + 1.3 + u, z: -29.8 }); burst(T, 'puff', u - .46, 22, [0, TOP + 2.2, -30], 6, .8, ['#ffffff', '#f3e8ff'], { g: -2, life: .6 }); const q = u - (at('toy') - at('and')); if (q > 0) T.ring(-1.3, 7.4, -29.6, 3 * q * 3, '#ffe14a', .8 * (1 - q * 2.5)); } },
    // ---------- act 2: my turn ----------
    { at: at('then'), size: 30, cam: [[0, [3.4, 2.6, -7], [0, 5.4, -31], 50], [1, [2.2, 3.2, -10.5], [0, 6.0, -31], 48]],
      people: [{ who: 'milo', clip: 'Walk', x: -.3, ry: PI, move: u => ({ z: -18.5 - 3.6 * u }) }, ...crowd('Idle')],
      fx: (u, T) => { anvil(T); T.use('Handle', { y: TOP + 1.3, z: -29.8 }); T.beam(0, TOP, -29.8, .7, 60, '#ffe9a8', .35); } },
    { at: at('i'), size: 24, ahead: .5, cam: [[0, [1.6, 6.3, -18.5], [0, 7.3, -31], 44], [1, [.9, 6.6, -20.6], [0, 7.5, -31], 41]],
      people: [{ who: 'milo', y: TOP, z: -31.2, clip: [[0, 'Pull', 1.5], [at('nothing') - at('i'), 'Show', 0, .15]], offset: .2 }, ...crowd('Idle')],
      fx: (u, T) => { anvil(T); T.use('Handle', { y: TOP + 1.3, z: -29.8 }); } },
    { at: at('i', 2), size: 24, ahead: .5, shake: u => .05 + .16 * u, roll: .07, cam: [[0, [-1.5, 6.2, -20], [0, 7.3, -31], 44], [1, [-.7, 6.5, -22], [0, 7.5, -31], 46]],
      people: [{ who: 'milo', y: TOP, z: -31.2, clip: [[0, 'Pull', 3.2]] }, ...crowd('Panic')],
      fx: (u, T) => { const j = .04 + .12 * u; anvil(T, { x: j * Math.sin(u * 90), rz: .012 * Math.sin(u * 70) }); T.use('Handle', { y: TOP + 1.3 + .3 * u, z: -29.8, rz: .05 * Math.sin(u * 80) }); T.beam(0, TOP, -29.8, .5 + 2 * u, 60, '#ffd23a', u * .9); burst(T, 'chunk', (u * 1.6) % .8, 24, [0, TOP, -29.5], 9, .22, ['#9aa0ab', '#c8ccd6'], { up: 1 }); T.light(0, 0, TOP + 1.5, -28, '#ffd23a', 120 * u); } },
    { at: at('and', 2), size: 24, ahead: .5, shake: u => .5 * Math.exp(-7 * u), cam: [[0, [.6, 6.0, -16], [0, 7.3, -31], 50], [1, [.3, 6.4, -18.5], [0, 7.5, -31], 44]],
      people: [{ who: 'milo', y: TOP, z: -31.2, clip: [[0, 'Show', .6]], hold: { name: 'HamWood', s: 1, rot: [-.1, 0, .1], lift: [0, .25, 0] } }, ...crowd('Panic')],
      fx: (u, T) => { anvil(T); T.ring(0, 7, -29.5, 16 * (1 - Math.exp(-5 * u)), '#fff3c0', 1 - u * 2); burst(T, 'puff', u + .1, 150, [0, TOP + 2.4, -30.6], 12, .8, ['#ffffff', '#f4efe6', '#e6e0ee'], { g: -1, life: .85, up: .7 }); } },
    { at: at('a', 3) , size: 20, ahead: .4, cam: [[0, [-2.4, 8.1, -21.5], [-.8, 8.0, -30.4], 42], [1, [-2.1, 8.1, -22.8], [-.9, 8.1, -30.4], 39]], rank: R('TRASH', '#a98a6a', 0, { t: at('wooden') - at('a', 3) + .1, fit: .9, y: .74 }),
      people: [{ who: 'milo', y: TOP, z: -31.2, clip: [[0, 'Show', .7]], offset: .15, hold: { name: 'HamWood', s: 1, rot: [-.1, .35, .1], lift: [0, .25, 0] } }, ...crowd('Idle')], fx: (u, T) => { anvil(T); } },
    { at: at('the', 2), size: 26, ahead: .6, shake: () => .025, cam: [[0, [-5, 5.0, -30.5], [-2.6, 5.9, -41], 50], [1, [4.5, 5.2, -30.8], [2.0, 6.0, -41], 48]], people: crowd('Laugh', { n: 15, rate: 1.2 }), fx: (u, T) => {} },
    { at: at('even'), size: 18, ahead: .5, cam: [[0, [-1.6, 4.9, -9.5], [0, 4.0, -17], 44], [1, [-1.0, 4.7, -11], [0, 4.2, -17], 40]],
      people: [{ who: 'gus', x: .1, z: -17, clip: [[0, 'Laugh', 1.3]] }, ...street('Laugh', [['cab', -3.4, -19.6, .1], ['dana', 3.5, -19.4, -.1], ['max', -6.3, -21, .2], ['mayor', 6.6, -21.4, -.2]])], fx: (u, T) => { anvil(T); } },
    // ---------- act 3: the lava giant ----------
    { at: at('but'), ...night, size: 60, shake: u => .22 * smooth(u, at('woke') - at('but') - .1, at('woke') - at('but') + .1), cam: [[0, [10, 16, 40], [-24, 34, -120], 52], [1, [6, 17, 22], [-46, 62, -160], 48]],
      fx: (u, T) => { const k = smooth(u, at('woke') - at('but') - .1, at('woke') - at('but') + .25); anvil(T); volcano(T, u * (.3 + k), .25 + k); T.light(0, -40, 60, -90, '#ff6a1a', 4000 * k); } },
    { at: at('and', 3), ...night, size: 60, ahead: .5, shake: u => .55 * Math.exp(-6 * ((u + .1) % .55)), cam: [[0, [3.6, 2.2, 42], [0, 12, 0], 58], [1, [2.4, 1.8, 40], [0, 15, 4], 62]],
      people: [{ who: 'giant', s: 4.3, clip: [[0, 'Stomp', 1.35]], move: u => ({ z: -16 + 10 * u }) },
        ...[['max', -4, 20], ['dana', 7.2, 23], ['cab', -8, 26], ['grant', 8.6, 17], ['mayor', -11, 30]].map(([who, x, z], i) => ({ who, x, clip: [[0, 'Flee', 1.1]], offset: rand(i), ry: .1 * (i - 2), move: u => ({ z: z - 4 + 6 * u }) }))],
      fx: (u, T) => { const gz = -16 + 10 * u; volcano(T, u + 3); giantLight(T, 0, 9, gz + 13, 1.3); T.use('Taxi', { x: -8, z: 9, y: 0, ry: .4, rz: 0 }); T.use('Sedan', { x: 8.4, z: 4, ry: PI + .3, tint: '#2f7bff' }); flames(T, u, 60, [0, 23, gz], 3, 7, ['#ffc02e', '#ff7a1a', '#ff4a10'], 1.5); T.each(40, (i, r) => T.glow((r(1) - .5) * 26, (r(2) * 20 + u * 4) % 20, r(3) * 40, .09, '#ff9a3a', 3)); burst(T, 'puff', ((u + .1) % .55), 18, [0, .4, gz + 3], 14, 1.5, ['#6b5560', '#574652'], { g: 0, life: .7, up: .15 }); } },
    ...fight(at('ruby', 2), at('just'), 'ruby', 'HamWater', -5, (u, T, a, b) => { jet(T, u, .25, a, b, 130, .62, ['#39b8ff', '#8fe0ff', '#1f8df0', '#e8fbff'], 'glow', 2.5); T.light(1, a[0], 6, a[2] - 4, '#4fb8ff', 200); }),
    { at: at('just'), ...night, size: 40, ahead: .6, cam: [[0, [-5, 6, 22], [0, 15, 0], 52], [1, [-4, 6.5, 19], [0, 16, 0], 50]], people: [{ who: 'giant', s: 4.3, z: -2, clip: [[0, 'Idle', 1]], offset: .3 }],
      fx: (u, T) => { giantLight(T, 0, 12, 12); volcano(T, u + 5); T.each(110, (i, r) => { const k = (u * (.8 + .5 * r(1)) + r(2)) % 1, a = r(3) * 6.3; T.glow(Math.cos(a) * (3 + 4 * k), 9 + 17 * k + 3 * r(5), 2.5 + Math.sin(a) * 2.5, 1.35 * Math.sin(k * PI) * (.6 + .6 * r(4)) + .05, ['#ffffff', '#e3ecfa', '#cbdcf5'][i % 3], .72); }); } },
    ...fight(at('leo', 2), at('he'), 'leo', 'HamFire', 5, (u, T, a, b) => { jet(T, u, .2, a, b, 130, .75, ['#ffd84a', '#ff9a1f', '#ff5a10'], 'glow', 2); T.light(1, a[0], 6, a[2] - 4, '#ff9a2a', 260); }),
    { at: at('he'), ...night, size: 40, ahead: .6, cam: [[0, [4, 17, 21], [0, 19, 0], 48], [1, [3, 17.5, 18], [0, 19.3, 0], 46]], people: [{ who: 'giant', s: 4.3, z: -2, clip: [[0, 'Chomp', 1]] }],
      fx: (u, T) => { giantLight(T, 0, 17, 10, .8); volcano(T, u + 7); T.each(46, (i, r) => { const k = (u * 1.9 + r(1)) % 1, q = (1 - k) * 8; T.glow(2.5 * (1 - k) + (r(2) - .5) * q * .7, 18.2 - q * .6 + (r(3) - .5) * q * .5, 1.2 + q * 1.1, .34 * (1 - k * .6), ['#ffd84a', '#ff9a1f', '#ff5a10'][i % 3], 2.2); }); } },
    ...fight(at('ivy', 2), at('and', 4), 'ivy', 'HamLava', -5, (u, T, a, b) => { jet(T, u, .2, a, b, 130, .8, ['#ff5a10', '#ff7a1a', '#ffb02e'], 'glow', 4); T.light(1, a[0], 6, a[2] - 4, '#ff6a1a', 260); }),
    { at: at('and', 4), ...night, size: 70, ahead: .5, shake: u => .1 + .35 * smooth(u, .3, .6), cam: [[0, [2, 3, 32], [0, 13, -4], 56], [1, [2, 2.4, 36], [0, 24, -4], 66]],
      people: [{ who: 'giant', z: -6, clip: [[0, 'Roar', 1.2]], move: u => { const q = u - .35; return { s: 4.3 + (q > 0 ? 2.7 * (1 - Math.exp(-6 * q) * Math.cos(16 * q)) : 0) }; } }, ...street('Panic', [['ruby', -4.4, 17, PI], ['leo', .6, 18.5, PI], ['ivy', 5, 16.6, PI]])],
      fx: (u, T) => { volcano(T, u + 9, 1.3); giantLight(T, 0, 14, 14, 1.2 + u); const q = u - .35; T.ring(0, 1, -4, 40 * (1 - Math.exp(-3 * Math.max(0, q))), '#ff8a2a', .9 * (1 - q), true); burst(T, 'glow', q, 90, [0, 18, -2], 34, 1, ['#ffc02e', '#ff7a1a', '#ff4a10'], { up: 1 }); flames(T, u, 70, [0, 25 + 15 * smooth(u, .35, .6), -8], 3, 9, ['#ffc02e', '#ff7a1a', '#ff4a10'], 2); } },
    // ---------- act 4: bonk ----------
    { at: at('so'), ...night, size: 44, ahead: .5, shake: () => .05, cam: [[0, [-9, 3.2, 34], [0, 4.6, 25], 54], [1, [-8, 3.0, 21.5], [0, 4.4, 12.5], 54, 'lin']],
      people: [{ who: 'milo', clip: [[0, 'Run', 1.3]], ry: PI, move: u => ({ z: 26 - 7.2 * u }), hold: { name: 'HamWood', s: 1.3, left: true, rot: [.3, 0, 0], lift: [0, .2, 0] } }, { who: 'giant', s: 7, z: -14, clip: 'Idle' }],
      fx: (u, T) => { giantLight(T, 0, 12, 6, 1.4); T.each(30, (i, r) => T.glow((r(1) - .5) * 20, (r(2) * 12 + u * 3) % 12, 34 - r(3) * 40, .09, '#ff9a3a', 3)); T.use('Mailbox', { x: 14.5, z: 22, y: .35, ry: -1.57 }); T.use('Cone', { x: 7, z: 19, rx: 1.4, y: .5 }); } },
    { at: at('bonk') - .28, ...night, size: 34, ahead: .5, cam: [[0, [8.2, 2.8, 4.6], [0, 3.1, -4], 46], [1, [7.6, 2.8, 4], [-.2, 3.2, -4], 42]],
      people: [{ who: 'milo', x: .6, z: -1.2, ry: PI, clip: [[0, 'Hit', 1.15]], hold: { name: 'HamWood', s: 1.3, swing: 1.8 } }, { who: 'giant', s: 7, x: -3, z: -7.5, clip: 'Idle' }],
      fx: (u, T) => { giantLight(T, 4, 8, 4, .7); const q = u - .32; if (q > 0) { T.ring(-.7, 3.3, -3.0, 2.6 * (1 - Math.exp(-9 * q)), '#fff3a0', 1 - q * 3); burst(T, 'glow', q, 9, [-.7, 3.3, -3], 6, .14, ['#fff3a0'], { life: .4 }); } } },
    { at: at('the', 4), ...night, size: 20, ahead: .4, shake: u => .012 + .04 * u, cam: [[0, [-3.4, 4.6, 9], [-.9, 4.5, 1], 40], [1, [-2.6, 4.7, 7], [-1.1, 4.7, 1], 36]],
      people: [{ who: 'milo', z: 0, clip: [[0, 'Show', .6]], offset: .1, hold: { name: 'HamWood', s: 1.25, rot: [0, .2, .05], lift: [0, .2, 0] } }, { who: 'giant', s: 7, x: 0, z: -18, clip: 'Idle' }],
      fx: (u, T) => { const t = at('cracked') - at('the', 4), q = Math.max(0, u - t), [hx, hy, hz] = T.tip(0, 'HamWood', .8); T.light(0, -1.2, 5, 4, '#ffd23a', 15 + 90 * q); T.light(1, 0, 14, -4, '#ff7a2a', 500);
        T.each(22, (i, r) => { if (q < r(1) * .5) return; const a = r(2) * 6.3, l = .1 + .3 * r(3); T.chunk(hx + (r(4) - .5) * .85, hy + Math.sin(a) * .3, hz + .3 * Math.abs(Math.cos(a)), [l, .035, .035], '#ffd23a', [0, 0, r(5) * 3], 4); });
        burst(T, 'chunk', q, 24, [hx, hy, hz], 3.4, .13, ['#cf9a62', '#a8703f', '#8a5a34'], { up: 1, life: .9 }); burst(T, 'glow', q, 26, [hx, hy, hz], 3, .05, ['#ffe98a'], { up: 1, g: 1 }); } },
    { at: at('and', 5), ...night, size: 30, ahead: .5, shake: u => .03 + .12 * smooth(u, .3, 1.4), cam: [[0, [-3.4, 2.4, 9.5], [-.3, 4.4, 0], 50], [.55, [-1.6, 2.2, 10.5], [0, 5.6, 0], 52], [1, [0, 2.0, 11.5], [0, 6.2, 0], 54]],
      people: [{ who: 'milo', clip: [[0, 'Show', .6], [at('pure', 2) - at('and', 5) - .1, 'Raise', 1, .14]], hold: [{ name: 'HamWood', s: 1.2, rot: [0, .2, 0], lift: [0, .2, 0], move: u => ({ show: u < at('pure', 2) - at('and', 5) }) }, { name: 'HamGold', rot: [0, .25, -.1], move: u => { const q = u - (at('pure', 2) - at('and', 5)); return { show: q >= 0, s: 1.35 * (1 - Math.exp(-7 * q) * Math.cos(17 * q)) + .01 }; } }] }, { who: 'giant', s: 7, z: -24, clip: 'Idle' }],
      fx: (u, T) => { const t = at('pure', 2) - at('and', 5), q = u - t, pre = smooth(u, 0, t); T.light(0, -1.5, 6, 4, '#ffd23a', 60 * pre + (q > 0 ? 260 : 0)); T.light(1, 0, 14, -8, '#ff7a2a', 500); T.beam(-1.4, 0, -.6, .3 + 1.6 * pre + (q > 0 ? 1.4 : 0), 90, '#ffc02e', .3 + .4 * pre);
        T.each(60, (i, r) => { const k = (u * (1 + r(1)) + r(2)) % 1, a = r(3) * 6.3 + k * 3, w = q > 0 ? 1 + k * 4 : 5 * (1 - k); T.glow(-1.2 + Math.cos(a) * w, q > 0 ? k * 10 : 3.4 + (r(4) - .5) * w * 1.5, Math.sin(a) * w, .13 * (1 - k) + .03, '#ffe070', 3); }); burst(T, 'glow', q, 80, [-1.8, 7, 0], 20, .28, ['#ffe98a', '#ffc02e', '#ffffff'], { up: 1, g: 5 }); T.ring(-1.5, 6.5, -1, 18 * (1 - Math.exp(-4 * Math.max(0, q))), '#ffe98a', q > 0 ? 1 - q * 1.6 : 0); } },
    { at: at('legendary'), ...night, size: 28, ahead: .5, shake: u => .5 * Math.exp(-6 * u) + .03, rank: { word: 'LEGENDARY', colors: ['#ffd23a', '#ffb31f'], stars: 5, t: 0, fit: .66 }, cam: [[0, [1.8, 1.5, 7.2], [-.4, 5.6, 0], 62], [1, [1.2, 1.4, 8.2], [-.4, 5.8, 0], 60]],
      people: [{ who: 'milo', clip: [[0, 'Raise', 1.2]], hold: { name: 'HamGold', s: 1.35, rot: [0, .25, -.1] } }],
      fx: (u, T) => { T.light(0, 1, 6, 6, '#ffd870', 300); T.light(1, 0, 14, -10, '#ff7a2a', 300); T.beam(0, 0, -5, 6, 90, '#ff9a1f', .5); T.each(24, (i, r) => { const a = i / 24 * 6.283 + u * .5, l = 26; T.chunk(Math.cos(a) * 15, 6 + Math.sin(a) * 15, -12, [l, 1.1, .1], i % 2 ? '#ff9a1f' : '#ffc53a', [0, 0, a], .9); }); burst(T, 'glow', u, 70, [0, 5, -1], 22, .25, ['#ffe98a', '#ffc02e', '#ffffff'], { up: 1, g: 3, life: 1 }); } },
    { at: at('one'), ...night, size: 60, ahead: .5, shake: u => u > .42 ? 1.3 * Math.exp(-5 * (u - .42)) : .05, cam: [[0, [-11.5, 4, 27], [0, 9, 6], 64], [.5, [-11.5, 6, 25], [1, 16.5, 0], 66], [1, [-11.5, 6, 28], [0, 17, -3], 66]],
      people: [{ who: 'milo', ry: PI, rx: .1, clip: [[0, 'Swing', 1.05]], hold: { name: 'HamGold', s: 2.2, swing: true }, move: u => { const k = Math.min(1, u / .42); return { x: 0, y: 17.5 * Math.sin(k * 1.9) / Math.sin(1.9) - 2 * k, z: 15 - 11.5 * k, rx: -.1 - .3 * k }; } }, { who: 'giant', s: 7, z: -8, clip: [[0, 'Roar', 1]] }],
      fx: (u, T) => { const q = u - .4; giantLight(T, 0, 18, 8, 1.2); T.light(1, -4, 20, 8, '#ffe08a', 700 + (q > 0 ? 6000 * Math.exp(-7 * q) : 0)); T.each(40, (i, r) => { const k = Math.min(1, u / .42) - i * .012; if (k < 0) return; T.glow((r(1) - .5) * 1.5, 17.5 * Math.sin(k * 1.9) / Math.sin(1.9) - 2 * k + 3 + r(2) * 2, 15 - 11.5 * k + 1, .5 * (1 - i / 44), '#ffd23a', 2.4); });
        if (q > 0) { T.glow(0, 20, 0, 4 * Math.exp(-7 * q), '#fff6d0', 5); for (const [s, c] of [[40, '#ffe98a'], [26, '#ffffff']]) T.ring(0, 20, 1, s * (1 - Math.exp(-4.5 * q)), c, 1 - q * 1.9); burst(T, 'glow', q, 120, [0, 20, 0], 46, .8, ['#ffe98a', '#ff9a1f', '#ffffff'], { up: 1 }); } } },
    { at: at('and', 6), ...night, size: 70, ahead: .5, shake: u => .25 * Math.exp(-5 * Math.abs(u - .55)), cam: [[0, [7, 3, 27], [0, 17, -6], 62], [1, [4.5, 3.2, 31], [0, 17, -6], 62]],
      people: [{ who: 'giant', s: 7, z: -8, clip: [[0, 'Panic', .25]], move: u => ({ show: u < .55 }) }, { who: 'statue', s: 7, z: -8, clip: [[0, 'Panic', 0]], offset: .3, move: u => ({ show: u >= .55 }) }, { who: 'milo', x: 3.2, z: 17, ry: -.35, clip: [[0, 'Proud', 1]], hold: { name: 'HamGold', s: 1.2, rot: [0, 0, .5] } }],
      fx: (u, T) => { const q = u - .55, k = smooth(u, 0, .55); giantLight(T, 0, 16, 8, 1.2 * (1 - k)); T.light(1, -10, 14, 16, k < 1 ? '#ffb070' : '#cfdcff', 1100); burst(T, 'puff', q + .08, 130, [0, 17, -5], 30, 1.9, ['#a9aeb8', '#8d939e', '#c8ccd6'], { g: 1, up: 1, life: .7 }); burst(T, 'chunk', q, 50, [0, 20, -3], 18, .9, ['#9aa0ab', '#868c98'], { up: .8, life: 1.4, g: 20 }); T.ring(0, .3, -6, 40 * k, '#dfe8ff', .8 * (1 - k), true); } },
    // ---------- act 5: be careful what you pull ----------
    { at: at('now'), size: 34, ahead: .5, cam: [[0, [-3.4, 10.2, 1], [-.3, 6.8, -17], 48], [1, [2.6, 9.4, -1], [-.3, 7.2, -17], 46]],
      people: [{ who: 'milo', y: 2.4, z: -17, clip: [[0, 'Raise', 1]], hold: { name: 'HamGold', s: 1.15, rot: [0, .2, -.1] } }, ...['gus', 'ruby', 'bob', 'dana', 'leo', 'mayor', 'ivy', 'cab', 'max', 'grant'].map((who, i, L) => { const a = i / L.length * 2 * PI + .3, r = 3.5 + .5 * rand(i); return { who, x: Math.sin(a) * r, z: -17 + Math.cos(a) * r, ry: a + PI, clip: [[0, 'Reach', 1 + .3 * rand(i)]], offset: rand(i) }; })],
      fx: (u, T) => { anvil(T); T.chunk(0, 1.2, -17, [2.6, 2.4, 2.6], '#b9794a', [0, .3, 0]); confetti(T, u, 90, 0, -15); } },
    { at: at('but', 2), night: 1, size: 34, ahead: .5, shake: u => .16 * smooth(u, .9, 1.6), cam: [[0, [6, 5.8, -5], [0, 5.5, -30], 52], [1, [2, 4.6, -12], [0, 6, -30], 50]],
      fx: (u, T) => { const k = smooth(u, .5, 1.5), j = .16 * k; anvil(T, { x: j * Math.sin(u * 83), rz: .03 * k * Math.sin(u * 61), y: .1 * k * Math.abs(Math.sin(u * 47)) }); T.beam(0, TOP, Z, .6 + 1.4 * k, 60, '#b45cff', .25 + .6 * k); T.light(0, 0, 7, -26, '#b45cff', 320 * k); T.light(1, 0, 1, -24, '#8a4bff', 120 * k);
        T.each(36, (i, r) => { const q = (u * (.6 + r(1)) + r(2)) % 1; T.glow((r(3) - .5) * 8, TOP + q * 9, Z + (r(4) - .5) * 4, .13 * (1 - q), '#d9a0ff', 3 * k + .2); }); cracks(T, k); burst(T, 'chunk', (u * 1.3) % .9, 24 * k | 0, [0, TOP, Z], 9, .24, ['#9aa0ab', '#c8ccd6'], { up: 1 }); } },
    { at: at('and', 7), night: 1, size: 40, ahead: .5, shake: u => .5 * smooth(u, .2, .5) * Math.exp(-2.2 * Math.max(0, u - .5)), cam: [[0, [3.2, 4.2, -14], [0, 6, -30], 54], [.4, [2.6, 3.4, -11], [0, 10, -30], 60], [1, [1.6, 3.2, -11.5], [0, 11, -30], 60]],
      people: [{ who: 'milo', x: 3.3, z: -21, ry: PI - .25, clip: [[0, 'Idle', 1], [.55, 'Panic', 1, .1]], hold: { name: 'HamGold', s: 1.0, rot: [.2, 0, -.9], move: u => ({ show: u < .55 }) } }],
      fx: (u, T) => { const q = u - .3, up = q < 0 ? 0 : 1 - Math.exp(-6 * q) * Math.cos(11 * q); anvil(T, { x: .1 * Math.sin(u * 83) }); T.beam(0, TOP, Z, 2.6, 70, '#b45cff', .6); T.light(0, 0, 8, -24, '#b45cff', 420); T.light(1, 3, 3, -16, '#c080ff', 90); cracks(T, 1);
        if (q > 0) T.use('HandOpen', { y: -12 + 15 * up, z: Z, ry: .12 * Math.sin(u * 5), rz: .04 * Math.sin(u * 7) }); T.ring(0, TOP + 1, -28, 22 * (1 - Math.exp(-5 * Math.max(0, q))), '#d9a0ff', 1 - q * 1.7); burst(T, 'chunk', q, 70, [0, TOP, Z], 24, .6, ['#3d4661', '#586386', '#9aa0ab'], { up: 1.1, life: 1.5, g: 22 }); burst(T, 'puff', q, 44, [0, TOP, Z - 1], 15, 1.0, ['#8a78a8', '#6b5a88'], { g: -1 }); } },
    { at: at("that's"), night: 1, size: 34, ahead: .4, shake: u => .04 + .35 * Math.exp(-6 * Math.abs(u - .42)), cam: [[0, [0, 3.4, -12.6], [0, 6.6, -24], 62], [.5, [0, 3.2, -11.8], [0, 7.2, -24], 64], [1, [0, 3.1, -10.6], [0, 7.6, -24], 62]],
      people: [{ who: 'milo', x: -.2, z: -17.4, ry: 0, clip: [[0, 'Panic', 1]] }],
      fx: (u, T) => { const k = smooth(u, 0, .42), g = u > .42; anvil(T); T.beam(0, TOP, Z, 2.6, 70, '#b45cff', .5); cracks(T, 1); T.light(0, 0, 9, -19, '#b45cff', 300); T.light(1, 2, 5, -11, '#e0b0ff', 70);
        const gy = 9.6 - .6 * Math.sin(u * 2); T.use(g ? 'HandGrab' : 'HandOpen', { x: 0, y: g ? 3.2 : 3 + 1.5 * (1 - k), z: -27, rx: .25 * k }); T.use('HamGold', { x: 0, y: g ? 9.4 : 6 + 3.4 * k, z: -25 + 3 * (1 - k), rz: .5 * (1 - k) + .12, s: 1.7 }); T.ring(0, 12, -23, 12 * (1 - Math.exp(-5 * Math.max(0, u - .42))), '#ffe98a', g ? 1 - (u - .42) * 2 : 0);
        T.each(40, (i, r) => { const q = (u * (.5 + r(1)) + r(2)) % 1; T.glow((r(3) - .5) * 16, q * 16, -27 + r(4) * 8, .13 * (1 - q), '#d9a0ff', 3); }); } },
  ]);
  function cracks(T, k) { T.each(44, (i, r) => { const arm = i % 11, step = (i / 11 | 0) + 1, a = arm / 11 * 6.283 + .25 * Math.sin(step * 2 + arm), q = 5.5 + step * 2.6; if (step / 4 > k * 1.1) return; T.chunk(Math.cos(a) * q, .07, Z + Math.sin(a) * q * .9, [2.9, .05, .2 * (1.2 - step / 5)], '#b45cff', [0, -a + .5 * (r(1) - .5), 0], 3); }); }
  // a kid attacks the giant from the street: seen over the kid's shoulder
  function fight(start, end, who, hammer, x, fx) {
    const s = Math.sign(x);
    return [{ at: start, ...night, size: 50, ahead: .5, shake: u => .08 * smooth(u, .2, .4), cam: [[0, [x * 2.1, 2.6, 30], [x * .2, 8.6, 6], 56], [1, [x * 2.0, 2.4, 28], [0, 9.6, 4], 58]],
      people: [{ who, x, z: 19, ry: PI + s * .28, clip: [[0, 'Raise', 1], [.16, 'Blast', 1, .12]], hold: { name: hammer, s: 1.25, rot: [.85, 0, 0] } }, { who: 'giant', s: 4.3, z: -2, clip: [[0, 'Roar', .8]] }],
      fx: (u, T) => { giantLight(T, 0, 12, 12); volcano(T, u + start); flames(T, u, 50, [0, 23, -2], 3, 6, ['#ffc02e', '#ff7a1a', '#ff4a10'], 1.4); const a = T.tip(0, hammer, 2.4), b = [0, 14, 2]; fx(u, T, a, b); } }];
  }

  const pm = new THREE.PMREMGenerator(renderer), env = new THREE.Scene(); env.add(town.sky.clone());
  env.add(new THREE.Mesh(new THREE.CircleGeometry(1300, 32).rotateX(-PI / 2).translate(0, -12, 0), new THREE.MeshBasicMaterial({ color: 0xa9a294 })));
  d.scene.environment = pm.fromScene(env, 0, .1, 2000).texture;
  const { mood } = d; d.mood = t => { const m = mood(t); d.scene.environmentIntensity = m.sunColor === 0x9db4ff ? .1 : .32; return m; };
  return d;
}
