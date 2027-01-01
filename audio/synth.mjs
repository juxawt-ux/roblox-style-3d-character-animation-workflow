// A small synthesiser in plain JavaScript. Every sound effect and every note of
// music is computed here: no samples, no downloads, nothing to license.
import { writeFileSync } from 'node:fs';
export const SR = 48000;
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

export class Track {
  constructor(seconds) { this.L = new Float32Array(Math.ceil(seconds * SR)); this.R = new Float32Array(this.L.length); }
  // mix in fn(t) for dur seconds, starting at `at`
  add(at, dur, gain, pan, fn) {
    const i0 = Math.round(at * SR), n = Math.round(dur * SR), l = gain * Math.cos((pan + 1) * Math.PI / 4), r = gain * Math.sin((pan + 1) * Math.PI / 4);
    for (let i = 0; i < n; i++) { const k = i0 + i; if (k < 0) { fn(i / SR); continue; } if (k >= this.L.length) break; const s = fn(i / SR) * Math.min(1, (n - i) / 240); this.L[k] += s * l; this.R[k] += s * r; }
    return this;
  }
  echo(time, feedback, wet) {
    for (const [a, d] of [[this.L, time], [this.R, time * 1.31]]) { const n = Math.round(d * SR), w = new Float32Array(a.length); for (let i = n; i < a.length; i++) { w[i] = (a[i - n] + w[i - n]) * feedback; } for (let i = 0; i < a.length; i++) a[i] += w[i] * wet; }
    return this;
  }
  // small bright room
  reverb(wet = .2) {
    const out = [this.L, this.R].map((a, c) => {
      const sum = new Float32Array(a.length);
      for (const d of [1557, 1617, 1491, 1422, 1277, 1356]) { const n = d + c * 23, b = new Float32Array(n); let lp = 0; for (let i = 0; i < a.length; i++) { const y = b[i % n]; lp = y * .75 + lp * .25; b[i % n] = a[i] + lp * .8; sum[i] += y / 6; } }
      for (const n of [556, 441, 341]) { const b = new Float32Array(n); for (let i = 0; i < a.length; i++) { const y = b[i % n], x = sum[i] + y * .5; b[i % n] = x; sum[i] = y - x * .5; } }
      return sum;
    });
    for (let i = 0; i < this.L.length; i++) { this.L[i] += out[0][i] * wet; this.R[i] += out[1][i] * wet; } return this;
  }
  save(path, peak = .89) {
    let m = 1e-9; for (const a of [this.L, this.R]) for (const x of a) m = Math.max(m, Math.abs(x));
    const n = this.L.length, b = Buffer.alloc(44 + n * 4), fade = .03 * SR;
    b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
    for (let i = 0; i < n; i++) { const f = Math.min(1, (n - i) / fade) * peak / m * 32767; b.writeInt16LE(Math.round(this.L[i] * f), 44 + i * 4); b.writeInt16LE(Math.round(this.R[i] * f), 46 + i * 4); }
    writeFileSync(path, b);
  }
}
const noiseBand = () => { let lo = 0, bp = 0; return (f, q) => { const k = 2 * Math.sin(Math.PI * Math.min(f, 9000) / SR), hp = rnd() - lo - bp / q; bp += k * hp; lo += k * bp; return bp; }; };
const sweep = f => { let p = 0; return t => Math.sin(p += TAU * f(t) / SR); };
export const hz = n => 440 * 2 ** ((n - 69) / 12);

// ---------- sound effects: fx.name(track, time, options) ----------
export const fx = {
  pop: (tr, at, { gain = .5, pitch = 1, pan = 0 } = {}) => { const o = sweep(t => pitch * (320 + 900 * (1 - Math.exp(-t * 55)))); tr.add(at, .12, gain, pan, t => o(t) * Math.exp(-t * 42) + (t < .003 ? rnd() * .5 : 0)); },
  whoosh: (tr, at, { dur = .6, gain = .6, from = 300, to = 2600, peak = .65, pan0 = -.6, pan1 = .6 } = {}) => { for (const side of [-1, 1]) { const b = noiseBand(); tr.add(at, dur, gain, side * .8, t => { const k = t / dur, e = k < peak ? (k / peak) ** 2 : ((1 - k) / (1 - peak)) ** 1.6, p = pan0 + (pan1 - pan0) * k; return b(from * (to / from) ** Math.sin(k * Math.PI * .7), 1.6) * e * (.6 + .4 * side * p); }); } },
  boing: (tr, at, { gain = .5, pitch = 1, pan = 0, dur = .55 } = {}) => { const f = t => pitch * (170 + 120 * Math.exp(-t * 5) * Math.sin(TAU * (13 * t - 5 * t * t)) + 90 * t), a = sweep(f), b = sweep(t => f(t) * 2.01), c = sweep(t => f(t) * 3.9); tr.add(at, dur, gain, pan, t => (a(t) + .5 * b(t) + .22 * c(t) * Math.exp(-t * 9)) * Math.exp(-t * 5.5) * clamp(t * 400)); },
  bell: (tr, at, { gain = .6, pitch = 1, pan = 0 } = {}) => { const parts = [[.5, .5, 1.1], [1, .8, 1.7], [1.2, .4, 2.3], [1.5, .3, 2.6], [2, .55, 2.8], [2.74, .25, 4.5], [3.01, .2, 5], [4.1, .14, 7]]; tr.add(at, 3, gain * .5, pan, t => parts.reduce((s, [r, a, d]) => s + a * Math.sin(TAU * 392 * pitch * r * t) * Math.exp(-t * d), 0) + rnd() * .4 * Math.exp(-t * 140)); },
  slide: (tr, at, { dur = .9, gain = .22, from = 480, to = 1500, pan = 0 } = {}) => { const o = sweep(t => from * (to / from) ** (t / dur) * (1 + .012 * Math.sin(TAU * 7 * t))); tr.add(at, dur, gain, pan, t => Math.tanh(1.3 * o(t)) * Math.sin(Math.PI * clamp(t / dur)) ** .5); },
  clack: (tr, at, { gain = .5, pan = 0 } = {}) => { const b = noiseBand(); tr.add(at, .09, gain, pan, t => b(2100, 3) * Math.exp(-t * 60) * 1.6 + Math.sin(TAU * 190 * t) * Math.exp(-t * 45)); },
  thump: (tr, at, { gain = .8 } = {}) => { const o = sweep(t => 42 + 110 * Math.exp(-t * 20)); tr.add(at, .5, gain, 0, t => o(t) * Math.exp(-t * 8)); },
  coin: (tr, at, { gain = .3, pan = 0, pitch = 1 } = {}) => tr.add(at, .5, gain, pan, t => { const f = (t < .07 ? 988 : 1319) * pitch, q = (f * t) % 1; return (.6 * Math.sin(TAU * q) + .25 * Math.sign(q - .5) + .2 * Math.sin(TAU * 2 * f * t)) * Math.exp(-Math.max(0, t - .07) * 9); }),
  register: (tr, at, { gain = .5 } = {}) => { fx.clack(tr, at, { gain }); fx.clack(tr, at + .07, { gain: gain * .8 }); for (const r of [1, 1.5]) tr.add(at + .1, .9, gain * .4, 0, t => Math.sin(TAU * 2350 * r * t) * Math.exp(-t * 6)); },
};

