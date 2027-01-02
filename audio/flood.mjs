// The track and effects for "flood", timed from the narration.
import { readFileSync } from 'node:fs';
import { Track, fx, play, groove } from './synth.mjs';
const words = JSON.parse(readFileSync(new URL('../web/film/flood.words.json', import.meta.url)));
const clean = s => s.toLowerCase().replace(/[^a-z']/g, ''), at = (w, n = 1) => words.filter(x => clean(x.text) === w)[n - 1].start - .04;
const list = words.map(w => clean(w.text)), on = (s, k = 0) => { const q = s.split(' '), i = list.findIndex((_, i) => q.every((w, j) => list[i + j] === w)); if (i < 0) throw new Error(s); return words[i + k].start - .04; };
const END = words.at(-1).end, LEN = Math.ceil((END + 1.4) * 30) / 30, out = n => new URL(`../public/flood-${n}.wav`, import.meta.url);

const m = new Track(LEN);
const section = (a, b, want, chords, tunes, o = {}) => {
  const n = Math.max(1, Math.round((b - a) / want)), beat = (b - a) / n;
  for (let i = 0; i < n; i += 4) groove(m, a + i * beat, beat, chords[(i / 4) % chords.length], { beats: Math.min(4, n - i), melody: tunes[(i / 4) % tunes.length].filter(([t]) => t < n - i), ...o });
};
const C = [60, 64, 67, 72], F = [65, 69, 72, 77], G = [67, 71, 74, 79], A = [57, 60, 64, 69], D = [62, 65, 69, 74], E = [64, 68, 71, 76];
const cash = [[[0, 79], [.5, 79], [1, 84], [1.5, 79], [2, 88], [3, 84]], [[0, 81], [.5, 84], [1, 89], [2, 88], [2.5, 84], [3, 81]], [[0, 83], [.5, 86], [1, 91], [1.5, 86], [2, 83], [3, 79]]];
const panic = [[[0, 81], [.5, 80], [1, 81], [1.5, 84], [2, 81], [3, 76]], [[0, 77], [.5, 76], [1, 77], [1.5, 81], [2, 77], [3, 74]], [[0, 76], [.5, 80], [1, 83], [2, 80], [3, 76]]];
const marimba = (t, notes, step, g = .5) => notes.forEach((n, i) => play.marimba(m, t + i * step, n, g));
const boy = on('but nobody'), stop = on('but the money'), fill = on('it filled'), soon = on('soon'), fault = on('and most'), climb = on('so i climbed'), did = on('and did something'), back = on('i hussed backwards'), rev = at('ssuh'), costs = on('minus one dollar'), rush = at('ssuh', 2), every = on('every backwards'), fly = on('and the money flew'), saved = on('the town was saved'), lost = on('i lost'), cheer = on('but the whole town cheered'), smile = on('so i smiled'), last = at('huss', 9), oh = on('oh no');
section(0, boy, .38, [C, F, C, G], cash);
section(boy, stop, .34, [F, G, C], cash, { gain: 1.1 });
section(stop, soon, .32, [A, D, E], panic, { gain: 1.1 });
play.pad(m, soon, [33, 45, 52, 57], fault - soon + .1, .12, .1); for (let t = soon; t < fault; t += .42) play.kick(m, t, .5); marimba(soon + .1, [69, 64, 60, 57, 56, 52], .3);
play.pad(m, fault, [45, 52, 57, 60], climb - fault, .09, .05); marimba(fault + .1, [69, 64, 60, 57], (climb - fault) / 5);
section(climb, did, .28, [A], panic); play.pad(m, did, [41, 53, 57, 60, 65], back - did, .1, .2); play.pad(m, back, [43, 55, 59, 62], rev - back, .1, .5); for (let t = did, i = 0; t < rev; t += .24, i++) play.kick(m, t, .25 + .03 * i);
section(rush, fly, .31, [F, G, A, G], cash, { gain: 1.15 });
section(fly, lost, .31, [C, F, G, C], cash, { gain: 1.25 });
play.pad(m, lost, [45, 57, 60, 64], cheer - lost, .09, .05); marimba(lost + .1, [72, 71, 69, 64, 60], (cheer - lost) / 6);
section(cheer, last - .1, .36, [C, F, G], cash, { gain: 1.15 });
play.pad(m, oh, [36, 42, 48, 51], LEN - oh, .13, .12); for (let t = oh; t < LEN - .2; t += .2) play.kick(m, t, .5);
m.echo(.28, .25, .25).reverb(.18).save(out('music'));

const s = new Track(LEN);
const ding = (t, g = .5, p = 1.5) => { fx.pop(s, t, { gain: g * .8, pitch: 1.2 }); fx.bell(s, t + .03, { gain: g, pitch: p }); fx.bell(s, t + .1, { gain: g * .7, pitch: p * 1.34 }); };   // cash register
const boom = (t, g = 1) => { fx.thump(s, t, { gain: g }); fx.whoosh(s, t, { dur: .9, gain: .5 * g, from: 700, to: 90, peak: .06 }); };
const flutter = (a, b, g = .13) => { for (let t = a, i = 0; t < b; t += .07, i++) fx.whoosh(s, t, { dur: .12, gain: g * (.6 + .4 * Math.sin(i * 2.3)), from: 2200 + 900 * Math.sin(i), to: 3800, peak: .4 }); };
fx.whoosh(s, 0, { dur: at('pays') + .1, gain: .6, from: 260, to: 2400, peak: .8 }); fx.clack(s, at('pays') + .16, { gain: .8 }); ding(at('pays') + .18, .7); flutter(at('pays') + .3, at('huss', 2));
[2, 3, 4].forEach((n, i) => { const t = at('huss', n); ding(t + .06, .6, 1.3 + .2 * i); fx.thump(s, t + .04, { gain: .5 }); });
for (let t = at('grandpa') + .1, i = 0; t < on('and now') - .1; t += .2, i++) ding(t, .2, 1.1 + .06 * i);
fx.whoosh(s, on('and now') - .1, { dur: .4, gain: .6, from: 400, to: 2600 }); fx.bell(s, at('donut'), { gain: .5, pitch: 1.5 });
fx.whoosh(s, at('turned') - .3, { dur: .7, gain: .8, from: 300, to: 5000, peak: .5 }); boom(at('turned') + .02, .8); [1, 1.25, 1.5, 2].forEach((p, i) => fx.bell(s, at('turned') + .08 + i * .07, { gain: .4, pitch: p }));
for (let t = boy + .05, i = 0; t < on('i was the biggest') - .1; t += .12, i++) ding(t, .15 + .002 * i, 1 + .03 * (i % 16));
fx.pop(s, on('i hussed at'), { gain: .6 }); fx.pop(s, on('i hussed in'), { gain: .6, pitch: .8 });
const rich = on('i was the biggest', 3); boom(rich, .8); [1, 1.25, 1.5, 2].forEach((p, i) => fx.bell(s, rich + .05 + i * .08, { gain: .4, pitch: p })); flutter(rich, at('huss', 5));
[5, 6, 7].forEach((n, i) => { const t = at('huss', n); ding(t + .06, .6, 1.2 + .2 * i); fx.thump(s, t + .04, { gain: .55 }); }); for (let t = at('huss', 7), i = 0; t < stop; t += .07, i++) fx.coin(s, t, { gain: .14, pitch: 1 + .1 * (i % 5), pan: i % 2 ? .5 : -.5 });
// the flood: a long roar of paper, splashes, a horn, a boing for grandpa
flutter(stop, climb, .2); fx.whoosh(s, stop, { dur: fill - stop, gain: .5, from: 150, to: 900, peak: .95 });
fx.whoosh(s, fill, { dur: 1.3, gain: 1, from: 120, to: 1600, peak: .7 }); boom(fill + .1, 1.1); fx.whoosh(s, on('it buried'), { dur: 1.2, gain: .8, from: 200, to: 1000, peak: .6 }); [0, .16].forEach(d => fx.slide(s, on('it buried') + .25 + d * 2, { dur: .22, gain: .22, from: 420, to: 400 }));
fx.boing(s, on('grandpa floated') + .1, { gain: .45, pitch: .8 }); fx.slide(s, on('grandpa floated', 1), { dur: .9, gain: .25, from: 400, to: 1300 }); boom(soon + .05, 1.2); fx.whoosh(s, soon, { dur: 1.9, gain: .8, from: 100, to: 700, peak: .5 });
for (let t = climb + .05, i = 0; t < did; t += .17, i++) fx.clack(s, t, { gain: .4, pan: i % 2 ? .3 : -.3 }); fx.whoosh(s, did, { dur: back - did, gain: .4, from: 300, to: 900, peak: .5 });
// backwards: everything swells up and then snaps shut
const suck = (t, g = .8) => { fx.whoosh(s, t - .1, { dur: .5, gain: g, from: 300, to: 4200, peak: .93 }); fx.slide(s, t, { dur: .32, gain: .3 * g, from: 260, to: 1300 }); fx.pop(s, t + .36, { gain: .5 * g, pitch: .7 }); };
fx.slide(s, on('i hussed backwards', 2), { dur: .6, gain: .35, from: 1200, to: 300 }); [rev, rush, at('ssuh', 3), at('ssuh', 4)].forEach((t, i) => suck(t, .8 + .1 * i));
fx.clack(s, costs + .16, { gain: 1 }); boom(costs + .16, 1.1);
for (let t = every, i = 0; t < fly - .1; t += .13, i++) { fx.pop(s, t, { gain: .25, pitch: .8 + .05 * i, pan: i % 2 ? .5 : -.5 }); } boom(on('a thousand'), .9); boom(on('a million'), 1.3); flutter(every, saved, .22);
fx.whoosh(s, fly, { dur: saved - fly + .2, gain: 1, from: 150, to: 5000, peak: .8 }); [0, .1, .2, .3].forEach((d, i) => fx.bell(s, saved + .3 + d, { gain: .4, pitch: [1, 1.25, 1.5, 2][i] })); boom(saved + .3, .7); fx.boing(s, saved + .15, { gain: .3 });
fx.slide(s, on('i lost', 1), { dur: .9, gain: .25, from: 500, to: 1400 }); fx.slide(s, on('i lost', 3), { dur: .5, gain: .25, from: 600, to: 220 });
for (let t = cheer; t < smile; t += .75) { fx.whoosh(s, t, { dur: .5, gain: .4, from: 400, to: 1800 }); fx.boing(s, t, { gain: .25, pitch: 1.1 }); } for (let t = cheer, i = 0; t < smile; t += .1, i++) fx.pop(s, t, { gain: .16, pitch: 1.2 + .2 * (i % 4), pan: i % 2 ? .6 : -.6 });
ding(last + .06, .7, 1.5); boom(last + .1, .7); fx.whoosh(s, oh - .1, { dur: LEN - oh, gain: 1.1, from: 90, to: 1500, peak: .9 }); flutter(oh, LEN - .1, .22); boom(oh, 1.2); fx.boing(s, on('oh no', 1) + .1, { gain: .35, pitch: .6 });
s.reverb(.12).save(out('sfx'));
console.log('music and sfx saved,', LEN.toFixed(2), 's');
