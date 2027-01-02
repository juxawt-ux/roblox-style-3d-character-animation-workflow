// The shot list of the octopus short: see scripts/octopus.md
import * as THREE from 'three';
import { smooth as S, rand } from './director.js';
import { burst } from './effects.js';
import { wave } from './ocean.js';
const PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k, CY = ['#7ff0ff', '#c8faff', '#ffffff'], FOAM = ['#ffffff', '#dff6ff', '#bfeaff'];
export function shots({ d, baby, mama, folk, on, glass }, { NIGHT, WET, DEEP, DARK }) {
  const H = (x, z) => 50 * Math.sqrt(Math.max(0, 1 - Math.hypot(x / 84, z / 92) ** 6));
  // ---- poses ----
  // the two front arms kept low and wide so that the face is free
  const wide = (t, k = 1) => Object.fromEntries([0, 7].map(i => { const q = i ? -1 : 1; return [i, s => [q * (.55 + .5 * S(s, .1, .6)) + .1 * Math.sin(t * 1.2 - s * 4 + i), .30 * (1 - S(s, .1, .3)) + .1 * k * Math.sin(t * 1.6 - s * 6 + i) + .35 * S(s, .5, .7) + 3.2 * S(s, .66, 1.02)]]; }));
  const cheer = t => Object.fromEntries([0, 1, 6, 7].map(i => { const q = i > 3 ? -1 : 1; const f = i % 7 === 0; return [i, s => [q * (f ? 1.15 - .5 * S(s, .3, .6) : -.45) + .2 * Math.sin(t * 5 + i), (f ? .12 + 1.25 * S(s, .12, .42) : .95 + .5 * S(s, 0, .25)) + .28 * Math.sin(t * 6 - s * 5 + i) + 1.9 * S(s, .7, 1.02)]]; }));
  const hang = (t, a = 1) => Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i, s => [.2 * Math.sin(t * .9 + i - 2 * s), -.75 + .25 * S(s, .05, .5) + .3 * a * Math.sin(t * 1.3 - s * 4 + i * .8) + 2.4 * S(s, .68, 1.05)]]));
  // ---- helpers ----
  const notes = (T, u, [x, y, z], { n = 12, s = 3, v = 16, w = 34, up = 1, life = 3.2, dz = .5 } = {}) => T.each(n, (i, r) => { const q = u - i * life / n; if (q < 0) return; const a = q % life, k = a / life, side = (r(1) - .5) * 2; T.use('Note', { x: x + side * w * Math.sqrt(k) + 2 * Math.sin(a * 3 + i), y: y + up * v * a * (.6 + .5 * r(2)), z: z + dz * v * a, s: s * Math.min(1, a * 4) * (1 - S(k, .75, 1)) * (.7 + .5 * r(3)), rz: .3 * Math.sin(a * 4 + i), ry: .5 * Math.sin(a * 2 + i) }); });
  const hearts = (T, u, [x, y, z], { n = 16, s = 3, w = 50, v = 14 } = {}) => T.each(n, (i, r) => { const q = u - i * .09; if (q < 0) return; const a = q % 2.6, k = a / 2.6; T.use('Heart', { x: x + (r(1) - .5) * 2 * w * (.4 + .6 * k), y: y + v * a * (.6 + .6 * r(2)), z: z + 10 * r(4), s: s * (1 - Math.exp(-8 * a) * Math.cos(16 * a)) * (1 - S(k, .7, 1)) * (.6 + .6 * r(3)), rz: .3 * Math.sin(a * 3 + i) }); });
  const song = (T, u, [x, y, z], { r = 70, n = 5, every = .55, color = '#7ff0ff', a = .55 } = {}) => { for (let i = 0; i < n; i++) { const k = ((u / every - i) % n + n) % n / n; if (u / every < i) continue; T.ring(x, y, z, 8 + r * k, color, a * (1 - k)); } };
  const bubbles = (T, u, n, [x, y, z], w, h, size = .5, v = 9) => T.each(n, (i, r) => { const k = (u * v * (.6 + .6 * r(1)) / h + r(2)) % 1; T.glow(x + (r(3) - .5) * w + Math.sin(u * 3 + i) * size, y + (k - .5) * h, z + (r(4) - .5) * w, size * (.4 + .8 * r(5)) * Math.min(1, k * 8, (1 - k) * 8), '#bfeaff', .8); });
  const jellies = (T, u, n, [x, y, z], w, h, s = 1.6) => T.each(n, (i, r) => { const b = Math.sin(u * 2.4 + i * 1.7); T.use('Jelly', { x: x + (r(1) - .5) * 2 * w, y: y + (r(2) - .5) * h + 2 * u + b * .6, z: z + (r(3) - .5) * w, s: [s * (1 + .12 * b) * (.6 + .7 * r(4)), s * (1 - .14 * b) * (.6 + .7 * r(4)), s * (1 + .12 * b) * (.6 + .7 * r(4))] }); });
  const school = (T, u, n, [x, y, z], r0, s = 1, v = .5) => T.each(n, (i, r) => { const a = i / n * 2 * PI * 1.0 + u * v + r(1) * .5, q = r0 * (.75 + .5 * r(2)); T.use('Fish', { x: x + Math.cos(a) * q, y: y + (r(3) - .5) * r0 * .7, z: z + Math.sin(a) * q, ry: -a + Math.sin(u * 12 + i) * .18, s: s * (.7 + .6 * r(4)) }); });
  const splash = (T, u, [x, y, z], k = 1, n = 60) => { if (u < 0) return; burst(T, 'glow', u, Math.round(n * 2.4), [x, y, z], 26 * k, .75 * k, FOAM, { gain: .95, g: 26 * Math.sqrt(k), life: 1.2, up: 1.1 }); T.ring(x, y + .4, z, 26 * k * (1 - Math.exp(-3 * u)), '#ffffff', .8 * (1 - u / 1.1), true); };
  // bathtub submarine with Finn and the penguin: o(u) gives x y z ry rx rz s
  const crew = (o, clip = 'Idle', x = {}) => [{ who: 'finn', clip, ...x, move: u => { const q = { ry: 0, rx: 0, rz: 0, s: 1, ...o(u) }, c = Math.cos(q.ry), n = Math.sin(q.ry), lx = -.75 * q.s, lz = -.5 * q.s; return { x: q.x + c * lx + n * lz, y: q.y + 1.0 * q.s, z: q.z - n * lx + c * lz, ry: q.ry + (x.turn ?? 0), s: q.s * .92 }; } }];
  const tub = (T, u, q, { dome = 1, peng = 0, at = [1.2, 1.8, -.35] } = {}) => { q = { ry: 0, rx: 0, rz: 0, s: 1, ...q }; const c = Math.cos(q.ry), n = Math.sin(q.ry), L = (x, y, z) => ({ x: q.x + (c * x + n * z) * q.s, y: q.y + y * q.s, z: q.z + (-n * x + c * z) * q.s });
    T.use('Sub', q); T.use('Screw', { ...L(0, 2.3, -5.5), ry: q.ry, rz: u * 14, s: q.s }); T.use('Penguin', { ...L(at[0], at[1] + .12 * Math.abs(Math.sin(u * 9 + 1)), at[2]), ry: q.ry + peng, s: q.s * .98, rz: .08 * Math.sin(u * 9) });
    if (dome > 0) { glass.visible = true; glass.position.copy(L(0, (1 - dome) * 7, 0)); glass.rotation.set(0, q.ry, 0); glass.scale.setScalar(q.s * (.4 + .6 * dome)); } };
  const bob = (x, z, t) => wave(x, z, t) * .9;
  // people on the main street
  const street = (clip, L, o = {}) => L.map(([who, x, z, ry = 0], i) => ({ who, x, z, ry, y: H(x, z), clip, offset: rand(i * 3 + 1), ...o }));
  const E0 = [0, H(0, 60) - .05, 60];                                     // Finn's place at the edge above the face

  const A = on('in this town'), B = on('giant octopus'), C = on('it even'), C2 = on('to school'), N1 = on('but every night'), N2 = on('he sings'), SONG = on('same sad song', 2) + .55, L0 = on('last night', -1), L1 = on('something sang'), L2 = L1 + 1.55;
  const EY = on('two eyes'), EY2 = on('each one'), SM = on('sea monster'), CR = on('but our octopus'), GO = on('so me'), DN = on('went down', 1) + .15, DK = DN + 1.15, MO = on('the monster'), SI = on('and sang'), SI2 = SI + 1.5, MOM = on('it was his'), JB = on('our giant octopus'), BK = on('and on her'), CO = on('a whole country'), Q = on('so baby');
  const DUSK = { sunDir: new THREE.Vector3(-.5, .55, .7), sunColor: 0xffd0a0, sun: 3.0, skyLight: 0xc8a0e8, sky: 1.5, fillSky: 0xffc0c0, fillGround: 0xa08ae0, fill: .95, bloom: .36, exposure: .88 };
  const calmTub = u => ({ x: 37, y: .2 + bob(37, 128, u), z: 128, ry: PI - .35, rz: .05 * Math.sin(u * 2) });
  return [
    // 1  Finn waves, the camera flies back: the town stands on an octopus
    { at: 0, size: 190, ahead: .8, cam: [[0, [1.5, E0[1] + 4.5, 74], [.2, E0[1] + 3.6, 60], 48], [.2, [2, E0[1] + 6, 82], [0, E0[1] + 2, 60], 48], [1, [-34, 80, 318], [0, 34, 20], 50]],
      people: [{ who: 'finn', x: -1, y: E0[1], z: 60, clip: 'Wave', ry: .1 }, ...street('Walk', [['dana', -3, 40, .3], ['bob', 4, 34, PI], ['ivy', 2, 22, 0]])],
      baby: u => ({ pose: wide(u), lid: -.1, look: [0, .12] }), fx: (u, T) => { T.use('Penguin', { x: 2, y: E0[1] + .5 * Math.abs(Math.sin(u * 7)), z: 60.4, ry: -.15 }); } },
    // 2  his happy face, arms up
    { at: B, size: 150, cam: [[0, [22, 14, 372], [0, 46, 60], 50], [1, [8, 18, 338], [0, 48, 60], 50]],
      people: [{ who: 'finn', x: -1, y: E0[1], z: 60, clip: 'Cheer' }], baby: u => ({ pose: cheer(u + .4), joy: 1, lid: .12, mouth: .5 * S(u, .1, .3) }),
      fx: (u, T) => { T.use('Penguin', { x: 2, y: E0[1], z: 60.4 }); splash(T, u - .05, [75, 0, 120], 1.7, 44); splash(T, u - .2, [-75, 0, 120], 1.7, 44); } },
    // 3  an arm throws the school bus
    (() => { const rel = .62, pose = u => { const w = S(u, 0, .34), th = S(u, .40, .70); return { 7: wide(u)[7], 0: s => [.28 * (1 - th), 1.05 + .10 * w * s - .30 * w + 1.25 * th * S(s, 0, .9) - .25 * s * w * (1 - th)] }; }; let p0;
      return { at: C, size: 170, cam: [[0, [-6, 104, 330], [44, 70, 60], 50], [.45, [-14, 112, 318], [38, 82, 50], 50], [1, [-36, 138, 280], [10, 88, 0], 52]], shake: u => .8 * Math.exp(-7 * Math.abs(u - rel)),
        baby: u => ({ pose: pose(u), look: [.1, .25], lid: -.15, mouth: .25 * S(u, .3, .6) }),
        fx: (u, T) => { const q = baby.octo.arm(0, .985, 7); if (u < rel) { p0 = q; T.use('Bus', { x: q[0], y: q[1], z: q[2], ry: PI, rx: -.5 * S(u, .3, .6), s: 2.1 }); }
          else { baby.octo.set({ ...baby.now, pose: pose(rel) }); const a = baby.octo.arm(0, .985, 7), k = u - rel; baby.octo.set(baby.now); const x = a[0] * (1 - k * .7), y = a[1] + 34 * k - 32 * k * k, z = a[2] - 120 * k; T.use('Bus', { x, y, z, ry: PI, rx: -.5 + 1.1 * k, s: 2.1 }); for (let i = 1; i < 14; i++) { const j = k - i * .02; if (j > 0) T.puff(a[0] * (1 - j * .7), a[1] + 34 * j - 32 * j * j, a[2] - 120 * j, 1.5 * (1 - i / 14), '#ffffff'); } T.ring(a[0], a[1], a[2], 26 * (1 - Math.exp(-7 * k)), '#ffffff', .8 * (1 - k * 2.2)); } } }; })(),
    // 4  it lands right in front of the school
    { at: C2, size: 46, cam: [[0, [9, H(0, -14) + 4.5, -6], [0, H(0, -38) + 12, -44], 56], [.3, [8, H(0, -14) + 4.5, -7], [0, H(0, -38) + 7, -42], 54], [1, [6.5, H(0, -14) + 5, -9], [0, H(0, -38) + 6.5, -42], 50]], shake: u => u > .3 ? 1.1 * Math.exp(-7 * (u - .3)) : 0,
      people: [...street([[0, 'Panic'], [.55, 'Cheer']], [['leo', -7.5, -30, .9], ['ruby', 8, -34, -.9], ['max', -9.5, -37, .8]])], baby: u => ({}),
      fx: (u, T) => { const y0 = H(0, -36), k = Math.min(1, u / .3), b = u > .3 ? 2.6 * Math.abs(Math.sin((u - .3) * 9)) * Math.exp(-4.5 * (u - .3)) : 0; T.use('Bus', { x: 0, y: y0 + 34 * (1 - k * k) + b, z: lerp(-18, -37, k), ry: .62, rx: .25 * (1 - k), rz: .12 * Math.sin((u - .3) * 14) * Math.exp(-4 * Math.max(0, u - .3)) * (u > .3), s: [1, u > .3 ? 1 - .25 * Math.exp(-9 * (u - .3)) * Math.cos(22 * (u - .3)) : 1, 1] });
        if (u > .3) { burst(T, 'puff', u - .3, 30, [0, y0 + .5, -37], 26, .7, ['#f3e2c4', '#ffffff', '#e2cda6'], { g: 2, life: .8, up: .3 }); T.ring(0, y0 + .5, -37, 20 * (1 - Math.exp(-6 * (u - .3))), '#fff0c8', .9 - (u - .3) * 2, true); burst(T, 'chunk', u - .3, 30, [0, y0 + 4, -37], 24, .5, ['#ffd02e', '#ff5b9c', '#4fd1ff', '#8be04a'], { g: 16, life: 1.6, up: 1.2 }); } } },
    // 5  night falls over the town
    { at: N1, size: 200, night: 1, look: NIGHT, sea: ['night'], cam: [[0, [190, 130, 250], [0, 34, 0], 46], [1, [150, 112, 262], [0, 32, 10], 46]], baby: u => ({ pose: wide(u), lid: .25, sad: .5 }) },
    // 6  he sings
    { at: N2, size: 150, night: 1, look: NIGHT, sea: ['night'], cam: [[0, [-44, 20, 260], [-2, 30, 60], 48], [1, [-10, 26, 226], [0, 30, 60], 46]], people: [{ who: 'finn', x: -1, y: E0[1], z: 60, clip: 'Sad' }],
      baby: u => ({ pose: wide(u), sad: 1, lid: .18, mouth: S(u, 0, .25) * (.75 + .2 * Math.sin(u * 5)), look: [.1 * Math.sin(u), .3] }), fx: (u, T) => { T.use('Penguin', { x: 2, y: E0[1], z: 60.4 }); song(T, u, [0, 14, 100], { r: 90, a: .3 }); notes(T, u + .4, [0, 18, 104], { n: 14, s: 4, v: 15, w: 46 }); T.light(0, 0, 20, 130, '#7ff0ff', 9000); } },
    // 7  Finn and the penguin listen
    { at: SONG + .2, size: 40, night: 1, look: NIGHT, sea: ['night'], cam: [[0, [7, E0[1] + 4.6, 75], [.6, E0[1] + 3.4, 60], 44], [1, [4, E0[1] + 4.4, 73.5], [.6, E0[1] + 3.4, 60], 42]], people: [{ who: 'finn', x: -1, y: E0[1], z: 60, clip: 'Sad', ry: .15 }],
      baby: u => ({ pose: wide(u), sad: 1, mouth: .7 }), fx: (u, T) => { T.use('Penguin', { x: 2, y: E0[1], z: 60.4, ry: -.25, rz: .1 * Math.sin(u * 2.5), rx: .12 }); T.light(0, 4, E0[1] + 7, 76, '#ffe2c0', 850); notes(T, u + 3, [0, E0[1] - 6, 66], { n: 9, s: .9, v: 3.4, w: 8, dz: .1 }); } },
    // 8  last night …
    { at: L0, size: 150, night: 1, look: NIGHT, sea: ['ink'], cam: [[0, [26, 34, 275], [2, 32, 60], 46], [1, [12, 30, 250], [0, 31, 60], 45]], baby: u => ({ pose: wide(u), sad: .9, lid: S(u, 0, .35) * .9, mouth: 0 }), people: [{ who: 'finn', x: -1, y: E0[1], z: 60, clip: 'Sad' }], fx: (u, T) => T.use('Penguin', { x: 2, y: E0[1], z: 60.4 }) },
    // 9  … something sang back
    { at: L1, size: 40, night: 1, look: NIGHT, sea: ['ink'], shake: u => .16 * S(u, .3, .7), cam: [[0, [-4, E0[1] + 2.2, 73], [.4, E0[1] + 3.6, 60], 44], [1, [-2.6, E0[1] + 2.4, 70.5], [.4, E0[1] + 3.7, 60], 42]], people: [{ who: 'finn', x: -1, y: E0[1], z: 60, clip: [[0, 'Idle'], [.38, 'Panic', .8, .12]] }],
      baby: u => ({ pose: wide(u) }), fx: (u, T) => { const k = S(u, .3, .5); T.use('Penguin', { x: 2, y: E0[1] + (u > .35 ? 1.1 * Math.abs(Math.sin((u - .35) * 11)) * Math.exp(-2.5 * (u - .35)) : 0), z: 60.4, rz: .1 * k * Math.sin(u * 30) }); T.light(0, 0, E0[1] - 2, 74, '#c8f2ff', 620 * k * (.9 + .1 * Math.sin(u * 8))); T.light(1, -5, E0[1] + 8, 75, '#ffe2c8', 500); notes(T, u - .3, [0, E0[1] - 8, 68], { n: 9, s: .9, v: 7, w: 8, dz: .05, life: 2 }); } },
    // 10 he hears it, too: the water glows
    { at: L2, size: 170, night: 1, look: NIGHT, sea: ['ink', { ripple: 1, clear: .7 }], cam: [[0, [30, 46, 262], [0, 24, 60], 46], [1, [14, 64, 250], [0, 16, 70], 46]], baby: u => ({ pose: wide(u), lid: -.35 * S(u, .1, .3) + .1, look: [0, -.45 * S(u, .15, .5)], mouth: .35 * S(u, .1, .3), blink: false }), people: [{ who: 'finn', x: -1, y: E0[1], z: 60, clip: 'Panic' }],
      fx: (u, T) => { T.use('Penguin', { x: 2, y: E0[1], z: 60.4 }); T.light(0, 0, -6, 130, '#4fe6ff', 26000 * (.7 + .3 * Math.sin(u * 7))); for (let i = 0; i < 4; i++) { const k = (u / 1.5 + i / 4) % 1; T.ring(0, 1.6, 150, 15 + 120 * k, '#7ff0ff', .8 * (1 - k), true); } } },
    // 11 two eyes open under the town
    { at: EY, size: 240, ahead: .1, night: 1, look: NIGHT, sea: ['ink', { clear: .06 }], cam: [[0, [0, 430, 190], [0, 0, 62], 50], [1, [0, 470, 205], [0, 0, 74], 50]], baby: u => ({ pose: hang(u, .5), look: [0, -.3], lid: -.2 }),
      fx: (u, T) => { const o = S(u, .28, .62), g = .015 + .985 * o; for (const x of [-1, 1]) { if (o > .01) T.use('DeepEye', { x: 64 * x, y: -14, z: 178, ry: -.1 * x, s: [5.2, 3, 5.9 * g] }); } T.light(0, 0, 20, 215, '#ffb21a', 9000 * o); } },
    // 12 bigger than the school
    { at: EY2, size: 130, night: 1, look: NIGHT, sea: ['ink', { clear: .06 }], cam: [[0, [-26, 128, 34], [14, 16, -104], 52], [1, [-40, 168, 20], [16, 2, -122], 52]], baby: u => ({ lid: -.2, pose: hang(u, .5) }),
      fx: (u, T) => { const b = Math.max(0, 1 - Math.abs(u - 1.05) / .1); T.use('DeepEye', { x: 26, y: -12, z: -182, ry: .12, s: [5.6, 3, 6.6 * (1 - .96 * b)] }); T.light(0, 26, 30, -150, '#ffb21a', 14000 * (1 - b)); } },
    // 13 sea monster!
    { at: SM, size: 60, night: 1, look: NIGHT, sea: ['ink'], shake: u => .12, cam: [[0, [1, H(0, 52) + 6.2, 56.5], [0, H(0, 40) + 4.2, 40], 52], [1, [-1, H(0, 52) + 5.2, 53.5], [0, H(0, 40) + 4.6, 40], 50]],
      people: [{ who: 'mayor', x: 0, z: 43.5, y: H(0, 43.5), clip: 'Panic' }, ...[['dana', -4.6, 30], ['leo', 4.8, 27], ['bob', -3, 18], ['ruby', 2.6, 14], ['gus', 5, 38], ['max', -5.4, 40], ['ivy', .4, 5], ['grant', -1.5, -6]].map(([who, x, z], i) => ({ who, clip: 'Flee', offset: rand(i), move: u => { const q = z + (i % 2 ? 9 : 7) * u; return { x: x + Math.sin(u * 3 + i) * .6, z: q, y: H(x, q), ry: .25 * Math.sin(u * 3 + i) }; } }))], baby: u => ({}),
      fx: (u, T) => { for (const x of [-1, 1]) T.use('Cannon', { x: x * 5.6, y: H(5, 47), z: 47.5, ry: x * .15, s: .9 }); T.light(0, 0, H(0, 50) + 8, 52, '#ffc060', 1500 * (.88 + .12 * Math.sin(u * 12))); } },
    // 14 a giant tear
    { at: CR, size: 70, night: 1, look: NIGHT, sea: ['night'], cam: [[0, [52, 19, 176], [27, 15, 84], 50], [1, [46, 15, 164], [27, 13.5, 84], 48]], baby: u => ({ pose: wide(u, .5), sad: 1, lid: .28, look: [-.12, -.35] }), people: crew(u => calmTub(u), 'Reach'),
      fx: (u, T) => { tub(T, u, calmTub(u), { dome: 0 }); T.each(4, (i, r) => { const a = u - .1 - i * .62; if (a < 0) return; const x = 31, z = 92.5, w = S(a, 0, .3), f = Math.max(0, a - .35), y = 15.5 - 1.5 * w - 15 * f * f; if (y > 0) T.glow(x, y, z + 1.3 * f, [2.1 * w, (2.6 + 1.8 * f) * w, 1.9 * w], '#8fdcff', 1.15); else splash(T, a - .35 - 1, [x, .3, z + 1.3], .42, 16); }); T.light(0, 34, 22, 118, '#9fdcff', 3000); } },
    // 15 down they go
    (() => { const p = u => ({ x: 0, y: .3 + bob(0, 190, u) + 1.4 * S(u, .55, .8) - 26 * S(u, .78, 1.9), z: 190, ry: .5, rx: .55 * S(u, .7, 1.0) }); return { at: GO, size: 34, night: 1, look: NIGHT, sea: ['night'], cam: [[0, [8, 11.5, 211], [0, 4.4, 190], 46], [1, [5, 10.5, 209], [0, 3.6, 190], 46]], baby: u => ({ pose: wide(u), sad: .6 }), people: crew(p, [[0, 'Show'], [.5, 'Idle']]),
      fx: (u, T) => { tub(T, u, p(u), { dome: S(u, .28, .5) }); splash(T, u - 1.02, [0, .5, 190], .7, 54); T.light(0, 2, 9, 200, '#ffe0a0', 260); } }; })(),
    // 16 past his arms and the jellyfish
    (() => { const p = u => ({ x: 6 + 3 * Math.sin(u), y: -44 - 17 * u, z: 186 - 2 * u, ry: .5, rx: .3 }); return { at: DN, size: 90, look: WET, sea: ['blue', u => ({ mix: ['abyss', S(u, .3, 1.3) * .8] })], cam: [[0, [20, -44, 214], [3, -43, 180], 54], [1, [18, -61, 212], [4, -62, 178], 54]], baby: u => ({ pose: hang(u), sad: .7, look: [0, -.4] }), people: crew(p, 'Idle'),
      fx: (u, T) => { tub(T, u, p(u)); bubbles(T, u, 50, [6, -46 - 12 * u, 186], 30, 60, .55, 22); jellies(T, u, 9, [4, -62, 160], 26, 46); school(T, u, 26, [-6, -70, 110], 24, 1.4); } }; })(),
    // 17 something huge in the dark
    (() => { const p = u => ({ x: 0, y: -60 - 6 * u, z: 175 - 6 * u, ry: PI - .3, rx: .1 }); return { at: DK, size: 160, look: DARK, secret: 1, sea: ['abyss'], cam: [[0, [10, -48, 222], [0, -66, 120], 52], [1, [8, -52, 214], [0, -70, 120], 52]], mama: u => ({ y: -104, lid: 1 - .75 * S(u, .35, .75), glow: .3 + .12 * Math.sin(u * 3), plain: true, blink: false, style: 'swim' }), people: crew(p, 'Idle'),
      fx: (u, T) => { tub(T, u, p(u)); bubbles(T, u, 22, [0, -55, 175], 20, 50, .4, 12); T.light(0, 9, -52, 200, '#ffe6c0', 1500); } }; })(),
    // 18 the mouth opens
    (() => { const p = u => ({ x: 0, y: -79 + .8 * Math.sin(u * 2), z: 152 + 5 * S(u, .4, 1.2), ry: PI, rx: .05 }); return { at: MO, size: 120, look: DARK, secret: 1, sea: ['abyss'], shake: u => .35 * S(u, .35, .6) * (1 - S(u, 1, 1.4)), cam: [[0, [6, -66, 200], [0, -72, 90], 52], [1, [3, -69, 192], [0, -73, 90], 52]], mama: u => ({ y: -88, mouth: 1.5 * S(u, .35, 1.0), lid: .0, glow: .35 + .3 * S(u, .4, 1.2), plain: true, look: [0, -.3], blink: false, style: 'swim' }), people: crew(p, 'Panic'),
      fx: (u, T) => { tub(T, u, p(u)); bubbles(T, u, 40, [0, -74, 130], 24, 40, .6, 16); T.light(0, 9, -68, 182, '#ffe6c0', 1300); T.light(1, 0, -78, 108, '#ff6fa8', 3000 * S(u, .5, 1.1)); } }; })(),
    // 19 and sings his song: everything lights up
    { at: SI, size: 200, secret: 1, look: DEEP, sea: ['abyss', u => ({ mix: ['glow', S(u, 0, .9)] })], cam: [[0, [13, -62, 290], [0, -72, 60], 50], [1, [-12, -66, 320], [0, -74, 60], 50]], mama: u => ({ y: -88, mouth: .9 + .25 * Math.sin(u * 5), lid: .12, sad: .5, glow: .5 + .6 * S(u, 0, .8), style: 'swim' }), people: crew(u => ({ x: 0, y: -84, z: 200, ry: PI, s: 1.5 }), 'Raise'),
      fx: (u, T) => { tub(T, u, { x: 0, y: -84, z: 200, ry: PI, s: 1.5 }); song(T, u, [0, -79, 98], { r: 150, a: .4 }); notes(T, u + .8, [0, -72, 102], { n: 18, s: 5, v: 17, w: 64 }); jellies(T, u, 14, [0, -70, 130], 80, 120, 3.4); T.light(0, 0, -70, 150, '#7ff0ff', 16000); } },
    // 20 Finn understands
    { at: SI2, size: 30, secret: 1, look: { ...DEEP, fill: 1.3 }, sea: ['glow'], cam: [[0, [-3, -41, 220], [.2, -46.8, 200], 42], [1, [2, -41.6, 218.5], [.2, -46.6, 200], 41]], people: crew(u => ({ x: 0, y: -51 + .3 * Math.sin(u * 2), z: 200, ry: .42 }), [[0, 'Idle'], [.5, 'Cheer']]),
      fx: (u, T) => { tub(T, u, { x: 0, y: -51 + .3 * Math.sin(u * 2), z: 200, ry: .42 }); T.light(0, 0, -44, 212, '#9ff4ff', 420 + 160 * Math.sin(u * 6)); notes(T, u + 2.6, [0, -56, 196], { n: 12, s: 1.1, v: 6, w: 9, dz: -.1 }); jellies(T, u, 8, [0, -46, 170], 20, 30, 1.6); bubbles(T, u, 30, [0, -48, 198], 18, 24, .25, 7); } },
    // 21 his mom!
    { at: MOM, size: 200, secret: 1, look: DEEP, sea: ['glow'], cam: [[0, [34, -62, 292], [2, -74, 110], 50], [1, [18, -65, 268], [1, -75, 112], 49]], mama: u => ({ y: -92, joy: 1, lid: .22, glow: .9, look: [.0, -.28], style: 'swim', pose: { 0: s => [.3 - 2.3 * S(s, .3, .95), -.42 + .08 * Math.sin(u * 2 - 4 * s) + .75 * S(s, .45, .95)], 7: s => [-.3 + 2.3 * S(s, .3, .95), -.5 + .08 * Math.sin(u * 2 - 4 * s) + .75 * S(s, .45, .95)] } }),
      baby: u => ({ x: 2, y: -92 + 1.2 * Math.sin(u * 3), z: 128, ry: 1.5 - .9 * S(u, .15, .7), rz: .08 * Math.sin(u * 4), s: .17, joy: 1, lid: .15, mouth: .5, style: 'swim', t: u * 1.8 }), fx: (u, T) => { hearts(T, u - .4, [0, -84, 142], { s: 2.4, w: 44, v: 13 }); bubbles(T, u, 40, [0, -76, 130], 90, 70, .9, 14); jellies(T, u, 8, [0, -60, 60], 110, 90, 3.4); T.light(0, 10, -60, 170, '#ffc0e0', 9000); } },
    // 22 just a baby: the picture grows
    { at: JB, size: 230, secret: 1, look: DUSK, dusk: 1, sea: ['dusk'], cam: [[0, [7, 9, 176], [0, 4.5, 130], 42], [.34, [8, 10, 182], [0, 5, 130], 42], [.9, [44, 30, 312], [2, 22, 40], 52], [1, [46, 31, 316], [2, 22, 40], 52]], shake: u => .9 * S(u, .55, .9) * (1 - S(u, 1.1, 1.7)),
      baby: u => ({ x: 0, y: .2, z: 130, s: .15, ry: .2, joy: .6, lid: -.05, pose: wide(u), t: u * 1.5 }), mama: u => ({ y: -150 * (1 - S(u, .25, 1.25)) - 2, pose: wide(u), joy: 1, lid: .04, look: [0, -.35] }),
      fx: (u, T) => { const q = u - .55; if (q > 0) { T.each(220, (i, r) => { const a = i / 220 * 2 * PI, k = q / (1 + .5 * r(1)); if (k > 1) return; T.glow(Math.cos(a) * (88 + 26 * k), 34 * (k - k * k) * 2.2 * (.6 + .7 * r(2)), Math.sin(a) * (96 + 26 * k), 1.5 * (1 - k) * (.5 + .8 * r(3)) * Math.min(1, k * 8), FOAM[i % 3], .95); });
        T.each(60, (i, r) => { const k = (q * 1.3 + r(1)) % 1, a = -.9 + 1.8 * r(2) + PI / 2; const f = 1 - S(q, .8, 1.5); T.glow(Math.cos(a) * 87, 44 * (1 - k * k), Math.sin(a) * 95, [.5 * f, 1.7 * f, .5 * f], '#dff4ff', .95); }); } } },
    // 23 on her back …
    { at: BK, size: 60, secret: 1, look: DUSK, dusk: 1, sea: ['dusk'], cam: [[0, [5, 9.6, 208], [0, 5.2, 190], 48], [1, [3.4, 9, 206.5], [0, 5.5, 190], 47]], people: crew(u => ({ x: 0, y: .3 + bob(0, 190, u), z: 190, ry: .25 }), 'Reach'), mama: u => ({ y: -2, pose: wide(u), joy: 1, lid: .1 }), baby: u => ({ x: 42, y: .2, z: 150, s: .1, ry: .1, joy: 1, lid: .1, pose: wide(u) }), fx: (u, T) => tub(T, u, { x: 0, y: .3 + bob(0, 190, u), z: 190, ry: .25 }, { dome: 0, peng: .3 }) },
    // 24 … a whole country
    { at: CO, size: 130, ahead: 1, look: DUSK, dusk: 1, sea: ['dusk'], cam: [[0, [-26, 74, 92], [-8, 54, 0], 54], [.5, [30, 96, 128], [0, 50, -10], 52], [1, [88, 128, 176], [0, 36, 0], 50]], mama: u => ({ y: -2, joy: 1, lid: .1 }), baby: u => ({ x: 96, y: .2, z: 120, s: .15, ry: -.2, joy: 1, lid: .1 }),
      fx: (u, T) => { T.each(7, (i, r) => { const x = -50 + 100 * r(1) + 3 * u, y = 76 + 14 * r(2), z = -70 + 95 * r(3); for (let j = 0; j < 6; j++) T.puff(x + (j - 2.5) * 2.5, y + .5 * (j % 2), z + 1.6 * Math.sin(j * 2), [2.6 - .5 * Math.abs(j - 2.5), 1.5 + .7 * ((j + 1) % 2) - .25 * Math.abs(j - 2.5), 2.1], '#fff3ee'); }); T.each(9, (i, r) => { const a = u * .9 + i * .7; T.chunk(Math.cos(a) * 34, 84 + 2 * Math.sin(u * 7 + i), Math.sin(a) * 34, [1.8, .12, .4], '#ffffff', [0, -a, .5 * Math.sin(u * 14 + i)]); }); } },
    // 25 the question
    { at: Q, size: 240, ahead: .5, look: DUSK, dusk: 1, sea: ['dusk'], cam: [[0, [2, 12.6, 216.5], [0, 7.6, 200], 54], [1, [0, 13.4, 219.5], [0, 8.4, 200], 54]],
      people: crew(u => ({ x: 0, y: .3 + bob(0, 200, u), z: 200 }), 'Raise', { hold: [{ name: 'SignBaby', key: 'b', s: .78, rot: [0, 0, .12], lift: [0, .5, -.1], move: u => ({ s: .78 * Math.min(1, .01 + 7 * Math.max(0, u - .28)) }) }, { name: 'SignMama', key: 'm', left: true, s: .78, rot: [0, 0, -.12], lift: [.15, 1.25, -.7], move: u => ({ s: .78 * Math.min(1, .01 + 7 * Math.max(0, u - .75)) }) }] }),
      baby: u => ({ x: -25, y: 2 * Math.abs(Math.sin(u * 4)) * S(u, .3, .5), z: 62, s: .2, ry: .3, joy: 1, lid: .1, mouth: .5, pose: wide(u), t: u * 1.4 }), mama: u => ({ x: 46, y: -3, z: -250, s: 1.5, ry: -.12, joy: 1, lid: .1, glow: .1, pose: wide(u) }),
      fx: (u, T) => { const q = { x: 0, y: .3 + bob(0, 200, u), z: 200 }; tub(T, u, q, { dome: 0, at: [1.35, 1.1, 1.15] }); hearts(T, u - 1.3, [20, 24, 90], { n: 14, s: 2.4, w: 50, v: 12 }); } },
  ];
}
