// node tools/last-screens.js [output folder]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { act, newGame } from '../rules/flow.js';
import { endings } from '../rules/match.js';
import { WORDS } from '../story/scenes.js';
import { openStudio, studioChoices } from '../rules/studio.js';
import { PLUS } from '../rules/plus.js';
import { room, SHOWS, YEAR } from '../rules/table.js';
import { TOWNS } from '../story/start.js';
import { studioLocals } from '../rules/studio.js';
import { studioMemory } from '../story/studio.js';
import { play } from './bots.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const [out = '.check-last-shots', ...selected] = process.argv.slice(2);
const pages = new Map();
function keep(key, S, screen) {
  if (!pages.has(key)) pages.set(key, { S: { ...structuredClone(S), name: 'THE NORTHERN STORM', fin: 'THE LAST TRAIN TO KETTLE' }, screen });
}
const bots = ['random', 'telly', 'holdout', 'sharp', 'afternoons'];
const CHEATS = Object.keys(PLUS.cardGame.cheat);
for (let seed = 1; seed <= 55; seed++) {
  const finished = play(seed, bots[seed % bots.length], { shows: 24, chair: true, each(S) {
  if (S.said) return;
  const show = SHOWS[S.show - 1], summer = S.show >= 13 && S.show <= 18;
  if (S.stage === 'plus') {
    const q = S.plus.page;
    if (q.kind === 'studio' && q.step === 'match') {
      keep('studio-' + q.tour + '-' + (q.winning ? 'win' : 'lose'), S);
      const alternate = structuredClone(S);
      alternate.champ = alternate.champ === 'you' ? 'vic' : alternate.champ;
      alternate.stage = 'town';
      alternate.people.you.over = q.winning ? 0 : 45;
      openStudio(alternate, 'you');
      keep('studio-' + q.tour + '-' + (q.winning ? 'lose' : 'win'), alternate);
      for (const k of studioChoices(S, q)) {
        const copy = act(structuredClone(S), { do: 'plus', k });
        if (k === 'bed') keep('studio-bed-town', copy);
        else {
          keep('studio-match-' + k, copy);
          for (const mic of studioChoices(copy, copy.plus.page)) {
            const made = act(structuredClone(copy), { do: 'plus', k: mic });
            const r = made.plus.studios.you.result;
            keep('studio-result-' + mic + '-' + r.good, made);
          }
        }
      }
    } else if (q.kind === 'afternoon') {
      keep('afternoon-' + q.tour + '-' + q.withBelt, S);
      for (const k of ['proper', 'through', 'no']) {
        const made = act(structuredClone(S), { do: 'plus', k });
        keep('afternoon-result-' + k + '-' + q.trouble, made);
      }
    } else if (q.kind === 'beltMissing') {
      keep('beltbag-missing-' + (q.answer || q.last || 'ask'), S);
      if (!q.last && !pages.has('beltbag-missing-right-liked')) {
        const [a, b] = q.pair;
        const make = (who, k, like) => {
          const copy = structuredClone(S);
          copy.plus.page.who = who;
          if (like !== undefined) copy.like[k].you = like;
          return act(copy, { do: 'plus', k });
        };
        keep('beltbag-missing-right-liked', make(a, a, 2));
        keep('beltbag-missing-right-cold', make(a, a, -2));
        keep('beltbag-missing-wrong', make(b, a));
        keep('beltbag-missing-car-found', make('car', 'car'));
        keep('beltbag-missing-car-empty', make(a, 'car'));
        keep('beltbag-missing-booker', make(a, 'booker'));
        keep('beltbag-missing-without', make(a, 'without'));
      }
    } else if (q.kind === 'beltHold' || q.kind === 'beltMoney') {
      keep(q.kind + '-' + (q.answer || 'ask'), S);
      if (q.kind === 'beltHold' && !q.answer && !pages.has('beltHold-second-ask')) {
        const second = structuredClone(S);
        second.plus.page.visit = 1;
        keep('beltHold-second-ask', second);
        const paid = structuredClone(second);
        paid.plus.page.answer = 'paid';
        keep('beltHold-second-paid', paid);
        const taken = structuredClone(second);
        Object.assign(taken.plus.page, { answer: 'taken', who: 'ox' });
        keep('beltHold-second-taken', taken);
        for (const answer of ['paid', 'date']) {
          const ask = structuredClone(S);
          ask.plus.page = { kind: 'beltMoney', back: 'back', answer, n: q.n, visit: 0 };
          keep('beltMoney-' + answer, ask);
        }
      }
    } else if (q.kind === 'cards') {
      keep('cards-' + (q.answer || q.step), S);
      const cheater = q.players.find(x => CHEATS.includes(x));
      if (q.step === 'table' && cheater && !pages.has('cards-table-known')) {
        const known = structuredClone(S);
        known.plus.tables.you.knows[cheater] = true;
        keep('cards-table-known', known);
      }
      if (q.step === 'hand' && !q.answer) {
        if (CHEATS.includes(q.x) && !pages.has('cards-hand-known')) {
          const known = structuredClone(S);
          known.plus.tables.you.knows[q.x] = true;
          keep('cards-hand-known', known);
        }
        for (const k of ['straight', 'call', 'credit', 'listen']) {
          if (k === 'credit' && S.money.some(m => m.from === 'you' && q.players.includes(m.to))) continue;
          const copy = act(structuredClone(S), { do: 'plus', k });
          const r = copy.plus.page;
          keep('cards-' + r.answer + (r.x === 'presidente' && r.answer === 'wrong' ? '-presidente' : ''), copy);
        }
      }
    }
  }
  if (S.stage === 'night' && S.night.step === 'ride' && !pages.has('belt-motel-free')) {
    const free = structuredClone(S);
    free.night.beltDesk = 0;
    keep('belt-motel-free', free);
    const dbl = structuredClone(S);
    dbl.night.beltDesk = room(S, 'motel') * PLUS.belt.double;
    keep('belt-motel-double', dbl);
  }
  if (S.stage === 'eve' && S.show > 1 && !pages.has('beltbag-missing-morning')) {
    const who = structuredClone(S);
    (who.plus.belts ??= {}).you = { ...(who.plus.belts?.you || {}), return: { show: S.show - 1, who: 'dutch' } };
    keep('beltbag-missing-morning', who);
    const car = structuredClone(S);
    (car.plus.belts ??= {}).you = { ...(car.plus.belts?.you || {}), return: { show: S.show - 1, who: 'car' } };
    keep('beltbag-missing-morning-car', car);
  }
  if (S.stage === 'after' && S.pay.beltHeld) keep('belt-envelope', S);
  if (S.stage === 'after' && S.pay.beltBack !== undefined) {
    keep('belt-recovery', S);
    if (!pages.has('belt-recovery-zero')) {
      const z = structuredClone(S);
      z.pay.beltBack = 0;
      z.pay.total = 0;
      keep('belt-recovery-zero', z);
    }
  }
  if (S.stage === 'after' && S.pay.beltLost) keep('belt-midnight-loss', S);
  if (S.stage === 'after' && S.pay.beltSettle) keep('belt-settlement-' + S.pay.beltAll, S);
  if (S.stage === 'town' && summer) keep('art-' + TOWNS[show.town].art + '-summer', S);
  if (S.stage === 'town' && S.show === 24) keep('art-eve', S);
  if (S.stage === 'back' && show.town === 'halloway') keep('art-dressing', S);
  if (S.stage === 'back' && show.town === 'fork') keep('art-stable', S);
  if (summer && S.stage === 'wild' && ['carMan', 'gunBonnet'].includes(S.night.wild.k)) keep('art-carnight-summer', S);
  if (S.stage === 'funeral') keep('art-funeral', S);
  if (S.stage === 'royal' && !S.royal.done) keep('art-royal', S);
  if (summer && S.stage === 'night' && S.night.step === 'ride' && S.night.where !== 'bar') keep('art-drive-summer', S);
  if (summer && S.stage === 'night' && S.night.step === 'scene') {
    const place = WORDS[S.night.scene].place;
    if (['town', 'truck', 'driveday', 'carnight'].includes(place)) keep('art-' + place + '-summer', S);
    if (place === 'fair') {
      keep('art-fair-' + S.night.scene, S);
      if (!pages.has('art-fair-stub')) {
        const stub = structuredClone(S);
        stub.night.scene = 'stub';
        keep('art-fair-stub', stub);
      }
    }
  }
  if (S.stage === 'match' && !S.returning) {
    const m = S.match;
    if (m.log.length > 1 && !['over', 'plan', 'pick'].includes(m.phase)) {
      const art = { jacks: 'jacks', tag: 'tagmatch', rope: 'bullrope', quit: 'iquit' }[m.kind];
      if (art) keep('art-' + art, S);
      if (m.where || m.phase === 'market') keep('art-market', S);
    }
    if (m.phase === 'over' && m.res.winner !== 'you' && !m.res.chair) keep('art-lights', S);
    if (m.phase === 'over' && m.res.title && m.res.chair && m.res.shooter === 'you') keep('art-chair', S);
    if (!m.kind && m.phase === 'cover' && endings(S).some(o => o.k === 'cover')) keep('art-threecount-win', S, 'cover');
    if (!m.kind && m.phase === 'under' && endings(S).some(o => o.k === 'stay')) keep('art-threecount-lose', S, 'stay');
  }
  } });
  if (finished.stage === 'end' && finished.show === YEAR && studioMemory(studioLocals(finished, 'you'))) {
    keep('studio-year-job', finished);
    const copy = structuredClone(finished);
    copy.plus.studios.you.locals = [{ tour: 4, match: 'hurt' }];
    keep('studio-year-hurt', copy);
  }
}
const expected = ['dressing','stable','eve','funeral','royal','drive-summer','driveday-summer','carnight-summer','truck-summer','town-summer',
  'hall-big-summer','hall-armoury-summer','hall-ballroom-summer','hall-gym-summer','hall-barn-summer','hall-harbour-summer',
  'jacks','tagmatch','iquit','bullrope','market','lights','chair','threecount-win','threecount-lose'];
