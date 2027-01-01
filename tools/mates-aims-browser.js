// Review every changed page at both phone sizes. This uses the offline browser route.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { FRIENDS_RULES } from '../mates/plus.js';
import { TOUR_KEY } from '../mates/save.js';
import { hexRoll } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { aimResults } from '../story/mates/aims.js';
import { friendAudit } from '../story/mates/friends.js';
import { checkLayout } from './mates-look-layout.js';
import { launch, offline, ORIGIN } from './offline-browser.js';

const [folder] = process.argv.slice(2);
assert.ok(folder, 'Usage: node tools/mates-aims-browser.js screenshot-folder');

function cases(size) {
  const players = Array.from({ length: size }, (_, index) => ({
    bot: !!index, ...(index === 1 ? { name: 'W'.repeat(18) } : {})
  }));
  let setup, tour;
  function find(key, wants) {
    for (let i = 0; i < 1000; i++) {
      setup = { seed: hexRoll(key, size, i), rules: FRIENDS_RULES, shelf: 0, players };
      tour = begin(setup);
      if (wants(view(tour, 'p1').aimOptions)) return;
    }
    throw new Error(`Could not deal ${key}`);
  }
  const closed = [];
  const out = [];
  function add(kind, filename = kind, prev) {
    const draft = tour.visit === 1 ? { visit: 1, things: [] } : { visit: 2, replies: {}, plan: {} };
    const screen = { page: kind, prev };
    const saved = JSON.stringify({ v: 1, setup, active: true, tourNumber: 1, tour, closed, screen, draft });
    const v = view(tour, 'p1');
    out.push({ kind, filename, saved, aims: aimResults(v), favours: friendAudit(v) });
  }
  find('receipt option', options => options.some(aim => aim.key === 'receipt' && aim.target === 'p2'));
  add('aim', 'aim-receipt');
  find('threshold options', options => ['loudest', 'clean'].every(key => options.some(aim => aim.key === key)));
  add('aim', 'aim-thresholds');
  while (!tour.done) {
    const fill = tour.visit === 1 ? fillVisit1 : fillVisit2;
    const sheets = Object.fromEntries(tour.humans.map(id => [id, fill(view(tour, id), 'mate', { sort: tour.people[id].sort })]));
    if (tour.turn === 1) sheets.p1.aim = view(tour, 'p1').aimOptions.findIndex(aim => aim.key === 'loudest');
    const { turn } = tour;
    const roll = hexRoll(setup.seed, turn);
    closed.push({ turn, roll, choices: tour.humans.map((id, seat) => ({ id, seat: seat + 1, choice: sheets[id] })) });
    tour = close(tour, sheets, roll);
    if (tour.turn === 5) {
      add('board');
      add('room-board');
      add('you', 'you', { page: 'first' });
    }
  }
  add('ending');
  return out;
}

const browser = await launch();
try {
  for (const size of [2, 3, 4]) {
    const states = cases(size);
    for (const [width, height] of [[390, 844], [375, 667]]) {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: true });
      const external = [];
      await offline(context, external);
      const path = join(folder, `${width}x${height}`, `${size}-players`);
      mkdirSync(path, { recursive: true });
      const errors = [];
      for (const { kind, filename, saved, aims, favours } of states) {
        const page = await context.newPage();
        page.on('pageerror', e => errors.push(e.message));
        await page.addInitScript(({ saved, key }) => {
          localStorage.setItem(key, saved);
          history.replaceState({ receipts: 'mates' }, '');
          Object.defineProperty(navigator, 'clipboard', { value: { writeText: text => { globalThis.copiedTour = text; } } });
        }, { saved, key: TOUR_KEY });
        await page.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
        const button = id => page.locator(`#pane [data-a="${id}"]`).first();
        for (const id of ['in', 'multi', 'continue']) if (await button(id).count()) await button(id).click();
        const content = page.locator(`[data-six="${kind}"]`);
        await content.waitFor();
        await page.evaluate(() => document.fonts.ready);
        await checkLayout(page, kind, size);
        if (kind === 'ending') {
          const rows = await content.locator('.goal').evaluateAll(nodes =>
            nodes.filter(node => node.querySelector('.six-who')).map(node => [...node.querySelectorAll(':scope > p')].map(p => p.textContent)));
          assert.deepEqual(rows, aims.map(row => [row.reason, row.needed, row.line]));
          await button('copy').click();
          const report = await page.evaluate(() => globalThis.copiedTour);
          for (const row of aims) assert.ok(report.includes([row.reason, row.needed, row.line].join('\n')));
          for (const line of favours) assert.ok(report.split('\n').includes(line));
        }
        const pane = page.locator('#pane');
        const { scrollHeight, clientHeight } = await pane.evaluate(el => ({
          scrollHeight: el.scrollHeight, clientHeight: el.clientHeight
        }));
        const viewports = Math.max(1, Math.ceil((scrollHeight - 40) / (clientHeight - 40)));
        for (let i = 0; i < viewports; i++) {
          await pane.evaluate((el, n) => { el.scrollTop = n * (el.clientHeight - 40); }, i);
          await page.screenshot({ path: join(path, `${filename}-${i + 1}.png`), animations: 'disabled' });
        }
        await page.close();
      }
      assert.deepEqual(errors, []);
      assert.deepEqual(external, []);
      await context.close();
      console.log(`${width}×${height}, ${size} players, ${states.length} layouts and copied report`);
    }
  }
} finally {
  await browser.close();
}
