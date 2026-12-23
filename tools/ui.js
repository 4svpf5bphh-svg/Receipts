// Plays the real screens at iPhone size, and presses anything. Fails on an error, a stuck screen or a word that didn't get filled in.
//   node tools/ui.js [tours] [folder for pictures]     (needs node tools/serve.js running)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const tours = +process.argv[2] || 5, dir = process.argv[3], b = await chromium.launch(), problems = new Set(), words = new Set();
await Promise.all(Array.from({ length: tours }, async (_, n) => {
  const p = await (await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, reducedMotion: 'reduce' })).newPage(); let shot = 0;
  p.on('pageerror', e => problems.add('error: ' + e.stack.slice(0, 300))); p.on('console', m => m.type() === 'error' && !/fonts|ERR_/.test(m.text()) && problems.add('console: ' + m.text()));
  await p.goto('http://localhost:8000'); await p.waitForSelector('[data-a=new]'); await p.fill('#nm', 'Fusion');
  for (let i = 0; i < 400; i++) {
    const text = await p.innerText('#pane'); if (/undefined|NaN|\{|\[object|null/.test(text)) problems.add('words: ' + text.match(/.{0,80}(undefined|NaN|\{|\[object|null).{0,60}/)[0]); text.split('\n').forEach(t => words.add(t));
    const wide = await p.evaluate(() => document.querySelector('#pane').scrollWidth > document.querySelector('#pane').clientWidth); if (wide) problems.add('too wide: ' + text.slice(0, 80));
    if (dir && n < 2) await p.screenshot({ path: `${dir}/${n}-${String(shot++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 70 });
    if (await p.locator('[data-a=copy]').count()) break;
    if (i % 40 === 20 && await p.locator('#top [data-a=diary]').count()) { await p.click('#top [data-a=diary]'); const t = await p.innerText('#book'); if (/undefined|NaN|\{/.test(t)) problems.add('diary: ' + t.match(/.{0,80}(undefined|NaN|\{).{0,60}/)[0]); await p.click('[data-a=shut]'); await p.click('#top [data-a=body]'); await p.click('[data-a=shut]'); if (n) { await p.reload(); await p.waitForSelector('[data-a=back]'); await p.click('[data-a=back]'); await p.waitForTimeout(60); } }
    const seal = p.locator('#pane [data-a=seal]');
    if (await seal.count()) { const rows = p.locator('.pick'); for (let k = 0; k < await rows.count(); k++) { const o = rows.nth(k).locator('button:not([disabled])'); await o.nth(Math.floor(Math.random() * await o.count())).click(); } await seal.click(); }
    else { const o = p.locator('#pane button:not([disabled])'), c = await o.count(); if (!c) { problems.add('stuck: ' + text.slice(0, 200)); break; } await o.nth(Math.floor(Math.random() * c)).click(); }
    await p.waitForTimeout(25); if (i === 399) problems.add('never ended');
  }
}));
await b.close(); console.log(problems.size ? [...problems].join('\n\n') : `${tours} tours on the real screens, no problems`);
if (dir) (await import('node:fs')).writeFileSync(`${dir}/words.txt`, [...words].join('\n')); process.exitCode = problems.size ? 1 : 0;
