import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, offline, ORIGIN } from './offline-browser.js';
import { oldCases } from './mates-look-old-cases.js';

const [base] = process.argv.slice(2);
assert.ok(base, 'Run with BASE');
const source = mkdtempSync(resolve('.check-'));
const key = 'receipts-tour-1';
const mapped = {
  people: 'first', ask: 'talk', npc: 'talk', value: 'write', give: 'write', 'cash-offer': 'write',
  answer: 'person', 'mic-answer': 'mic', 'stir-target': 'first',
  work: 'second', rough: 'second', finish: 'second', cross: 'second',
  bed: 'second', ride: 'second', bill: 'second', review: 'second',
  'you-first': 'you', 'you-second': 'you'
};
const required = ['company', 'card', 'first', 'people', 'ask', 'value', 'give', 'cash-offer', 'npc', 'npc-work',
  'answer', 'mic-answer', 'booker', 'mic', 'ref', 'tin', 'stir-target', 'stir-about', 'stir-story', 'changed',
  'reply', 'court', 'work', 'rough', 'finish', 'cross', 'bed', 'ride', 'bill', 'review',
  'board', 'ending', 'doctor', 'funeral', 'funeral-answer', 'you-first', 'you-second',
  ...['opening', 'middle', 'agreement', 'turn', 'crossing', 'kick', 'response', 'chair', 'lie',
    'cover', 'cover-final', 'result', 'title', 'title-cover', 'pay'].map(kind => 'replay-' + kind)
];
let browser;

async function load(page, bytes) {
  await page.evaluate(({ key, bytes }) => {
    localStorage.setItem(key, bytes);
    history.replaceState({ receipts: 'mates' }, '');
  }, { key, bytes });
  await page.reload({ waitUntil: 'domcontentloaded' });
}

async function nextVisit(page, fromSave = true) {
  await page.evaluate(async fromSave => {
    const save = () => JSON.parse(localStorage.getItem('receipts-tour-1'));
    const closed = save().closed.length;
    function click(action, value) {
      const b = [...document.querySelectorAll('#pane button:not(:disabled)')].find(btn =>
        btn.dataset.a === action && (value === undefined || btn.dataset.v === value));
      if (b) b.click();
      return !!b;
    }
    for (let tap = 0; tap < 60; tap++) {
      const kind = document.querySelector('[data-six]')?.dataset.six;
      if (kind === 'ending' || (fromSave && save().closed.length > closed)) return;
      if (kind === 'night' && !click('ok')) {
        if (!document.querySelector('[data-a=bed][aria-pressed=true]')) click('bed', 'car');
        else if (!document.querySelector('[data-a=ride][aria-pressed=true]')) click('ride', '');
      } else if (kind !== 'night') {
        const action = {
          first: 'seal', plan: 'ok', reply: 'reply', court: 'vote', doctor: 'doctor', funeral: 'funeral'
        }[kind];
        if (kind === 'reply' && click('reply', 'no')) { /* Prefer no when allowed. */ }
        else if (kind === 'doctor' && click('doctor', 'out')) { /* Keep the room clear while sitting out. */ }
        else if (action ? !click(action) : !(click('next') || click('back'))) {
          throw new Error(`Stuck after ${tap} taps on ${kind}`);
        }
      }
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    throw new Error('Could not carry on from the saved page');
  }, fromSave);
}

async function finish(page) {
  await nextVisit(page);
  await page.evaluate(async () => {
    const { localTour } = await import('/mates/save.js');
    const { fillVisit1, fillVisit2 } = await import('/mates/bots.js');
    const game = localTour();
    while (!game.current.view.done) {
      const { view } = game.current;
      game.seal((view.visit === 1 ? fillVisit1 : fillVisit2)(view, 'mate'));
    }
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-six]');
  await nextVisit(page, false);
}

async function privacy(page, bytes, kind) {
  await load(page, bytes);
  await page.waitForSelector(`[data-six=${kind}]`);
  const rendered = () => page.evaluate(() => ['#pane', '#top'].map(q => document.querySelector(q).innerHTML));
  const before = await rendered();
  const mutant = JSON.parse(bytes);
  for (const id of mutant.tour.humans.slice(1)) Object.assign(mutant.tour.people[id], {
    office: 11, word: 6, body: 7, cash: 968, burn: 99, items: { lesson: 1 }
  });
  await load(page, JSON.stringify(mutant));
  await page.waitForSelector(`[data-six=${kind}]`);
  assert.deepEqual(await rendered(), before, `Hidden numbers appeared on ${kind}`);
}

try {
  const archive = execFileSync('git', ['archive', base, 'package.json', 'mates', 'rules', 'seats', 'story'], { maxBuffer: 20 * 1024 * 1024 });
  assert.equal(spawnSync('tar', ['-x', '-C', source], { input: archive }).status, 0);
  browser = await launch();
  for (const count of [2, 3, 4]) {
    const cases = await oldCases(source, count);
    for (const label of required) assert.ok(cases.has(label), `${count} players: no BASE ${label}`);
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
    const external = [], errors = [];
    await offline(context, external);
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(ORIGIN);
    for (const [label, bytes] of cases) {
      const kind = mapped[label] || label.replace(/^replay-/, '');
      await load(page, bytes);
      await page.waitForSelector(`[data-six=${kind}]`);
      const initial = () => page.evaluate(key => localStorage.getItem(key), key);
      assert.equal(await initial(), bytes, `Loaded ${label} without rewriting the save`);
      await finish(page);
      const final = JSON.parse(await initial()), initialState = JSON.parse(bytes);
      assert.deepEqual(final.setup, initialState.setup);
      assert.deepEqual(final.closed.slice(0, initialState.closed.length), initialState.closed);
      assert.ok(final.tour.done && final.closed.length === 12, `${label} finished all six shows`);
    }
    for (const [label, kind] of [['first', 'first'], ['work', 'second'], ['replay-opening', 'opening'], ['replay-pay', 'pay']]) {
      await privacy(page, cases.get(label), kind);
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    await context.close();
    console.log(`${count} players: ${cases.size} BASE page saves finished and four privacy views matched`);
  }
} finally {
  await browser?.close();
  rmSync(source, { recursive: true, force: true });
}
