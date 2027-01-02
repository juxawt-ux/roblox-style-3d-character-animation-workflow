// Ready-made particle effects for director.js shots. u = seconds since the effect began.
import * as THREE from 'three';
import { smooth, rand } from './director.js';
const TAU = Math.PI * 2;
// things thrown out from a point, pulled down by g
export const burst = (T, kind, u, n, [x, y, z], v, size, colors, { g = 14, life = .8, seed = 0, up = .5, gain = 2.2, flat } = {}) => { if (u < 0) return; T.each(n, (i, r) => {
  const a = r(1 + seed) * TAU, s = v * (.45 + .75 * r(2 + seed)), e = (r(3 + seed) - .2) * up * 2, k = u / (life * (.6 + .6 * r(4 + seed))); if (k > 1) return;
  const drag = (1 - Math.exp(-2.4 * u)) / 2.4, px = x + Math.cos(a) * s * drag, py = Math.max(.1, y + e * s * drag - g * u * u / 2), pz = z + Math.sin(a) * s * drag, q = size * (.5 + .8 * r(5 + seed)) * (kind === 'puff' ? Math.sqrt(k) * 1.6 * (1 - k ** 3) : 1 - k * k), c = colors[i % colors.length];
  kind === 'chunk' ? T.chunk(px, py, pz, q, c, [u * 7 * r(6) + i, u * 6, i]) : kind === 'puff' ? T.puff(px, py, pz, flat ? [q * 1.5, q * .45, q * 1.1] : q, c) : T.glow(px, py, pz, q, c, gain); }); };
export const flames = (T, u, n, [x, y, z], r0, h, colors, size = .5) => T.each(n, (i, r) => { const k = (u * (1.3 + r(1)) + r(2)) % 1, a = r(3) * TAU + u, q = r0 * (.35 + .65 * r(4)) * (1 - k * .55); T.glow(x + Math.cos(a) * q, y + k * h * (.6 + .6 * r(5)), z + Math.sin(a) * q, [size * (1 - k) * .8, size * (1 - k) * 1.5, size * (1 - k) * .8], colors[Math.min(colors.length - 1, k * colors.length | 0)], 2.3); });
// jagged lightning between two points; the path jumps 16 times a second
const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), E = new THREE.Euler();
export const bolt = (T, u, a, b, { n = 9, w = .22, jag = 1.6, color = '#fff3a0', seed = 0, branches = 2 } = {}) => {
  const s0 = Math.floor(u * 16) * 7.7 + seed * 31, line = (p, q, n, w, s) => { let last = p; for (let i = 1; i <= n; i++) {
    const k = i / n, j = i === n ? 0 : jag, pt = [0, 1, 2].map(c => p[c] + (q[c] - p[c]) * k + (rand(s + i * 3.1 + c * 17) - .5) * 2 * j);
    A.set(...last); B.set(...pt); D.subVectors(B, A); const L = D.length(); E.setFromQuaternion(Q.setFromUnitVectors(UP, D.normalize()));
    T.glow((last[0] + pt[0]) / 2, (last[1] + pt[1]) / 2, (last[2] + pt[2]) / 2, [w, L * .58, w], color, 4, [E.x, E.y, E.z]); last = pt;
    if (i < n - 1 && i % 3 === 1 && branches-- > 0) line(pt, [pt[0] + (rand(s + i) - .5) * 12, pt[1] - 4 - 4 * rand(s + i + 1), pt[2] + (rand(s + i + 2) - .5) * 6], 3, w * .55, s + 90); } };
  line(a, b, n, w, s0); };
