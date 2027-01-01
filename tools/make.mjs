// Finishes a short: sound, captions and final MP4 (frames come from `npm run film`).
//   npm run make -- gravity
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const id = process.argv[2] ?? 'gravity';
copyFileSync('blender/Poppins-ExtraBold.ttf', 'public/Poppins-ExtraBold.ttf');
execFileSync('node', [`audio/${id}.mjs`], { stdio: 'inherit' });
if (!existsSync(`public/${id}-frames/0000.png`)) throw new Error(`No frames yet. Run: npm run film -- ${id}`);
const shell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = process.env.CHROME_PATH ?? (existsSync(shell) ? shell : null);
const serveUrl = await bundle({ entryPoint: 'remotion/index.jsx', publicDir: 'public' });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
await renderMedia({ serveUrl, composition, codec: 'h264', crf: 16, imageFormat: 'jpeg', jpegQuality: 97, browserExecutable, outputLocation: `out/${id}.mp4`, audioBitrate: '256k' });
console.log('Saved', `out/${id}.mp4`);