// ---------- instruments ----------
export const play = {
  marimba: (tr, at, n, gain = .3, pan = 0) => { const f = hz(n); tr.add(at, .5, gain, pan, t => Math.sin(TAU * f * t) * Math.exp(-t * 9) + .35 * Math.sin(TAU * f * 3.93 * t) * Math.exp(-t * 28) + .1 * Math.sin(TAU * f * 9.2 * t) * Math.exp(-t * 60)); },
  pluck: (tr, at, n, gain = .25, pan = 0) => { const N = Math.round(SR / hz(n)), b = Float32Array.from({ length: N }, rnd); let i = 0; tr.add(at, .55, gain, pan, () => { const a = b[i], c = b[(i + 1) % N]; b[i] = .4965 * (a + c); i = (i + 1) % N; return a; }); },
  bass: (tr, at, n, dur = .25, gain = .4) => { const f = hz(n); let lp = 0; tr.add(at, dur, gain, 0, t => { const q = (f * t) % 1; lp += .09 * ((q < .5 ? 1 : -1) * .5 + Math.sin(TAU * q) - lp); return lp * clamp(t * 300) * Math.exp(-t * 4); }); },
  bells: (tr, at, n, gain = .18, pan = 0, bend = 0) => { const a = sweep(t => hz(n + bend * t)), b = sweep(t => hz(n + bend * t) * 2.76); tr.add(at, 1.6, gain, pan, t => a(t) * Math.exp(-t * 2.6) + .3 * b(t) * Math.exp(-t * 7)); },
  pad: (tr, at, notes, dur, gain = .08, bend = 0) => notes.forEach((n, i) => [-.07, .07].forEach((d, j) => { const o = sweep(t => hz(n + d + bend * t * t + .12 * Math.sin(TAU * 4.5 * t))), o2 = sweep(t => 2 * hz(n + d + bend * t * t)); tr.add(at, dur, gain, j * 1.4 - .7, t => (o(t) + .3 * o2(t)) * clamp(t * 7) * clamp((dur - t) * 4)); })),
  kick: (tr, at, gain = .7) => { const o = sweep(t => 48 + 130 * Math.exp(-t * 32)); tr.add(at, .25, gain, 0, t => o(t) * Math.exp(-t * 14)); },
  clap: (tr, at, gain = .35) => { const b = noiseBand(); tr.add(at, .18, gain, .1, t => b(1500, 1.4) * ([0, .011, .022].some(d => t >= d && t < d + .005) ? 1.6 : Math.exp(-Math.max(0, t - .022) * 26))); },
  hat: (tr, at, gain = .12) => { let l = 0; tr.add(at, .05, gain, .25, t => { const x = rnd(), y = x - l; l = x; return y * Math.exp(-t * 85); }); },
};
// bouncy town groove: one call per bar; chord = [bass, third, fifth, octave] as MIDI notes
export function groove(tr, at, beat, chord, { melody = [], beats = 4, gain = 1, busy = true } = {}) {
  const [a, b, c, d] = chord;
  for (let i = 0; i < beats; i++) {
    const t = at + i * beat;
    play.kick(tr, t, .55 * gain); if (i % 2) play.clap(tr, t, .32 * gain);
    play.bass(tr, t, (i % 2 ? c - 24 : a - 24), beat * .7, .42 * gain);
    for (const n of [b, c, d]) play.pluck(tr, t + beat / 2 + (n - b) * .0006, n, .13 * gain, -.35);
    if (busy) for (let h = 0; h < 4; h++) play.hat(tr, t + h * beat / 4, (h % 2 ? .06 : .11) * gain);
  }
  for (const [when, note] of melody) { play.marimba(tr, at + when * beat, note, .34 * gain, .2); play.marimba(tr, at + when * beat, note + 12, .08 * gain, .4); }
}