// a spinning funnel
export const tornado = (T, u, [x, y, z], h, r0, { n = 150, colors = ['#e6f4ff', '#c3dff2', '#ffffff'], spin = 9, kind = 'puff', size = .5 } = {}) => T.each(n, (i, r) => { const k = (i / n + u * .25) % 1, q = r0 * (.16 + .84 * k ** 1.3), a = r(3) * TAU + u * spin * (1.4 - .7 * k); const px = x + Math.cos(a) * q + Math.sin(u * 3 + k * 5) * r0 * .18, pz = z + Math.sin(a) * q; kind === 'puff' ? T.puff(px, y + k * h, pz, size * (.9 + 1.5 * k) * (.6 + .6 * r(1)), colors[i % colors.length]) : T.glow(px, y + k * h, pz, size * (.5 + 1.1 * k) * (.6 + .6 * r(1)), colors[i % colors.length], 2); });
// matter sucked from a place into the hammer
export const absorb = (T, u, from, to, n, size, colors, { kind = 'glow', spread = 3, turns = 1.5, gain = 2 } = {}) => T.each(n, (i, r) => { const k = (u * (1.1 + .5 * r(1)) + r(2)) % 1, e = k * k * (3 - 2 * k), a = r(3) * TAU + k * turns * TAU, q = spread * (1 - e) * (.4 + .6 * r(4)) + .15; const p = [0, 1, 2].map(c => from[c] + (to[c] - from[c]) * e); p[0] += Math.cos(a) * q; p[1] += Math.sin(a) * q * .8; p[2] += Math.sin(a) * q * .5; const s = size * (1 - .65 * k) * Math.min(1, k * 6); kind === 'puff' ? T.puff(...p, s, colors[i % colors.length]) : T.glow(...p, s, colors[i % colors.length], gain); });
export const POWERS = ['#39c0ff', '#ffe14a', '#ff6a1f', '#7be05a', '#b45cff', '#fff2b0', '#9fefff', '#a8713c', '#ff5f9a', '#d5dbe8'];
// every power as a ring of bright orbs with tails
export const orbit = (T, u, [x, y, z], r0, { size = .4, tail = 7, speed = 3.2, tilt = .35 } = {}) => POWERS.forEach((c, i) => { for (let k = 0; k < tail; k++) { const a = i / POWERS.length * TAU + u * speed - k * .085; T.glow(x + Math.cos(a) * r0, y + Math.sin(a * 2 + i) * tilt * r0 * .5, z + Math.sin(a) * r0, size * (1 - k / tail), c, 2.4); } });
export const rain = (T, u, n, w, h, cz, slant = .15) => T.each(n, (i, r) => { const y = h - (u * 38 + r(1) * h) % h; T.glow((r(2) - .5) * w - y * slant, y, cz + (r(3) - .5) * w, [.035, .9, .035], '#8fb4ff', .9, [0, 0, -slant]); });
export const dust = (T, u, n, c, v, colors = ['#cfc8d8', '#b0a8c0', '#8f88a4']) => burst(T, 'puff', u, n, c, v, 1.3, colors, { g: 0, up: .25, life: .9, flat: true });

// ---------- the living hammers ----------
export const TINT = { Lightning: ['#ffe14a', '#fff6c8', '#ffffff'], Mud: ['#6b4522', '#8d6233', '#54391c'], Moon: ['#fff2b0', '#ffffff', '#9fbaff'], Shadow: ['#b45cff', '#7a3fe0', '#3a1f6a'], Wind: ['#ffffff', '#cfe6f2', '#a9cfe4'], Metal: ['#e9edf4', '#9aa4b6', '#c8d0de'], Spike: ['#7be05a', '#fff3c4', '#4fb83a'], Time: ['#7be8ff', '#ffd23a', '#ffffff'], Sonic: ['#ff8fd0', '#ffffff', '#ff5fb4'],
  Sea: ['#39b8ff', '#8fe0ff', '#e8fbff'], Inferno: ['#ffd84a', '#ff9a1f', '#ff5a10'], Earth: ['#ffd04a', '#857a6a', '#6f6557'], Poison: ['#a6ff3a', '#6fd01a', '#d8ff8a'], Frost: ['#e8f8ff', '#8fd4ff', '#ffffff'], Legend: ['#ffd23a', '#ffffff', '#ffe9a0'] };
