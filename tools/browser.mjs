// Opens the viewer in headless Chromium and waits until the character is ready.
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

export async function openStudio(viewport = { width: 900, height: 900 }) {
  const server = await serve(), browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && !/fonts\.googleapis|ERR_/.test(m.text() + m.location().url) && errors.push(m.text()));
  const close = async () => { await browser.close(); server.close(); };
  await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await page.goto(server.url);
  try { await page.waitForFunction(() => window.studio, null, { timeout: 60000 }); }
  catch (e) { await close(); throw new Error('Viewer failed to start:\n' + (errors.join('\n') || e.message)); }
  return { page, errors, close };
}
