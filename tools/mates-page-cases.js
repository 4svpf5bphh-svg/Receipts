// Bring up rare but reachable tour pages as well as the ones played through in Chromium.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { launch, offline, ORIGIN } from './offline-browser.js';

const [folder] = process.argv.slice(2);
if (!folder) throw new Error('Usage: node tools/mates-page-cases.js screenshot-folder');
const browser = await launch();
const views = [
  ['replace', { dialog: 'replace' }],
  ['doctor', { doctor: true }],
  ['funeral', { funeral: true }],
  ['funeral-answer', { draft: { funeral: 'go' } }],
  ['court', { court: true }],
  ['ref', { ref: true }],
  ['ask', { group: 'money', who: 'p2' }],
  ['value', { group: 'money', who: 'p2', ask: 'lend' }],
  ['cash-offer', { group: 'money', who: 'p2', ask: 'lend', val: 10 }],
  ['npc', { group: 'hang', who: 'presidente' }],
  ['npc-work', { group: 'hang', who: 'presidente' }],
  ['stir-target', {}],
  ['stir-about', { who: 'p2' }],
  ['stir-story', { who: 'p2', about: 'presidente' }]
];
try {
  for (const [width, height] of [[390, 844], [375, 667]]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
    const external = [], errors = [];
    await offline(context, external);
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.goto(ORIGIN);
    const dir = join(folder, `${width}x${height}`);
    mkdirSync(dir, { recursive: true });
    for (const [kind, scenario] of views) {
      await page.evaluate(async ({ kind, scenario }) => {
        const { localTour, TOUR_KEY } = await import('/mates/save.js');
        const game = localTour();
        game.start({ seed: '0011223344556677', players: [{ name: 'W'.repeat(18), face: 'you1', burden: 'ex' }, { bot: true }, { bot: true }] });
        const save = JSON.parse(localStorage.getItem(TOUR_KEY));
        save.screen = { ...scenario, page: ['doctor', 'funeral'].includes(kind) ? 'first' : kind };
        Object.assign(save.draft, scenario.draft);
        if (scenario.doctor) save.tour.people.p1.body = 16;
        if (scenario.funeral) save.tour.people.p1.terms.funeral = 1;
        if (scenario.court) {
          save.tour.court = { who: 'p1', by: 'vic', k: 'plan', show: 0 };
          save.tour.visit = 2;
          save.draft = { visit: 2, replies: {}, plan: {} };
        }
        if (scenario.ref) {
          save.tour.card.ref = 'teddy';
          save.tour.show = 2;
        }
        if (scenario.dialog) save.active = false;
        history.replaceState({ receipts: 'mates', dialog: scenario.dialog }, '');
        localStorage.setItem(TOUR_KEY, JSON.stringify(save));
      }, { kind, scenario });
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector(`[data-six="${kind}"]`);
      assert.ok(await page.evaluate(() => document.querySelector('#pane').scrollWidth <= innerWidth));
      await page.screenshot({ path: join(dir, `${kind}.png`), animations: 'disabled' });
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    await context.close();
    console.log(`${width}×${height}: ${views.length} additional page kinds`);
  }
} finally { await browser.close(); }
