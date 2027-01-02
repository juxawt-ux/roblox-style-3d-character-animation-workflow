// Dark modern beat kit: 808 bass, hard drums, cowbell, wide saw lead, choir, soft piano.
// Everything runs on one steady tempo, so a whole short sounds like one song.
import { Track, SR, hz } from './synth.mjs';
const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let seed = 77; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const phase = f => { let p = 0; return t => (p = (p + f(t) / SR) % 1); };
const low = () => { let a = 0, b = 0; return (x, f) => { const k = 1 - Math.exp(-TAU * f / SR); a += k * (x - a); b += k * (a - b); return b; }; };

// tempo whose beats fall closest to the big story moments
export const tempo = (marks, from = 132, to = 148) => {
  let best = { e: 1e9 };
  for (let bpm = from; bpm <= to; bpm += .05) { const b = 60 / bpm, e = marks.reduce((s, [t, w = 1]) => { const x = t / b; return s + w * ((x - Math.round(x)) * b) ** 2; }, 0); if (e < best.e) best = { e, bpm, beat: b }; }
  return best;
};

export class Song {
  constructor(seconds) { this.drums = new Track(seconds); this.tone = new Track(seconds); this.soft = new Track(seconds); this.kicks = []; }
  kick(t, g = .9) { this.kicks.push([t, g]); const o = phase(t => 46 + 190 * Math.exp(-t * 38)); this.drums.add(t, .3, g, 0, t => Math.tanh(1.8 * Math.sin(TAU * o(t))) * Math.exp(-t * 11) + (t < .004 ? rnd() * .4 : 0)); }
  snare(t, g = .5) { const o = phase(t => 180 + 90 * Math.exp(-t * 40)), f = low(); this.drums.add(t, .26, g, 0, t => { const n = rnd(); return .7 * Math.sin(TAU * o(t)) * Math.exp(-t * 24) + (n - f(n, 1400)) * .8 * Math.exp(-t * 17); }); }
  hat(t, g = .14, open = false, pan = .25) { const f = low(); this.drums.add(t, open ? .22 : .05, g, pan, t => { const n = rnd(); return (n - f(n, 6500)) * Math.exp(-t * (open ? 16 : 75)); }); }
  crash(t, g = .3) { for (const s of [-.7, .7]) { const f = low(); this.drums.add(t, 1.6, g, s, t => { const n = rnd(); return (n - f(n, 4200)) * Math.exp(-t * 2.8); }); } }
  // 808: long round bass with a little grit, can glide to the next note
  sub(t, n, dur, g = .55, to = n) { const o = phase(t => hz(n + (to - n) * cl((t / dur - .6) / .4)) * (1 + .8 * Math.exp(-t * 60))); this.tone.add(t, dur, g * .8, 0, t => Math.tanh(2.2 * Math.sin(TAU * o(t))) * .8 * cl(t * 300) * Math.exp(-t * 1.3) * cl((dur - t) * 40)); }
  // short dark saw bass for riffs
  saw(t, n, dur = .12, g = .3, open = 900) { const a = phase(() => hz(n)), b = phase(() => hz(n) * 1.008), f = low(); this.tone.add(t, dur, g * 1.3, 0, t => f((a(t) + b(t)) - 1, 160 + open * Math.exp(-t * 16)) * 1.5 * cl(t * 400) * cl((dur - t) * 60)); }
  bell(t, n, g = .2, pan = 0) { const a = phase(() => hz(n)), b = phase(() => hz(n) * 1.504), f = low(); this.tone.add(t, .4, g * 1.8, pan, t => { const x = (a(t) < .5 ? 1 : -1) + .7 * (b(t) < .5 ? 1 : -1); return f(Math.tanh(x), 3200) * (.75 * Math.exp(-t * 26) + .4 * Math.exp(-t * 7)); }); }
  lead(t, n, dur, g = .12, open = 3800) { [-.13, -.06, 0, .07, .12].forEach((d, i) => { const o = phase(t => hz(n + d + .1 * Math.sin(TAU * 5 * t) * cl(t * 3 - .6))), f = low(); let p = (i * .37) % 1; this.tone.add(t, dur, g * 1.7, (i - 2) * .4, t => f(2 * ((o(t) + p) % 1) - 1, open) * cl(t * 120) * cl((dur - t) * 22)); }); }
  choir(t, notes, dur, g = .06, open = 1100) { notes.forEach((n, i) => [-.09, .09].forEach((d, j) => { const o = phase(t => hz(n + d + .08 * Math.sin(TAU * (4 + i * .3) * t))), f = low(); this.soft.add(t, dur, g, (j - .5) * 1.5, t => f(2 * o(t) - 1, open) * cl(t * 5) * cl((dur - t) * 5)); })); }
  piano(t, n, g = .25, pan = 0) { const f = hz(n), bright = 2600 / f; this.soft.add(t, 1.9, g, pan, t => { let s = 0; for (let k = 1; k < 7; k++) s += Math.sin(TAU * f * k * (1 + .0004 * k * k) * t) * Math.exp(-t * (1.9 + .9 * k)) * Math.exp(-k / Math.max(1, bright * .35)) * 1.5; return s * cl(t * 700); }); }
  pick(t, n, g = .2, pan = 0, open = 2200) { const a = phase(() => hz(n)), f = low(); this.soft.add(t, .4, g, pan, t => f(2 * a(t) - 1, 200 + open * Math.exp(-t * 14)) * 1.6 * Math.exp(-t * 7) * cl(t * 600)); }
  rise(t, dur, g = .25) { for (const s of [-.6, .6]) { const f = low(), h = low(); this.drums.add(t, dur, g, s, t => { const k = t / dur, n = rnd(); return (f(n, 500 + 9000 * k * k) - h(n, 200 + 2500 * k)) * 2 * k * k; }); } }
  roll(t, dur, beat, g = .32) { for (let x = 0; x < dur - .01;) { const k = x / dur; this.snare(t + x, g * (.35 + .65 * k)); x += k < .5 ? beat / 2 : k < .8 ? beat / 4 : beat / 8; } }
  // everything tonal steps back for a moment on each kick, then all is mixed and glued together
  mix(beat) {
    this.soft.echo(beat * .75, .32, .3).reverb(.3); this.tone.echo(beat * .75, .22, .14).reverb(.1);
    const n = this.tone.L.length, duck = new Float32Array(n).fill(1);
    for (const [t, g] of this.kicks) { const i0 = Math.round(t * SR), len = Math.round(.2 * SR); for (let i = 0; i < len && i0 + i < n; i++) if (i0 + i >= 0) duck[i0 + i] = Math.min(duck[i0 + i], 1 - .6 * Math.min(1, g) * (1 - i / len) ** 1.5); }
    for (const c of ['L', 'R']) for (let i = 0; i < n; i++) this.drums[c][i] = Math.tanh(.85 * (this.drums[c][i] + (this.tone[c][i] + .8 * this.soft[c][i]) * duck[i]));
    return this.drums;
  }
}
