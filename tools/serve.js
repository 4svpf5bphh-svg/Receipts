// Opens the game on this computer.   node tools/serve.js   then go to http://localhost:8000
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)),
  TYPE = {
    '.woff2': 'font/woff2',
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.mp3': 'audio/mpeg',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml'
  };
createServer(async (q, r) => {
  const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  try {
    const b = await readFile(join(root, path === '/' ? 'index.html' : path));
    r.writeHead(200, { 'content-type': TYPE[extname(path)] || 'text/html' });
    r.end(b);
  } catch {
    r.writeHead(404);
    r.end();
  }
}).listen(Number(process.env.PORT) || 8000, '127.0.0.1', () =>
  console.log('http://localhost:' + (process.env.PORT || 8000))
);
