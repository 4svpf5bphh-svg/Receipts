// Bring up rare but reachable tour pages as well as the ones played through in Chromium.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { checkExampleNames } from './mates-browser-names.js';
import { checkLayout } from './mates-look-layout.js';
import { checkWords } from './mates-copy-check.js';
import { launch, offline, ORIGIN } from './offline-browser.js';

const [folder] = process.argv.slice(2);
if (!folder) throw new Error('Usage: node tools/mates-page-cases.js screenshot-folder');
const browser = await launch();
const views = [
  ['first', {}],
  ['second', { second: true }],
  ['replace', { dialog: 'replace' }],
  ['doctor', { doctor: true }],
  ['funeral', { funeral: true }],
  ['funeral-answer', { draft: { funeral: 'go' } }],
  ['court', { court: true }],
  ['ref', { ref: true }],
  ['person', { who: 'p2' }],
  ['talk', { group: 'money', who: 'p2', firstCourt: true }],
  ['write', { group: 'money', who: 'p2', ask: 'lend', val: 10, give: '20' }],
  ['npc-work', { group: 'hang', who: 'presidente' }],
  ['room-board', {}],
  ['second-person', { who: 'presidente', second: true }],
  ['plan', { second: true }],
  ['night', { second: true, bill: true }],
  ['stir-about', { who: 'p2' }],
  ['stir-story', { who: 'p2', about: 'presidente', truth: true }],
  ['reply', { reply: true }],
  ['agreement', { replay: { kind: 'agreement' } }],
  ['crossing', { replay: { kind: 'crossing' } }],
  ['kick', { replay: { kind: 'kick' } }],
  ['chair', { replay: { kind: 'chair' } }],
  ['lie', { replay: { kind: 'lie' } }]
];
try {
  for (const [width, height] of [[390, 844], [375, 667]]) for (const playerCount of [2, 3, 4]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
    const external = [], errors = [];
    await offline(context, external);
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.goto(ORIGIN);
    const dir = join(folder, `${width}x${height}`, `${playerCount}-players`);
    mkdirSync(dir, { recursive: true });
    // Photograph the door (two buttons) and solo title (with Back button) at both sizes.
    await page.locator('#pane button[data-a="in"]').click();
    await page.waitForSelector('#pane button[data-a="multi"]');
    await page.screenshot({ path: join(dir, 'door.png'), animations: 'disabled' });
    await page.locator('#pane button[data-a="single"]').click();
    await page.waitForSelector('#pane button[data-a="back"]');
    await page.screenshot({ path: join(dir, 'solo-title.png'), animations: 'disabled' });
    const examples = new Map();
    for (const [kind, scenario] of views) {
      await page.evaluate(async ({ kind, scenario, playerCount }) => {
        const { localTour, TOUR_KEY } = await import('/mates/save.js');
        const game = localTour();
        game.start({ seed: '0011223344556677', players: [{ name: 'W'.repeat(18), face: 'you1', burden: 'ex' }, ...Array.from({ length: playerCount - 1 }, () => ({ bot: true }))] });
        const save = JSON.parse(localStorage.getItem(TOUR_KEY));
        if (playerCount === 4 && ['first', 'second', 'night'].includes(kind)) save.tour.people.p2.name = 'W'.repeat(18);
        save.screen = { ...scenario, page: ['doctor', 'funeral'].includes(kind) ? 'first' : scenario.replay ? 'replay' : kind };
        Object.assign(save.draft, scenario.draft);
        if (scenario.doctor) save.tour.people.p1.body = 16;
        if (scenario.truth) save.tour.facts.p1.push({ k: 'short', about: 'presidente', from: 'vic', show: 1 });
        if (scenario.funeral) save.tour.people.p1.terms.funeral = 1;
        if (scenario.firstCourt) save.tour.court = { who: 'p1', by: 'vic', k: 'plan', show: 0 };
        if (scenario.second) {
          save.tour.visit = 2;
          save.draft = { visit: 2, replies: {}, plan: {} };
        }
        if (scenario.bill) save.tour.bills.p1 = [{ due: 1, n: 30 }];
        if (scenario.court) {
          save.tour.court = { who: 'p1', by: 'vic', k: 'plan', show: 0 };
          save.tour.visit = 2;
          save.draft = { visit: 2, replies: {}, plan: {} };
        }
        if (scenario.reply) {
          save.tour.visit = 2;
          save.tour.envelopes = [{ id: 'e1', from: 'p2', to: 'p1', ask: 'lend', val: 20, give: { k: 'none' } }];
          save.screen = { page: 'reply', i: 0 };
          save.draft = { visit: 2, replies: {}, plan: {} };
        }
        if (scenario.replay) {
          const k = scenario.replay.kind;
          const bout = {
            a: 'p1', b: 'p2', win: 'p2', lose: 'p1', winner: k === 'chair' ? 'p2' : 'p1', loser: k === 'chair' ? 'p1' : 'p2',
            title: true, pos: 3, stars: 4, how: k === 'kick' ? 'shoot' : k === 'chair' ? 'chairDQ' : k === 'lie' ? 'lie' : 'booked',
            shooter: k === 'kick' || k === 'chair' ? 'p1' : null, gave: k === 'lie', chairSeen: k === 'chair',
            beltChanged: k !== 'chair', nearFall: false, agreedWork: k === 'agreement' ? 'crowd' : null,
            bothKeptWork: k === 'agreement', aBrokeWork: false, bBrokeWork: false,
            work: { p1: 'allout', p2: 'crowd' },
            events: k === 'crossing' ? [{ k: 'stiff', by: 'p2', on: 'p1' }]
              : k === 'kick' ? [{ k: 'kick', by: 'p1', won: true }]
              : k === 'chair' ? [{ k: 'chair', by: 'p1', seen: true }]
              : k === 'lie' ? [{ k: 'lied', by: 'p2', to: 'p1', spotted: true }] : [],
            injuries: [], moves: ['headlock', 'slam']
          };
          save.tour.lastShow = {
            show: 3, town: 'calder', date: '25 January', ref: 'teddy', results: [bout],
            court: null, tin: null, pay: { p1: { total: 40 } }, billsPaid: { p1: [] }, nights: {}, replyFeed: { p1: [] },
            champAfter: 'p1', publicReport: { show: 3, town: 'calder', main: null, tinPrice: 0, nextCourtWho: null, nights: [] }
          };
          save.screen = { page: 'replay', step: ['crossing', 'agreement'].includes(k) ? 2 : k === 'kick' ? 4 : 3 };
        }
        if (scenario.ref) {
          save.tour.card.ref = 'teddy';
          save.tour.show = 2;
        }
        if (scenario.dialog) save.active = false;
        history.replaceState({ receipts: 'mates', dialog: scenario.dialog }, '');
        localStorage.setItem(TOUR_KEY, JSON.stringify(save));
      }, { kind, scenario, playerCount });
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector(`[data-six="${kind}"]`);
      const tourState = await page.evaluate(() => JSON.parse(localStorage.getItem('receipts-tour-1')).tour);
      const show = scenario.replay ? tourState.lastShow : tourState.card;
      for (const line of await page.locator('#pane p:not(.lab), #pane button small').allTextContents()) {
        checkWords(line, { ...show, context: `browser case ${kind}` });
      }
      if (scenario.truth) {
        const truth = page.locator('#pane button[data-a=tell][data-v=truth]');
        assert.match(await truth.textContent(), /True\. You found this out\./);
        const others = page.locator('#pane button[data-a=tell]:not([data-v=truth])');
        for (const line of await others.allTextContents()) assert.doesNotMatch(line, /True\. You found this out\./);
      }
      if (scenario.reply) assert.match(await page.locator('#pane').textContent(), /Lend me \$20\./);
      if (width === 390 && playerCount === 3) {
        examples.set(kind, {
          saved: await page.evaluate(() => localStorage.getItem('receipts-tour-1')),
          history: await page.evaluate(() => history.state),
          printed: (await page.locator('#pane').textContent()).includes('W'.repeat(18))
        });
      }
      await checkLayout(page, kind, playerCount);
      assert.ok(await page.evaluate(() => document.querySelector('#pane').scrollWidth <= innerWidth));
      await page.screenshot({ path: join(dir, `${kind}.png`), animations: 'disabled' });
      const picker = { write: '[data-a=give][data-v="10"]', plan: '[data-a=pick][data-v="work:allout"]',
        night: '[data-a=bed][data-v=motel]' }[kind];
      if (picker) {
        const position = await page.evaluate(selector => {
          const pane = document.querySelector('#pane');
          pane.scrollTop = 25;
          const before = pane.scrollTop;
          pane.querySelector(selector).click();
          return { before, after: pane.scrollTop, maximum: pane.scrollHeight - pane.clientHeight, quiet: pane.classList.contains('quiet') };
        }, picker);
        assert.ok(position.quiet, `${kind} was redrawn without a slide`);
        assert.equal(position.after, Math.min(position.before, position.maximum), `${kind} kept its scroll position`);
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForSelector(`[data-six=${kind}] ${picker}[aria-pressed=true]`);
      }
    }
    await checkExampleNames(page, examples, 'receipts-tour-1');
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    await context.close();
    console.log(`${width}×${height}: ${playerCount} players, ${views.length + 2} additional page kinds`);
  }
} finally { await browser.close(); }
