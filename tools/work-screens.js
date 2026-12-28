// node tools/work-screens.js [folder for temporary browser captures] [page names...]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { session } from '../rules/court.js';
import { act } from '../rules/flow.js';
import { endings } from '../rules/endings.js';
import { ensureWork, keepOdds, PLANS } from '../rules/work.js';
import { roll } from '../rules/dice.js';
import { WORK } from '../rules/table.js';
import { order } from '../rules/year.js';
import { play } from './bots.js';
import { setupTriple, toThree } from './work-night.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const [out, ...selected] = process.argv.slice(2), states = new Map();
function keep(key, S, extra = {}) {
  if (states.has(key)) return;
  const save = structuredClone(S);
  save.name = 'THE NORTHERN STORM';
  save.fin = 'THE LAST TRAIN TO KETTLE';
  states.set(key, { save, ...extra });
}
for (let seed = 1; seed <= 90; seed++) play(seed, 'random', { shows: 24, each(S) {
  const m = S.match;
  if (S.stage !== 'match' || !['silk', 'presidente', 'matron', 'birdie'].includes(m.x)) return;
  if (m.phase === 'plan') keep('curtain-' + m.x, S);
  if (m.work?.refused && m.phase === 'one') keep('reply-plan-refused', S, { seen: m.log.length - 1 });
  if (m.phase === 'due') {
    keep('due-' + m.work.plan, S, { seen: m.log.length - 1 });
    for (const mine of ['keep', 'break']) for (const other of ['keep', 'break']) {
      if (m.x === 'presidente' && other === 'break') continue;
      const c = structuredClone(S), p = keepOdds(c, m.x, m.id);
      let rng = 1;
      while ((roll({ rng }) < p) !== (other === 'keep')) rng++;
      ensureWork(c).rng = rng;
      act(c, { do: 'round', k: mine });
      keep('worked-' + mine + '-' + other, c, { seen: m.log.length });
      if (!states.has('court-plan') && c.charges.some(e => e.k === 'plan')) {
        c.charges = c.charges.filter(e => e.k === 'plan');
        c.court = session(c);
        if (c.court) keep('court-plan', { ...c, stage: 'court' });
      }
    }
  }
  if (!m.kind && m.phase === 'cover' && endings(S).some(o => o.k === 'give')) {
    if (endings(S).length <= 4) keep('give-choice-' + m.title, S, { seen: m.log.length - 1 });
    else {
      keep('give-with-tricks', S, { seen: m.log.length - 1, screen: 'finish-with-tricks' });
      keep('give-tricks', S, { seen: m.log.length - 1, screen: 'finish-tricks' });
    }
    const c = act(structuredClone(S), { do: 'last', k: 'give' });
    keep('give-ending-' + m.title, c, { seen: m.log.length });
  }
} });
for (const plan of PLANS) assert.ok(states.has('due-' + plan), plan);
for (const kind of ['curtain-silk', 'curtain-presidente', 'reply-plan-refused', 'give-ending-true', 'give-ending-false', 'give-choice-true', 'give-tricks']) assert.ok(states.has(kind), kind);

function triple(seed, settings) {
  const S = setupTriple(seed, settings);
  // Use the longest billed names already on the roster.
  S.card.bouts[0].b = 'silk';
  S.card.bouts[0].win = 'silk';
  S.card.bouts[0].third = 'presidente';
  Object.assign(S.plans, { silk: 'job', presidente: 'job' });
  S.people.silk.nights = S.people.matron.nights;
  S.people.presidente.nights = S.people.chip.nights;
  S.people.matron.nights = S.people.chip.nights = 0;
  S.like.presidente.you = 1;
  S.like.presidente.silk = 0;
  return S;
}
const talk = { do: 'talk', who: 'presidente', k: 'pinme' };
const S = triple(7);
keep('board-level', S, { screen: 'board' });
keep('business-pinme', S, { screen: 'business' });
keep('board-safe', triple(7, { you: 7 }), { screen: 'board' });
keep('reply-pinme-yes', act(structuredClone(S), talk));
const rat = structuredClone(S);
rat.receipts.push({ by: 'you', on: 'presidente', why: 'plan', show: 8 });
keep('reply-pinme-rat', act(rat, talk));
const no = structuredClone(S);
no.like.presidente.silk = 5;
keep('reply-pinme-no', act(no, talk));
const endingsSeen = new Set();
for (let seed = 1; seed <= 140 && endingsSeen.size < 4; seed++) {
  for (const title of [true, false]) {
    const c = triple(seed, { title });
    act(c, talk);
    if (!toThree(c)) continue;
    keep('lie-choice-' + title, c, { seen: c.match.log.length - 1 });
    const seen = c.match.log.length;
    act(c, { do: 'round', k: 'lay' });
    const beat = c.match.log.at(-1).k;
    if (c.match.res?.laid) {
      endingsSeen.add('success-' + title);
      keep('lie-success-' + title, c, { seen });
      if (title) {
        const after = act(structuredClone(c), { do: 'ok' });
        keep('courier', after);
        const year = { winner: order(after)[0], offer: null, page: 0 };
        keep('memory', { ...after, stage: 'memories', year }, { find: 'At Kettle Point' });
        keep('last-page', { ...after, stage: 'end', year }, { find: 'At Kettle Point' });
        const court = act(structuredClone(after), { do: 'ok' });
        if (court.court?.k === 'lay') keep('court', court);
      }
    } else {
      const key = beat === 'layRefuse' ? 'refusal' : 'save';
      endingsSeen.add(key);
      keep('lie-' + key, c, { seen });
    }
  }
  if (!states.has('court')) endingsSeen.delete('success-true');
}
for (const k of ['lie-success-true', 'lie-success-false', 'lie-refusal', 'lie-save', 'court', 'courier', 'memory', 'last-page']) assert.ok(states.has(k), k);
const warned = triple(2);
warned.like.presidente.silk = 2;
let rng = 1;
while (roll({ rng }) >= WORK.lay.warn) rng++;
ensureWork(warned).rng = rng;
act(warned, talk);
assert.equal(warned.did.pinme.warned, true);
assert.ok(toThree(warned));
const previous = warned.match.log.length;
act(warned, { do: 'round', k: 'lay' });
keep('lay-warned', warned, { seen: previous });
assert.ok(states.has('court-plan'));

