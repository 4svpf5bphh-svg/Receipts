// Real Chromium, with the repository served by request interception in the browser.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { namesInBrowser } from './mates-browser-names.js';
import { newPage } from './mates-browser-new.js';
import { checkLayout } from './mates-look-layout.js';
import { checkWords } from './mates-copy-check.js';
import { launch, offline, ORIGIN } from './offline-browser.js';

const [base, folder, limit, transcriptFolder] = process.argv.slice(2);
if (!base || !folder) throw new Error('Usage: node tools/mates-browser.js BASE screenshot-folder [tours per size] [transcript-folder]');
const archive = mkdtempSync(join(process.cwd(), '.check-'));
const tourKey = 'receipts-tour-1', soloKey = 'receipts-belt-1';
const widths = [[390, 844], [375, 667]];
const count = Number(limit || 3);
const clickTimeout = 20000;
const seatCount = iteration => [3, 4, 2][iteration % 3];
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
  const players = seatCount(iteration);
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
  const playback = new Set(['opening', 'middle', 'agreement', 'turn', 'crossing', 'news', 'payback', 'kick', 'response', 'chair', 'lie',
    'cover', 'cover-final', 'result', 'title', 'title-cover', 'pay', 'board', 'ending']);
  const prose = () => page.locator('#pane p, #pane button small').evaluateAll(nodes =>
    nodes.map(node => ({ line: node.textContent, label: node.classList.contains('lab'), forecast: !!node.closest('.goal.next') })));
  const text = async kind => {
    if (transcriptFolder && W === 390) transcript.push(`[${kind}]\n${await page.locator('#pane').innerText()}`);
  };
  let countFor;
  const click = async (id, value) => {
    await page.locator(act(id) + (value === undefined ? '' : `[data-v="${value}"]`)).first().click({ timeout: clickTimeout });
    if (countFor) taps[countFor.show - 1][countFor.visit - 1]++;
  };
  const mark = async (kind, reload = true) => {
    if (!shots.has(kind)) await page.evaluate(() => document.fonts.ready);
    assert.equal(await current(page), kind);
    const saved = await load(page, tourKey);
    if (saved) {
      const state = JSON.parse(saved);
      const show = playback.has(kind) ? state.tour.lastShow : state.tour.card;
      if (show && !['lobby', 'name', 'number', 'how', 'side', 'burden', 'face'].includes(kind)) {
        for (const { line, label, forecast } of await prose()) {
          const night = kind === 'board' && forecast ? state.tour.card : show;
          checkWords(line, { ...night, context: `browser ${kind}`, label });
        }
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
    await checkLayout(page, kind, players);
    assert.deepEqual(overflow, [false, false], `${W}×${H} ${kind} overflow or small button`);
    if (!shots.has(kind)) {
      shots.add(kind);
      await page.screenshot({ path: join(folder, `${W}x${H}`, `${players}-players`, `${kind}.png`), animations: 'disabled' });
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
    await click('n', String(players));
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

    const counted = new Set(['card', 'first', 'person', 'talk', 'npc-work', 'write', 'booker',
      'mic', 'ref', 'stir-about', 'stir-story', 'tin', 'changed', 'second', 'reply',
      'court', 'plan', 'night', 'doctor', 'funeral', 'funeral-answer', 'offer', 'ringside', 'moves',
      'aim', 'cards', 'card-hand', 'studio', 'studio-target', 'bag-hold', 'bag-take', 'bag-missing', 'second-person', 'favour-target', 'favour-answer']);
    const choose = {
      card: 'next', changed: 'next', second: 'next', reply: 'reply', court: 'vote', plan: 'ok',
      opening: 'next', middle: 'next', agreement: 'next', turn: 'next', crossing: 'next', news: 'next', payback: 'next',
      kick: 'next', response: 'next', chair: 'next', lie: 'next', result: 'next', title: 'next',
      pay: 'next', board: 'next', doctor: 'doctor', funeral: 'funeral', 'funeral-answer': 'next',
      booker: 'choose', mic: 'choose', talk: 'ask', 'npc-work': 'work', ref: 'choose', tin: 'next',
      'stir-about': 'about', 'stir-story': 'tell', write: 'send', you: 'back'
    };
    let ended = false, triedTin = false, triedYou = false, triedRef = false;
    const tried = {};
    for (let i = 0; i < 450; i++) {
      const kind = await current(page);
      assert.ok(kind, `Lost the tour after page ${i}`);
      await mark(kind);
      if (kind === 'ending') {
        countFor = null;
        await click('copy');
        const copy = await page.evaluate(() => navigator.clipboard.readText());
        assert.ok(copy.includes('W'.repeat(18)) && copy.includes('changed hands'));
        ended = true; break;
      }
      const state = JSON.parse(await load(page, tourKey));
      const { show, visit, card } = state.tour;
      countFor = counted.has(kind) ? { show, visit } : null;
      if (await newPage({ kind, state, have: id => have(page, id), click, tried })) continue;
      if (kind === 'first') {
        const draft = state.draft;
        if (!triedYou) {
          triedYou = true;
          taps[show - 1][0]++;
          await page.locator('#top button[data-a="six-you"]').click({ timeout: clickTimeout });
          await mark('you');
          await click('back');
          countFor = null;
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
            if (await plus.count()) {
              await click('by', '5');
              assert.ok(await page.locator('#pane.quiet').count(), 'Picking a bid does not slide the page');
              const value = await page.locator('#six-bid-val').textContent();
              await mark('tin');
              assert.equal(await page.locator('#six-bid-val').textContent(), value, 'Bid survives reload');
            }
            await click('next');
          } else await click('back');
        } else if (draft.things.length < 2 && !draft.things.some(a => a.do === 'booker')) await click('booker');
        else if (draft.things.length < 2 && await have(page, 'mic')) await click('mic');
        else if (draft.things.length < 3 && show === 1) await click('who', 'p2');
        else if (draft.things.length < 3 && show === 4 && !triedRef && await have(page, 'ref')) { triedRef = true; await click('ref'); }
        else await click('seal');
      } else if (kind === 'person') {
        await click('group', 'hang');
      } else if (kind === 'mic') {
        if (await have(page, 'choose')) await click('choose');
        else await click('back');
      } else if (kind === 'night') {
        if (!state.draft.bed) await click('bed', 'motel');
        if (await have(page, 'ride')) await click('ride');
        await click('ok');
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
    assert.ok(taps.flat().every(n => n <= 30), JSON.stringify(taps));
    assert.ok(taps.flat().filter(n => n <= 17).length >= 6, JSON.stringify(taps));
    if (transcriptFolder && W === 390) {
      mkdirSync(transcriptFolder, { recursive: true });
      writeFileSync(join(transcriptFolder, `tour-${iteration + 1}.txt`), transcript.join('\n\n') + '\n');
    }
    return { taps, saved: await load(page, tourKey) };
  } finally {
    await context.close();
  }
}


let browser;
try {
  const save = await soloSave();
  browser = await launch();
  const examples = new Map();
  for (const [w, h] of widths) {
    const shots = new Set();
    mkdirSync(join(folder, `${w}x${h}`), { recursive: true });
    let previous = null;
    for (let i = 0; i < count; i++) {
      const players = seatCount(i);
      const games = new Set();
      mkdirSync(join(folder, `${w}x${h}`, `${players}-players`), { recursive: true });
      const result = await browserTour(browser, w, h, i, save, games, previous, examples);
      for (const kind of games) shots.add(kind);
      previous = result.saved;
      console.log(`${w}×${h} tour ${i + 1}: ${JSON.stringify(result.taps)}`);
    }
    console.log(`${w}×${h}: ${shots.size} page kinds photographed`);
  }
  await namesInBrowser(browser, examples, { watch, act, tourKey });
} finally {
  await browser?.close();
  rmSync(archive, { recursive: true, force: true });
}
