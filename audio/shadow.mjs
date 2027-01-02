// The track and effects for "shadow", timed from the narration.
import { readFileSync } from 'node:fs';
import { Track, fx, play, groove } from './synth.mjs';
const words = JSON.parse(readFileSync(new URL('../web/film/shadow.words.json', import.meta.url)));
const list = words.map(w => w.text.toLowerCase().replace(/[^a-z']/g, ''));
const P = (s, k = 0) => { const q = s.split(' '), i = list.findIndex((_, i) => q.every((w, j) => list[i + j] === w)); if (i < 0) throw new Error('Not in the script: ' + s); return words[i + k].start - .04; };
const LEN = Math.ceil((words.at(-1).end + 1.5) * 30) / 30, out = n => new URL(`../public/shadow-${n}.wav`, import.meta.url);

// ---------- music ----------
const m = new Track(LEN);
const section = (a, b, want, chords, tunes, o = {}) => { const n = Math.max(1, Math.round((b - a) / want)), beat = (b - a) / n; for (let i = 0; i < n; i += 4) groove(m, a + i * beat, beat, chords[(i / 4) % chords.length], { beats: Math.min(4, n - i), melody: tunes[(i / 4) % tunes.length].filter(([t]) => t < n - i), ...o }); return beat; };
const C = [60, 64, 67, 72], F = [65, 69, 72, 77], G = [67, 71, 74, 79], A = [57, 60, 64, 69], D = [62, 65, 69, 74], E = [64, 68, 71, 76];
const up = (c, k) => c.map(n => n + k), rise = (t, k) => t.map(b => b.map(([w, n]) => [w, n + k]));
const happy = [[[0, 76], [.5, 79], [1, 84], [2, 83], [2.5, 79], [3, 76]], [[0, 77], [.5, 81], [1, 84], [2, 86], [3, 84]], [[0, 79], [.5, 83], [1, 86], [1.5, 88], [2, 86], [3, 83]]];
const fight = [[[0, 69], [.5, 72], [1, 76], [1.5, 75], [2, 76], [3, 72]], [[0, 74], [.5, 77], [1, 81], [2, 80], [3, 77]], [[0, 76], [.5, 80], [1, 83], [1.5, 80], [2, 76], [2.5, 80], [3, 83]]];
const creepy = [[[0, 69], [1, 72], [1.5, 71], [2.5, 68]], [[0, 69], [.5, 76], [1.5, 75], [2.5, 72]], [[0, 74], [1, 72], [2, 71], [3, 68]]], dark = [A, F, [62, 65, 69, 74], E];
// the theft: a fast chase
section(0, P('and he opened'), .34, [A, F, E], fight, { gain: 1.05 });
const o0 = P('and he opened'), j0 = P('so i jumped'), w0 = P('the shadow world'), m0 = P('and mine had'), f0 = P('fire i ran'), b0 = P('but he forgot'), g0 = P('i bonked a ghost'), n0 = P('now it was'), bo = P('boom but'), r0 = P('then i remembered'), cl = P('so i climbed'), su = P('the sun sun', 1), sp = P('sun power'), wh = P('and then he whispered'), wa = P('and we walked'), de = P('but deep below'), se = P('floor seven');
play.pad(m, o0, [33, 45, 51, 57], j0 - o0, .13, -.2); for (let t = o0, i = 0; t < j0; t += .28, i++) play.kick(m, t, .5 + .03 * i);
play.pad(m, j0, [45, 52, 57, 60], w0 - j0, .09, -2); for (let t = j0, i = 0; t < w0; t += .12, i++) play.pluck(m, t, 93 - i, .22, i % 2 ? .6 : -.6);
// the upside-down world: music box over a low heartbeat
play.pad(m, w0, [33, 45, 52, 57, 60], m0 - w0 + .2, .11, 0); for (let t = w0, i = 0; t < m0; t += .4, i++) { play.kick(m, t, .6); play.bass(m, t, [33, 33, 36, 32][(i >> 2) % 4], .35, .5); play.bells(m, t, [81, 84, 83, 80, 76, 80, 83, 87][i % 8], .15, i % 2 ? .6 : -.6, -.1); play.pluck(m, t + .2, [69, 72, 71, 68][i % 4], .2, i % 2 ? .5 : -.5); }
section(m0, f0, .3, [A, E], rise(fight, 0), { gain: 1.05 }); section(f0, b0, .28, [A, D, E], rise(fight, 1), { gain: 1.15 });
play.pad(m, b0, [57, 60, 64, 69], g0 - b0, .09, .35); for (let t = b0, i = 0; t < g0; t += .2, i++) { play.pluck(m, t, 57 + [0, 3, 7, 12, 15, 12, 7, 3][i % 8] + 2 * (i >> 3), .24, i % 2 ? .4 : -.4); if (i % 2 === 0) play.kick(m, t, .35); play.hat(m, t + .1, .1); }
// four new powers, each one step higher
['i bonked a ghost', 'i bonked a skeleton', 'i bonked a sleeping', 'i even bonked', 'now it was'].map(s => P(s)).forEach((t, y, a) => { if (a[y + 1]) { section(t, a[y + 1], .34, [A, F, C, G].map(c => up(c, y)), rise(happy, y), { gain: 1 + .05 * y }); play.pad(m, t, up([57, 64, 69], y), a[y + 1] - t, .035); } });
section(n0, bo, .29, [up(A, 2), up(D, 2), up(E, 2)], rise(fight, 2), { gain: 1.25 }); play.pad(m, n0, [47, 54, 59], bo - n0, .06);
// he grows: one drum step deeper every time
play.pad(m, bo, [33, 40, 45], .9, .14, -.5); section(P('but every time'), P('bigger and'), .31, [A, E], fight, { gain: 1.05 });
[P('bigger and'), P('bigger and', 2), P('bigger then')].forEach((t, i) => { play.pad(m, t, up([33, 39, 45, 51], 2 * i), .8, .17, -.3); play.bass(m, t, 33 + i, .8, .9); play.kick(m, t, 1); play.kick(m, t + .18, .8); play.kick(m, t + .36, .8); });
play.pad(m, r0, [57, 60, 64, 69], cl - r0, .08, .3); for (let t = r0, i = 0; t < cl; t += .18, i++) play.pluck(m, t, 69 + [0, 3, 7, 12][i % 4] + 2 * (i >> 2), .2, i % 2 ? .5 : -.5); play.bells(m, P('light so'), 93, .3); play.bells(m, P('light so') + .1, 97, .25);
section(cl, su, .27, [[57, 61, 64, 69], [62, 66, 69, 74], [64, 68, 71, 76]], [[[0, 69], [.5, 73], [1, 76], [1.5, 81], [2, 85], [3, 88]], [[0, 74], [1, 78], [2, 81], [3, 86]], [[0, 76], [.5, 80], [1, 83], [2, 88], [3, 92]]], { gain: 1.15 });
const hero = [[[0, 81], [1, 85], [1.5, 88], [2, 93], [3, 88]], [[0, 90], [1, 86], [2, 90], [3, 93]], [[0, 88], [.5, 90], [1, 93], [2, 97], [3, 93]]], Hc = [[57, 61, 64, 69], [62, 66, 69, 74], [64, 68, 71, 76]];
play.pad(m, su, [45, 57, 61, 64, 69, 76], sp - su + .4, .13); section(sp, wh, .31, Hc, hero, { gain: 1.25 });
// the lonely shadow: only marimba and a soft pad
[[57, 61, 64], [54, 57, 61], [50, 57, 62], [52, 56, 59]].forEach((c, i, a) => { const q = (wa - wh) / 4; play.pad(m, wh + i * q, c, q + .2, .1); [0, 2, 1, 2, 0, 1].forEach((k, j) => play.marimba(m, wh + i * q + j * q / 6, c[k] + 12, .3)); play.bells(m, wh + i * q + q / 2, c[2] + 24, .13, i % 2 ? .4 : -.4); });
section(wa, de, .36, Hc, hero, { gain: 1.1 });
// floor seven
play.pad(m, de, [36, 42, 48, 51], se - de + .1, .12, .05); for (let t = de, i = 0; t < se; t += .46, i++) { play.bells(m, t, [72, 78, 75, 71][i % 4], .16, i % 2 ? .6 : -.6, -.4); play.kick(m, t, .6); play.kick(m, t + .15, .4); }
for (const [t, n] of [[se, 26], [P('floor seven', 1) + .1, 24]]) { play.bass(m, t, n + 12, 1.6, .9); play.pad(m, t, [n + 12, n + 18, n + 24], 1.7, .16, -.3); }
m.echo(.3, .3, .28).reverb(.2).save(out('music'));

// ---------- effects ----------
const s = new Track(LEN);
const boom = (t, g = 1) => { fx.thump(s, t, { gain: g }); fx.thump(s, t + .03, { gain: g * .7 }); fx.whoosh(s, t, { dur: 1, gain: .6 * g, from: 700, to: 90, peak: .06 }); };
const bonk = (t, g = 1) => { fx.whoosh(s, t - .2, { dur: .24, gain: .5 * g, from: 500, to: 2600, peak: .85 }); fx.pop(s, t, { gain: .9 * g, pitch: .8 }); fx.slide(s, t, { dur: .12, gain: .35 * g, from: 1500, to: 700 }); fx.boing(s, t + .05, { gain: .32 * g, pitch: 1.4 }); fx.thump(s, t, { gain: .6 * g }); };
const steal = (t, p = 1) => { fx.slide(s, t, { dur: .45, gain: .16, from: 300 * p, to: 1700 * p }); fx.whoosh(s, t, { dur: .5, gain: .4, from: 400, to: 3600, peak: .85 }); fx.bell(s, t + .45, { gain: .4, pitch: 1.5 * p }); fx.pop(s, t + .45, { gain: .4, pitch: 1.5 }); };
const zap = (t, n = 6, g = .7) => { for (let i = 0; i < n; i++) { fx.clack(s, t + i * .045, { gain: g * (1 - i / n * .5), pan: Math.sin(i * 5) * .7 }); fx.whoosh(s, t + i * .05, { dur: .09, gain: g, from: 7000, to: 1800, peak: .1 }); } };
const growl = (t, d = 1, g = .3) => { fx.slide(s, t, { dur: d, gain: g, from: 120, to: 55 }); fx.whoosh(s, t, { dur: d, gain: g * 2, from: 160, to: 420, peak: .4 }); };
const laugh = t => [0, 1, 2, 3, 4].forEach(i => fx.slide(s, t + i * .13, { dur: .11, gain: .2, from: 420 - 40 * i, to: 300 - 35 * i }));
const fire = (t, d = .9) => { fx.whoosh(s, t, { dur: d, gain: .9, from: 200, to: 1400, peak: .25 }); for (let i = 0; i < d * 12; i++) fx.clack(s, t + .1 + i * .08, { gain: .16, pan: Math.sin(i * 5) * .7 }); };
boom(.1, .9); growl(.1, .9); laugh(P('my own shadow', 2) + .2); for (let t = P('my own shadow'), i = 0; t < o0; t += .16, i++) fx.clack(s, t, { gain: .2, pan: i % 2 ? .3 : -.3 });
const op = P('and he opened', 2); fx.whoosh(s, op - .3, { dur: .32, gain: .8, from: 300, to: 2600, peak: .9 }); boom(op, 1.4); fx.slide(s, op, { dur: 1, gain: .3, from: 60, to: 420 }); for (let i = 0; i < 9; i++) fx.clack(s, op + .05 + i * .05, { gain: .4, pan: Math.sin(i * 3) * .6 }); boom(P('floor six', 1), .9);
fx.boing(s, j0 + .32, { gain: .5, pitch: 1.1 }); fx.slide(s, j0 + .6, { dur: 1, gain: .22, from: 1500, to: 180 }); for (let t = j0 + .9; t < w0; t += .35) fx.whoosh(s, t, { dur: .6, gain: .5, from: 700, to: 2400, peak: .5, pan0: -.8, pan1: .8 }); fx.boing(s, P('tiny wooden'), { gain: .3, pitch: 1.5 });
boom(w0 + .48, 1); fx.bell(s, w0 + .25, { gain: .5, pitch: .5 }); fx.slide(s, P('upside down'), { dur: .5, gain: .2, from: 400, to: 1400 }); [P('the town'), P('the moon')].forEach(t => { fx.whoosh(s, t - .1, { dur: .35, gain: .6, from: 400, to: 2600 }); fx.pop(s, t, { gain: .5, pitch: .8 }); }); fx.boing(s, P('the moon', 1) + .1, { gain: .3, pitch: .7 });
growl(P('even grandpa had'), .7); laugh(P('an evil shadow')); laugh(P('an evil shadow') + .7); for (let t = m0, i = 0; t < f0 - .1; t += .14, i++) { fx.pop(s, t, { gain: .3, pitch: 1 + .07 * i }); fx.whoosh(s, t, { dur: .1, gain: .25, from: 900, to: 3000 }); }
fire(f0, 1.3); fx.slide(s, P('fire i ran', 1), { dur: .5, gain: .2, from: 700, to: 1500 }); for (let t = P('fire i ran', 1), i = 0; t < P('ice i slipped'); t += .11, i++) fx.clack(s, t, { gain: .25, pan: i % 2 ? .3 : -.3 });
const ice = (t, n) => { for (let i = 0; i < n; i++) { fx.clack(s, t + i * .035, { gain: .5, pan: Math.sin(i * 3) * .6 }); if (i % 2 === 0) fx.bell(s, t + i * .035, { gain: .12, pitch: 3 + .3 * i }); } };
const ic = P('ice i slipped'); ice(ic, 12); fx.slide(s, ic + .42, { dur: .4, gain: .28, from: 700, to: 1900 }); boom(ic + .85, .7); fx.boing(s, ic + .87, { gain: .4, pitch: .9 });
const lg = P('lightning i screamed'); zap(lg, 12, .8); boom(lg + .05, 1.1); zap(lg + .7, 8, .6); [0, .25, .5].forEach(d => fx.slide(s, P('lightning i screamed', 2) + d, { dur: .26, gain: .16, from: 1300, to: 1700 }));
const wb = P('whatever i bonk', 2); fx.pop(s, b0 + .45, { gain: .5, pitch: 1.3 }); fx.bell(s, wb, { gain: .7, pitch: 1.5 }); steal(wb + .1);
const gh = P('i bonked a ghost', 3); fx.slide(s, gh - .5, { dur: .5, gain: .16, from: 500, to: 900 }); bonk(gh); fx.slide(s, gh + .05, { dur: .5, gain: .2, from: 900, to: 2300 }); steal(gh + .25, 1.5); const iv = P('invisible'); for (let i = 0; i < 5; i++) fx.bell(s, iv + .15 + i * .06, { gain: .2, pitch: 2 + .3 * i }); [.35, .5, .65].forEach(d => fx.pop(s, iv + d, { gain: .4, pitch: 1.6 }));
const sk = P('i bonked a skeleton', 3) + .1; bonk(sk); for (let i = 0; i < 14; i++) fx.clack(s, sk + .05 + i * .04, { gain: .5, pan: Math.sin(i * 4) * .7 }); const ba = P('bone army'); boom(ba + .2, 1); for (let t = ba + .2, i = 0; t < P('i bonked a sleeping'); t += .19, i++) { fx.thump(s, t, { gain: .5 }); fx.clack(s, t + .03, { gain: .35, pan: i % 2 ? .6 : -.6 }); fx.clack(s, t + .07, { gain: .3, pan: i % 2 ? -.6 : .6 }); }
const dr = P('i bonked a sleeping', 4) + .05; fx.slide(s, dr - .95, { dur: .5, gain: .25, from: 90, to: 170 }); fx.slide(s, dr - .45, { dur: .35, gain: .2, from: 190, to: 80 }); bonk(dr, 1.1); growl(dr + .1, .5); steal(dr + .25, .8); fire(P('dragon fire') + .1, 1.0); growl(P('dragon fire') + .1, .9, .25);
const bh = P('i even bonked', 5) + .1, gr = P('i even bonked'); fx.whoosh(s, gr, { dur: bh - gr, gain: .9, from: 90, to: 900, peak: .95 }); fx.slide(s, gr, { dur: bh - gr, gain: .25, from: 50, to: 190 }); bonk(bh, 1.1); boom(bh + .05, 1.3); fx.slide(s, bh + .05, { dur: .8, gain: .3, from: 900, to: 45 }); steal(bh + .3, .6);
for (let t = n0, i = 0; t < P('dragon against'); t += .17, i++) fx.thump(s, t, { gain: .35 + .05 * i }); zap(n0 + .1, 6, .5); fire(P('dragon against'), 1.1); ice(P('dragon against') + .2, 14); const ga = P('gravity against'); fx.slide(s, ga, { dur: 1.2, gain: .3, from: 50, to: 260 }); fx.whoosh(s, ga, { dur: 1.3, gain: .9, from: 300, to: 4200, peak: .95 }); fx.bell(s, P('against moon', 1), { gain: .6, pitch: .5 });
boom(bo + .02, 1.6); boom(bo + .1, 1.2); fx.bell(s, bo + .02, { gain: .6, pitch: .6 }); for (let i = 0; i < 12; i++) fx.clack(s, bo + .1 + i * .05, { gain: .4, pan: Math.sin(i * 3) * .7 });
const hi = P('but every time', 5) + .12, gw = P('but every time', 8); bonk(hi); boom(gw, .8); fx.slide(s, gw, { dur: .45, gain: .28, from: 90, to: 320 }); [P('bigger and'), P('bigger and', 2), P('bigger then')].forEach((t, i) => { boom(t + .02, 1 + .25 * i); fx.slide(s, t, { dur: .5, gain: .3, from: 70 - 10 * i, to: 300 - 50 * i }); growl(t + .15, .55, .25 + .08 * i); });
const lt = P('light so'); fx.pop(s, r0 + .35, { gain: .5, pitch: 1.5 }); fx.bell(s, lt, { gain: .8, pitch: 1.8 }); fx.pop(s, lt, { gain: .6, pitch: 1.6 }); for (let t = cl, i = 0; t < P('and i bonked the sun'); t += .11, i++) fx.clack(s, t, { gain: .3, pan: i % 2 ? .3 : -.3 }); fx.whoosh(s, cl, { dur: su - cl, gain: .7, from: 200, to: 5200, peak: .96 });
bonk(su, 1.2); boom(su, 1.6); ice(su + .03, 16); fx.bell(s, su, { gain: .9, pitch: 1 }); fx.bell(s, su + .08, { gain: .6, pitch: 1.5 }); fx.bell(s, sp, { gain: .7, pitch: 2 }); steal(sp, 1.4);
const fe = P('the giant shadow fell', 3); fx.slide(s, P('the giant shadow fell'), { dur: fe - P('the giant shadow fell') + .3, gain: .28, from: 700, to: 90 }); boom(fe + .34, 1.5); fx.whoosh(s, fe + .34, { dur: .9, gain: .6, from: 900, to: 200, peak: .1 });
for (let i = 0; i < 5; i++) fx.pop(s, P('i just wanted') + .2 + i * .22, { gain: .16, pitch: 2 + .2 * (i % 2) }); fx.slide(s, P('he was lonely', 2), { dur: .6, gain: .14, from: 700, to: 380 }); const gi = P('i gave him', 4); fx.whoosh(s, gi - .15, { dur: .3, gain: .5, from: 500, to: 2400 }); fx.pop(s, gi + .12, { gain: .7, pitch: 1.3 }); fx.bell(s, gi + .14, { gain: .6, pitch: 1.5 }); fx.bell(s, gi + .26, { gain: .5, pitch: 2 });
for (let i = 0; i < 12; i++) fx.pop(s, wa + .1 + i * .13, { gain: .22, pitch: .8 + .2 * (i % 4), pan: i % 2 ? .5 : -.5 }); [P('two hammers'), P('one team')].forEach((t, i) => { fx.bell(s, t + .08, { gain: .6, pitch: 1.2 + .3 * i }); fx.thump(s, t + .08, { gain: .6 }); }); fx.boing(s, P('hugged us'), { gain: .35, pitch: .9 }); for (let i = 0; i < 6; i++) fx.pop(s, P('hugged us') + .1 + i * .12, { gain: .22, pitch: 1.5 + .2 * (i % 3) });
fx.slide(s, de, { dur: 1.3, gain: .32, from: 40, to: 85 }); for (let i = 0; i < 16; i++) fx.clack(s, de + .3 + i * .06, { gain: .25 + .01 * i, pan: Math.sin(i * 3) * .6 }); const ey = P('something opened', 1); for (let i = 0; i < 7; i++) fx.pop(s, ey + i * .06, { gain: .4, pitch: .35 + .05 * i, pan: i % 2 ? .4 : -.4 }); fx.slide(s, ey, { dur: .7, gain: .3, from: 60, to: 240 }); boom(ey + .5, 1.1); growl(ey + .6, 1);
boom(se, 1.2); boom(P('floor seven', 1) + .1, 1.4); fx.bell(s, words.at(-1).end + .35, { gain: .5, pitch: .5 });
s.reverb(.12).save(out('sfx'));
console.log('music and sfx saved,', LEN.toFixed(2), 's');
