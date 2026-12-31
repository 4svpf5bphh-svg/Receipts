import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, resolve, sep } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
export const ORIGIN = 'https://receipts.test';
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp'
};
const cache = new Map();

export function launch(extraArgs = []) {
  const args = ['--disable-dev-shm-usage', ...extraArgs];
  if (existsSync(chromium.executablePath())) return chromium.launch({ args });
  const sys = ['/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => existsSync(p));
  return chromium.launch(sys ? { executablePath: sys, args } : { args });
}

export async function offline(context, external = [], root = process.cwd()) {
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) {
      external.push(url.href);
      return route.abort();
    }
    const pathname = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
    const local = resolve(root, '.' + pathname);
    if (!local.startsWith(root + sep)) return route.fulfill({ status: 404 });
    let hit = cache.get(local);
    if (hit === undefined) {
      hit = existsSync(local) ? { body: readFileSync(local), contentType: MIME[extname(local).toLowerCase()] || 'application/octet-stream' } : null;
      cache.set(local, hit);
    }
    if (!hit) return route.fulfill({ status: 404 });
    return route.fulfill({ status: 200, body: hit.body, contentType: hit.contentType });
  });
}
