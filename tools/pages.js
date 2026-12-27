// Inspect the actual DOM without writing pictures.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { before } from '../story/officeCost.js';
import { play } from './bots.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const states = new Map();
for (let seed = 1; seed <= 24; seed++) {
  const S = play(seed,seed % 2 || seed === 4 ? 'climber' : 'random',{shows:24,partner:seed % 3 ? "loyal" : "turn",each(q){
    let key = q.stage;
    if (q.said) return;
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
const port = 9000 + process.pid % 900;
const server = spawn('node',['tools/serve.js'],{env:{...process.env,PORT:port}});
await new Promise(r=>server.stdout.once('data',r));
let browser;
try {
  browser = await chromium.launch(existsSync('/usr/bin/chromium') && !existsSync(chromium.executablePath()) ? {executablePath:'/usr/bin/chromium'} : {});
  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:'+port+'/');
  await page.evaluate(() => document.fonts.ready);
  for (const [key,text] of states) {
    const problems = await page.evaluate(async ({text,key}) => {
      const { G } = await import('/solo/game.js');
      const { go, home, view } = await import('/screens/play.js');
      G.S = JSON.parse(text);
      home();
      view.seen = 0;
      await go();
      if (key.startsWith('board')) {
        const { board } = await import('/screens/rooms.js');
        board(G.S);
      }
      const pane = document.querySelector('#pane'), issues = [];
      if (key.startsWith('board') && (pane.innerText.match(/start louder|go by last time/g) || []).length !== 6) issues.push('tour');
      if (/undefined|NaN|\[object|[{}]/.test(pane.innerText)) issues.push('words');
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
  }
  for (let show=1; show<=24; show++) {
    assert.ok(states.has('town'+show+'holder') || states.has('town'+show+'other'));
    assert.ok(states.has('board'+show));
  }
  console.log(states.size, 'pages', [...states.keys()].filter(k=>!k.startsWith('town')).join(' '));
  assert.deepEqual(errors,[]);
} finally { await browser?.close(); server.kill(); }
