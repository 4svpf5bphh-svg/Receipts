import { hearings, snapshots } from './hearings.js';
import { preview } from './preview.js';
import { silk } from './silk.js';
import { inspect } from './inspect.js';
import { slips } from './slips.js';
import { branches, goAgain, swapNotes } from './branches.js';
let viewport;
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
// What gets tapped between the shows. routes.js gives the same answers.
const between = { mic: ['sell'], trouble: ['on', 'all'], boot: ['on', 'say'], rib: ['pass'], fire: ['on', 'bring'], scene: ['on', 'reply'], bar: ['on', 'show'], home: ['on', 'say'], names: ['on', 'who'] };
const saved = new Set(),
  errors = [],
  visited = new Set();
let steps = 0,
  max = 0;
const cases = routes(),
  saves = snapshots();
assert.equal(Object.keys(cases).length, 4);
console.log(cases);

async function run([goal, { seed, ring, day }]) {
  const p = await browser.newPage({
    viewport,
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce'
  });
  p.on('pageerror', (e) => {
    errors.push(e.stack);
    console.error(e.stack);
  });
  p.on('console', (m) => {
    if (m.type() === 'error') {
      console.error(goal, m.text());
      errors.push(m.text());
    }
  });
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  p.setDefaultTimeout(45000);
  await p.goto(url + '/?season=' + seed);
  await p.evaluate(() => document.fonts.ready);
  let viewed = false,
    met = false,
    result = false,
    reloaded = false,
    asked = false,
    returned = false,
    checkedProfiles = false,
    checkedCar = false,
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
    if (s !== 'end' && s !== 'lesson' && s !== 'hearing') max = Math.max(words, max);
    if (words > (s === 'lesson' ? 80 : s === 'end' ? 90 : s === 'hearing' ? 60 : 40)) problems.push(words + ' words');
    if (/undefined|NaN|\{|\[object|null/.test(text)) problems.push('unfilled text');
    if (problems.length) console.error('problem', s, problems, text.slice(0, 70));
    if (problems.length) errors.push([goal, s, problems, text.slice(0, 100)]);
    const has = (a) => bs.some((b) => b.a === a);
    const find = (a, v) => bs.findIndex((b) => b.a === a && (v === undefined || b.v === v));
    async function photo(k) {
      if (!dir || saved.has(k)) return;
      if (
        goal !== 'quiet' &&
        !k.startsWith('court') &&
        k !== 'pins' &&
        k !== 'route' &&
        !['gone', 'bank', 'engaged', 'left', 'national', 'numbers', 'garage'].includes(k)
      )
        return;
      saved.add(k);
      await p.waitForTimeout(200);
      await p.screenshot({ path: dir + '/' + k + '.jpg', quality: 92 });
    }
    let i = 0;

    if (['start', 'aim', 'register', 'route', 'dip'].includes(s)) await photo(has('finish') ? 'moves' : s);
    if (['aim', 'start', 'register'].includes(s)) i = bs.findIndex((x) => ['pick', 'finish', 'burden', 'moves'].includes(x.a));
    else if (s === 'lesson') {
      await photo(has('need') ? 'lesson' : 'need');
      i = find(has('need') ? 'need' : 'room');
    } else if (s === 'room') {
      if (has('ring')) {
        if (text.includes('in court.')) await photo('court-room');
        if (!met) {
          await photo('first');
          i = find('meet', 'vic');
          met = true;
        } else if (goal === 'quiet' && !returned) {
          i = find('meet', 'vic');
          returned = true;
        } else {
          if (goal === 'quiet' && text.startsWith('Night 3 ') && !checkedProfiles) {
            checkedProfiles = true;
            await photo('room');
            await readProgramme(p, inspect, photo, text, true);
          }
          i = find('ring');
        }
      } else {
        await photo('shake');
        i = find('close');
      }
    } else if (s === 'talk') {
      if (has('profile')) {
        await photo('face');
        if (goal === 'quiet' && !returned) {
          await readProgramme(p, inspect, photo, text, false);
          i = find('leave');
        } else if (goal === 'quiet' && !asked) {
          i = find('ask');
          asked = true;
        } else i = find(has('hear') ? 'hear' : 'offer');
      } else if (has('ordinary')) {
        const agreement = bs.findIndex((b) => b.t.startsWith('Shake on it'));
        i = agreement >= 0 ? agreement : find('ordinary');
      } else if (has('shake')) {
        await photo('deal');
        i = find('shake');
      } else {
        await photo('ask');
        i = find('pick');
      }
    } else if (['silly', 'plea', 'folded', 'defend', 'testify', 'bench', 'hearing', 'sentence', 'hands'].includes(s)) {
      await photo('court-' + (s === 'hands' && text.includes(' of 4') ? 'item-' + text.match(/(\d) of 4/)[1] : s));
      i = bs.findIndex((b) => ['next', 'deny', 'silent', 'pass', 'task'].includes(b.a));
    } else if (s === 'card' && has('shut')) {
      await photo('court-vote');
      i = find('shut');
    } else if (s === 'card') {
      if (text.includes('What will you let')) await photo('card');
      if (text.includes('Their neck') && !reloaded && goal === 'quiet') {
        await p.reload();
        await p.waitForSelector('#pane button');
        assert.equal(await p.innerText('#pane'), text);
        reloaded = true;
      }
      i = has('seal') ? find('seal') : has('other') ? find('other') : text.includes('What will you let') ? bs.findLastIndex((x) => x.a === 'pick') : Math.max(find('pick'), find('take'));
    } else if (['officeList', 'slate'].includes(s)) {
      i = find('pass');
    } else if (s === 'officeRequest') {
      i = find('no');
    } else if (s === 'booking') {
      i = find('next');
    } else if (s === 'cupboard') {
      i = find('pass');
    } else if (s === 'purchase' || s === 'picture') {
      i = find('next');
    } else if (between[s]) {
      await photo(s + (has('on') ? '-after' : ''));
      i = find(between[s].find(has));
    } else if (s === 'night') {
      if (has('nominate')) await photo('court-name');
      const act = ['bed', 'look', 'keep', 'pack', 'vote', 'pass', 'seal'].find(has);
      if (
        goal === 'quiet' &&
        ((act === 'bed' && !viewed && text.includes('Share')) || (act === 'seal' && has('office') && !checkedCar))
      ) {
        await branches(p, inspect, photo, act);
        if (act === 'bed') viewed = true;
        else checkedCar = true;
      }
      if (act !== 'seal' || has('office')) await photo(act);
      i =
        act === 'pack'
          ? find('pack', 'true')
          : act === 'vote'
            ? bs.reduce(
                (best, b, j) =>
                  b.a === 'vote' && (best < 0 || parseInt(b.t.match(/(\d+) Word/)[1]) > parseInt(bs[best].t.match(/(\d+) Word/)[1]))
                    ? j
                    : best,
                -1
              )
            : find(act);
    } else if (s === 'road' && has('reply')) {
      i = find('reply');
    } else if (s === 'road' && has('stop')) {
      if (goal === 'quiet' && !saved.has('road-info') && dir) {
        await p.locator('[data-a=load]').tap();
        const info = await p.evaluate(inspect);
        assert.deepEqual(info.problems, []);
        await photo('road-info');
        await p.locator('[data-a=load]').tap();
      }
      if (text.includes('Enough')) await photo('car');
      i = find('stop');
    } else if (s === 'ring') {
      if (has('walk') && has('sit')) await branches(p, inspect, photo, 'walk');
      if (has('walk')) i = find(ring ? 'walk' : 'wait');
      else if (has('national')) i = find('national');
      else if (has('ring')) {
        await photo('national');
        i = find('ring');
      } else {
        await p.locator('[data-a=back]').tap();
        i = (await p.evaluate(inspect)).buttons.findIndex((b) => b.a === 'wait');
      }
    } else if (s === 'outside') {
      if (outcome === goal) {
        result = true;
        if (goal === 'left' || goal === 'engaged') assert.ok(Date.now() - time >= (goal === 'left' ? 3000 : 2000));
        await photo(goal);
      }
    } else if (s === 'approach') {
      if (has('swap') && bs.filter((x) => x.a === 'swap').length === 2) {
        await photo('pins');
        await swapNotes(p);
      }
      await photo(has('wake') ? 'wake' : has('room') ? 'paper' : 'wall');
      i = find(has('wake') ? 'wake' : has('room') ? 'room' : 'close');
    } else if (s === 'debt') i = find('hammer');
    else if (s === 'end') {
      if (text.startsWith('‹ Previous\nCourt')) await photo('court-end');
      if (!has('back')) {
        await photo('last');
        const savedDay = await p.evaluate(
          () => JSON.parse(localStorage.getItem('receipts-call-10')).answers.filter((x) => x[0] === 'card').length
        );
        assert.equal(savedDay, day);
      }
      if (text.includes('How close it came') && has('back') && goal === 'quiet')
        await photo('close');
      if (goal === 'quiet' && has('back')) {
        const title = await p.locator('#pane h2').first().innerText();
        if (['Vic', 'Ox', 'Colt', 'Birdie', 'Silk', 'El Presidente', 'What mattered'].includes(title))
          await photo(title.toLowerCase().replace('what ', '').replace('el ', ''));
      }
      if (has('leave') && !text.includes('Every night, one by one')) await photo('detail');
      if (has('leave') && !has('next')) {
        assert.ok(result, goal + ' was not seen');
        console.log(goal, 'through night', day, 'in', count, 'taps');
        await goAgain(p, photo);
        await p.waitForSelector('[data-a=burden]');
        await p.close();
        return;
      }
      i = find('next');
    }
    if (s === 'show' && /Silk kicks out|Silk covers you|Three. Silk wins/.test(text))
      await photo(text.includes('kicks') ? 'kickout' : text.includes('covers') ? 'cover' : 'pin');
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
  for (viewport of [
    { width: 390, height: 664 },
    { width: 420, height: 790 }
  ].filter(({ width }) => !process.env.RECEIPTS_TOUCH_WIDTH || width === Number(process.env.RECEIPTS_TOUCH_WIDTH))) {
    await slips(browser, url, viewport, dir);
    await preview(browser, url, viewport, inspect, dir);
    await silk(browser, url, viewport, inspect, dir);
    await Promise.all(Object.entries(cases).map(run));
    await missedPayment(browser, url, inspect, dir, viewport);
    await hearings(browser, url, viewport, inspect, dir, saves);
  }
  console.log(steps, 'checks. Maximum before first button', max, 'words.', [...visited]);
  assert.deepEqual(errors.slice(0, 10), []);
} finally {
  await browser.close();
}
