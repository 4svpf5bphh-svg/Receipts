// Inspect the actual DOM. Use "wild [folder]" to capture both phone sizes.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { before } from '../story/officeCost.js';
import { play } from './bots.js';
import { act, newGame } from '../rules/flow.js';
import { BURNOUT, CAGE, JULY } from '../rules/table.js';
import { roll } from '../rules/dice.js';
import { helpOn, homeWords } from '../story/car-help.js';
import { openNight } from '../rules/night.js';
import { oweFavour } from '../rules/state.js';
import { wildScreens } from './wild-screens.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const [width = 390, height = 844, dir = '', subset = ''] = process.argv.slice(2);
if (width === 'wild') {
  const folder = process.argv[3] || '.check-wild-pages';
  let failed = false;
  for (const [w, h] of [[390, 844], [375, 667]]) {
    const result = spawnSync(process.execPath, [import.meta.filename, w, h, join(folder, `${w}x${h}`), 'wild'], { stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) failed = true;
  }
  process.exit(Number(failed));
}
const states = new Map();
const changed = new Map();
const saveChanged = (key, S) => { if (!changed.has(key)) changed.set(key, JSON.stringify(S)); };
const wild = subset.startsWith('wild');
if (wild) wildScreens(saveChanged);
const tired = newGame({ seed: 7, burden: 'business' });
tired.people.you.burn = BURNOUT.frayed.at;
saveChanged('burnout-frayed', tired);
saveChanged('burnout-help', tired);
tired.people.you.burn = BURNOUT.careless.at;
saveChanged('burnout-careless', tired);
tired.stage = 'night';
tired.people.you.burn = BURNOUT.careless.at - 1;
openNight(tired);
saveChanged('burnout-sleep', tired);
const leader = newGame({ seed: 7 });
leader.show = 8;
leader.stage = 'back';
leader.race = { leader: 'you', live: ['you', 'dutch'], hot: [] };
leader.like.dutch.you = 4;
leader.time = 3;
oweFavour(leader, 'dutch', 'you', 'lent');
saveChanged('favours-business', leader);
saveChanged('favours-money', leader);
while (roll({ rng: leader.rng }) < 0.5) leader.rng++;
act(leader, { do: 'talk', who: 'dutch', k: 'lie' });
saveChanged('favours-no', leader);
act(leader, { do: 'ok' });
saveChanged('favours-tried', leader);

for (let seed = 1; seed <= 24; seed++) {
  const S = play(seed,seed % 2 || seed === 4 ? 'climber' : 'random',{shows:24,partner:seed % 3 ? "loyal" : "turn",each(q){
    let key = q.stage;
    if (q.said) return;
    if (q.stage === 'town' && q.show === CAGE.posted) saveChanged('cage-poster', q);
    if (q.stage === 'back' && [CAGE.posted, CAGE.posted + 1].includes(q.show)) saveChanged('cage-board' + q.show, q);
    if (q.stage === 'eve' && [CAGE.posted + 1, CAGE.last].includes(q.show)) saveChanged('cage-road' + q.show, q);
    if (q.stage === 'town' && q.show === JULY.announce) saveChanged('july-contract', q);
    if (q.stage === 'town' && q.show === JULY.qualifier) saveChanged(q.card.bouts.some(b => b.qualifier && [b.a,b.b].includes('you')) ? 'july-own' : 'july-poster', q);
    if (q.stage === 'back' && q.show === JULY.qualifier - 1) saveChanged('july-board-preview', q);
    if (q.stage === 'back' && q.show === JULY.qualifier) saveChanged('july-board-bout', q);
    if (q.stage === 'eve' && q.show === JULY.qualifier) saveChanged('july-road', q);
    if (q.stage === 'eve' && q.show === JULY.last) saveChanged('july-last-road', q);
    if (q.stage === 'after' && q.show === JULY.qualifier) saveChanged('july-result', q);
    if (q.stage === 'after') for (const kind of ['cash', 'body']) if (helpOn(q, kind)) saveChanged('partner-' + kind, q);
    if (q.stage === 'eve' && helpOn(q, 'office')?.road) saveChanged('partner-office', q);
    if (q.stage === 'car' && q.car === 'box' && homeWords(q, q.trips.at(-1))) saveChanged('partner-home', q);
    if (q.stage === 'memories' && q.trips?.some(t => t.help?.length)) saveChanged('partner-memory', q);
    if (['notice','request'].includes(key)) key+=q.burden;
    else if (q.stage === 'parting') key += q.trips.at(-1).broken ? 'Fallow' : 'office';
    else if (q.stage === 'car') key += q.car + (q.stopped?.owner === 'you') + (q.trips?.at(-1)?.rides || 0);
    else if (q.stage === 'back' && !states.has('board' + q.show)) key = 'board' + q.show;
    else if (q.stage === 'after' && q.results.some(r => r.show === q.show && r.hall?.you)) key += q.show;
    else if (q.stage === 'town') key += q.show + (q.champ === 'you' ? 'holder' : 'other');
    else if (q.stage === 'receipt') key += q.returning.where + (q.returning.by === 'you');
    else if (q.year) key += q.year.offer === 'you';
    else if (q.stage === 'match' && q.match.phase === 'under') key += (q.match.kind || 'singles') + !!q.match.enforcer;
    else if (['back','after','night','eve','doctor','approach','missed','royal','shirt','bill','court','funeral','match','home','aim','end'].includes(key)) return;
    if (!states.has(key)) states.set(key,JSON.stringify(q));
  }});
  states.set('end' + seed, JSON.stringify(S));
}
play(3, 'climber', { shows: 24, partner: 'loyal', each(q) {
  if (q.stage === 'after' && helpOn(q, 'cash')) saveChanged('partner-cash', q);
} });
for (let seed=1; seed<=100 && !(states.has('fight') && states.has('chair')); seed++) {
  play(seed,'climber',{shows:24,chair:true,each(q) {
    if (q.stage !== 'match' || q.match.phase !== 'under' || !q.match.title) return;
    const text = before(q);
    const way = text.includes('I’ve seen the chair') ? 'fight' : text.includes('I’ve had the fight') ? 'chair' : '';
    if (way && !states.has(way)) states.set(way,JSON.stringify(q));
  }});
}
for (let seed=25; seed<=300 && !states.has('partingFallow'); seed++) {
  play(seed,'climber',{shows:24,partner:'loyal',each(q) {
    if (q.stage === 'parting' && !q.said && q.trips.at(-1).broken && !states.has('partingFallow')) states.set('partingFallow',JSON.stringify(q));
  }});
}
for (const k of ['fight','chair','partingoffice','partingFallow']) assert.ok(states.has(k),k);
if (dir) mkdirSync(dir, { recursive: true });
const port = 9000 + process.pid % 900;
const server = spawn('node',['tools/serve.js'],{env:{...process.env,PORT:port}});
await new Promise(r=>server.stdout.once('data',r));
let browser;
try {
  browser = await chromium.launch(existsSync('/usr/bin/chromium') && !existsSync(chromium.executablePath()) ? {executablePath:'/usr/bin/chromium'} : {});
  const page = await browser.newPage({viewport:{width:+width,height:+height},reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  if (wild) page.on('response', r => { if (r.status() >= 400) errors.push(`Missing ${r.url()}`); });
  await page.goto('http://localhost:'+port+'/');
  await page.evaluate(() => document.fonts.ready);
  const selected = subset ? [...changed].filter(([key]) => subset.split(',').some(prefix => key.startsWith(prefix))) : [...states, ...changed];
  assert.ok(selected.length, 'No pages selected');
  for (const [key,text] of selected) {
    const problems = await page.evaluate(async ({text,key}) => {
      const { G } = await import('/solo/game.js');
      const { go, home, view } = await import('/screens/play.js');
      G.S = JSON.parse(text);
      home();
      view.seen = 0;
      await go();
      if (key.startsWith('board') || key.startsWith('july-board-') || key.startsWith('cage-board')) {
        const { board } = await import('/screens/rooms.js');
        board(G.S);
      }
      if (key.startsWith('favours-') && key !== 'favours-no') {
        const { open } = await import('/screens/back.js');
        open('group', { who: 'dutch', group: key.endsWith('money') ? 'money' : 'business' });
      }
      if (['burnout-frayed', 'burnout-careless'].includes(key)) {
        const { you } = await import('/screens/you.js');
        you();
      }
      if (key === 'burnout-help') {
        const { title } = await import('/screens/start.js');
        title();
        document.querySelector('#pane [data-a=in]')?.click();
        await new Promise(r => setTimeout(r, 0));
        document.querySelector('#pane [data-a=how]').click();
        await new Promise(r => setTimeout(r, 0));
        [...document.querySelectorAll('#pane p')].find(e => e.textContent.startsWith('Burnout.')).scrollIntoView({ block: 'center' });
      }
      const pane = document.querySelector('#pane'), issues = [];
      if (key.startsWith('favours-')) {
        const main = pane.querySelector(key === 'favours-no' ? '.tk' : '.row:not(:disabled)');
        if (main && main.getBoundingClientRect().bottom > innerHeight) issues.push('main button below the screen');
        if (key === 'favours-business' && (!pane.querySelector('.goal') || pane.querySelectorAll('.list button').length !== 3 || pane.querySelector('.list button:last-child').getBoundingClientRect().bottom > innerHeight)) issues.push('advice or buttons missing');
        if (key === 'favours-tried' && !pane.querySelector('[data-v=lie]')?.disabled) issues.push('repeat allowed');
      }
      if (key.startsWith('burnout-')) {
        const label = key === 'burnout-frayed' ? 'Frayed' : key === 'burnout-careless' ? 'Careless' : '';
        if (label && (!pane.innerText.includes(label) || !document.querySelector(`#top .${label.toLowerCase()}`))) issues.push('burnout label or colour');
        if (key === 'burnout-help' && (!pane.innerText.includes('At 50') || !pane.innerText.includes('At 70'))) issues.push('burnout help');
        if (key === 'burnout-sleep' && !pane.innerText.includes('You’d wake up careless.')) issues.push('missing sleep forecast');
        const main = pane.querySelector(label ? '.link' : key === 'burnout-help' ? '.tk' : '.row:not(:disabled)');
        if (!main || main.getBoundingClientRect().bottom > innerHeight) issues.push('main button below the screen');
      }
      if (key.startsWith('partner-') || key.startsWith('july-') || key.startsWith('cage-')) {
        const main = pane.querySelector((key.startsWith('july-board-') || key.startsWith('cage-board')) ? '.link' : '.tk:not(:disabled)');
        if (!main || main.getBoundingClientRect().bottom > innerHeight) issues.push('main button below the screen');
      }
      if (key.startsWith('board') && (pane.innerText.match(/start louder|go by last time/g) || []).length !== 6) issues.push('tour');
      if (/undefined|NaN|\[object|[{}]/.test(pane.innerText)) issues.push('words');
      if (key.startsWith('wild-')) {
        const words = [...pane.querySelectorAll('.say, .receipt p')];
        if (words.some(p => /^(?:[“"‘]\s*)?[a-z]/.test(p.innerText.trim()))) issues.push('sentence casing');
        for (const b of pane.querySelectorAll('button')) {
          b.scrollIntoView({ block: 'center' });
          const { top, bottom } = b.getBoundingClientRect();
          if (top < pane.getBoundingClientRect().top - 1 || bottom > innerHeight + 1) issues.push('clipped ' + b.innerText);
        }
        pane.scrollTop = 0;
      }
      if (pane.scrollWidth > pane.clientWidth) issues.push('wide');
      if (pane.querySelectorAll('.tags>p').length > 4) issues.push('notes');
      for (const btn of pane.querySelectorAll('button')) if (btn.getBoundingClientRect().height < 43) issues.push(btn.outerHTML.slice(0,90));
      const rect = e => e.getBoundingClientRect();
      for (const b of pane.querySelectorAll('.poster .belt')) {
        for (const n of pane.querySelectorAll('.poster b,.poster .stamp,.poster .under,.poster .kind')) {
          const x = rect(b), y = rect(n);
          if (x.right > y.left && y.right > x.left && x.bottom > y.top && y.bottom > x.top) issues.push('banner over ' + n.innerText);
        }
      }
      if (G.S.stage === 'year') {
        const squares = () => [...pane.querySelectorAll('.dates button')];
        if (squares().length !== 24) issues.push('strip');
        const { strip } = await import('/rules/history.js');
        const { WHO } = await import('/story/people.js');
        const { nightText } = await import('/story/memories.js');
        for (const [i, date] of strip(G.S).entries()) {
          const b = squares()[i], name = date.who ? WHO[date.who].full : 'Vacant';
          if (b.getAttribute('aria-label') !== 'Show '+date.show+', '+name) issues.push('name');
          if (date.who && !b.querySelector('.tiny')) issues.push('face');
          b.click(); await Promise.resolve();
          if (squares()[i].getAttribute('aria-pressed') !== 'true' ||
              !pane.textContent.includes(nightText(G.S,date))) issues.push('night '+date.show);
        }
      }
      if (G.S.stage === 'homecoming' && [...pane.querySelectorAll('.goal b')].some(h=>/^[a-z]/.test(h.innerText))) issues.push('tour name');
      if (['fight','chair'].includes(key) && !pane.innerText.includes('another 20 Office')) issues.push('warning');
      if (key.startsWith('parting') && G.S.trips.at(-1).lift && pane.querySelectorAll('.face').length < 2) issues.push('lift');
      return issues.map(e => key + ' ' + e);
    }, {text,key});
    errors.push(...problems);
    if (dir && changed.has(key)) {
      if (wild) {
        await page.evaluate(async () => {
          const { place } = await import('/screens/ui.js');
          await place(document.body.dataset.place);
          await document.fonts.ready;
        });
      } else {
        await page.waitForTimeout(120);
      }
      await page.screenshot({ path: `${dir}/${key}.png` });
      if (wild && await page.locator('#pane').evaluate(pane => {
        if (pane.scrollHeight - pane.clientHeight <= 2) return false;
        pane.scrollTop = pane.scrollHeight;
        return true;
      })) {
        await page.screenshot({ path: `${dir}/${key}-bottom.png` });
      }
    }
  }
  for (let show=1; show<=24; show++) {
    assert.ok(states.has('town'+show+'holder') || states.has('town'+show+'other'));
    assert.ok(states.has('board'+show));
  }
  console.log(selected.length, 'pages', wild ? `at ${width}×${height}` : selected.map(([key]) => key).filter(k=>!k.startsWith('town')).join(' '));
  assert.deepEqual(errors,[]);
} finally { await browser?.close(); server.kill(); }
