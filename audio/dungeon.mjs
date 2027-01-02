// The track and effects for "dungeon", timed from the narration.
import { readFileSync } from 'node:fs';
import { Track, fx } from './synth.mjs';
import { kit, tempo } from './beat.mjs';
const words = JSON.parse(readFileSync(new URL('../web/film/dungeon.words.json', import.meta.url)));
const list = words.map(w => w.text.toLowerCase().replace(/[^a-z']/g, ''));
const P = (s, k = 0) => { const q = s.split(' '), i = list.findIndex((_, i) => q.every((w, j) => list[i + j] === w)); if (i < 0) throw new Error('Not in the script: ' + s); return words[i + k].start - .04; };
const LEN = Math.ceil((words.at(-1).end + 1.5) * 30) / 30, out = n => new URL(`../public/dungeon-${n}.wav`, import.meta.url);

// ---------- music ----------
// One dark song on one steady beat (kit in beat.mjs): sunny town, dungeon choir, four years of stolen powers, five floors, legendary drop, last night.
const p0 = P('and i pulled'), p1 = P('a tiny wooden'), t0 = P('the whole town'), n0 = P("and here's"), n1 = P('but then i found'), y1 = P('year one'), tu = P('then i turned'), s0 = P('and the gate slammed'), e = P('and i used everything'), sh = P('shadow moon'), le = P('legendary'), sw = P('one swing', 1), king = P('and the king shattered'), home = P('the gate opened'), c0 = P('but last night'), c1 = P('floor six');
const floors = ['floor one', 'floor two', 'floor three', 'floor four', 'floor five', 'so i stopped time'].map(x => P(x)), z = floors[5];
const { bpm, beat } = tempo([[n0, 2], [y1, 3], [tu], ...floors.map(t => [t, 2]), [le, 4], [home, 2], [c0], [c1, 2]]), q = beat / 4;
const { m, minor, major, part, at, drums, sub, riff, bells, call, hit, shine } = kit(LEN, beat);
const snap = t => at(t) * q, key = (c, k) => c.map(n => n + k);

// hammer day: sunny, then the big pull and a tiny disappointment
part(0, p0, (t, s, bar) => shine(t, s, bar, .75, 0)); m.roll(snap(p0), (at(p1) - at(p0)) * q, beat, .32); m.rise(p0, p1 - p0, .22);
[72, 71, 70, 69].forEach((n, i) => m.piano(snap(p1) + i * beat / 2, n - 12, .34, i * .2 - .3)); m.choir(p1 + .9, [45, 52, 57], t0 - p1 - .7, .05, 800);
part(t0, n0, (t, s, bar) => { const c = minor[bar % 4]; if (riff[s] != null) m.saw(t, c[0] + riff[s], q * .8, .26, 500); if (s % 8 === 0) m.kick(t, .7); if (s % 8 === 4) m.snare(t, .28); if (s % 2 === 0) m.hat(t, .09); });
// the dungeon: choir, slow deep bass, lonely piano
hit(n0, 33, .75); part(n0, n1, (t, s, bar) => { const c = minor[bar % 4]; if (s === 0) { m.choir(t, c.slice(1), q * 16, .085, 900); m.sub(t, c[0], q * 11, .55); m.kick(t, .75); } if (s === 8) m.snare(t, .28); if (s === 10) m.kick(t, .5); if (s % 4 === 2) m.hat(t, .09); const n = bells[bar % 4][s]; if (n) m.piano(t, n + 12, .18, s % 4 ? .5 : -.5); });
// the secret: ticking pick, build up
part(n1, y1, (t, s, bar, i) => { m.pick(t, [57, 60, 64, 69, 72, 69, 64, 60][i % 8], .17, i % 2 ? .4 : -.4, 1200 + 30 * i); if (s % 4 === 0) m.hat(t, .12); if (s === 0) m.choir(t, minor[bar % 4].slice(1), q * 16, .04); }); m.rise(y1 - beat * 4, beat * 4, .3); m.roll(snap(y1) - beat * 2, beat * 2 - q, beat, .3);
// four years: same groove, one layer more every year
const years = ['year one', 'year two', 'year three', 'year four'].map(x => P(x)); years.forEach(t => m.crash(snap(t), .15));
part(y1, tu, (t, s, bar) => { const c = minor[bar % 4], y = years.filter(x => snap(x) <= t + .001).length; drums(t, s, bar, { g: .8 + .05 * y, hats: .7 + .1 * y }); if (riff[s] != null) m.saw(t, c[0] + riff[s], q * .8, .27, 500 + 250 * y); if (y > 1) call(t, s, bar, .09 + .02 * y); if (y > 2 && s === 0) m.choir(t, c.slice(1), q * 16, .05, 1500); if (y > 3 && s % 2) m.pick(t, c[1 + (s >> 1) % 3] + 24, .1, s % 4 > 1 ? .5 : -.5); });
// sixteen: one step of pride, then the gate falls
m.choir(tu, [48, 55, 60, 64], s0 - tu, .07, 2200); part(tu, s0, (t, s) => { if (s % 4 === 0) m.kick(t, .7); if (s % 2 === 0) m.hat(t, .12); }); hit(P('and the gate slammed', 2), 31, .95); m.choir(s0, [45, 51, 57], floors[0] - s0, .08, 900); m.rise(s0 + .5, floors[0] - s0 - .5, .28);
// five floors, every one has its own colour and hits harder
const colour = [
  (t, s, bar, c) => { drums(t, s, bar, { g: .95 }); if (riff[s] != null) m.saw(t, c[0] + riff[s], q * .8, .3, 900); call(t, s, bar, .13); },
  (t, s, bar, c) => { drums(t, s, bar, { hard: true }); sub(t, s, c, .5); call(t, s, bar, .2); if (s % 4 === 2) m.lead(t, c[2] + 12, q * 1.6, .03, 2600); },
  (t, s, bar, c, k) => { drums(t, s, bar, { g: 1 }); if (s % 4 !== 3) m.saw(t, c[0] + (s % 8 > 4 ? 12 : 0), q * .9, .32, 700); if (s === 0) m.choir(t, c.slice(1), q * 16, .07, 1400); call(t, s, bar, .14, k); },
  (t, s, bar, c, k) => { if (s === 0 || s === 7 || s === 10) m.kick(t, .9); if (s === 8) m.snare(t, .5); m.hat(t, s % 2 ? .07 : .12); if (s === 0) m.sub(t, c[0], q * 12, .5); const n = bells[bar % 4][s]; if (n) { m.pick(t, n + k, .26, -.4); m.pick(t + q, n + k + 12, .14, .5); } if (s % 4 === 2) m.saw(t, c[0] + 13, q * .7, .16, 600); },
  (t, s, bar, c, k) => { drums(t, s, bar, { hard: true, g: 1.05 }); sub(t, s, c, .55); call(t, s, bar, .17, k); if (s === 0) m.choir(t, c.slice(1), q * 16, .06, 1800); const l = [[69, 0, 6], [72, 6, 6], [76, 12, 4]].find(x => x[1] === s); if (l) m.lead(t, l[0] + k + [0, 0, 5, 4][bar % 4], q * l[2] * .95, .045); },
], lift = [0, 0, 1, 1, 2];
for (let f = 0; f < 5; f++) { hit(floors[f], 33 + lift[f], .7); part(floors[f], floors[f + 1], (t, s, bar) => colour[f](t, s, bar, key(minor[bar % 4], lift[f]), lift[f])); m.rise(floors[f + 1] - beat, beat, .2); }
// time stops: clock ticks only, then everything at once
part(z, e, (t, s, bar, i) => { if (i % 2 === 0) m.piano(t, i % 4 ? 88 : 93, .15, i % 4 ? .5 : -.5); }); m.choir(z, [47, 54, 59, 64], e - z, .07, 900);
m.rise(e, sh - e, .34); m.roll(snap(e), (at(sh) - at(e)) * q, beat, .32); ['shadow moon', 'moon thunder', 'thunder legendary'].forEach((x, i) => { const t = P(x); hit(t, 33 + 2 * i, .7); m.choir(t, key([57, 60, 64], 2 * i), .6, .08, 1800); });
hit(le, 36); part(le, sw - .5, (t, s, bar) => shine(t, s, bar)); m.rise(sw - .6, .6, .3); hit(sw, 33, .95); m.choir(sw, [48, 55, 60, 64, 67], home - sw, .08, 2000); [96, 91, 88, 84, 79, 76, 72].forEach((n, i) => m.piano(king + .35 + i * .08, n, .2, i % 2 ? .6 : -.6)); m.roll(snap(home) - beat * 2, beat * 2, beat, .24);
// home with every power
m.crash(snap(home), .2); part(home, c0, (t, s, bar) => shine(t, s, bar, .9, .04));
// last night
m.choir(c0, [33, 45, 51, 57], c1 - c0 + .2, .085, 700); m.rise(c1 - 1.4, 1.4, .3); part(c0, c1, (t, s, bar, i) => { if (s % 8 === 0) m.kick(t, .8); if (s % 8 === 2) m.kick(t, .5); if (s % 4 === 0) m.piano(t, [81, 80, 76, 75][(i >> 2) % 4], .16, i % 8 ? .5 : -.5); });
hit(c1, 33, .9); hit(P('floor six', 1) + .1, 28, .95); m.choir(c1, [45, 51, 57, 60], LEN - c1, .09, 1500);
m.mix(beat).save(out('music'));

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
