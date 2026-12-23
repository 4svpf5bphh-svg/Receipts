import { readProgramme } from './programme.js';
// Start tools/serve.js first. Playwright is a test runner supplied by the host.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { missedPayment } from './debt-route.js';
import { routes } from './routes.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir = process.argv[2],
  url = process.env.URL || 'http://127.0.0.1:8000';
if (dir) mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
});
const saved = new Set(),
  errors = [],
  visited = new Set();
let steps = 0,
  max = 0;
const cases = routes();
assert.equal(Object.keys(cases).length, 4);
console.log(cases);

function inspect() {
  const pane = document.querySelector('#pane'),
    screen = document.body.dataset.screen;
  const buttons = [...pane.querySelectorAll('button:not([disabled])')];
  if (!buttons.length) return null;
  const range = document.createRange();
  range.setStart(pane, 0);
  range.setEndBefore(buttons[0]);
  const walk = document.createTreeWalker(range.cloneContents(), NodeFilter.SHOW_TEXT);
  let words = 0;
  while (walk.nextNode())
    words += walk.currentNode.textContent
      .trim()
      .split(/\s+/)
      .filter((x) => /[A-Za-z0-9]/.test(x)).length;
  const problems = [];
  for (const el of [pane, ...pane.querySelectorAll('*')]) {
    const box = el.getBoundingClientRect();
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) problems.push('overflow ' + el.className);
    if (box.left < -1 || box.right > innerWidth + 1) problems.push('outside ' + el.className);
    if (parseFloat(getComputedStyle(el).fontSize) < 12.5) problems.push('small text ' + el.className);
  }
  for (const b of document.querySelectorAll('button')) {
    if (!b.getClientRects().length) continue;
    const box = b.getBoundingClientRect();
    if (box.width < 44 || box.height < 44) problems.push('small target ' + b.outerHTML);
    if (b.scrollHeight > b.clientHeight + 1) problems.push('clipped ' + b.outerHTML);
  }
  if (document.documentElement.scrollWidth > innerWidth) problems.push('page width');
  return {
    screen,
    words,
    problems,
    text: pane.innerText,
    outcome: document.body.dataset.outcome,
    buttons: buttons.map((x) => ({
      a: x.dataset.a,
      v: x.dataset.v,
      t: x.innerText,
      pressed: x.getAttribute('aria-pressed')
    }))
  };
}
async function run([goal, { seed, ring, day }]) {
  const p = await browser.newPage({
    viewport: { width: 390, height: 664 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce'
  });
  p.on('pageerror', (e) => {
    errors.push(e.stack);
    console.error(e.stack);
  });
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  p.setDefaultTimeout(20000);
  await p.goto(url + '/?season=' + seed);
  await p.evaluate(() => document.fonts.ready);
  let viewed = false,
    met = false,
    result = false,
    reloaded = false,
    panels = ['help', 'trouble', 'restart', 'board', 'tin', 'keys', 'belt', 'over', 'word', 'office', 'cash', 'arrears', 'body'],
    asked = false,
    returned = false,
    checkedProfiles = false, checkedCar = false,
    time = 0;
  let last = '',
    repeat = 0;
  for (let count = 0; count < 500; count++) {
    await p.waitForSelector('#pane button', { state: 'attached' });
    const state = await p.evaluate(inspect);
    if (!state) continue;
    const { screen: s, text, words, buttons: bs, problems, outcome } = state;
    if (last === s + text) {
      if (++repeat > 4) throw Error('stalled ' + s + ' ' + text);
    } else repeat = 0;
    last = s + text;
    if (process.env.TRACE) console.log(goal, count, s, text.replaceAll('\n', ' '));
    visited.add(s);
    steps++;
    if (s !== 'end' && s !== 'lesson') max = Math.max(words, max);
    if (words > (s === 'lesson' ? 80 : s === 'end' ? 90 : 40)) problems.push(words + ' words');
    if (/undefined|NaN|\{|\[object|null/.test(text)) problems.push('unfilled text');
    if (problems.length) console.error('problem', s, problems, text.slice(0, 70));
    if (problems.length) errors.push([goal, s, problems, text.slice(0, 100)]);
    const has = (a) => bs.some((b) => b.a === a);
    const find = (a, v) => bs.findIndex((b) => b.a === a && (v === undefined || b.v === v));
    async function photo(k) {
      if (!dir || saved.has(k)) return;
      if (
        [
          'first',
          'room',
          'aim',
          'face',
          'card',
          'finish',
          'show',
          'lesson',
          'shake',
          'paper',
          'car',
          'garage',
          'night',
          'last',
          'why',
          'detail',
          'wall'
        ].includes(k) &&
        goal !== 'quiet'
      )
        return;
      saved.add(k);
      await p.waitForTimeout(200);
      await p.screenshot({ path: dir + '/' + k + '.jpg', quality: 92 });
    }
    let i = 0;
    if (['lesson', 'aim', 'register'].includes(s) || (s === 'night' && has('office'))) await photo(s);
    if (['route', 'dip'].includes(s)) await photo(s);
    if (s === 'room' && !has('ring') && text.includes('What went wrong') && !text.includes('Nothing yet.')) await photo('trouble');
    if (s === 'show' && text.includes('shirt')) await photo('show');
    if (s === 'room' && text.includes('How it works') && !has('ring')) await photo('help');
    if (s === 'room' && text.includes('Leave this season?')) await photo('restart');
    if (s === 'room' && text.includes('Your car holds')) await photo('load');
    if (s === 'room' && text.includes('On the wall')) await photo('board');
    if (s === 'room' && text.includes('Shaken on')) await photo('shake');
    if (s === 'talk' && !has('shake')) await photo('ask');
    if (s === 'card' && text.includes('The finish')) await photo('finish');
    if (goal === 'quiet' && ((s === 'talk' && has('profile') && !asked && !returned) ||
      (s === 'room' && has('programme') && text.startsWith('Night 3 ') && !checkedProfiles))) {
      if (s === 'room') checkedProfiles = true;
      await readProgramme(p, inspect, photo, text, s === 'room');
    }
    if (goal === 'quiet' && s === 'show' && /Silk kicks out|Silk covers you|Three. Silk wins/.test(text))
      await photo(text.includes('kicks') ? 'kickout' : text.includes('covers') ? 'cover' : 'pin');
    if (s === 'room') {
      if (has('ring')) assert.ok(await p.locator('.crew').first().evaluate(el => el.getBoundingClientRect().bottom <= innerHeight),text);
      if (has('ring')) {
        if (!met) {
          await photo('first');
          i = find('meet', 'vic');
          met = true;
        } else if (goal === 'quiet' && !returned) {
          i = find('meet', 'vic');
          returned = true;
        } else if (goal === 'quiet' && !checkedCar && has('car')) {
          i = find('car');
          checkedCar = true;
        } else if (goal === 'quiet' && panels.length) {
          i = find('panel', panels.shift());
        } else {
          if (/Night [4-9] of/.test(text)) {
            if (!saved.has('room')) {
              await p.waitForTimeout(740);
              await photo('room');
            }
          }
          if (goal === 'quiet' && !viewed && /Night [4-9] of/.test(text)) {
            const crew = p.locator('.crew').first();
            await crew.evaluate((el) => el.scrollIntoView({ block: 'center' }));
            await photo('six');
            viewed = true;
            i = find('panel', 'trouble');
          } else i = find('ring');
        }
      } else i = find('close');
    } else if (s === 'talk') {
      if (has('shake')) {
        await photo('face');
        if (goal === 'quiet' && !returned) i = find('leave');
        else if (goal === 'quiet' && !asked) {
          i = find('ask');
          asked = true;
        } else i = find('shake');
      } else i = find('pick');
    } else if (s === 'card') {
      if (text.includes('Your neck')) await photo('card');
      if (text.includes('Their neck') && !reloaded && goal === 'quiet') {
        await p.reload();
        await p.waitForSelector('#pane button');
        assert.equal(await p.innerText('#pane'), text);
        reloaded = true;
      }
      i = has('seal') ? find('seal') : text.includes('Your neck') ? bs.findLastIndex((x) => x.a === 'pick') : find('pick');
    } else if (s === 'night')
      i = find('pack', 'true') >= 0 && bs[find('pack', 'true')].pressed !== 'true' ? find('pack', 'true') : find('seal');
    else if (s === 'road' && has('stop')) {
      if (text.includes('Enough')) await photo('car');
      i = find('stop');
    } else if (s === 'ring') {
      if (has('ring')) await photo('garage');
      if (has('bank') && has('sit') && has('ring')) await photo('four');
      i = find(ring && has('ring') ? 'ring' : 'wait');
    } else if (s === 'outside') {
      if (outcome === goal) {
        result = true;
        if (goal === 'left' || goal === 'engaged') assert.ok(Date.now() - time >= (goal === 'left' ? 3000 : 2000));
        await photo(goal);
      }
    } else if (s === 'approach') {
      await photo('paper');
      if (/pinned a note[^\n]*promised to/.test(text)) {
        await p
          .getByText(/pinned a note.*promised to/)
          .first()
          .evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await photo('wall');
      }
    } else if (s === 'debt') i = find('hammer');
    else if (s === 'end') {
      if (!has('back')) {
        await photo('last');
        const savedDay = await p.evaluate(
          () => JSON.parse(localStorage.getItem('receipts-call-2')).answers.filter((x) => x[0] === 'card').length
        );
        assert.equal(savedDay, day);
      }
      if (text.includes('Why it ended this way') && has('back')) await photo('why');
      if (text.includes('How close it came') && has('back') && !text.includes('Why it ended') && goal === 'quiet')
        await photo('close');
      if (goal === 'quiet' && has('back')) {
        const title = await p.locator('#pane h2').first().innerText();
        if (['Vic', 'Ox', 'Colt', 'Birdie', 'Silk', 'El Presidente', 'What mattered'].includes(title))
          await photo(title.toLowerCase().replace('what ', '').replace('el ', ''));
      }
      if (has('again') && !text.includes('Every night, one by one')) await photo('detail');
      if (has('again') && !has('next')) {
        assert.ok(result, goal + ' was not seen');
        console.log(goal, 'through night', day, 'in', count, 'taps');
        await p.locator('[data-a=again]').tap();
        await p.waitForSelector('[data-a=burden]');
        await p.close();
        return;
      }
      i = find('next');
    }
    assert.ok(i >= 0, JSON.stringify(state));
    const pos = await p.evaluate((i) => {
      const b = document.querySelectorAll('#pane button:not([disabled])')[i];
      b.scrollIntoView({ block: 'nearest' });
      const rect = b.getBoundingClientRect(),
        x = rect.x + rect.width / 2,
        y = rect.y + rect.height / 2;
      if (document.elementFromPoint(x, y)?.closest('button') !== b) throw Error('covered ' + b.outerHTML);
      return { x, y };
    }, i);
    time = Date.now();
    await p.touchscreen.tap(pos.x, pos.y);
  }
  throw Error('stuck ' + goal + ' ' + (await p.innerText('#pane')));
}
try {
  await Promise.all(Object.entries(cases).map(run));
  console.log(steps, 'checks. Maximum before first button', max, 'words.', [...visited]);
  assert.deepEqual(errors.slice(0, 10), []);
  await missedPayment(browser, url, inspect, dir);
} finally {
  await browser.close();
}
