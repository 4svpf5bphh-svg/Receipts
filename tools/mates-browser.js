// Real Chromium, with the repository served by request interception in the browser.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkExampleNames, nameCheck } from './mates-browser-names.js';
import { checkWords } from './mates-copy-check.js';
import { launch, offline, ORIGIN } from './offline-browser.js';

const [base, folder, limit, transcriptFolder] = process.argv.slice(2);
if (!base || !folder) throw new Error('Usage: node tools/mates-browser.js BASE screenshot-folder [tours per size] [transcript-folder]');
const archive = mkdtempSync(join(process.cwd(), '.check-'));
const tourKey = 'receipts-tour-1', soloKey = 'receipts-belt-1';
const widths = [[390, 844], [375, 667]];
const count = Number(limit || 2);
const act = id => `#pane button[data-a="${id}"]:not(:disabled)`;
const load = (page, k) => page.evaluate(key => localStorage.getItem(key), k);
const current = page => page.evaluate(() => document.querySelector('[data-six]')?.dataset.six ||
  (history.state?.setup?.step === 'face' && document.querySelector('[data-a=me]') ? 'face' : ''));
const have = async (page, id) => (await page.locator(act(id)).count()) > 0;

async function soloSave() {
  const input = execFileSync('git', ['archive', base, 'package.json', 'rules', 'seats', 'story', 'solo', 'tools'], { maxBuffer: 16 * 1024 * 1024 });
  assert.equal(spawnSync('tar', ['-x', '-C', archive], { input }).status, 0);
  const { play } = await import(pathToFileURL(join(archive, 'tools/bots.js')));
  let found;
  play(17, 'climber', { shows: 3, each(s) {
    if (!found && s.show === 2 && s.stage === 'back') {
      const copy = structuredClone(s);
      copy.people.you.face = 'you1';
      found = JSON.stringify(copy);
    }
  } });
  assert.ok(found, 'BASE produced a year on show 2 backstage');
  return found;
}

function watch(page, errors) {
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('response', r => { if (r.status() >= 400) errors.push(`Missing ${r.url()}`); });
}

