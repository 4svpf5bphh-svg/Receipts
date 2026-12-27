// Inspect the actual DOM without writing pictures.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { play } from './bots.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const states = new Map();
for (let seed = 1; seed <= 12; seed++) {
  const S = play(seed,seed % 2 ? 'climber' : 'random',{shows:24,partner:seed % 3 ? "loyal" : "turn",each(q){
    let key = q.stage;
    if (q.said) return;
    if (['notice','request'].includes(key)) key+=q.burden;
    else if (q.stage === 'car') key += q.car + (q.stopped?.owner === 'you') + (q.trips?.at(-1)?.rides || 0);
    else if (q.stage === 'back' && !states.has('board' + q.show)) key = 'board' + q.show;
    else if (q.stage === 'after' && q.results.some(r => r.show === q.show && r.hall?.you)) key += q.show;
    else if (q.stage === 'town') key += q.show + (q.champ === 'you' ? 'holder' : 'other');
    else if (q.stage === 'receipt') key += q.returning.where + (q.returning.by === 'you');
    else if (q.year) key += q.year.offer === 'you';
    else if (q.stage === 'match' && q.match.phase === 'under') key += q.match.kind + !!q.match.enforcer;
    else if (['back','after','night','eve','doctor','approach','missed','royal','shirt','bill','court','funeral','match','home','aim','end'].includes(key)) return;
    if (!states.has(key)) states.set(key,JSON.stringify(q));
  }});
  states.set('end' + seed, JSON.stringify(S));
}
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
      if (G.S.stage === 'year' && pane.querySelectorAll('.dates button').length !== 24) issues.push('strip');
      return issues.map(e => key + ' ' + e);
    }, {text,key});
    errors.push(...problems);
  }
  console.log(states.size, 'pages', [...states.keys()].filter(k=>!k.startsWith('town')));
  assert.deepEqual(errors,[]);
} finally { await browser?.close(); server.kill(); }
