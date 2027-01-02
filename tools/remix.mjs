// New sound for a finished video without drawing anything again: mixes voice, music and
// effects exactly like remotion/Short.jsx and puts the result under the existing picture.
//   npm run remix -- dungeon path/to/old.mp4 path/to/new.mp4
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const [id, from, to] = process.argv.slice(2), root = fileURLToPath(new URL('..', import.meta.url)), SR = 48000, tmp = to + '.f32';
const words = JSON.parse(readFileSync(`${root}web/film/${id}.words.json`));
execFileSync('node', [`${root}audio/${id}.mjs`], { stdio: 'inherit' });
const read = k => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', `${root}public/${id}-${k}.wav`, '-ac', '2', '-ar', SR, '-f', 'f32le', '-'], { maxBuffer: 1 << 30 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const [voice, music, sfx] = ['voice', 'music', 'sfx'].map(read), mix = new Float32Array(music.length);
for (let f = 0, step = SR / 30 * 2; f * step < mix.length; f++) {
  const t = f / 30, near = Math.min(...words.map(w => Math.max(w.start - t, t - w.end, 0))), g = .2 + .22 * Math.min(1, near / .25);
  for (let i = f * step; i < Math.min(mix.length, (f + 1) * step); i++) mix[i] = (voice[i] ?? 0) + g * music[i] + .42 * (sfx[i] ?? 0);
}
writeFileSync(tmp, Buffer.from(mix.buffer));
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', from, '-f', 'f32le', '-ar', SR, '-ac', '2', '-i', tmp, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14.5:TP=-1:LRA=9', '-ar', SR, '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', to]);
rmSync(tmp); console.log('Saved', to);
