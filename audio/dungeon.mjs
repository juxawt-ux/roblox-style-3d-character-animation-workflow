// The track and effects for "dungeon", timed from the narration.
import { readFileSync } from 'node:fs';
import { Track, fx, play, groove } from './synth.mjs';
const words = JSON.parse(readFileSync(new URL('../web/film/dungeon.words.json', import.meta.url)));
const list = words.map(w => w.text.toLowerCase().replace(/[^a-z']/g, ''));
const P = (s, k = 0) => { const q = s.split(' '), i = list.findIndex((_, i) => q.every((w, j) => list[i + j] === w)); if (i < 0) throw new Error('Not in the script: ' + s); return words[i + k].start - .04; };
const LEN = Math.ceil((words.at(-1).end + 1.5) * 30) / 30, out = n => new URL(`../public/dungeon-${n}.wav`, import.meta.url);

// ---------- music ----------
const m = new Track(LEN);
const section = (a, b, want, chords, tunes, o = {}) => { const n = Math.max(1, Math.round((b - a) / want)), beat = (b - a) / n; for (let i = 0; i < n; i += 4) groove(m, a + i * beat, beat, chords[(i / 4) % chords.length], { beats: Math.min(4, n - i), melody: tunes[(i / 4) % tunes.length].filter(([t]) => t < n - i), ...o }); return beat; };
const C = [60, 64, 67, 72], F = [65, 69, 72, 77], G = [67, 71, 74, 79], A = [57, 60, 64, 69], D = [62, 65, 69, 74], E = [64, 68, 71, 76];
const up = (c, k) => c.map(n => n + k), rise = (t, k) => t.map(b => b.map(([w, n]) => [w, n + k]));
const happy = [[[0, 76], [.5, 79], [1, 84], [2, 83], [2.5, 79], [3, 76]], [[0, 77], [.5, 81], [1, 84], [2, 86], [3, 84]], [[0, 79], [.5, 83], [1, 86], [1.5, 88], [2, 86], [3, 83]]];
const fight = [[[0, 69], [.5, 72], [1, 76], [1.5, 75], [2, 76], [3, 72]], [[0, 74], [.5, 77], [1, 81], [2, 80], [3, 77]], [[0, 76], [.5, 80], [1, 83], [1.5, 80], [2, 76], [2.5, 80], [3, 83]]];
section(0, P('and i pulled'), .4, [C, F, G, C], happy);
const p0 = P('and i pulled'), p1 = P('a tiny wooden'); for (let t = p0, i = 0; t < p1; t += .1, i++) play.kick(m, t, .15 + .05 * i); play.pad(m, p0, [55, 59, 62, 65], p1 - p0, .09, 2);
[72, 71, 70, 69].forEach((n, i) => play.marimba(m, p1 + .1 + i * .24, n - 12, .5));
section(P('the whole town'), P("and here's"), .4, [C, F], [[[0, 79], [.5, 79], [1, 76], [1.5, 79], [2, 79], [3, 76]]], { gain: .9 });
// the dungeon: low heartbeat and a creeping line
const n0 = P("and here's"), n1 = P('but then i found'); play.pad(m, n0, [33, 45, 52, 57, 60], n1 - n0 + .2, .1, 0);
for (let t = n0, i = 0; t < n1; t += .42, i++) { play.kick(m, t, .75); play.bass(m, t, [33, 33, 36, 32][(i >> 2) % 4], .35, .55); play.pluck(m, t + .21, [69, 72, 71, 68][i % 4], .22, i % 2 ? .5 : -.5); if (i % 4 === 3) play.bells(m, t, 76, .1, .4, -.3); }
play.pad(m, n1, [57, 60, 64, 69], P('year one') - n1, .08, .35); for (let t = n1, i = 0; t < P('year one'); t += .2, i++) { play.pluck(m, t, 57 + [0, 3, 7, 12, 15, 12, 7, 3][i % 8] + 2 * (i >> 3), .24, i % 2 ? .4 : -.4); if (i % 2 === 0) play.kick(m, t, .35); play.hat(m, t + .1, .1); }
// four years: the same tune, one step higher each year
['year one', 'year two', 'year three', 'year four', 'then i turned'].map(s => P(s)).forEach((t, y, a) => { if (a[y + 1]) { const b = section(t, a[y + 1], .36, [A, F, C, G].map(c => up(c, y)), rise(happy, y), { gain: .95 + .05 * y }); play.pad(m, t, up([57, 64, 69], y), a[y + 1] - t, .035); for (let i = 0; i < 4; i++) play.bells(m, t + i * b / 2, 76 + y + [0, 3, 7, 12][i], .12, i % 2 ? .5 : -.5); } });
section(P('then i turned'), P('and the gate slammed'), .36, [[57, 61, 64, 69]], [[[0, 81], [1, 85], [2, 88], [3, 93]]], { gain: 1.1 });
const s0 = P('and the gate slammed'); play.pad(m, s0, [33, 39, 45, 51], P('floor one') - s0, .14, -.3);
// three floors: faster every time
const floors = [P('floor one'), P('floor two'), P('floor three'), P('floor four'), P('floor five'), P('so i stopped time')];
[.34, .33, .33, .32, .31].forEach((w, i) => { section(floors[i], floors[i + 1], w, [A, D, A, E].map(c => up(c, i)), rise(fight, i), { gain: 1.1 }); play.pad(m, floors[i], up([45, 52, 57], i), floors[i + 1] - floors[i], .05); });
// time stops: single ticks, then everything
const z = floors[5], e = P('and i used everything'), sh = P('shadow moon'), le = P('legendary'), sw = P('one swing', 1);
for (let t = z, i = 0; t < e; t += .25, i++) play.bells(m, t, i % 2 ? 88 : 93, .16, i % 2 ? .4 : -.4); play.pad(m, z, [45, 52, 59, 64], e - z, .08);
play.pad(m, e, [45, 52, 57, 60, 64], sh - e, .1, 1.5); for (let t = e, i = 0; t < sh; t += .1, i++) { play.kick(m, t, .2 + .03 * i); play.pluck(m, t, 57 + i * 2, .2, i % 2 ? .5 : -.5); }
section(sh, le, .3, [up(A, 2), up(D, 2), up(E, 2)], rise(fight, 2), { gain: 1.2 });
const hero = [[[0, 81], [1, 85], [1.5, 88], [2, 93], [3, 88]], [[0, 90], [1, 86], [2, 90], [3, 93]], [[0, 88], [.5, 90], [1, 93], [2, 97], [3, 93]]], Hc = [[57, 61, 64, 69], [62, 66, 69, 74], [64, 68, 71, 76]];
section(le, P('one swing'), .3, Hc, hero, { gain: 1.25 }); play.pad(m, P('one swing'), [57, 61, 64, 69], sw - P('one swing'), .1, 3);
play.pad(m, sw + .05, [45, 57, 61, 64, 69, 76], P('the gate opened') - sw, .12); [93, 88, 85, 81, 76, 73, 69].forEach((n, i) => play.bells(m, P('and the king shattered') + .35 + i * .08, n, .16, i % 2 ? .6 : -.6));
section(P('the gate opened'), P('but last night'), .38, Hc, hero, { gain: 1.1 });
// last night: creepy
const c0 = P('but last night'), c1 = P('floor six'); play.pad(m, c0, [36, 42, 48, 51], c1 - c0 + .1, .11, .05);
for (let t = c0, i = 0; t < c1; t += .5, i++) { play.bells(m, t, [72, 78, 75, 71][i % 4], .16, i % 2 ? .6 : -.6, -.4); play.kick(m, t, .55); play.kick(m, t + .15, .35); }
for (const [t, n] of [[c1, 26], [P('floor six', 1) + .1, 24]]) { play.bass(m, t, n + 12, 1.6, .9); play.pad(m, t, [n + 12, n + 18, n + 24], 1.7, .16, -.3); }
m.echo(.3, .3, .28).reverb(.2).save(out('music'));

// ---------- effects ----------
const s = new Track(LEN);
const boom = (t, g = 1) => { fx.thump(s, t, { gain: g }); fx.thump(s, t + .03, { gain: g * .7 }); fx.whoosh(s, t, { dur: 1, gain: .6 * g, from: 700, to: 90, peak: .06 }); };
const bonk = (t, g = 1) => { fx.whoosh(s, t - .2, { dur: .24, gain: .5 * g, from: 500, to: 2600, peak: .85 }); fx.pop(s, t, { gain: .9 * g, pitch: .8 }); fx.slide(s, t, { dur: .12, gain: .35 * g, from: 1500, to: 700 }); fx.boing(s, t + .05, { gain: .32 * g, pitch: 1.4 }); fx.thump(s, t, { gain: .6 * g }); };
const steal = (t, p = 1) => { fx.slide(s, t, { dur: .45, gain: .16, from: 300 * p, to: 1700 * p }); fx.whoosh(s, t, { dur: .5, gain: .4, from: 400, to: 3600, peak: .85 }); fx.bell(s, t + .45, { gain: .4, pitch: 1.5 * p }); fx.pop(s, t + .45, { gain: .4, pitch: 1.5 }); };
const zap = (t, n = 6, g = .7) => { for (let i = 0; i < n; i++) { fx.clack(s, t + i * .045, { gain: g * (1 - i / n * .5), pan: Math.sin(i * 5) * .7 }); fx.whoosh(s, t + i * .05, { dur: .09, gain: g, from: 7000, to: 1800, peak: .1 }); } };
fx.whoosh(s, 0, { dur: 2, gain: .6, from: 260, to: 2400, peak: .7 });
['ruby got', 'leo got', 'ivy pulled'].map(x => P(x)).forEach((t, i) => { fx.clack(s, t + .08, { gain: .8 }); fx.bell(s, t + .1, { gain: .35, pitch: 1.5 + .25 * i }); fx.whoosh(s, t, { dur: .7, gain: .6, from: [500, 300, 180][i], to: [3500, 2200, 900][i], peak: .25 }); fx.thump(s, t + .1, { gain: .6 }); for (let k = 0; k < 4; k++) fx.pop(s, t + .2 + k * .08, { gain: .25, pitch: [1.4, .9, .6][i] + .2 * (k % 3), pan: k % 2 ? .5 : -.5 }); });
for (let t = p0; t < p1; t += .08) fx.clack(s, t, { gain: .2, pan: Math.sin(t * 40) * .5 }); fx.slide(s, p0, { dur: p1 - p0, gain: .2, from: 200, to: 1500 });
fx.thump(s, p1, { gain: 1 }); fx.pop(s, p1 + .04, { gain: .7, pitch: 1.7 }); fx.boing(s, P('wooden hammer') + .1, { gain: .35, pitch: 1.3 }); fx.slide(s, P('no powers'), { dur: .6, gain: .2, from: 600, to: 220 });
for (const t of [P('the whole town') + .5, P('even my grandpa') + .1]) [0, 1, 2, 3].forEach(i => fx.slide(s, t + i * .13, { dur: .1, gain: .16, from: 900 - 90 * i, to: 700 - 90 * i }));
const slam = t => { fx.slide(s, t - .1, { dur: .25, gain: .2, from: 1800, to: 300 }); boom(t + .18, 1.2); for (let i = 0; i < 5; i++) fx.clack(s, t + .18 + i * .05, { gain: .7 - .1 * i, pan: i % 2 ? .4 : -.4 }); fx.bell(s, t + .18, { gain: .45, pitch: .4 }); };
slam(P('they lock you', 1)); const fl = P('five floors'), d3 = (P('you only come home') - fl) / 5; [0, 1, 2, 3, 4].forEach(i => { fx.whoosh(s, fl + i * d3 - .1, { dur: .35, gain: .7, from: 300 + 200 * i, to: 3000 }); boom(fl + i * d3 + .05, .6); }); for (let i = 0; i < 4; i++) fx.boing(s, fl + .1 + i * .12, { gain: .14, pitch: .8 + .2 * i }); fx.whoosh(s, fl + 2 * d3 + .05, { dur: .6, gain: .7, from: 120, to: 420 });
const wy = P('when you turn'); fx.slide(s, wy, { dur: 1.4, gain: .3, from: 48, to: 75 }); [wy + .45, P('you only come home') + .7].forEach(t => { zap(t, 5, .6); boom(t + .06, 1); });
fx.pop(s, P('i was twelve', 2), { gain: .4 }); fx.pop(s, P('four years'), { gain: .5, pitch: 1.3 });
const b0 = P('whatever i bonk', 2); bonk(b0); steal(b0 + .15);
['year one', 'year two', 'year three', 'year four'].forEach((y, i) => { const t = P(y); fx.whoosh(s, t - .15, { dur: .45, gain: .6, from: 400, to: 3200 }); fx.pop(s, t + .05, { gain: .5, pitch: 1 + .15 * i }); });
const st = P('i bonked a storm', 3); for (let t = P('year one'); t < P('i bonked a swamp'); t += .5) fx.whoosh(s, t, { dur: .6, gain: .14, from: 5000, to: 6500, peak: .5 }); bonk(st, .8); zap(st, 12, .9); boom(st + .05, 1.2); boom(st + .7, .7); steal(st + .1, 1.2);
const mu = P('i bonked a swamp', 3); fx.slide(s, mu - .55, { dur: .55, gain: .2, from: 1700, to: 300 }); boom(mu, .8); for (let i = 0; i < 9; i++) fx.pop(s, mu + .05 + i * .07, { gain: .35, pitch: .35 + .08 * (i % 4), pan: i % 2 ? .6 : -.6 }); steal(mu + .25, .8);
const mo = P('i bonked the moon', 3); fx.boing(s, mo - .45, { gain: .35, pitch: 1.1 }); bonk(mo); fx.bell(s, mo, { gain: .8, pitch: .5 }); steal(mo + .2, 1.1);
const sa = P('i bonked my own shadow', 4); fx.whoosh(s, sa - .9, { dur: .9, gain: .5, from: 120, to: 500 }); bonk(sa); fx.slide(s, sa + .1, { dur: .7, gain: .25, from: 500, to: 90 }); steal(sa + .15, .7);
const to = P('a tornado', 1) + .5; for (let t = P('year three'); t < to; t += .3) fx.whoosh(s, t, { dur: .6, gain: .45, from: 300, to: 1200, peak: .5, pan0: -.8, pan1: .8 }); bonk(to); steal(to + .05, 1.3);
const ma = P('metal a') - .1; bonk(ma); fx.bell(s, ma, { gain: .5, pitch: 1.1 }); for (let i = 0; i < 9; i++) fx.clack(s, ma + .12 + i * .05, { gain: .45, pan: Math.sin(i * 4) * .7 });
const ca = P('spikes year') - .15; bonk(ca); for (let i = 0; i < 9; i++) fx.pop(s, ca + .15 + i * .03, { gain: .3, pitch: 1.8 + .1 * i, pan: Math.sin(i * 3) * .7 }); steal(ca + .1, 1.2);
const ti = P('the town clock', 2); for (let t = P('the town clock') - .4; t < ti; t += .2) fx.clack(s, t, { gain: .25 }); bonk(ti + .1); [0, .45].forEach(d => fx.bell(s, ti + .1 + d, { gain: .8, pitch: .6 })); for (let i = 0; i < 8; i++) fx.clack(s, ti + .4 + i * .09, { gain: .3, pan: i % 2 ? .5 : -.5 }); steal(ti + .5, 1.4);
const sn = P("even grandpa's snoring"), so = P('sonic boom'); for (const [a, f, g] of [[0, 90, 190], [.55, 210, 80]]) fx.slide(s, sn + a, { dur: .5, gain: .3, from: f, to: g }); bonk(so); boom(P('sonic boom', 1), 1.3); [0, .1, .2].forEach(d => fx.slide(s, P('sonic boom', 1) + d, { dur: .4, gain: .2, from: 2200, to: 120 }));
fx.bell(s, P('then i turned', 3), { gain: .6, pitch: 1.5 }); for (let i = 0; i < 5; i++) fx.clack(s, P('then i turned') + i * .3, { gain: .2, pan: i % 2 ? .2 : -.2 });
for (let t = P('then i turned') + .15; t < P('and the gate slammed') - .1; t += .19) { fx.pop(s, t, { gain: .3, pitch: 1.2 + .1 * Math.sin(t * 9) }); fx.whoosh(s, t - .04, { dur: .1, gain: .25, from: 900, to: 3000 }); }
slam(P('and the gate slammed', 3));
// floor one
floors.slice(0, 5).forEach((t, i) => { boom(t + .05, .8); fx.whoosh(s, t - .1, { dur: .9, gain: .6, from: [300, 150, 110, 400, 1500][i], to: [1800, 700, 480, 1500, 6000][i], peak: .3 }); fx.bell(s, t + .1, { gain: .4, pitch: [.75, .6, .5, .68, 1.5][i] }); });
const wa = P('wave after wave'); [0, 1, 2].forEach(i => { boom(wa + i * .62, .5 + .2 * i); fx.pop(s, wa + i * .62 + .02, { gain: .5, pitch: .9 + .2 * i }); }); for (let i = 0; i < 9; i++) fx.boing(s, wa + .1 + i * .22, { gain: .16, pitch: .7 + .15 * (i % 4), pan: Math.sin(i * 3) * .6 });
const li = P('lightning fried'); zap(li + .2, 11, .9); boom(li + .22, 1.1); const fr = P('lightning fried', 1); for (let i = 0; i < 9; i++) fx.pop(s, fr + i * .05, { gain: .4, pitch: .6 + .15 * (i % 5), pan: Math.sin(i * 4) * .7 }); fx.whoosh(s, fr, { dur: .7, gain: .6, from: 5000, to: 2500, peak: .1 });
const bw = P('bonk water power') + .2; bonk(bw); for (let i = 0; i < 8; i++) fx.pop(s, bw + .1 + i * .08, { gain: .25, pitch: .7 + .2 * ((i * 3) % 5), pan: i % 2 ? .5 : -.5 }); steal(bw + .3);
// floor two
const fi = P('flying fire imps'); for (let i = 0; i < 8; i++) { fx.whoosh(s, fi + i * .14, { dur: .22, gain: .4, from: 900, to: 2600, pan0: i % 2 ? .8 : -.8, pan1: i % 2 ? -.8 : .8 }); fx.slide(s, fi + .05 + i * .14, { dur: .09, gain: .13, from: 1500 + 200 * (i % 3), to: 1100, pan: i % 2 ? .5 : -.5 }); }
const tn = P('tornado gone'); for (let i = 0; i < 4; i++) fx.whoosh(s, tn + i * .24, { dur: .6, gain: .7, from: 300, to: 1600, peak: .5, pan0: -.9, pan1: .9 }); fx.slide(s, P('tornado gone', 1), { dur: .5, gain: .2, from: 1400, to: 3200 });
const bf = P('bonk fire power') + .2; bonk(bf); fx.whoosh(s, bf, { dur: .9, gain: .7, from: 200, to: 1300, peak: .2 }); steal(bf + .3, .9);
// floor three: golems stomp, mud swallows them
const go = P('giant stone golems'); for (let t = go; t < P('mud stuck') - .1; t += .5) { boom(t + .02, 1); fx.slide(s, t, { dur: .3, gain: .25, from: 90, to: 45 }); for (let i = 0; i < 4; i++) fx.clack(s, t + .05 + i * .05, { gain: .25, pan: Math.sin(i * 4) * .6 }); }
const ms = P('mud stuck'); fx.whoosh(s, ms, { dur: .8, gain: .8, from: 150, to: 600, peak: .3 }); for (let i = 0; i < 12; i++) fx.pop(s, ms + .05 + i * .09, { gain: .38, pitch: .3 + .07 * (i % 4), pan: i % 2 ? .6 : -.6 }); fx.slide(s, P('mud stuck', 1), { dur: .5, gain: .25, from: 380, to: 60 });
const be = P('bonk earth power') + .2; bonk(be); boom(be + .05, 1.1); for (let i = 0; i < 9; i++) fx.clack(s, be + .07 + i * .03, { gain: .45, pan: Math.sin(i * 3) * .6 }); steal(be + .3, .75);
// floor four: the spider drops, hisses and pops
const sd = P('a giant spider'); fx.slide(s, sd, { dur: .4, gain: .25, from: 1500, to: 120 }); boom(sd + .4, 1.3); fx.whoosh(s, sd + .45, { dur: .9, gain: .7, from: 6000, to: 3000, peak: .2 }); for (let i = 0; i < 14; i++) fx.clack(s, sd + .5 + i * .06, { gain: .28, pan: Math.sin(i * 2) * .7 });
const sk = P('spikes popped'), po = P('spikes popped', 1); for (let i = 0; i < 12; i++) fx.whoosh(s, sk + i * .05, { dur: .1, gain: .4, from: 5000, to: 1600, pan0: -.5, pan1: .4 }); fx.slide(s, po - .35, { dur: .35, gain: .22, from: 300, to: 1500 });
fx.pop(s, po, { gain: 1, pitch: .5 }); boom(po, 1.1); for (let i = 0; i < 10; i++) fx.pop(s, po + .05 + i * .05, { gain: .4, pitch: .5 + .14 * (i % 5), pan: Math.sin(i * 4) * .7 });
const bp = P('bonk poison power') + .2; bonk(bp); for (let i = 0; i < 9; i++) fx.pop(s, bp + .1 + i * .07, { gain: .26, pitch: .5 + .12 * ((i * 3) % 5), pan: i % 2 ? .5 : -.5 }); steal(bp + .3, .85);
// floor five
const ki = P('the frost king'); fx.slide(s, ki, { dur: .9, gain: .3, from: 130, to: 62 }); fx.whoosh(s, ki, { dur: .9, gain: .9, from: 180, to: 500, peak: .4 }); boom(ki + .1, 1);
const ice = (t, n) => { for (let i = 0; i < n; i++) { fx.clack(s, t + i * .035, { gain: .5, pan: Math.sin(i * 3) * .6 }); if (i % 2 === 0) fx.bell(s, t + i * .035, { gain: .12, pitch: 3 + .3 * i }); } };
const ff = P('he froze the floor') + .3; boom(ff, 1.1); ice(ff, 12); ice(P('he froze my feet') + .25, 7); ice(P('he even froze') + .45, 9);
fx.slide(s, z + .1, { dur: .5, gain: .25, from: 1400, to: 110 }); for (let t = z + .3; t < e; t += .25) fx.clack(s, t, { gain: .45, pan: .3 });
const ev = P('and i used everything', 3); fx.whoosh(s, e, { dur: ev - e, gain: .8, from: 200, to: 5000, peak: .95 }); ice(e + .02, 8); boom(ev + .1, .9); fx.bell(s, ev + .1, { gain: .7, pitch: 1.5 });
for (let i = 0; i < 4; i++) { fx.whoosh(s, sh + i * .14, { dur: .25, gain: .7, from: 400, to: 1800 }); fx.thump(s, sh + .1 + i * .14, { gain: .6 }); }
const mn = P('moon thunder'); fx.slide(s, mn, { dur: .3, gain: .25, from: 1800, to: 200 }); boom(mn + .3, 1.3); fx.bell(s, mn + .3, { gain: .8, pitch: .5 }); const th = P('thunder legendary'); zap(th, 14, .9); boom(th, 1.1); boom(th + .35, .9);
fx.bell(s, le, { gain: .9 }); fx.bell(s, le + .06, { gain: .6, pitch: 1.5 }); fx.thump(s, le, { gain: 1 });
fx.whoosh(s, P('one swing'), { dur: sw - P('one swing') + .05, gain: 1, from: 300, to: 4000, peak: .9 }); boom(sw, 1.4); fx.bell(s, sw, { gain: .7, pitch: .75 }); fx.clack(s, sw + .01, { gain: 1 });
const cr = P('and the king shattered'); ice(cr, 6); boom(cr + .35, 1.2); ice(cr + .35, 22); fx.bell(s, cr + 1.0, { gain: .5, pitch: 2.2 }); fx.clack(s, cr + 1.0, { gain: .6 });
const bi = P('bonk ice power') + .2; bonk(bi); ice(bi + .02, 12); steal(bi + .3, 1.5);
for (let i = 0; i < 6; i++) fx.clack(s, P('the gate opened') + i * .07, { gain: .4 }); fx.whoosh(s, P('the gate opened'), { dur: .8, gain: .5, from: 300, to: 2400 });
for (let i = 0; i < 12; i++) fx.pop(s, P('and i walked') + .1 + i * .18, { gain: .25, pitch: .8 + .2 * (i % 4), pan: i % 2 ? .5 : -.5 }); fx.slide(s, P('even my grandpa cried') + .3, { dur: .5, gain: .18, from: 900, to: 420 });
fx.whoosh(s, c0, { dur: 1.6, gain: .5, from: 90, to: 420, peak: .8 }); const pk = P('my own shadow picked', 3); fx.slide(s, pk, { dur: .5, gain: .2, from: 120, to: 700 }); fx.bell(s, pk + .3, { gain: .4, pitch: .6 }); boom(c1, 1.1); boom(P('floor six', 1) + .1, 1.3); fx.bell(s, words.at(-1).end + .35, { gain: .5, pitch: .5 });
s.reverb(.12).save(out('sfx'));
console.log('music and sfx saved,', LEN.toFixed(2), 's');
