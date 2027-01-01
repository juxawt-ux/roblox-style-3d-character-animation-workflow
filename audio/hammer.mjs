// The track and effects for "hammer", timed from the narration.
import { readFileSync } from 'node:fs';
import { Track, fx, play, groove } from './synth.mjs';
const words = JSON.parse(readFileSync(new URL('../web/film/hammer.words.json', import.meta.url)));
const clean = s => s.toLowerCase().replace(/[^a-z']/g, ''), at = (w, n = 1) => words.filter(x => clean(x.text) === w)[n - 1].start - .04;
const LEN = Math.ceil((words.at(-1).end + 1.5) * 30) / 30, out = n => new URL(`../public/hammer-${n}.wav`, import.meta.url);

const m = new Track(LEN);
// fills a stretch with whole beats as close as possible to `want` seconds each, one chord per four beats
const section = (a, b, want, chords, tunes, o = {}) => {
  const n = Math.max(1, Math.round((b - a) / want)), beat = (b - a) / n;
  for (let i = 0; i < n; i += 4) groove(m, a + i * beat, beat, chords[(i / 4) % chords.length], { beats: Math.min(4, n - i), melody: tunes[(i / 4) % tunes.length].filter(([t]) => t < n - i), ...o });
  return beat;
};
const C = [60, 64, 67, 72], F = [65, 69, 72, 77], G = [67, 71, 74, 79], A = [57, 60, 64, 69], D = [62, 65, 69, 74], E = [64, 68, 71, 76];
const happy = [[[0, 76], [.5, 79], [1, 84], [2, 83], [2.5, 79], [3, 76]], [[0, 77], [.5, 81], [1, 84], [2, 86], [3, 84]], [[0, 79], [.5, 83], [1, 86], [1.5, 88], [2, 86], [3, 83]]];
section(0, at('then'), .4, [C, F, G, C], happy);
// my turn: clock-like suspense that climbs
const t0 = at('then'), t1 = at('and', 2); for (let t = t0, i = 0; t < t1; t += .3, i++) { play.pluck(m, t, 57 + [0, 3, 7, 3][i % 4] + 2 * (i >> 3), .3, i % 2 ? .4 : -.4); if (i % 2 === 0) play.kick(m, t, .4); play.hat(m, t + .15, .1); }
play.pad(m, t0, [45, 57, 60, 64], t1 - t0, .07, .12);
[72, 71, 70, 69].forEach((n, i) => play.marimba(m, at('a', 3) + .1 + i * .22, n - 12, .5));       // sad little tune
section(at('the', 2), at('but'), .4, [C, F], [[[0, 79], [.5, 79], [1, 76], [1.5, 79], [2, 79], [3, 76]]], { gain: .9 });
// night: low pulse, then the battle
const n0 = at('but'), n1 = at('and', 3); play.pad(m, n0, [33, 45, 52, 57, 60], n1 - n0 + .2, .12, .3);
for (let t = n0; t < n1; t += .42) { play.kick(m, t, .8); play.bass(m, t, 33, .35, .6); }
const fight = [[[0, 69], [.5, 72], [1, 76], [1.5, 75], [2, 76], [3, 72]], [[0, 74], [.5, 77], [1, 81], [2, 80], [3, 77]], [[0, 76], [.5, 80], [1, 83], [1.5, 80], [2, 76], [2.5, 80], [3, 83]]];
section(n1, at('bonk') - .5, .34, [A, D, A, E], fight, { gain: 1.1 });
// the crack: everything holds its breath, then gold
const g0 = at('the', 4), g1 = at('pure', 2); play.pad(m, g0, [57, 64, 69, 73], g1 - g0, .07, .9);
[69, 73, 76, 81, 85, 88, 93, 97].forEach((n, i) => play.bells(m, g0 + .4 + i * (g1 - g0 - .4) / 8, n, .2, i % 2 ? .5 : -.5));
play.pad(m, g1, [45, 57, 61, 64, 69, 76], at('legendary') - g1 + .2, .11);
const hero = [[[0, 81], [1, 85], [1.5, 88], [2, 93], [3, 88]], [[0, 90], [1, 86], [2, 90], [3, 93]]];
section(at('legendary'), at('now'), .34, [[57, 61, 64, 69], [62, 66, 69, 74]], hero, { gain: 1.2 });
section(at('now'), at('but', 2), .4, [C, G], happy);
// last night: creepy
const c0 = at('but', 2); play.pad(m, c0, [36, 42, 48, 51], at("that's") - c0 + 1.6, .11, .05);
for (let t = c0, i = 0; t < at('and', 7); t += .55, i++) { play.bells(m, t, [72, 78, 75, 71][i % 4], .16, i % 2 ? .6 : -.6, -.4); play.kick(m, t, .55); play.kick(m, t + .16, .35); }
for (const [t, n] of [[at('and', 7) + .3, 26], [at("that's") + .42, 24]]) { play.bass(m, t, n + 12, 1.6, .9); play.pad(m, t, [n + 12, n + 18, n + 24], 1.6, .16, -.3); }
m.echo(.3, .3, .3).reverb(.2).save(out('music'));

const s = new Track(LEN);
fx.whoosh(s, 0, { dur: 2.6, gain: .6, from: 260, to: 2400, peak: .7 });
const cuts = ['ruby', 'leo', 'ivy'].map(w => at(w));
cuts.forEach((t, i) => { fx.clack(s, t + .08, { gain: .8 }); fx.bell(s, t + .1, { gain: .35, pitch: 1.5 + .25 * i }); fx.whoosh(s, t, { dur: .7, gain: .6, from: [500, 300, 180][i], to: [3500, 2200, 900][i], peak: .25 }); fx.thump(s, t + .1, { gain: .6 });
  for (let k = 0; k < 2 + i; k++) fx.pop(s, t + .3 + k * .05, { gain: .3, pitch: 1 + .2 * k }); });
for (let i = 0; i < 6; i++) fx.pop(s, cuts[0] + .15 + i * .11, { gain: .22, pitch: .6 + .17 * ((i * 3) % 5), pan: i % 2 ? .5 : -.5 });                                   // water drops
const toy = at('toy'); fx.pop(s, at('and') + .5, { gain: .5 }); fx.slide(s, toy, { dur: .16, gain: .5, from: 700, to: 1900 }); fx.slide(s, toy + .2, { dur: .22, gain: .45, from: 1800, to: 600 }); // squeak
for (let i = 0; i < 4; i++) fx.clack(s, at('then') + .1 + i * .29, { gain: .18, pan: i % 2 ? .2 : -.2 });
fx.boing(s, at('pulled', 2) + .2, { gain: .3, pitch: .8 }); fx.clack(s, at('nothing'), { gain: .5 });
fx.slide(s, at('i', 2), { dur: at('and', 2) - at('i', 2), gain: .2, from: 200, to: 1500 }); for (let t = at('i', 2); t < at('and', 2); t += .09) fx.clack(s, t, { gain: .16, pan: Math.sin(t * 40) * .5 });
fx.thump(s, at('and', 2), { gain: 1 }); fx.whoosh(s, at('and', 2), { dur: 1, gain: .7, from: 1600, to: 200, peak: .1 }); fx.pop(s, at('a', 3) + .02, { gain: .7, pitch: 1.7 }); fx.boing(s, at('wooden') + .1, { gain: .35, pitch: 1.3 });
[0, 1, 2].forEach(i => fx.slide(s, at('laughed') + .3 + i * .13, { dur: .1, gain: .16, from: 900 - 100 * i, to: 700 - 100 * i }));
const boom = (t, g = 1) => { fx.thump(s, t, { gain: g }); fx.thump(s, t + .03, { gain: g * .7 }); fx.whoosh(s, t, { dur: 1.1, gain: .6 * g, from: 700, to: 90, peak: .06 }); };
boom(at('woke') - .05, 1); for (let t = at('and', 3) + .45; t < at('ruby', 2); t += .55) boom(t, .8);
const zap = (t, d, from, to) => { fx.whoosh(s, t + .2, { dur: d, gain: .8, from, to, peak: .3 }); fx.whoosh(s, t + .1, { dur: .3, gain: .4, from: 400, to: 2600 }); };
zap(at('ruby', 2), 1.1, 700, 3200); fx.whoosh(s, at('just'), { dur: 1, gain: .8, from: 3500, to: 7000, peak: .15 }); zap(at('leo', 2), 1, 300, 1500); zap(at('ivy', 2), 1.1, 150, 900);
[0, .17, .34, .5, .66].forEach(d => { fx.clack(s, at('he') + d, { gain: .6 }); fx.pop(s, at('he') + d + .05, { gain: .35, pitch: .55 }); });
const big = at('and', 4) + .35; boom(big, 1); fx.slide(s, big - .2, { dur: .8, gain: .25, from: 90, to: 420 });
for (let t = at('so'), i = 0; t < at('bonk') - .35; t += .23, i++) fx.clack(s, t, { gain: .25, pan: i % 2 ? .3 : -.3 });
const bonk = at('bonk') + .05; fx.pop(s, bonk, { gain: .9, pitch: .8 }); fx.slide(s, bonk, { dur: .12, gain: .35, from: 1500, to: 700 }); fx.boing(s, bonk + .06, { gain: .3, pitch: 1.5 });
[0, .07, .2, .28, .45].forEach((d, i) => fx.clack(s, at('cracked') + d, { gain: .7 - .05 * i, pan: i % 2 ? .4 : -.4 }));
fx.whoosh(s, at('and', 5), { dur: at('pure', 2) - at('and', 5), gain: .6, from: 300, to: 5000, peak: .96 }); boom(at('pure', 2) - .08, .9); fx.bell(s, at('pure', 2) - .05, { gain: .8, pitch: 1.5 });
fx.bell(s, at('legendary'), { gain: .9 }); fx.bell(s, at('legendary') + .06, { gain: .6, pitch: 1.5 }); fx.thump(s, at('legendary'), { gain: 1 });
fx.whoosh(s, at('one'), { dur: .5, gain: 1, from: 300, to: 4000, peak: .85 }); boom(at('one') + .4, 1.3); fx.bell(s, at('one') + .4, { gain: .7, pitch: .75 }); fx.clack(s, at('one') + .41, { gain: 1 });
const st = at('and', 6) + .55; for (let i = 0; i < 9; i++) fx.clack(s, st + i * .05, { gain: .6 - .05 * i, pan: Math.sin(i * 3) * .6 }); boom(st, .7);
for (let i = 0; i < 7; i++) fx.pop(s, at('now') + .1 + i * .19, { gain: .3, pitch: .8 + .2 * (i % 4), pan: i % 2 ? .5 : -.5 });
for (let t = at('anvil', 2); t < at('and', 7); t += .1) fx.clack(s, t, { gain: .08 + .22 * (t - at('anvil', 2)) / 1.4, pan: Math.sin(t * 33) * .5 });
boom(at('and', 7) + .3, 1.3); for (let i = 0; i < 6; i++) fx.clack(s, at('and', 7) + .35 + i * .08, { gain: .5 });
fx.whoosh(s, at("that's"), { dur: .45, gain: .7, from: 300, to: 2000, peak: .85 }); boom(at("that's") + .42, 1.1); fx.bell(s, words.at(-1).end + .35, { gain: .5, pitch: .5 });
s.reverb(.12).save(out('sfx'));
console.log('music and sfx saved,', LEN.toFixed(2), 's');
