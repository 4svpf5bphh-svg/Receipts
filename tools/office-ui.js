import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { Game, newSave } from '../solo/game.js';
import { answer } from '../seats/npc.js';
import { inspect } from './inspect.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.env.URL || 'http://127.0.0.1:8000';
const output = process.argv[2];
const wanted = ['room', 'officeList', 'booking', 'officeRequest', 'slate', 'hat', 'alignment', 'turn'];
const fixtures = {};
for (let seed = 1; seed <= 180 && Object.keys(fixtures).length < wanted.length; seed++) {
  const g = new Game({ ...newSave(seed, 'You'), setup: { aim: 'climber', burden: 'family' } });
  for (let i = 0; g.q && i < 320; i++) {
    const q = g.q, pg = q.page;
    let a = answer(q);
    if (q.ask === 'approach') a = { wait: true };
    if (q.ask === 'cupboard') {
      if (q.loan && !fixtures.slate) fixtures.slate = { ...structuredClone(g.save), view: { loan: true } };
      a = q.loan ? { borrow: true } : (q.shelf.find((k) => !q.blocked[k] && k !== 'tape') ? { item: q.shelf.find((k) => !q.blocked[k] && k !== 'tape') } : null);
    }
    if (q.ask === 'card' && q.allowed.finish?.includes('up')) a.finish = 'up';
    if (wanted.includes(q.ask) && !fixtures[q.ask] &&
      (q.ask !== 'room' || pg.day === 3) && (q.ask !== 'officeRequest' || q.request.kind === 'up'))
      fixtures[q.ask] = structuredClone(g.save);
    g.answer(a);
  }
}
assert.deepEqual(wanted.filter((x) => !fixtures[x]), [], 'Missing seeded office screens');
if (output) mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
try {
  for (const viewport of [{ width: 390, height: 664 }, { width: 420, height: 790 }]) {
    for (const name of wanted) {
      const p = await browser.newPage({ viewport, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('response', (r) => { if (r.status() >= 400) errors.push(r.url()); });
      await p.addInitScript((save) => {
        if (!localStorage.getItem('receipts-call-10')) localStorage.setItem('receipts-call-10', JSON.stringify(save));
      }, fixtures[name]);
      await p.goto(url);
      const pane = p.locator('#pane');
      const tap = (action) => pane.locator('[data-a=' + action + ']').first().tap();
      const check = async (key) => {
        await pane.locator('button').first().waitFor();
        await p.evaluate(() => document.fonts.ready);
        if (output && viewport.width === 390) await p.waitForTimeout(180);
        const s = await p.evaluate(inspect);
        assert.deepEqual(s.problems, [], key + '\n' + s.text);
        assert.doesNotMatch(s.text, /undefined|NaN|\[object Object\]/);
        assert.ok(s.words <= 40, s.text);
        if (output && viewport.width === 390) await p.screenshot({ path: output + '/office-' + key + '.jpg', quality: 90 });
        return s.text;
      };
      await check(name);
      if (name === 'room') {
        const before = await pane.innerText();
        await tap('lockers');
        await check('lockers');
        await tap('profile');
        await check('page');
        await tap('next');
        await check('next');
        await tap('close');
        await tap('close');
        assert.equal(await pane.innerText(), before);
      } else if (name === 'officeList') {
        await tap('kind');
        const draft = await check('word');
        await p.reload();
        assert.equal(await check('word'), draft);
        await tap('name');
      } else if (name === 'booking') {
        await tap('ask');
        await check('names');
        await tap('next');
      } else {
        const action = { officeRequest: 'yes', slate: 'borrow', hat: 'gift', alignment: 'good', turn: 'enjoy' }[name];
        await tap(action);
      }
      await p.reload();
      await pane.locator('button').first().waitFor();
      assert.deepEqual(errors, []);
      console.log(viewport.width + ' × ' + viewport.height, name, 'tap and reload passed');
      await p.close();
    }
  }
} finally {
  await browser.close();
}
