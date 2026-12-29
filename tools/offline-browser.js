import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
export const ORIGIN = 'https://receipts.test';

export function launch() {
  return chromium.launch(existsSync('/usr/bin/chromium') && !existsSync(chromium.executablePath())
    ? { executablePath: '/usr/bin/chromium' } : {});
}

export async function offline(context, external = []) {
  const root = process.cwd();
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) {
      external.push(url.href);
      return route.abort();
    }
    const pathname = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
    const local = resolve(root, '.' + pathname);
    if (!local.startsWith(root + sep) || !existsSync(local)) return route.fulfill({ status: 404 });
    return route.fulfill({ path: local });
  });
}
