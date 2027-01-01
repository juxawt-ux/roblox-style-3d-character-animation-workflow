// Serves web/. Run directly for local viewing, or import serve() from other tools.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = fileURLToPath(new URL('../web', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
export const serve = (port = 0) => new Promise(done => {
  const s = http.createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    try {
      const file = join(WEB, path === '/' ? 'index.html' : path), body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
    } catch { res.writeHead(404).end(); }
  }).listen(port, '127.0.0.1', () => done({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() }));
});
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log('Viewer running at', (await serve(5173)).url);