const npc = triple(40, { champ: 'silk', you: 5, matron: 6 });
ensureWork(npc).npcLay = { show: 23, by: 'silk', to: 'presidente' };
for (let seed = 1; seed < 80 && !states.has('npc-rumour'); seed++) {
  const c = structuredClone(npc);
  c.rng = seed;
  act(c, { do: 'talk', who: 'vic', k: 'hang' });
  if (c.said?.rumour?.k === 'npcLay') keep('npc-rumour', c);
}
assert.ok(states.has('npc-rumour'));
act(npc, { do: 'bell' });
act(npc, { do: 'round', k: 'work' });
assert.equal(npc.match.phase, 'rush');
keep('npc-choice', npc, { seen: npc.match.log.length - 1 });
const nc = act(structuredClone(npc), { do: 'round', k: 'wait' });
keep('npc-ending', nc, { seen: npc.match.log.length });
for (let seed = 1; seed < 80 && !states.has('npc-saved'); seed++) {
  const c = structuredClone(npc);
  c.rng = seed;
  act(c, { do: 'round', k: 'save' });
  if (c.match.phase === 'three') keep('npc-saved', c, { seen: npc.match.log.length });
}
assert.ok(states.has('npc-saved'));

assert.ok(selected.every(key => states.has(key)), 'Unknown work page');
const pages = [...states].filter(([key]) => !selected.length || selected.includes(key));

const port = 9400 + process.pid % 400;
const server = spawn('node', ['tools/serve.js'], { env: { ...process.env, PORT: port } });
await new Promise(r => server.stdout.once('data', r));
let browser;
try {
  browser = await chromium.launch(existsSync('/usr/bin/chromium') && !existsSync(chromium.executablePath()) ? { executablePath: '/usr/bin/chromium' } : {});
  for (const [width, height] of [[390, 844], [375, 667]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const folder = out && join(out, width + 'x' + height);
    if (folder) mkdirSync(folder, { recursive: true });
    await page.goto('http://localhost:' + port);
    for (const [key, data] of pages) {
      await page.evaluate(save => localStorage.setItem('receipts-belt-1', JSON.stringify(save)), data.save);
      await page.reload();
      await page.evaluate(async ({ save, screen, seen, find, key }) => {
        const { load } = await import('/solo/game.js');
        const { go, view } = await import('/screens/play.js');
        const { open } = await import('/screens/back.js');
        const { place } = await import('/screens/ui.js');
        const actual = load();
        if (actual.stage !== save.stage || actual.match?.phase !== save.match?.phase) throw Error(key + ': wrong page after reload');
        if (seen !== undefined) view.seen = seen;
        await go();
        if (screen === 'business') await open('group', { who: 'presidente', group: 'business' });
        else if (screen === 'finish-tricks') document.querySelector('[data-a=finishTricks]').click();
        else if (screen && screen !== 'finish-with-tricks') await open(screen);
        await place(document.body.dataset.place);
        await document.fonts.ready;
        const pane = document.querySelector('#pane');
        if (/undefined|NaN|\[object|[{}]/.test(pane.innerText)) throw Error(key + ': broken copy');
        if (screen?.startsWith('finish-')) {
          const choices = [...pane.querySelectorAll('.list button')];
          if (choices.length !== (screen === 'finish-tricks' ? 3 : 4)) throw Error(key + ': wrong number of finish buttons');
          if (!choices.some(b => b.dataset.v === (screen === 'finish-tricks' ? 'frame' : 'give'))) throw Error(key + ': missing finish');
        }
        if (pane.scrollWidth > pane.clientWidth) throw Error(key + ': horizontal overflow');
        for (const button of pane.querySelectorAll('button')) {
          if (button.getBoundingClientRect().height < 43) throw Error(key + ': small button ' + button.innerText);
          button.scrollIntoView({ block: 'center' });
          const r = button.getBoundingClientRect();
          if (r.top < pane.getBoundingClientRect().top - 1 || r.bottom > innerHeight + 1) throw Error(key + ': clipped button ' + button.innerText);
        }
        pane.scrollTop = 0;
        if (find) {
          const line = [...pane.querySelectorAll('p')].find(p => p.textContent.includes(find));
          if (!line) throw Error(key + ': missing ' + find);
          line.scrollIntoView({ block: 'center' });
        }
      }, { ...data, key });
      if (folder) {
        await page.screenshot({ path: join(folder, key + '.png') });
        const scroll = await page.locator('#pane').evaluate(pane => {
          if (pane.scrollHeight - pane.clientHeight <= 2 || pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 2) return false;
          pane.scrollTop = pane.scrollHeight;
          return true;
        });
        if (scroll) await page.screenshot({ path: join(folder, key + '-bottom.png') });
      }
    }
    assert.deepEqual(errors, []);
    console.log(pages.length, 'work pages reloaded and checked at', width + 'x' + height);
    await page.close();
  }
} finally {
  await browser?.close();
  server.kill();
}
