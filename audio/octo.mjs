// The track and effects for "octo", timed from the narration. The octopus' song is the tune of the whole short.
import { readFileSync } from 'node:fs';
import { Track, fx, play, hz, SR } from './synth.mjs';
import { tempo, kit } from './beat.mjs';
const words = JSON.parse(readFileSync(new URL('../web/film/octo.words.json', import.meta.url)));
const clean = s => s.toLowerCase().replace(/[^a-z']/g, ''), list = words.map(w => clean(w.text));
const on = (s, k = 0) => { const q = s.split(' '), i = list.findIndex((_, i) => q.every((w, j) => list[i + j] === w)); if (i < 0) throw new Error(s); return words[i + k].start - .04; };
const LEN = Math.ceil((words.at(-1).end + 2.6) * 30) / 30, out = n => new URL(`../public/octo-${n}.wav`, import.meta.url), TAU = Math.PI * 2;
// same cues as web/film/octo-shots.js
const B = on('giant octopus'), C = on('it even'), C2 = on('to school'), N1 = on('but every night'), N2 = on('he sings'), SONG = on('same sad song', 2) + .55, L0 = on('last night', -1), L1 = on('something sang'), L2 = L1 + 1.55, EY = on('two eyes'), EY2 = on('each one'), SM = on('sea monster'), CR = on('but our octopus'), GO = on('so me'), DN = on('went down', 1) + .15, DK = DN + 1.15, MO = on('the monster'), SI = on('and sang'), SI2 = SI + 1.5, MOM = on('it was his'), JB = on('our giant octopus'), BK = on('and on her'), CO = on('a whole country'), Q = on('so baby');

// ---- the song: a big soft voice gliding from note to note ----
const TUNE = [[0, 69], [.5, 72], [.9, 71], [1.35, 64], [1.95, 65], [2.3, 64]];
const sing = (tr, t, shift, { gain = .3, pan = 0, speed = 1, len = 3, wob = .25 } = {}) => {
  let p = 0, l1 = 0, l2 = 0; tr.add(t, len, gain, pan, x => { const q = x * speed; let n = TUNE[0][1]; for (const [a, b] of TUNE) if (q > a) n += (b - n) * Math.min(1, (q - a) * 7);
    p = (p + hz(n + shift + wob * Math.sin(TAU * 5.2 * x) * Math.min(1, x * 2)) / SR) % 1; const s = .6 * Math.sin(TAU * p) + .3 * Math.sin(TAU * 2 * p) + .16 * Math.sin(TAU * 3 * p) + .05 * Math.sin(TAU * 5 * p);
    return s * Math.min(1, x * 9) * Math.min(1, (len - x) * 2.2) * (.82 + .18 * Math.cos(TAU * Math.min(.5, Math.abs(((q * 2) % 1) - .5)))); });
};
const { beat } = tempo([[C, 1], [N1, 1], [EY, 1], [SM, 2], [MOM, 2], [CO, 2]], 112, 132);
const K = kit(LEN, beat), { m } = K, q = beat / 4, bars = (a, b, f) => { const i0 = Math.round(a / q), i1 = Math.round(b / q); for (let i = i0; i < i1; i++) f(i * q, (i - i0) % 16, (i - i0) >> 4, i - i0); };
const MAJ = [[48, 52, 55, 60], [43, 50, 55, 59], [45, 52, 57, 60], [41, 53, 57, 60]], MIN = [[45, 52, 57, 60], [41, 53, 57, 60], [38, 50, 57, 62], [40, 52, 56, 59]];
// steel-drum tune of the island
const ISLE = [[76, , , 79, , , 84, , 83, , 79, , 76, , 79, ,], [74, , , 79, , , 83, , 81, , 79, , 74, , , ,], [72, , , 76, , , 81, , 79, , 76, , 72, , 76, ,], [77, , , 81, , , 84, , 81, , 79, , 77, , 74, ,]];
const steel = (t, n, g, pan = 0) => { const f = hz(n); m.soft.add(t, .6, g, pan, x => (Math.sin(TAU * f * x + 1.4 * Math.sin(TAU * f * 2.01 * x) * Math.exp(-x * 9)) + .35 * Math.sin(TAU * f * 2 * x)) * Math.exp(-x * 6.5) * Math.min(1, x * 500)); };
const island = (a, b, { g = 1, drums = 1 } = {}) => bars(a, b, (t, s, bar) => { const c = MAJ[bar % 4], n = ISLE[bar % 4][s]; if (n) { steel(t, n, .30 * g, s % 4 ? .3 : -.3); steel(t, n - 12, .12 * g); }
  if (drums) { if ([0, 6, 8, 14].includes(s)) m.kick(t, .7 * g); if (s === 4 || s === 12) m.snare(t, .34 * g); m.hat(t, (s % 4 === 2 ? .15 : .07) * g, s === 14); } if ([0, 3, 6, 10, 12].includes(s)) m.sub(t, c[0] - 12, q * 2.4, .42 * g); if (s % 4 === 2) for (const x of c.slice(1)) m.pick(t, x + 12, .11 * g, .4); });
const pad = (a, b, c, g = .07, open = 900) => m.choir(a, c, b - a + .25, g, open);
island(0, N1 - .1);
m.crash(B, .25); m.crash(N1 - .05, .12);
// night: only the song, soft chords and a slow heartbeat
pad(N1, N2 + .2, [45, 57, 60, 64], .05); pad(N2, SONG + 1.1, [41, 53, 57, 60], .05); pad(SONG + 1.1, L0, [40, 52, 56, 59], .05); bars(N1, L0, (t, s, bar) => { if (s % 4 === 0) m.piano(t, [69, 72, 76, 72][(s / 4) % 4] - (bar % 2 ? 4 : 0), .13, .2); });
pad(L0, L1 + .3, [45, 57, 64], .05); for (let t = L1 + .35, i = 0; t < EY; t += beat, i++) { m.kick(t, .55); m.kick(t + .2, .35); } pad(L1 + .3, EY + .1, [33, 45, 46, 52], .06, 600);
m.rise(EY - .2, .7, .3); pad(EY, SM, [32, 44, 51, 56], .08, 800); bars(EY + .5, SM, (t, s) => { if (s % 4 === 0) m.saw(t, 33 + (s % 8 ? 1 : 0), .2, .45); if (s % 8 === 0) m.kick(t, .9); });
bars(SM, CR - .05, (t, s) => { m.saw(t, [33, 33, 45, 33, 34, 33, 44, 33][s % 8], .1, .42, 1600); if (s % 4 === 0) m.kick(t, .9); if (s % 4 === 2) m.snare(t, .4); m.hat(t, .1); }); m.crash(SM, .3);
pad(CR, GO, [41, 53, 57, 60], .07); [72, 71, 69, 64, 65, 64].forEach((n, i) => m.piano(CR + i * (GO - CR) / 6, n, .3, 0));
bars(GO, DN, (t, s) => { if (s % 2 === 0) m.pick(t, [57, 60, 64, 69, 64, 60, 57, 60][(s >> 1) % 8] + 12, .18, s % 4 ? .4 : -.4); if (s % 4 === 0) m.kick(t, .6); });
pad(DN, DK, [45, 52, 57, 60], .07); pad(DK, MO + .1, [33, 45, 51, 57], .08, 500); bars(DN, MO, (t, s) => { if (s % 3 === 0) m.pick(t, 81 - (s % 7) * 2, .09, s % 2 ? .6 : -.6); }); pad(MO, SI, [32, 44, 50, 56], .09, 700); m.rise(MO, SI - MO, .35);
// the song answers: warm and big
pad(SI, SI2, [41, 53, 57, 60, 65, 69], .075, 1700); pad(SI2, MOM, [43, 55, 59, 62, 67, 71], .075, 1900); m.crash(SI, .2); bars(SI, MOM, (t, s) => { if (s % 2 === 0) m.pick(t, [65, 69, 72, 77, 81, 77, 72, 69][(s >> 1) % 8], .12, s % 4 ? .5 : -.5); });
island(MOM, JB, { g: .8, drums: 0 }); pad(MOM, JB, [48, 55, 60, 64, 67], .07, 2200);
pad(JB, BK, [41, 53, 57, 60, 65], .07, 1900); m.rise(JB + .3, BK - JB - .3, .3); bars(JB + .3, BK, (t, s) => { if (s % 4 === 0) m.kick(t, .7); }); pad(BK, CO, [43, 55, 59, 62], .07, 1500); m.roll(BK + .3, CO - BK - .35, beat, .28);
m.crash(CO, .34); m.sub(CO, 36, 1.2, .6); island(CO, LEN - .1, { g: 1.05 }); pad(CO, Q, [48, 55, 60, 64, 67, 72], .07, 2600);
const M = m.mix(beat); M.save(out('music'));

// ---- effects ----
const s = new Track(LEN), boom = (t, g = 1) => { fx.thump(s, t, { gain: g }); fx.whoosh(s, t, { dur: .9, gain: .5 * g, from: 700, to: 90, peak: .06 }); };
const splash = (t, g = .6) => { fx.whoosh(s, t, { dur: .8, gain: g, from: 5200, to: 700, peak: .08 }); for (let i = 0; i < 8; i++) fx.pop(s, t + .1 + i * .06, { gain: .12 * g, pitch: 1.4 + .5 * Math.sin(i * 7), pan: i % 2 ? .5 : -.5 }); };
const bubble = (a, b, g = .16, n = 11) => { for (let t = a, i = 0; t < b; i++, t += (.5 + .5 * Math.abs(Math.sin(i * 3.7))) * 1.4 / n) { let p = 0; s.add(t, .09, g, Math.sin(i * 2.1) * .7, x => Math.sin(p += TAU * (420 + 260 * Math.abs(Math.sin(i * 1.9)) + 5200 * x) / SR) * Math.sin(Math.PI * Math.min(1, x / .09))); } };
// the sea: slow swells above, a dull rumble below
const sea = (a, b, g, deep) => { for (let t = a, i = 0; t < b; t += 1.5, i++) fx.whoosh(s, t, { dur: Math.min(2.4, b - t + .2), gain: g, from: deep ? 90 : 380, to: deep ? 240 : 1100, peak: .5, pan0: i % 2 ? -.7 : .7, pan1: i % 2 ? .7 : -.7 }); };
sea(0, C2, .14); sea(N1, DN, .12); sea(DN, JB, .28, true); sea(JB, LEN, .14);
fx.pop(s, .05, { gain: .4 }); fx.whoosh(s, .35, { dur: 1.5, gain: .75, from: 300, to: 2400, peak: .6 }); for (const t of [B + .02, B + .18]) splash(t, .7); fx.boing(s, B + .12, { gain: .35, pitch: .7 }); [1, 1.25, 1.5].forEach((p, i) => fx.bell(s, B + .4 + i * .08, { gain: .22, pitch: p }));
// bus: creak, throw, flight, landing
fx.slide(s, C, { dur: .42, gain: .2, from: 190, to: 420 }); fx.whoosh(s, C + .36, { dur: .6, gain: 1, from: 260, to: 3800, peak: .42 }); fx.boing(s, C + .6, { gain: .45, pitch: .9 }); [0, .14].forEach(d => fx.slide(s, C + .72 + d, { dur: .12, gain: .22, from: 520, to: 510 }));
fx.slide(s, C2 - .1, { dur: .42, gain: .28, from: 1500, to: 380 }); boom(C2 + .3, 1); fx.boing(s, C2 + .33, { gain: .5, pitch: .8 }); for (const [i, d] of [.3, .64, .98].entries()) fx.clack(s, C2 + d, { gain: .6 - .17 * i }); fx.bell(s, C2 + .55, { gain: .4, pitch: 1.9 }); fx.bell(s, C2 + .72, { gain: .4, pitch: 1.9 }); for (let i = 0; i < 9; i++) fx.pop(s, C2 + .36 + i * .07, { gain: .2, pitch: 1.2 + .15 * (i % 4), pan: i % 2 ? .6 : -.6 });
// night, his song
fx.whoosh(s, N1 - .15, { dur: .9, gain: .4, from: 1600, to: 300, peak: .3 }); sing(s, N2 + .05, -12, { gain: .34, len: 3.5, speed: .86 }); sing(s, N2 + .05, 0, { gain: .07, len: 3.5, speed: .86, pan: .3 });
for (const t of [N1 + .3, N1 + .8, L0 + .3]) for (let i = 0; i < 3; i++) s.add(t + i * .06, .05, .05, .6, x => Math.sin(TAU * 4300 * x) * Math.sin(Math.PI * x / .05));       // crickets
// the answer from below, two octaves down
sing(s, L1 + .35, -24, { gain: .5, len: 2.4, speed: 1.15 }); sing(s, L1 + .35, -36, { gain: .45, len: 2.4, speed: 1.15 }); boom(L1 + .34, .7); fx.slide(s, L1 + .42, { dur: .22, gain: .3, from: 700, to: 1700 }); fx.whoosh(s, L2, { dur: 1.1, gain: .5, from: 120, to: 900, peak: .6 });
boom(EY + .32, 1.2); fx.whoosh(s, EY + .1, { dur: .7, gain: .8, from: 90, to: 1400, peak: .7 }); fx.bell(s, EY + .5, { gain: .5, pitch: .5 }); boom(EY2 + .02, .8); fx.clack(s, EY2 + 1.05, { gain: .7 }); fx.clack(s, EY2 + 1.13, { gain: .5 });
for (const d of [0, .36, .72]) { fx.bell(s, SM + d, { gain: .5, pitch: 1.5 }); } for (let t = SM, i = 0; t < CR - .1; t += .085, i++) fx.clack(s, t, { gain: .28, pan: Math.sin(i * 2) * .7 }); [0, .3, .6].forEach((d, i) => fx.slide(s, SM + .1 + d, { dur: .3, gain: .16, from: 800 + 150 * i, to: 1500, pan: i - 1 }));
// tears
[0, 1, 2, 3].forEach(i => { const t = CR + .1 + i * .62; fx.slide(s, t, { dur: .34, gain: .09, from: 1500, to: 900 }); if (t + 1.35 < GO) { fx.pop(s, t + 1.33, { gain: .5, pitch: .8 }); splash(t + 1.35, .25); } }); sing(s, CR + .2, -12, { gain: .13, len: 2, speed: 1.2 });
// dive
for (const d of [0, .18, .36]) fx.clack(s, GO + d, { gain: .2 }); fx.whoosh(s, GO + .24, { dur: .3, gain: .5, from: 400, to: 1600 }); fx.clack(s, GO + .5, { gain: .8 }); fx.pop(s, GO + .5, { gain: .5, pitch: .6 }); splash(GO + 1.0, 1); boom(GO + 1.0, .6);
bubble(DN, JB, .17); { let p = 0; s.add(DN, MO - DN + .8, .10, 0, t => Math.tanh(2 * Math.sin(p += TAU * (62 + 4 * Math.sin(t * 20)) / SR)) * Math.min(1, t * 4)); } [DN + .4, DK + .2].forEach(t => { fx.bell(s, t, { gain: .22, pitch: 2.4 }); });
boom(DK + .35, .9); sing(s, DK + .1, -36, { gain: .32, len: 1.4, speed: .5 }); fx.whoosh(s, MO + .3, { dur: 1.1, gain: .9, from: 70, to: 800, peak: .8 }); fx.slide(s, MO + .35, { dur: .9, gain: .25, from: 70, to: 180 });
// mama sings: the same song, full
sing(s, SI + .05, -24, { gain: .5, len: 3.3, speed: .9 }); sing(s, SI + .05, -12, { gain: .34, len: 3.3, speed: .9, pan: -.4 }); sing(s, SI + .05, -5, { gain: .12, len: 3.3, speed: .9, pan: .4 }); [0, .1, .2, .3, .4, .5].forEach((d, i) => fx.bell(s, SI + .1 + d, { gain: .2, pitch: [1, 1.25, 1.5, 2, 2.5, 3][i], pan: i % 2 ? .6 : -.6 }));
[1, 1.25, 1.5, 2].forEach((p, i) => fx.bell(s, MOM + .5 + i * .08, { gain: .4, pitch: p })); for (let i = 0; i < 10; i++) fx.pop(s, MOM + .4 + i * .11, { gain: .3, pitch: 1 + .12 * i, pan: i % 2 ? .5 : -.5 }); fx.boing(s, MOM + .3, { gain: .3, pitch: 1.3 });
fx.whoosh(s, JB + .3, { dur: 1.5, gain: 1.1, from: 90, to: 2600, peak: .55 }); boom(JB + .6, 1.2); splash(JB + .75, .9); splash(JB + 1.2, .8); splash(JB + 1.7, .5); sing(s, JB + 1.1, -24, { gain: .3, len: 1.5, speed: 1.6 });
fx.slide(s, BK + .6, { dur: .5, gain: .2, from: 500, to: 1300 }); fx.whoosh(s, CO - .15, { dur: 1.1, gain: .8, from: 300, to: 3000, peak: .4 }); [1, 1.25, 1.5, 2, 2.5].forEach((p, i) => fx.bell(s, CO + .1 + i * .08, { gain: .35, pitch: p })); for (let i = 0; i < 5; i++) fx.slide(s, CO + .5 + i * .28, { dur: .1, gain: .07, from: 1700, to: 2100, pan: i % 2 ? .6 : -.6 });
for (const [d, p] of [[.28, 1], [.75, .75]]) { fx.boing(s, Q + d, { gain: .35, pitch: p * 1.3 }); fx.pop(s, Q + d, { gain: .6, pitch: p }); } sing(s, Q + 1.35, -12, { gain: .22, len: 1.1, speed: 2.2, pan: -.4 }); sing(s, Q + 2.0, -24, { gain: .32, len: 1.3, speed: 2, pan: .4 });
s.reverb(.16).save(out('sfx'));
console.log('music and sfx saved,', LEN.toFixed(2), 's,', (60 / beat).toFixed(1), 'bpm');