const required = ['beltbag-missing-ask','beltbag-missing-right-liked','beltbag-missing-right-cold','beltbag-missing-wrong',
  'beltbag-missing-car-found','beltbag-missing-car-empty','beltbag-missing-booker','beltbag-missing-without',
  'beltbag-missing-morning','belt-motel-free','belt-motel-double','beltMoney-paid','beltMoney-date',
  'beltHold-second-ask','beltHold-second-paid','beltHold-second-taken','cards-table-known','cards-hand-known','belt-recovery-zero'];
assert.deepEqual(expected.filter(k => !pages.has('art-' + k)), [], 'Pictures not covered');
assert.deepEqual(required.filter(k => !pages.has(k)), [], 'Required states not covered');
assert.ok(selected.every(k => pages.has(k)), 'Unknown selected page');
if (selected.length) for (const k of pages.keys()) if (!selected.includes(k)) pages.delete(k);
const port = 9700 + process.pid % 200;
const server = spawn('node', ['tools/serve.js'], { env: { ...process.env, PORT: port } });
await new Promise(resolve => server.stdout.once('data', resolve));
try {
  const browser = await chromium.launch(existsSync('/usr/bin/chromium') && !existsSync(chromium.executablePath()) ? { executablePath: '/usr/bin/chromium' } : {});
  try {
    for (const [width, height] of [[390, 844], [375, 667]]) {
      const dir = out + '/' + width + 'x' + height;
      mkdirSync(dir, { recursive: true });
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto('http://localhost:' + port);
      for (const [key, { S, screen }] of [...pages].sort()) {
        await page.evaluate(S => localStorage.setItem('receipts-belt-1', JSON.stringify(S)), S);
        await page.reload();
        await page.evaluate(async ({ stage, screen, key }) => {
          const { load } = await import('/solo/game.js');
          const { go, home, view } = await import('/screens/play.js');
          const { open } = await import('/screens/back.js');
          const { place } = await import('/screens/ui.js');
          if (load().stage !== stage) throw Error(key + ' changed stage');
          home();
          view.out = load().show;
          view.seen = 0;
          go();
          if (screen === 'cover' || screen === 'stay') {
            const timeout = window.setTimeout.bind(window);
            window.setTimeout = (fn, ms, ...args) => timeout(fn,
              ms >= 500 && document.querySelector('#call').textContent === 'Two' ? 30000 : ms, ...args);
            document.querySelector(`[data-a="l"][data-v="${screen}"]`).click();
            for (let i = 0; i < 30 && document.body.dataset.place !== 'threecount'; i++) {
              await new Promise(r => setTimeout(r, 45));
              if (document.body.dataset.place !== 'threecount') dispatchEvent(new Event('pointerdown'));
            }
            if (document.querySelector('#call').textContent !== 'Two') throw Error(key + ' never showed two');
          } else if (screen) open(screen);
          if (key === 'art-lights' || key === 'art-chair') {
            if (['lights', 'chair'].includes(document.body.dataset.place)) throw Error(key + ' appeared before the verdict');
            document.querySelector('#pane .later .wide').scrollIntoView({ block: 'center' });
            for (let i = 0; i < 20 && !['lights', 'chair'].includes(document.body.dataset.place); i++)
              await new Promise(r => setTimeout(r, 50));
          }
          await place(document.body.dataset.place);
          if (key.startsWith('art-')) {
            const asset = key.slice(4).replace(/^threecount-(?:win|lose)$|^fair-.*$/, found => found.split('-')[0]);
            if (!document.querySelector('#plate .on').style.backgroundImage.includes('/' + asset + '.jpg'))
              throw Error(key + ' did not show ' + asset);
          }
          await document.fonts.ready;
          const pane = document.querySelector('#pane');
          if (/undefined|NaN|\[object|[{}]/.test(pane.innerText)) throw Error(key + ' has broken copy: ' + pane.innerText);
          if (pane.scrollWidth > pane.clientWidth) throw Error(key + ' overflows');
          for (const button of pane.querySelectorAll('button')) {
            if (button.offsetHeight < 43) throw Error(key + ' has a small button');
            button.scrollIntoView({ block: 'center' });
            const r = button.getBoundingClientRect();
            if (r.top < pane.getBoundingClientRect().top - 1 || r.bottom > innerHeight + 1) throw Error(key + ' has a clipped button');
          }
          if (key !== 'art-chair' && key !== 'art-lights') pane.scrollTop = 0;
        }, { stage: S.stage, screen, key });
        await page.screenshot({ path: dir + '/' + key + '.png' });
        if (await page.locator('#pane').evaluate(pane => {
          if (pane.scrollHeight - pane.clientHeight < 3) return false;
          pane.scrollTop = pane.scrollHeight;
          return true;
        })) await page.screenshot({ path: dir + '/' + key + '-bottom.png' });
      }
      assert.deepEqual(errors, []);
      console.log(pages.size, 'page states reloaded at', width, height);
      await page.close();
    }
  } finally { await browser.close(); }
} finally { server.kill(); }
