// Renders animations to MP4 (or GIF), frame by frame.
//   npm run render -- Walk                 one clip, looped
//   npm run render -- all                  reel of every clip
//   options: --seconds 4 --size 1080x1080 --fps 30 --angle hero|front|side|back --gif
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { openStudio } from './browser.mjs';

const { values: o, positionals: [want = 'all'] } = parseArgs({ allowPositionals: true, options: {
  seconds: { type: 'string', default: '4' }, size: { type: 'string', default: '1080x1080' },
  fps: { type: 'string', default: '30' }, angle: { type: 'string', default: 'hero' }, gif: { type: 'boolean', default: false } } });
const [w, h] = o.size.split('x').map(Number), fps = +o.fps;
const studio = await openStudio();
try {
  const clips = await studio.page.evaluate(() => studio.stage.clips.map(c => ({ name: c.name, duration: c.duration })));
  const list = want === 'all' ? clips : clips.filter(c => c.name.toLowerCase() === want.toLowerCase());
  if (!list.length) throw new Error(`No animation called "${want}". Available: ${clips.map(c => c.name).join(', ')}`);
  await studio.page.evaluate(([w, h, a]) => studio.capture(w, h, a), [w, h, o.angle]);

  const out = fileURLToPath(new URL(`../out/${want.toLowerCase()}.${o.gif ? 'gif' : 'mp4'}`, import.meta.url));
  const codec = o.gif ? ['-vf', 'split[a][b];[a]palettegen[p];[b][p]paletteuse'] : ['-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', fps, '-i', '-', ...codec, out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(ff, 'close');
  for (const [i, c] of list.entries()) {
    // whole loops only, so a single clip repeats seamlessly
    const loops = Math.max(1, Math.round((list.length > 1 ? 2.6 : +o.seconds) / c.duration)), n = Math.round(loops * c.duration * fps);
    await studio.page.evaluate(([name, first]) => { studio.stage.play(name, first ? 0 : .25); if (first) studio.stage.settle(); }, [c.name, i === 0]);
    for (let f = 0; f < n; f++) {
      const url = await studio.page.evaluate(dt => studio.frame(dt), i === 0 && f === 0 ? 0 : 1 / fps);
      if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await once(ff.stdin, 'drain');
    }
    console.log(`${c.name}: ${n} frames`);
  }
  ff.stdin.end();
  const [code] = await done;
  if (code) throw new Error(`ffmpeg failed (${code})`);
  if (studio.errors.length) throw new Error(studio.errors.join('\n'));
  console.log('Saved', out);
} finally { await studio.close(); }