// its power leaking out around the head at h; q = seconds since this hammer was born (undefined: long ago)
export const aura = (T, u, name, [x, y, z], s = 1, q) => {
  const C = TINT[name]; if (!C) return; const P = (i, a, r, dy = 0) => [x + Math.cos(a) * r * s, y + dy * s, z + Math.sin(a) * r * s];
  if (name === 'Lightning') for (let i = 0; i < 4; i++) { const a = rand(Math.floor(u * 12) * 3 + i) * TAU, b = a + 1.4, r = 1.7 + .9 * rand(i + Math.floor(u * 12)); bolt(T, u, [x + Math.cos(a) * .7 * s, y + Math.sin(a) * .5 * s, z + .5 * s], [x + Math.cos(b) * r * s, y + Math.sin(b) * r * s, z + .4 * s], { n: 4, w: .06 * s, jag: .28 * s, seed: i, branches: 0 }); }
  if (name === 'Mud') T.each(14, (i, r) => { const k = (u * 1.1 + r(1)) % 1; T.puff(x + (r(2) - .5) * 2.6 * s, y - (.5 + 4.2 * k * k) * s, z + (r(3) - .5) * 1.2 * s, (.17 - .06 * k) * s, C[i % 3]); });
  if (name === 'Moon') { T.each(16, (i, r) => { const a = r(1) * TAU + u * (1 + r(2)), g = (1.7 + 1.3 * r(3)) * s; T.glow(x + Math.cos(a) * g, y + Math.sin(a) * g * .8, z + Math.sin(a * 2) * g * .5, .09 * s * (.5 + .5 * Math.sin(u * 8 + i * 2)), C[i % 3], 2.2); }); T.ring(x, y, z, (1.55 + .12 * Math.sin(u * 4)) * s, '#fff2b0', .35); }
  if (name === 'Shadow') T.each(34, (i, r) => { const k = (u * .9 + r(1)) % 1, a = r(2) * TAU + u * 2; T.glow(x + Math.cos(a) * (1.3 - .5 * k) * s, y + (-.6 + 2.8 * k) * s, z + Math.sin(a) * .9 * s, .3 * (1 - k) * s, C[i % 3], .8); });
  if (name === 'Wind') T.each(30, (i, r) => { const k = (i / 30 + u * .5) % 1, a = r(1) * .5 + k * 9 + u * 12, g = (1.2 + .8 * Math.sin(k * 6.3)) * s; T.puff(x + (k - .5) * 4 * s, y + Math.sin(a) * g, z + Math.cos(a) * g, .11 * s * Math.sin(k * 3.14), C[i % 3]); });
  if (name === 'Metal') T.each(16, (i, r) => { const a = r(1) * TAU + u * 4, g = (1.9 + .5 * r(2)) * s; T.chunk(x + Math.cos(a) * g, y + Math.sin(a * 2 + i) * .9 * s, z + Math.sin(a) * g, [.09 * s, .09 * s, .42 * s], C[i % 3], [u * 3 + i, i, 0]); });
  if (name === 'Spike') T.each(14, (i, r) => { const k = (u * 1.3 + r(1)) % 1, a = r(2) * TAU, g = (1.2 + 1.8 * k) * s; T.chunk(x + Math.cos(a) * g, y + Math.sin(a) * g, z + (r(3) - .5) * s, [.05 * s, .42 * (1 - k) * s, .05 * s], C[i % 3], [0, 0, a - 1.57]); });
  if (name === 'Time') for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - u * 3; T.glow(x + Math.cos(a) * 1.95 * s, y + Math.sin(a) * 1.95 * s, z, (i % 3 ? .08 : .15) * s, C[i % 3 ? 0 : 1], 2.2); }
  if (name === 'Sonic') for (let k = 0; k < 2; k++) { const e = (u * 1.5 + k / 2) % 1; T.ring(x, y, z, (.9 + 2.4 * e) * s, k ? '#ffffff' : '#ff8fd0', .7 * (1 - e)); }
  if (name === 'Sea') T.each(34, (i, r) => { const a = i * .5 + u * 6, g = (1.9 + .25 * Math.sin(i + u * 5)) * s; i % 2 ? T.glow(x + Math.cos(a) * g, y + Math.sin(a * .5 + i) * .5 * s, z + Math.sin(a) * g, (.12 + .1 * r(1)) * s, C[i % 3], 1.3) : T.glow(x + (r(2) - .5) * 2.6 * s, y - ((u * 3 + r(3) * 3) % 3) * s, z, .08 * s, C[0], 1.4); });
  if (name === 'Inferno') flames(T, u, 34, [x, y + .1 * s, z], 1.35 * s, 3.4 * s, C, .34 * s);
  if (name === 'Earth') T.each(13, (i, r) => { const a = i / 13 * TAU + u * 2, g = (2.0 + .3 * r(1)) * s; i % 3 === 1 ? T.glow(x + Math.cos(a) * g, y + Math.sin(u * 3 + i) * .5 * s, z + Math.sin(a) * g, .12 * s, '#ffd04a', 2) : T.chunk(x + Math.cos(a) * g, y + Math.sin(u * 2 + i) * .6 * s, z + Math.sin(a) * g, (.2 + .2 * r(2)) * s, C[i % 3], [u * 2 + i, i, 0]); });
  if (name === 'Poison') T.each(22, (i, r) => { const k = (u * .8 + r(1)) % 1; T.glow(x + (r(2) - .5) * 2.6 * s + Math.sin(u * 4 + i) * .15 * s, y + (-.3 + 2.8 * k) * s, z + (r(3) - .5) * 1.4 * s, (.06 + .14 * r(4)) * Math.sin(k * 3.14) * s, C[i % 3], 1.8); });
  if (name === 'Frost') T.each(30, (i, r) => { const a = r(1) * TAU + u * 1.6, k = (u * .5 + r(2)) % 1, g = (1 + 1.6 * r(3)) * s; T.glow(x + Math.cos(a) * g, y + (1.6 - 3.4 * k) * s, z + Math.sin(a) * g, .08 * s * (.6 + .4 * Math.sin(u * 9 + i)), C[i % 3], 2.2); });
  if (name === 'Legend') { T.each(26, (i, r) => { const k = (u * .9 + r(1)) % 1, a = r(2) * TAU, g = (.8 + 2.2 * k) * s; T.glow(x + Math.cos(a) * g, y + Math.sin(a) * g, z + (r(3) - .5) * s, .11 * (1 - k) * s, C[i % 3], 2.6); }); T.ring(x, y, z, (2.1 + .15 * Math.sin(u * 5)) * s, '#ffe9a0', .3); }
  if (q >= 0 && q < .9) { T.ring(x, y, z, 7 * s * (1 - Math.exp(-6 * q)), C[0], 1 - 1.6 * q); burst(T, name === 'Mud' ? 'puff' : 'glow', q, 46, [x, y, z], 13 * s, .26 * s, C, { g: 3, life: .7, seed: 9 }); }
};
