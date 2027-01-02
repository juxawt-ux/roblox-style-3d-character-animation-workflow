// Step 2 - renders a Three.js shot to frames. Finished frames are kept, so it can resume.
//   npm run film -- gravity --width 1080 --samples 18 --workers 4 [--fresh]
//   npm run film -- gravity --stills 0,1.2,2.5 --width 540      quick look
import { createRequire } from 'node:module';
import { mkdirSync, rmSync, existsSync, writeFileSync, renameSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const { values: o, positionals: [shot = 'gravity'] } = parseArgs({ allowPositionals: true, options: {
  width: { type: 'string', default: '1080' }, samples: { type: 'string', default: '18' }, workers: { type: 'string', default: '4' },
  stills: { type: 'string' }, fresh: { type: 'boolean', default: false } } });
const OUT = fileURLToPath(new URL('../out/', import.meta.url)), dir = fileURLToPath(new URL(`../public/${shot}-frames/`, import.meta.url));
if (o.fresh) rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
// one browser per worker: drawing happens in a single thread per browser
const server = await serve(), browsers = [];
const launch = () => chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async () => {
  const browser = await launch(); browsers.push(browser);
  const page = await browser.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`${server.url}film/index.html?shot=${shot}&w=${o.width}`);
  await Promise.race([page.waitForFunction(() => window.info, null, { timeout: 120000 }), new Promise((_, no) => page.once('pageerror', no))]).catch(e => { throw new Error(errors.join('\n') || e.message); });
  return { page, errors };
};
const shoot = async (p, t, file) => {
  const url = await p.page.evaluate(([t, n]) => frame(t, n), [t, +o.samples]);
  if (p.errors.length) throw new Error(p.errors.slice(0, 3).join('\n'));
  writeFileSync(file + '.tmp', Buffer.from(url.split(',')[1], 'base64')); renameSync(file + '.tmp', file);
};
try {
  const first = await open();
  if (o.stills) for (const t of o.stills.split(',')) { const a = Date.now(); await shoot(first, +t, `${OUT}${shot}-${t}.png`); console.log(t, ((Date.now() - a) / 1000).toFixed(1) + 's'); }
  else {
    const n = Math.round(await first.page.evaluate(() => info.duration) * 30), todo = [...Array(n).keys()].map(i => [i, `${dir}${String(i).padStart(4, '0')}.png`]).filter(([, f]) => !existsSync(f));
    const total = todo.length; let done = 0;
    const work = async p => { for (let j; (j = todo.shift());) { await shoot(p, j[0] / 30, j[1]); if (++done % 10 === 0) console.log(`${done}/${total}`); } };
    await Promise.all([first, ...await Promise.all(Array.from({ length: +o.workers - 1 }, open))].map(work));
    console.log('Frames ready in', dir, '- next: npm run make --', shot);
  }
} finally { await Promise.all(browsers.map(b => b.close())); server.close(); }
