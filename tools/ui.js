// Plays the real game in a real browser, at the size of a phone, and complains about anything that doesn't fit.
// node tools/ui.js [seeds] [folder for pictures] [width] [height]
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const [seeds = '1', dir = '', W = 390, H = 844] = process.argv.slice(2);
const port = 8000 + (process.pid % 900), server = spawn('node', ['tools/serve.js'], { env: { ...process.env, PORT: port } });
await new Promise((r) => server.stdout.once('data', r));
if (dir) mkdirSync(dir, { recursive: true });
const browser = await chromium.launch(existsSync('/usr/bin/chromium') && !existsSync(chromium.executablePath()) ? { executablePath: '/usr/bin/chromium' } : {}), faults = new Map(), shots = new Map();
const note = (k, at) => faults.set(k, faults.get(k) || at);
for (const seed of seeds.split(',').map(Number)) {
  const page = await (await browser.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, reducedMotion: 'reduce', hasTouch: true })).newPage();
  page.on('pageerror', (e) => note('ERROR ' + e.stack.split('\n').slice(0, 3).join(' '), seed));
  page.on('console', (m) => m.type() === 'error' && note('CONSOLE ' + m.text(), seed));
  page.on('response', (r) => r.status() >= 400 && note('MISSING ' + r.url(), seed));
  let q = seed * 7919 + 13;
  const rnd = (n) => Math.floor(((q = (q * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * n);
  await page.goto(`http://localhost:${port}/`);
  await page.evaluate((s) => { Math.random = () => s; }, (seed * 0.137) % 1);
  await page.click('[data-a=in]');
  await page.waitForSelector('[data-a=new]');
  let last = '', idle = 0;
  for (let i = 0; i < 2400; i++) {
    const at = await page.evaluate(() => {
      const pane = document.querySelector('#pane'), S = JSON.parse(localStorage.getItem('receipts-belt-1') || 'null'), out = [];
      const over = document.documentElement.scrollWidth > innerWidth || pane.scrollWidth > pane.clientWidth;
      if (over) out.push('too wide');
      const t = pane.innerText;
      if (/[{}]|undefined|NaN|\bnull\b|\[object/.test(t)) out.push('bad words: ' + t.match(/.{0,30}([{}]|undefined|NaN|\bnull\b|\[object).{0,30}/)[0]);
      for (const e of pane.querySelectorAll('button,b,p,span,h2,h3')) if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push('spills: ' + e.innerText.slice(0, 40));
      for (const b of pane.querySelectorAll('button')) if (b.getBoundingClientRect().height < 43) out.push('small button: ' + b.innerText);
      const kind = pane.querySelector('h1') ? 'title' : S && !pane.querySelector('[data-a=side],[data-a=b],[data-a=face],#nm') ? S.stage + '-' + (S.said ? 'said-' + S.said.kind + (S.said.kind === 'pill' ? '' : '') : S.stage === 'night' ? S.night.step : S.stage === 'match' ? (pane.querySelector('[data-a=ring]') ? 'curtain' : S.match.phase) : pane.querySelector('h2,h3')?.innerText.slice(0, 14)) : 'start-' + pane.querySelector('h2')?.innerText.slice(0, 12);
      return { out, kind, place: document.body.dataset.place, long: Math.round((pane.scrollHeight - pane.clientHeight)), words: t, stage: S?.stage, time: S?.time, buttons: [...pane.querySelectorAll('button:not(:disabled)')].map((b) => [b.dataset.a, b.dataset.v]) };
    });
    // While the referee's counting, there's nothing to press. A tap hurries him up.
    if (!at.buttons.some(([a]) => a !== 'you')) { await page.evaluate(() => dispatchEvent(new Event('pointerdown'))); i--; if (++idle > 400) { note('stuck with nothing to press', seed + ' ' + at.kind); break; } continue; }
    idle = 0;
    at.out.forEach((f) => note(f, seed + ' ' + at.kind));
    if (!shots.has(at.kind)) {
      shots.set(at.kind, at.long);
      if (dir) await page.screenshot({ path: `${dir}/${String(shots.size).padStart(2, '0')}-${at.kind.replace(/\W+/g, '_')}.png` });
    }
    // On to the next tour, if there is one.
    if (at.stage === 'end' && at.kind.startsWith('end')) {
      if (!at.buttons.some(([a]) => a === 'on')) { last = 'end'; break; }
      at.buttons = [['on', '']];
    }
    const skip = ['square', 'home', 'back', 'person', 'leave', 'sound', 'how', 'shut', 'copy', ...(at.stage === 'end' ? [] : ['on'])];
    // There's always something else to press at Mrs Lamb's, so going back counts there.
    let list = at.buttons.filter(([a]) => !skip.includes(a) || a === 'home' && at.place === 'lambs-table');
    if (list.length > 1 && list.some(([a]) => a === 'bell')) list = list.filter(([a]) => (a === 'bell') === (!at.time || !rnd(9)));
    if (!list.length) list = at.buttons;
    if (list.some(([a]) => a === 'me') && rnd(3)) list = [['me', '']];
    const [a, v] = list[rnd(list.length)];
    await page.evaluate(([x, y]) => [...document.querySelectorAll(`#pane [data-a="${x}"]`)].find((b) => b.dataset.v === y).click(), [a, v]);
    await page.waitForTimeout(12);
  }
  if (last !== 'end') note('never finished', seed);
  await page.context().close();
}
await browser.close();
server.kill();
console.log([...shots].map(([k, n]) => `${k}${n > 0 ? ' (scrolls ' + n + ')' : ''}`).join('\n'));
console.log(faults.size ? 'FAULTS\n' + [...faults].map(([k, a]) => `${k}   [${a}]`).join('\n') : 'No faults');
process.exit(faults.size ? 1 : 0);
