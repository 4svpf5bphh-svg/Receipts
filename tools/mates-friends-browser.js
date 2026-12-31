// Review the rules-three pages while the normal new-tour entry point is still on rules two.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { FRIENDS_RULES } from '../mates/plus.js';
import { hexRoll, opponents, boutOf } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { launch, offline, ORIGIN } from './offline-browser.js';
import { checkLayout } from './mates-look-layout.js';

const folder = process.argv[2];
if (!folder) throw new Error('Usage: node tools/mates-friends-browser.js screenshot-folder');
const saveKey = 'receipts-tour-1';

function cases(count) {
  const setup = {
    seed: hexRoll('friends screens', count), rules: FRIENDS_RULES, shelf: 0,
    players: Array.from({ length: count }, (_, index) => ({ bot: !!index, ...(index === 1 ? { name: 'W'.repeat(18) } : {}) }))
  };
  const closed = [], output = [];
  let tour = begin(setup);
  const add = (page, attrs = {}, draftAttrs = {}) => {
    const draft = tour.visit === 1 ? { visit: 1, things: [] } : { visit: 2, replies: {}, plan: {} };
    output.push({
      page, saved: JSON.stringify({
        v: 1, tourNumber: 1, active: true, setup, tour, closed,
        screen: { page, ...attrs }, draft: { ...draft, ...draftAttrs }
      })
    });
  };
  add('aim');
  while (!tour.done) {
    if (tour.visit === 2 && tour.show === 1) {
      const who = tour.npcs.find(id => !opponents(boutOf(tour, 'p1'), 'p1').includes(id) && ['dutch', 'silk'].includes(id));
      const old = { ...tour.friends };
      tour.friends[who] = 'p1';
      add('second-person', { who });
      add('favour-target', { who });
      add('favour-answer', { who }, { pal: { who, on: 'p2' } });
      tour.friends = old;
    }
    if (tour.visit === 1 && tour.show === 2) {
      const savedCash = tour.people.p1.cash;
      const original = tour.card;
      const bout = original.bouts.find(b => boutSeatsIncludes(b, 'p1'));
      // The card lane must offer a table for the pictured seat.
      tour.card = { ...original, bouts: original.bouts.filter(b => b !== bout) };
      tour.people.p1.cash = 100;
      add('first');
      add('cards');
      add('card-hand');
      tour.card = original;
      tour.people.p1.cash = savedCash;
    }
    if (tour.visit === 2 && tour.show === 2) {
      add('second');
      add('bag-take', {}, { bagTake: true });
    }
    if (tour.visit === 1 && tour.show === 3) {
      const original = tour.bagMissing;
      tour.bagMissing = { show: 2, victim: 'p1', thief: 'p2', suspects: ['presidente', 'p2'] };
      add('bag-missing');
      tour.bagMissing = original;
    }
    if (tour.visit === 1 && tour.show === 5) {
      const { body, hurt, out, away, terms } = tour.people.p1;
      Object.assign(tour.people.p1, { body: 90, hurt: {}, out: 0, away: null, terms: {} });
      add('studio');
      if (count > 2) add('studio-target');
      Object.assign(tour.people.p1, { body, hurt, out, away, terms });
      const { card, champ, bagHold } = tour;
      tour.bagHold = {};
      tour.champ = 'p1';
      tour.card = { ...card, bouts: [{ a: 'p1', b: 'p2', win: 'p2', lose: 'p1', title: true }] };
      add('bag-hold');
      Object.assign(tour, { card, champ, bagHold });
      if (bagHold === undefined) delete tour.bagHold;
    }
    const fill = tour.visit === 1 ? fillVisit1 : fillVisit2;
    const sheets = Object.fromEntries(tour.humans.map(id => [id, fill(view(tour, id), 'mate', { sort: tour.people[id].sort })]));
    const turn = tour.turn;
    const roll = hexRoll(setup.seed, turn);
    closed.push({ turn, roll, choices: tour.humans.map((id, seat) => ({ id, seat: seat + 1, choice: sheets[id] })) });
    tour = close(tour, sheets, roll);
  }
  add('ending');
  return output;
}

const boutSeatsIncludes = (b, id) => [b.a, b.b, b.c].includes(id);
const browser = await launch();
try {
  for (const count of [2, 3, 4]) {
    const states = cases(count);
    for (const [width, height] of [[390, 844], [375, 667]]) {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: true });
      const external = [];
      await offline(context, external);
      const path = join(folder, `${width}x${height}`, `${count}-players`);
      mkdirSync(path, { recursive: true });
      const errors = [];
      for (const { page: kind, saved } of states) {
        const page = await context.newPage();
        page.on('pageerror', e => errors.push(e.message));
        await page.addInitScript(({ saveKey, saved }) => {
          localStorage.setItem(saveKey, saved);
          history.replaceState({ receipts: 'mates' }, '');
        }, { saveKey, saved });
        await page.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
        const button = id => page.locator(`#pane [data-a="${id}"]`).first();
        for (const id of ['in', 'multi', 'continue']) {
          if (await button(id).count()) await button(id).click({ timeout: 20000 });
        }
        await page.locator(`[data-six="${kind}"]`).waitFor({ timeout: 20000 });
        await page.evaluate(() => document.fonts.ready);
        await checkLayout(page, kind, count);
        await page.screenshot({ path: join(path, `${kind}.png`), animations: 'disabled' });
        await page.close();
      }
      assert.deepEqual(errors, []);
      assert.deepEqual(external, []);
      await context.close();
      console.log(`${width}×${height}, ${count} players: ${states.length} pages`);
    }
  }
} finally {
  await browser.close();
}
