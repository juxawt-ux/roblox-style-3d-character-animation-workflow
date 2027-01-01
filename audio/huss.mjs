// The track and effects for "huss", timed from the narration.
import { readFileSync } from 'node:fs';
import { Track, fx, play, groove } from './synth.mjs';
const words = JSON.parse(readFileSync(new URL('../web/film/huss.words.json', import.meta.url)));
const clean = s => s.toLowerCase().replace(/[^a-z']/g, ''), at = (w, n = 1) => words.filter(x => clean(x.text) === w)[n - 1].start - .04;
const END = words.at(-1).end, LEN = Math.ceil((END + 1.4) * 30) / 30, out = n => new URL(`../public/huss-${n}.wav`, import.meta.url);

const m = new Track(LEN);
const section = (a, b, want, chords, tunes, o = {}) => {
  const n = Math.max(1, Math.round((b - a) / want)), beat = (b - a) / n;
  for (let i = 0; i < n; i += 4) groove(m, a + i * beat, beat, chords[(i / 4) % chords.length], { beats: Math.min(4, n - i), melody: tunes[(i / 4) % tunes.length].filter(([t]) => t < n - i), ...o });
};
const C = [60, 64, 67, 72], F = [65, 69, 72, 77], G = [67, 71, 74, 79], A = [57, 60, 64, 69], D = [62, 65, 69, 74], E = [64, 68, 71, 76];
const cash = [[[0, 79], [.5, 79], [1, 84], [1.5, 79], [2, 88], [3, 84]], [[0, 81], [.5, 84], [1, 89], [2, 88], [2.5, 84], [3, 81]], [[0, 83], [.5, 86], [1, 91], [1.5, 86], [2, 83], [3, 79]]];
const panic = [[[0, 81], [.5, 80], [1, 81], [1.5, 84], [2, 81], [3, 76]], [[0, 77], [.5, 76], [1, 77], [1.5, 81], [2, 77], [3, 74]], [[0, 76], [.5, 80], [1, 83], [2, 80], [3, 76]]];
const marimba = (t, notes, step, g = .5) => notes.forEach((n, i) => play.marimba(m, t + i * step, n, g));
const me = at('but'), mayor = at('then'), bank = at('but', 2), rule = at('so', 2), costs = at('costs'), mob = at('and', 3), ten = at('ten'), rich = at('except'), last = at('huss', 7);
section(0, me, .38, [C, F, C, G], cash);
play.pad(m, me, [45, 57, 60, 64], mayor - me, .08, .1); marimba(me + .1, [72, 71, 69, 64, 65, 64, 60, 59], (mayor - me) / 9);
section(mayor, bank, .36, [F, G, C], cash, { gain: 1.1 });
play.pad(m, bank, [38, 50, 53, 56], rule - bank + .1, .11, .1); marimba(bank + .1, [65, 62, 59, 56], (rule - bank) / 5, .45);
play.pad(m, rule, [33, 45, 52, 56], costs - rule + .1, .11, .6); for (let t = rule, i = 0; t < costs; t += .2, i++) play.kick(m, t, .3 + .05 * i);
section(mob, ten, .33, [A, D, E], panic, { gain: 1.1 });
play.pad(m, ten, [45, 52, 57, 60], rich - ten, .08, .05); marimba(ten + .1, [69, 64, 60, 57], (rich - ten) / 5);
section(rich, last - .1, .36, [C, F, G, C], cash, { gain: 1.1 });
play.pad(m, last + .1, [36, 42, 48, 51], LEN - last - .1, .12, .1); marimba(at('no') + .35, [64, 63, 62, 57], .2, .55);
m.echo(.28, .25, .25).reverb(.18).save(out('music'));

const s = new Track(LEN);
const ding = (t, g = .5, p = 1.5) => { fx.pop(s, t, { gain: g * .8, pitch: 1.2 }); fx.bell(s, t + .03, { gain: g, pitch: p }); fx.bell(s, t + .1, { gain: g * .7, pitch: p * 1.34 }); };   // cash register
const boom = (t, g = 1) => { fx.thump(s, t, { gain: g }); fx.whoosh(s, t, { dur: .9, gain: .5 * g, from: 700, to: 90, peak: .06 }); };
const flutter = (a, b, g = .13) => { for (let t = a, i = 0; t < b; t += .07, i++) fx.whoosh(s, t, { dur: .12, gain: g * (.6 + .4 * Math.sin(i * 2.3)), from: 2200 + 900 * Math.sin(i), to: 3800, peak: .4 }); };
fx.whoosh(s, 0, { dur: at('pays') + .1, gain: .6, from: 260, to: 2400, peak: .8 }); fx.clack(s, at('pays') + .16, { gain: .8 }); ding(at('pays') + .18, .7); flutter(at('pays') + .3, at('huss', 2));
[2, 3, 4].forEach((n, i) => { const t = at('huss', n); ding(t + .06, .6, 1.3 + .2 * i); fx.thump(s, t + .04, { gain: .5 }); });
for (let t = at('grandpa') + .1, i = 0; t < at('and') - .1; t += .2, i++) ding(t, .2, 1.1 + .06 * i);
fx.whoosh(s, at('and') - .1, { dur: .4, gain: .6, from: 400, to: 2600 }); fx.bell(s, at('donut'), { gain: .5, pitch: 1.5 });
for (let t = at('the', 2) + .1, i = 0; t < at('turned'); t += .2, i++) ding(t, .2, 1.1 + .06 * i);
fx.whoosh(s, at('turned') - .3, { dur: .7, gain: .8, from: 300, to: 5000, peak: .5 }); boom(at('turned') + .02, .8); [1, 1.25, 1.5, 2].forEach((p, i) => fx.bell(s, at('turned') + .08 + i * .07, { gain: .4, pitch: p }));
fx.slide(s, me, { dur: .5, gain: .3, from: 700, to: 250 }); fx.boing(s, at('shy') + .05, { gain: .3, pitch: .8 });
for (let t = mayor + .2, i = 0; t < at('and', 2); t += .14, i++) ding(t, .14 + .008 * i, 1 + .07 * i);
boom(at('and', 2) + .05, .7); flutter(at('and', 2), bank, .2); for (let t = at('and', 2) + .1, i = 0; t < bank; t += .13, i++) fx.bell(s, t, { gain: .14, pitch: 2 + .3 * ((i * 5) % 4) });
fx.clack(s, bank + .1, { gain: .8 }); fx.slide(s, bank + .2, { dur: .7, gain: .3, from: 600, to: 130 }); boom(bank + .75, .8);
fx.whoosh(s, rule, { dur: costs - rule + .1, gain: .6, from: 200, to: 3000, peak: .95 }); fx.clack(s, costs + .16, { gain: 1 }); boom(costs + .16, 1.2); fx.slide(s, costs + .2, { dur: .5, gain: .35, from: 420, to: 110 });
for (let t = mob + .05, i = 0; t < ten - .1; t += .15, i++) { fx.pop(s, t, { gain: .3, pitch: 1.5 - .05 * i, pan: i % 2 ? .5 : -.5 }); fx.slide(s, t, { dur: .1, gain: .12, from: 900, to: 500 }); } flutter(mob, ten, .16);
fx.whoosh(s, ten, { dur: rich - ten, gain: .3, from: 300, to: 700, peak: .5 });
fx.pop(s, rich + .05, { gain: .6, pitch: 1.4 }); ding(at('so', 3) + .05, .7, 1.5); flutter(at('so', 3) + .1, at('so', 4)); [1, 1.25, 1.5, 2].forEach((p, i) => fx.bell(s, at('richest') + i * .08, { gain: .35, pitch: p }));
const drop = at('so', 4) + .35; fx.slide(s, drop - .35, { dur: .35, gain: .3, from: 1600, to: 300 }); boom(drop, 1.3); fx.boing(s, drop + .08, { gain: .4, pitch: .6 });
[0, .14, .28].forEach(d => { fx.clack(s, at('one', 2) + d, { gain: .5 }); fx.pop(s, at('one', 2) + d + .04, { gain: .3, pitch: .6 }); });
boom(last + .1, 1.1); fx.slide(s, last + .12, { dur: .5, gain: .4, from: 500, to: 110 }); flutter(last + .2, LEN - .4, .2); for (let t = at('oh'), i = 0; t < LEN - .3; t += .17, i++) fx.pop(s, t, { gain: .28, pitch: 1.4 - .06 * i, pan: i % 2 ? .4 : -.4 });
fx.boing(s, at('no') + .1, { gain: .4, pitch: .6 });
s.reverb(.12).save(out('sfx'));
console.log('music and sfx saved,', LEN.toFixed(2), 's');
