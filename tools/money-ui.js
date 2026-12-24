import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { Game, newSave } from '../solo/game.js';
import { T } from '../rules/table.js';
import { matchOf } from '../rules/state.js';
import { alley, lessons } from '../rules/cupboard.js';
import { answer } from '../seats/npc.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.env.URL || 'http://127.0.0.1:8000';
const output = process.argv[2];
const wanted = ['cupboard', 'tape', 'purchase', 'sold', 'barn', 'colour', 'camera', 'mattress', 'alley', 'top', 'offer'];
const saves = new Map();
const save = (game, name) => {
  if (!saves.has(name)) saves.set(name, structuredClone(game.save));
};
for (let seed = 1; seed <= 120 && saves.size < wanted.length; seed++) {
  const game = new Game({ ...newSave(seed, 'You'), setup: { aim: 'climber', burden: 'family' } });
  for (let i = 0; game.q && i < 350; i++) {
    const q = game.q, pg = q.page;
    let a = answer(q);
    if (q.ask === 'approach') a = { wait: true };
    if (q.ask === 'room' && !q.tried?.includes('alley') && alley(pg).length) a = { morning: 'alley' };
    else if (q.ask === 'room' && !q.tried?.includes('mattress') && lessons(pg).length) a = { morning: 'mattress' };
    else if (q.ask === 'room') {
      const offer = q.visitors.find((v) => v.offer.give.some((k) => T.specials.includes(k)));
      if (offer) a = { to: offer.from };
    }
    if (q.ask === 'talk' && q.offer?.give.some((k) => T.specials.includes(k)) && !saves.has('offer')) {
      const fixture = structuredClone(game.save);
      fixture.view = { special: 'incoming' };
      saves.set('offer', fixture);
    }
    if (['mattress', 'alley', 'cupboard'].includes(q.ask)) save(game, q.ask);
    if (q.ask === 'cupboard') {
      if (q.shelf.includes('tape') && !q.blocked.tape) save(game, 'tape');
      const options = seed % 2 ? ['razor', 'camera', 'tape'] : ['camera', 'tape', 'razor'];
      const item = options.find((k) => q.shelf.includes(k) && !q.blocked[k]);
      if (item) a = { item, tape: 'slow' };
    }
    if (q.ask === 'purchase') save(game, q.bought ? 'purchase' : 'sold');
    if (q.ask === 'card') {
      const keys = Object.keys(q.allowed);
      const spot = (name, key) => {
        const step = keys.indexOf(key);
        if (step < 0 || saves.has(name)) return;
        const picks = Object.fromEntries(keys.slice(0, step).map((k) => [k, q.allowed[k][0]]));
        const fixture = structuredClone(game.save);
        fixture.view = { step, picks };
        saves.set(name, fixture);
      };
      if (matchOf(pg.tonight, 'you')?.kind === 'barn') spot('barn', 'finish');
      if (q.allowed.neck?.includes('top')) spot('top', 'neck');
      spot('colour', 'colour');
      spot('camera', 'camera');
    }
    game.answer(a);
  }
}
assert.deepEqual(wanted.filter((x) => !saves.has(x)), [], 'Missing seeded routes');
if (output) mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
try {
  for (const viewport of [{ width: 390, height: 664 }, { width: 420, height: 790 }]) {
    for (const name of wanted) {
      const page = await browser.newPage({ viewport, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('response', (r) => { if (r.status() >= 400) errors.push(r.url()); });
      await page.addInitScript((save) => {
        if (!localStorage.getItem('receipts-call-10')) localStorage.setItem('receipts-call-10', JSON.stringify(save));
      }, saves.get(name));
      await page.goto(url);
      const pane = page.locator('#pane');
      await pane.locator('button').first().waitFor();
      if (name === 'tape') await pane.locator('button[data-v=tape]').tap();
      await page.evaluate(() => document.fonts.ready);
      const layout = await pane.evaluate((el) => ({
        width: el.scrollWidth - el.clientWidth,
        height: el.scrollHeight - el.clientHeight,
        labels: [...el.querySelectorAll('button')].map((b) => [b.textContent.trim(), b.getBoundingClientRect().height])
      }));
      assert.ok(layout.width <= 1 && layout.height <= 1, name + ' overflows at ' + viewport.width + ': ' + JSON.stringify(layout));
      assert.ok(layout.labels.every(([label, height]) => label && height >= 44), name + ' has a small button');
      assert.doesNotMatch(await pane.innerText(), /undefined|NaN|\[object Object\]/);
      if (output && viewport.width === 390) {
        await page.waitForTimeout(300);
        await page.screenshot({ path: output + '/money-' + name + '.jpg', quality: 90 });
      }
      const expected = { cupboard: 'pass', tape: 'buy', purchase: 'next', sold: 'next', barn: 'other',
        colour: 'yes', camera: 'photo', mattress: 'pass', alley: 'pass', top: 'pick', offer: 'pick' };
      const before = await page.evaluate(() => localStorage.getItem('receipts-call-10'));
      await pane.locator('button[data-a=' + expected[name] + ']').first().tap();
      await page.waitForFunction((s) => localStorage.getItem('receipts-call-10') !== s, before);
      await page.reload();
      await pane.locator('button').first().waitFor();
      assert.deepEqual(errors, []);
      console.log(viewport.width + ' × ' + viewport.height, name, 'tap and resume passed');
      await page.close();
    }
  }
} finally {
  await browser.close();
}