async function browserTour(browser, W, H, iteration, save, shots, previous, examples) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, reducedMotion: 'reduce', hasTouch: true, serviceWorkers: 'block' });
  const errors = [], external = [], taps = Array.from({ length: 6 }, () => [0, 0]);
  await offline(context, external);
  const page = await context.newPage();
  watch(page, errors);
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: ORIGIN });
  await page.addInitScript(({ soloKey, save, tourKey, previous }) => {
    if (!localStorage.getItem(soloKey)) localStorage.setItem(soloKey, save);
    if (previous && !localStorage.getItem(tourKey)) localStorage.setItem(tourKey, previous);
  }, { soloKey, save, tourKey, previous });
  const transcript = [];
  const playback = new Set(['opening', 'middle', 'agreement', 'turn', 'crossing', 'kick', 'response', 'chair', 'lie',
    'cover', 'cover-final', 'result', 'title', 'title-cover', 'pay', 'board', 'ending']);
  const prose = () => page.locator('#pane p, #pane button small').evaluateAll(nodes =>
    nodes.map(node => ({ line: node.textContent, label: node.classList.contains('lab') })));
  const text = async kind => {
    if (transcriptFolder && W === 390) transcript.push(`[${kind}]\n${await page.locator('#pane').innerText()}`);
  };
  const click = (id, value) => page.locator(act(id) + (value === undefined ? '' : `[data-v="${value}"]`)).first().click({ timeout: 7000 });
  const mark = async (kind, reload = true) => {
    if (!shots.has(kind)) await page.evaluate(() => document.fonts.ready);
    assert.equal(await current(page), kind);
    const saved = await load(page, tourKey);
    if (saved) {
      const state = JSON.parse(saved);
      const show = playback.has(kind) ? state.tour.lastShow : state.tour.card;
      if (show && !['lobby', 'name', 'number', 'how', 'side', 'burden', 'face'].includes(kind)) {
        for (const { line, label } of await prose()) checkWords(line, { ...show, context: `browser ${kind}`, label });
      }
      if (state.screen.page === 'replay') {
        const me = kind === 'pay' ? state.tour.people.p1 : state.beforeMatch.me;
        const actual = await page.locator('#top button.stats b').allTextContents();
        const want = [me.over, me.office, me.word, me.body, me.burn, `$${me.cash}`].map(String);
        assert.deepEqual(actual, want, `Replay stats on ${kind}`);
      }
      if (W === 390 && !examples.has(kind) && !['name', 'number', 'side', 'burden', 'face'].includes(kind)) {
        examples.set(kind, {
          saved, history: await page.evaluate(() => history.state),
          printed: (await page.locator('#pane').textContent()).includes('W'.repeat(18))
        });
      }
    }
    await text(kind);
    const overflow = await page.evaluate(() => {
      const pane = document.querySelector('#pane');
      return [document.documentElement.scrollWidth > innerWidth, pane.scrollWidth > pane.clientWidth + 1,
        ...Array.from(pane.querySelectorAll('button')).filter(b => b.getBoundingClientRect().height < 43).map(b => b.textContent)];
    });
    assert.deepEqual(overflow, [false, false], `${W}×${H} ${kind} overflow or small button`);
    if (!shots.has(kind)) {
      shots.add(kind);
      await page.screenshot({ path: join(folder, `${W}x${H}`, `${kind}.png`), animations: 'disabled' });
    }
    if (reload) {
      const before = await load(page, tourKey);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForFunction(expected => (document.querySelector('[data-six]')?.dataset.six ||
        (history.state?.setup?.step === 'face' && document.querySelector('[data-a=me]') ? 'face' : '')) === expected, kind, { polling: 'raf' });
      assert.ok(await load(page, tourKey) === before, `Reload wrote the tour on ${kind}`);
    }
  };
  try {
    await page.goto(ORIGIN);
    await click('in');
    await click('single');
    await click('on');
    await page.waitForSelector('[data-a=bell]');
    assert.equal(await load(page, soloKey), save, 'Opening the BASE save must leave its bytes intact');
    await page.evaluate(() => history.back());
    await click('multi');
    await mark('lobby');
    await click('how');
    await mark('how');
    await click('back');
    await click('new');
    await mark('number');
    await click('n', iteration === 1 ? '4' : '3');
    await mark('side');
    await click('side', iteration === 1 ? 'heel' : 'face');
    await mark('burden');
    await click('burden', iteration === 1 ? 'pills' : 'parents');
    await mark('face');
    if (await page.locator(act('face') + '[data-v=you1]').count()) await click('face', 'you1');
    await click('me');
    await mark('name');
    await page.fill('#six-name', 'W'.repeat(18));
    await click('start');
    await mark('company');
    assert.equal(JSON.parse(await load(page, tourKey)).tourNumber, iteration + 1);
    await click('next');

    // Open the year again with the tour in progress, then come back to the same tour page.
    const before = await load(page, tourKey);
    await page.evaluate(() => history.back());
    await click('single');
    await click('on');
    await page.waitForSelector('[data-a=bell]');
    assert.equal(await load(page, soloKey), save);
    assert.equal(await load(page, tourKey), before);
    await page.evaluate(() => history.back());
    await click('multi');
    await click('continue');

    const counted = new Set(['card', 'first', 'people', 'ask', 'npc', 'npc-work', 'value', 'give', 'cash-offer', 'booker',
      'mic', 'ref', 'stir-target', 'stir-about', 'stir-story', 'tin', 'answer', 'changed', 'reply',
      'court', 'work', 'rough', 'finish', 'cross', 'bed', 'ride', 'bill', 'review', 'doctor', 'funeral', 'funeral-answer']);
    const choose = {
      card: 'next', changed: 'next', reply: 'reply', court: 'vote', work: 'plan', rough: 'plan', finish: 'plan',
      cross: 'plan', bed: 'bed', ride: 'ride', bill: 'bill', review: 'seal', opening: 'next', middle: 'next',
      agreement: 'next', turn: 'next', crossing: 'next', kick: 'next', response: 'next', chair: 'next', lie: 'next',
      result: 'next', title: 'next', pay: 'next', board: 'next', doctor: 'doctor', funeral: 'funeral',
      'funeral-answer': 'next', booker: 'choose', mic: 'choose', answer: 'next', people: 'who',
      ask: 'ask', value: 'val', give: 'offer', npc: 'act', 'npc-work': 'work', ref: 'choose', tin: 'next',
      'stir-target': 'target', 'stir-about': 'about', 'stir-story': 'tell', 'cash-offer': 'send', you: 'back'
    };
    let ended = false, triedTin = false, triedYou = false;
    for (let i = 0; i < 450; i++) {
      const kind = await current(page);
      assert.ok(kind, `Lost the tour after page ${i}`);
      await mark(kind);
      if (kind === 'ending') {
        await click('copy');
        const copy = await page.evaluate(() => navigator.clipboard.readText());
        assert.ok(copy.includes('W'.repeat(18)) && copy.includes('changed hands'));
        ended = true; break;
      }
      const state = JSON.parse(await load(page, tourKey));
      const { show, visit, card } = state.tour;
      if (counted.has(kind)) taps[show - 1][visit - 1]++;
      if (kind === 'first') {
        const draft = state.draft;
        if (!triedYou) {
          triedYou = true;
          await page.locator('#top button[data-a="six-you"]').click({ timeout: 7000 });
          await mark('you');
          await click('back');
          continue;
        }
        if (draft.funeral === 'go' || draft.doctor === 'out' || state.tour.people.p1.out) await click('seal');
        else if (show === 2 && !triedTin && !draft.bid && await have(page, 'tin')) {
          triedTin = true;
          await click('tin');
          await mark('tin');
          const max = Number(await page.getAttribute('.bid', 'data-max'));
          if (max >= 1) {
            const plus = page.locator('#pane button[data-a="by"][data-v="5"]:not(:disabled)');
            if (await plus.count()) await plus.click({ timeout: 7000 });
            await click('next');
          } else await click('back');
          taps[show - 1][0]++;
        } else if (draft.things.length < 2 && !draft.things.some(a => a.do === 'booker')) await click('booker');
        else if (draft.things.length < 2 && await have(page, 'mic')) await click('mic');
        else if (draft.things.length < 3 && show === 1) await click('group', 'hang');
        else if (draft.things.length < 3 && show === 4 && await have(page, 'ref')) await click('ref');
        else await click('seal');
      } else if (kind === 'booker') {
        const mine = card.bouts.find(b => b.lose === 'p1');
        await click('choose', mine ? 'finish' : 'belt');
      } else if (kind === 'cover' || kind === 'cover-final' || kind === 'title-cover') {
        await page.evaluate(() => {
          if (document.querySelector('#six-count')) document.querySelector('#pane [data-a=next]').click();
        });
        await page.locator('#six-count').waitFor({ state: 'detached' });
        assert.equal(await current(page), kind, 'Hurrying the count must leave its outcome on screen');
        await text(`${kind}, after the count`);
        await click('next');
      } else if (kind === 'board') {
        await click('copy');
        const copy = await page.evaluate(() => navigator.clipboard.readText());
        assert.equal(copy.split('\n').length, 4);
        await click('next');
      } else {
        const action = choose[kind];
        assert.ok(action, `No browser driver for ${kind}`);
        await click(action);
      }
    }
    assert.ok(ended, 'Completed all six shows');
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    assert.ok(taps.flat().every(n => n <= 25), JSON.stringify(taps));
    assert.ok(taps.flat().filter(n => n <= 14).length >= 6, JSON.stringify(taps));
    if (transcriptFolder && W === 390) {
      mkdirSync(transcriptFolder, { recursive: true });
      writeFileSync(join(transcriptFolder, `tour-${iteration + 1}.txt`), transcript.join('\n\n') + '\n');
    }
    return { taps, saved: await load(page, tourKey) };
  } finally {
    await context.close();
  }
}

