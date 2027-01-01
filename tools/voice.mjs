// Step 3a - voice. Takes an ElevenLabs take and gives it the classic Roblox-short
// sound: FFmpeg raises the pitch, speeds it up, then brightens and levels it.
//   npm run voice -- gravity --pitch 1.3 --speed 1.2 --start 0.1
//   --deep 50.6     from this second of the raw take on, a monster voice instead
// in:  audio/raw/<name>.mp3 + <name>.words.json  ([[word, start, end], ...])
// out: public/<name>-voice.wav + web/film/<name>.words.json  (times after the speed-up)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const { values: o, positionals: [name = 'gravity'] } = parseArgs({ allowPositionals: true, options: {
  pitch: { type: 'string', default: '1.3' }, speed: { type: 'string', default: '1.2' }, start: { type: 'string', default: '0.1' },
  deep: { type: 'string' } } });
const raw = JSON.parse(readFileSync(`audio/raw/${name}.words.json`)), lead = Math.max(0, raw[0][1] - .04), R = 48000;
mkdirSync('public', { recursive: true });
const voice = (pitch, trim) => [`atrim=${trim}`, 'asetpts=PTS-STARTPTS', `aresample=${R}`,
  `asetrate=${Math.round(R * pitch)}`, `aresample=${R}`,               // change the pitch (and the speed with it)
  `atempo=${(o.speed / pitch).toFixed(5)}`].join(',');                 // then set the speed we actually want
const graph = o.deep
  ? `[0:a]asplit[a][b];[a]${voice(o.pitch, `${lead}:${o.deep}`)}[x];[b]${voice(.74, `start=${o.deep}`)},volume=1.5,aecho=.8:.7:55|90:.35|.25[y];[x][y]concat=n=2:v=0:a=1,`
  : `[0:a]${voice(o.pitch, `start=${lead}`)},`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `audio/raw/${name}.mp3`, '-filter_complex', graph + [
  'highpass=f=120', 'equalizer=f=3200:t=q:w=1:g=3', 'acompressor=threshold=-20dB:ratio=3.5:attack=4:release=70:makeup=2',
  'alimiter=limit=0.9', `adelay=${Math.round(o.start * 1000)}:all=1`].join(','), '-ac', '1', `public/${name}-voice.wav`]);
const at = t => +((t - lead) / o.speed + +o.start).toFixed(3);
const words = raw.map(([text, a, b]) => ({ text, start: at(a), end: at(b) }));
writeFileSync(`web/film/${name}.words.json`, JSON.stringify(words, null, 1));
console.log(words.map(w => `${w.start} ${w.text}`).join(' | '));
