// Step 3b - the track and effects for "gravity", timed from the narration.
// The beat is chosen so the clock strikes exactly on a downbeat; then the music
// itself loses gravity: the drums drop out and the chord floats upward.
import { readFileSync } from 'node:fs';
import { Track, fx, play, groove } from './synth.mjs';
const words = JSON.parse(readFileSync(new URL('../web/film/gravity.words.json', import.meta.url)));
const LEN = 4, NOON = words.find(w => w.text === 'OFF').start, WHOA = words.at(-1).end + .03, out = n => new URL(`../public/gravity-${n}.wav`, import.meta.url);

const music = new Track(LEN), beat = NOON / 4;
groove(music, 0, beat, [60, 64, 67, 72], { beats: 2, melody: [[0, 76], [.5, 79], [1, 84], [1.5, 79]] });
groove(music, 2 * beat, beat, [67, 71, 74, 79], { beats: 2, melody: [[0, 83], [.5, 86], [1, 83], [1.25, 86], [1.5, 88], [1.75, 91]] });
play.pad(music, NOON, [60, 64, 67, 71, 74], LEN - NOON, .07, .18);
[84, 88, 91, 95, 98, 100, 103, 107].forEach((n, i) => play.bells(music, NOON + .12 + i * beat * .75, n, .2, i % 2 ? .6 : -.6, .5));
play.bass(music, NOON, 36, 1.8, .5);
music.echo(beat * .75, .38, .5).reverb(.25).save(out('music'));

const s = new Track(LEN);
fx.whoosh(s, 0, { dur: NOON, gain: .8, from: 260, to: 3000, peak: .84 });                       // the drone dive
for (const k of [1, 2, 3]) fx.clack(s, NOON - k * beat, { gain: .16, pan: k % 2 ? .3 : -.3 });  // clock ticking
fx.bell(s, NOON, { gain: .85 }); fx.thump(s, NOON, { gain: .75 }); fx.clack(s, NOON + .12, { gain: .5 });
fx.slide(s, NOON + .1, { dur: 1.0, gain: .13 });
fx.boing(s, NOON + .17, { gain: .5, pan: -.4 }); fx.boing(s, NOON + .33, { gain: .36, pitch: 1.35, pan: .4 }); fx.boing(s, NOON + .52, { gain: .26, pitch: 1.7 });
fx.whoosh(s, NOON + .15, { dur: 1.5, gain: .28, from: 400, to: 1500, peak: .4, pan0: .5, pan1: -.5 });
for (let i = 0; i < 6; i++) fx.pop(s, WHOA + i * .05, { gain: .42, pitch: 1 + i * .13, pan: -.5 + i * .2 });
fx.boing(s, WHOA + .28, { gain: .3, pitch: 1.2 });
s.reverb(.12).save(out('sfx'));
console.log('music and sfx saved; beat', (60 / beat).toFixed(1), 'bpm, drop at', NOON);