async function namesInBrowser(browser, examples) {
  const context = await browser.newContext({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block' });
  const errors = [], external = [];
  await offline(context, external);
  const page = await context.newPage();
  watch(page, errors);
  try {
    await page.goto(ORIGIN);
    for (const nickname of nameCheck) {
      await page.evaluate(async name => {
        const { localTour, freshRoll } = await import('/mates/save.js');
        localTour().start({ seed: freshRoll(), players: [{ name, face: 'you1' }, { bot: true }, { bot: true }] });
        history.replaceState({ receipts: 'mates' }, '');
      }, nickname);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-six=company]');
      for (const kind of ['company', 'card']) {
        const pane = page.locator(`[data-six=${kind}]`);
        assert.ok((await pane.textContent()).includes(nickname), `Name changed on ${kind}`);
        assert.equal(await pane.locator('img[src="x"]').count(), 0);
        if (kind === 'company') await page.locator(act('next')).click();
      }
    }
    await checkExampleNames(page, examples, tourKey);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log(`Names checked on ${examples.size} page kinds in Chromium`);
  } finally { await context.close(); }
}

let browser;
try {
  const save = await soloSave();
  browser = await launch();
  const examples = new Map();
  await Promise.all(widths.map(async ([w, h]) => {
    const shots = new Set();
    mkdirSync(join(folder, `${w}x${h}`), { recursive: true });
    let previous = null;
    for (let i = 0; i < count; i++) {
      const result = await browserTour(browser, w, h, i, save, shots, previous, examples);
      previous = result.saved;
      console.log(`${w}×${h} tour ${i + 1}: ${JSON.stringify(result.taps)}`);
    }
    console.log(`${w}×${h}: ${shots.size} page kinds photographed`);
  }));
  await namesInBrowser(browser, examples);
} finally {
  await browser?.close();
  rmSync(archive, { recursive: true, force: true });
}
