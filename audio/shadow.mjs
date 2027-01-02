// The track and effects for "shadow", timed from the narration.
import { readFileSync } from 'node:fs';
import { Track, fx } from './synth.mjs';
import { Song, tempo } from './beat.mjs';
const words = JSON.parse(readFileSync(new URL('../web/film/shadow.words.json', import.meta.url)));
const list = words.map(w => w.text.toLowerCase().replace(/[^a-z']/g, ''));
const P = (s, k = 0) => { const q = s.split(' '), i = list.findIndex((_, i) => q.every((w, j) => list[i + j] === w)); if (i < 0) throw new Error('Not in the script: ' + s); return words[i + k].start - .04; };
const LEN = Math.ceil((words.at(-1).end + 1.5) * 30) / 30, out = n => new URL(`../public/shadow-${n}.wav`, import.meta.url);

// ---------- music ----------
// One dark song in A minor on one steady beat (kit in beat.mjs): heist, falling, drop, duel, sunrise, lonely piano, way home, floor seven.
const o0 = P('and he opened'), j0 = P('so i jumped'), w0 = P('the shadow world'), m0 = P('and mine had'), f0 = P('fire i ran'), b0 = P('but he forgot'), g0 = P('i bonked a ghost'), n0 = P('now it was'), bo = P('boom but'), ev = P('but every time'), bi = P('bigger and'), r0 = P('then i remembered'), cl = P('so i climbed'), su = P('the sun sun', 1), sp = P('sun power'), wh = P('and then he whispered'), wa = P('and we walked'), de = P('but deep below'), se = P('floor seven');
const { bpm, beat } = tempo([[w0, 2], [f0, 4], [g0, 2], [n0, 2], [bo, 2], [sp, 4], [wa, 2], [se, 2]]), q = beat / 4, at = t => Math.round(t / q);
const m = new Song(LEN), minor = [[45, 57, 60, 64], [41, 53, 57, 60], [38, 50, 53, 57], [40, 52, 56, 59]], major = [[36, 48, 52, 55], [43, 55, 59, 62], [45, 57, 60, 64], [41, 53, 57, 60]];
// runs fn(time, step, bar) on every sixteenth note of a part
const part = (a, b, fn) => { for (let i = at(a), s = 0; i < at(b); i++, s++) fn(i * q, s % 16, s >> 4, s); };
const KICK = [0, 6, 10], HARD = [0, 3, 6, 10, 11];
const drums = (t, s, bar, { g = 1, hard = false, hats = 1 } = {}) => {
  if ((hard ? HARD : KICK).includes(s)) m.kick(t, .85 * g); if (s === 4 || s === 12) m.snare(t, .46 * g);
  if (hats && s % 2 === 0) m.hat(t, (s % 4 ? .15 : .1) * hats, s === 14); if (hats && bar % 2 && s > 12) { m.hat(t, .1 * hats, false, -.4); m.hat(t + q / 2, .08 * hats, false, .4); }
};
const sub = (t, s, c, g = .5) => { if (s === 0) m.sub(t, c[0], q * 5.6, g); if (s === 6) m.sub(t, c[0], q * 3.6, g * .9); if (s === 10) m.sub(t, c[0], q * 5.6, g, c[0] + (s === 10 ? -5 : 0)); };
const riff = [0, , 0, 12, , 0, , 10, 0, , 0, 7, , 3, 5, ,];
const bells = [[69, , , 72, , , 76, , 75, , 72, , 69, , , ,], [65, , , 69, , , 72, , 71, , 69, , 65, , 69, ,], [74, , , 72, , , 69, , 65, , 69, , 74, , , ,], [76, , , 74, , , 71, , 68, , 71, , 76, , 80, ,]];
const call = (t, s, bar, g = .17, k = 0) => { const n = bells[bar % 4][s]; if (n) m.bell(t, n + k, g, s % 4 ? .25 : -.25); };
const hit = (x, n = 33, g = .8) => { const t = at(x) * q; m.kick(t, 1); m.sub(t, n, 1.3, g); m.crash(t, .26); };

// the theft: sneaky bass riff, straight in
m.crash(0, .2); part(0, o0, (t, s, bar) => { const c = minor[bar % 4]; drums(t, s, bar, { g: .85 }); if (riff[s] != null) m.saw(t, c[0] + riff[s], q * .8, .3, 700); if (bar) call(t, s, bar, .11); if (s === 0) m.choir(t, c.slice(1), q * 16, .03); });
// the portal opens and he falls
m.rise(o0, j0 - o0, .3); m.choir(o0, [45, 52, 57, 58], j0 - o0, .06, 900); part(o0, j0, (t, s) => { if (s % 4 === 0) { m.kick(t, .8); m.saw(t, 33, q * 3, .3, 400); } if (s % 2) m.hat(t, .1); });
hit(j0); part(j0, w0, (t, s, bar, i) => m.pick(t, [88, 84, 81, 76][i % 4] - 12 * ((i >> 3) % 3), .17, i % 2 ? .6 : -.6)); m.choir(j0, [45, 52, 57, 60], w0 - j0, .05);
// shadow world: choir, slow deep bass, music box
hit(w0, 33, .7); part(w0, m0, (t, s, bar) => { const c = minor[bar % 4]; if (s === 0) { m.choir(t, c.slice(1), q * 16, .075, 900); m.sub(t, c[0], q * 11, .5); m.kick(t, .7); } if (s === 8) m.snare(t, .28); if (s === 10) m.kick(t, .5); if (s % 4 === 2) m.hat(t, .09); const n = bells[bar % 4][s]; if (n) m.piano(t, n + 12, .2, s % 4 ? .5 : -.5); });
// all powers: build, then the drop for the chase
m.rise(m0, f0 - m0, .32); m.roll(m0, (at(f0) - at(m0) - 1) * q, beat, .34); part(m0, f0, (t, s, bar, i) => { m.saw(t, 33 + (i >> 2), q * .8, .24, 300 + 60 * i); });
hit(f0); part(f0, b0, (t, s, bar) => { const c = minor[bar % 4]; drums(t, s, bar, { hard: true }); sub(t, s, c, .55); call(t, s, bar, .2); if (s % 4 === 2) m.lead(t, c[2] + 12, q * 1.6, .035, 2600); });
// he has an idea: drums stop, ticking pick
part(b0, g0, (t, s, bar, i) => { m.pick(t, [57, 60, 64, 69, 72, 69, 64, 60][i % 8], .17, i % 2 ? .4 : -.4, 1200 + 30 * i); if (s % 4 === 0) m.hat(t, .12); if (s === 0) m.choir(t, minor[bar % 4].slice(1), q * 16, .04); }); m.rise(g0 - beat * 4, beat * 4, .3); m.roll(at(g0) * q - beat * 2, beat * 2 - q, beat, .3);
// four stolen powers: same groove, one layer more each time
const layers = ['i bonked a ghost', 'i bonked a skeleton', 'i bonked a sleeping', 'i even bonked'].map(x => P(x)); layers.forEach(t => m.crash(at(t) * q, .14));
part(g0, n0, (t, s, bar) => { const c = minor[bar % 4], y = layers.filter(x => at(x) * q <= t + .001).length; drums(t, s, bar, { g: .8 + .05 * y, hats: .7 + .1 * y }); if (riff[s] != null) m.saw(t, c[0] + riff[s], q * .8, .27, 500 + 250 * y); if (y > 1) call(t, s, bar, .09 + .02 * y); if (y > 2 && s === 0) m.choir(t, c.slice(1), q * 16, .05, 1500); if (y > 3 && s % 2) m.pick(t, c[1 + (s >> 1) % 3] + 24, .1, s % 4 > 1 ? .5 : -.5); });
// hammer against hammer
hit(n0); part(n0, bo, (t, s, bar) => { const c = minor[bar % 4]; drums(t, s, bar, { hard: true, g: 1.05 }); sub(t, s, c, .55); call(t, s, bar, .17); const l = [[69, 0, 6], [72, 6, 6], [76, 12, 4]].find(x => x[1] === s); if (l) m.lead(t, l[0] + [0, 0, 5, 4][bar % 4], q * l[2] * .95, .05); });
// he grows: heavy half-time steps, one note higher each time
hit(bo, 33, .9); part(ev, bi, (t, s) => { if (s % 8 === 0) { m.kick(t, .9); m.sub(t, 33, q * 7, .5); } if (s % 8 === 4) m.snare(t, .4); if (s % 2 === 0) m.saw(t, 45 + [0, 0, 3, 0, 0, 0, 1, 0][s >> 1], q * 1.5, .22, 500); });
[bi, P('bigger and', 2), P('bigger then')].forEach((t, i) => { hit(t, 33 + i, .8); m.choir(t, [45, 52, 57, 60].map(n => n + i), .9, .08, 1600); m.lead(t, 57 + i, .5, .05, 1800); });
// light: soft piano climbs, the beat comes back underneath, sunrise drop in major
part(r0, cl, (t, s, bar, i) => { if (i % 2 === 0) m.piano(t, [57, 60, 64, 69, 72, 76, 81, 84][(i >> 1) % 8], .22, i % 4 ? .4 : -.4); if (s === 0) m.choir(t, [53, 57, 60], q * 16, .05); }); [0, 4, 7].forEach((n, i) => m.piano(P('light so') + i * .05, 84 + n, .22, i * .4 - .4));
m.rise(cl, su - cl, .34); m.roll(cl, (at(su) - at(cl) - 2) * q, beat, .3); part(cl, su, (t, s, bar, i) => { const k = i / (at(su) - at(cl)); if (s % 4 === 0) m.kick(t, .7); m.pick(t, 55 + [0, 4, 7, 12][i % 4] + [0, 2, 4, 5][Math.floor(k * 4)], .15, i % 2 ? .5 : -.5, 800 + 3500 * k); });
hit(su, 36, .7); m.choir(su, [48, 55, 60, 64, 67], sp - su + .2, .08, 2200);
const sun = [[[72, 0, 3], [76, 3, 3], [79, 6, 6], [76, 12, 4]], [[74, 0, 3], [79, 3, 3], [83, 6, 6], [79, 12, 4]], [[76, 0, 3], [81, 3, 3], [84, 6, 6], [83, 12, 4]], [[81, 0, 6], [79, 6, 4], [77, 10, 6]]];
const shine = (t, s, bar, g = 1, lead = .06) => { const c = major[bar % 4]; drums(t, s, bar, { g }); sub(t, s, c, .48 * g); if (s === 0) m.choir(t, c.slice(1).map(n => n + 12), q * 16, .05 * g, 2600); const l = sun[bar % 4].find(x => x[1] === s); if (l) lead ? m.lead(t, l[0], q * l[2] * .95, lead) : m.piano(t, l[0], .3); if (s % 2 === 0) m.pick(t, c[1 + (s >> 1) % 3] + 24, .09 * g, s % 4 ? .5 : -.5); };
hit(sp, 36); part(sp, wh, (t, s, bar) => shine(t, s, bar));
// the lonely shadow: the sun tune again, slow, only piano and choir
part(wh, wa, (t, s, bar) => { const c = [major[2], major[3], major[0], major[1]][bar % 4]; if (s === 0) { m.choir(t, c.slice(1), q * 16, .05, 800); m.piano(t, c[1] - 12, .2); } if (s % 4 === 2) m.piano(t, c[1 + (s >> 2) % 3] + 12, .13, .3); const l = sun[(bar + 2) % 4].find(x => x[1] === s); if (l) m.piano(t, l[0], .25, -.2); });
// going home together, warm and relaxed
m.crash(at(wa) * q, .16); part(wa, de, (t, s, bar) => shine(t, s, bar, .8, 0));
// floor seven
m.choir(de, [33, 45, 51, 57], se - de + .2, .085, 700); m.rise(se - 1.6, 1.6, .3); part(de, se, (t, s, bar, i) => { if (s % 8 === 0) m.kick(t, .8); if (s % 8 === 2) m.kick(t, .5); if (s % 4 === 0) m.piano(t, [81, 80, 76, 75][(i >> 2) % 4], .16, i % 8 ? .5 : -.5); });
hit(se, 33, .9); hit(P('floor seven', 1) + .1, 28, .95); m.choir(se, [45, 51, 57, 60], LEN - se, .09, 1500);
m.mix(beat).save(out('music'));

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
console.log('music and sfx saved,', LEN.toFixed(2), 's, beat', bpm.toFixed(1));
