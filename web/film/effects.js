// Ready-made particle effects for director.js shots. u = seconds since the effect began.
import * as THREE from 'three';
import { smooth, rand } from './director.js';
const TAU = Math.PI * 2;
// things thrown out from a point, pulled down by g
export const burst = (T, kind, u, n, [x, y, z], v, size, colors, { g = 14, life = .8, seed = 0, up = .5, gain = 2.2 } = {}) => { if (u < 0) return; T.each(n, (i, r) => {
  const a = r(1 + seed) * TAU, s = v * (.45 + .75 * r(2 + seed)), e = (r(3 + seed) - .2) * up * 2, k = u / (life * (.6 + .6 * r(4 + seed))); if (k > 1) return;
  const drag = (1 - Math.exp(-2.4 * u)) / 2.4, px = x + Math.cos(a) * s * drag, py = Math.max(.1, y + e * s * drag - g * u * u / 2), pz = z + Math.sin(a) * s * drag, q = size * (.5 + .8 * r(5 + seed)) * (kind === 'puff' ? Math.sqrt(k) * 1.6 * (1 - k ** 3) : 1 - k * k), c = colors[i % colors.length];
  kind === 'chunk' ? T.chunk(px, py, pz, q, c, [u * 7 * r(6) + i, u * 6, i]) : kind === 'puff' ? T.puff(px, py, pz, q, c) : T.glow(px, py, pz, q, c, gain); }); };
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
export const dust = (T, u, n, c, v, colors = ['#cfc8d8', '#b0a8c0', '#8f88a4']) => burst(T, 'puff', u, n, c, v, 1.3, colors, { g: 0, up: .25, life: .9 });
