// Exercise the controls that a player who always takes the first deal never sees.
import assert from 'node:assert/strict';

export async function missedPayment(browser, url, inspect, dir, viewport) {
  const p = await browser.newPage({
    viewport,
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce'
  });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  p.setDefaultTimeout(12000);
  await p.goto(url + '/?season=2');
  await p.locator('#top button').tap();
  assert.equal(await p.innerText('#top'), 'Muted');
  let checks = 0;
  async function read() {
    await p.waitForSelector('#pane button');
    const s = await p.evaluate(inspect);
    assert.deepEqual(s.problems, [], s.text);
    assert.ok(s.words <= (s.screen === 'lesson' ? 80 : 40), s.text);
    checks++;
    return s;
  }
  async function tap(action, value) {
    const s = await read();
    const i = s.buttons.findIndex((b) => b.a === action && (value == null || b.v === value));
    if (i < 0 && s.buttons.some((b) => b.a === 'more')) {
      await p.locator('[data-a=more]').tap();
      return tap(action, value);
    }
    assert.ok(i >= 0, action + ' ' + value + ' in ' + s.text);
    await p.locator('#pane button:not([disabled])').nth(i).tap();
  }
  await tap('burden', 'business');
  await tap('pick', '0');
  await tap('moves');
  await tap('finish');
  await tap('meet', 'vic');
  await tap('tell');
  for (const pick of ['aim', 'receipt', 'ox', 'say']) await tap('pick', pick);
  if (dir) await p.screenshot({ path: dir + '/tell.jpg', quality: 92 });

  assert.match(await p.innerText('#pane'), /You said/);
  await tap('offer');
  await tap('give', '0');
  await tap('pick', 'now20');
  await tap('give', '1');
  await tap('pick', 'after10');
  await tap('shake');
  await tap('close');
  let paid = false,
    hammer = false,
    collected = false;
  for (let i = 0; i < 120; i++) {
    const s = await read();
    if (s.screen === 'room') await tap('ring');
    else if (s.screen === 'night') {
      const a = s.buttons.find((b) => ['bed', 'pack', 'vote', 'seal', 'pass'].includes(b.a));
      await tap(a.a, a.a === 'bed' && s.buttons.some((b) => b.a === 'bed' && b.v === 'bed') ? 'bed' : a.a === 'pack' ? 'false' : a.v);
    } else if (s.screen === 'road' && s.buttons.some((b) => b.a === 'stop')) {
      await tap('load');
      await tap('load');
      await tap('stop');
    } else if (s.screen === 'ring') await tap('wait');
    else if (s.screen === 'owed') {
      await tap('yes');
      paid = true;
    } else if (s.screen === 'debt') {
      await tap('ask');
      await tap('back');
      await tap('hammer');
      hammer = true;
    } else if (hammer && s.text.startsWith('Your envelope')) {
      assert.match(s.text, /knee/);
      collected = true;
      break;
    } else if (s.screen === 'cupboard') {
      const buys = s.buttons.filter((b) => b.a === 'item' && !b.t.includes('You’re short'));
      const item = ['tape', 'camera', 'robe', 'boots', 'case', 'padlock', 'razor'].find((k) => buys.some((b) => b.v === k));
      if (s.buttons.some((b) => b.a === 'buy')) await tap('buy');
      else if (item) await tap('item', item);
      else await tap('pass');
    } else if (s.screen === 'end') break;
    else if (['officeList', 'slate'].includes(s.screen)) await tap('pass');
    else if (s.screen === 'officeRequest') await tap('no');
    else if (s.screen === 'booking') await tap('next');
    else if (s.screen === 'approach') await tap(s.buttons.find((b) => ['wake', 'room', 'close'].includes(b.a)).a);
    else await p.locator('#pane button:not([data-a=back]):not([disabled])').first().tap();
  }
  assert.ok(paid && hammer && collected);
  assert.deepEqual(errors, []);
  console.log('Muted play, tell, edited handshake, deferred cash, room, hammer ·', checks, 'checks');
  await p.close();

  // Ox saw El Presidente get up after promising to stay down. Follow that receipt to the wall.
  const wall = await browser.newPage({
    viewport,
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce'
  });
  wall.on('pageerror', (e) => errors.push(e.message));
  await wall.goto(url + '/?season=2');
  for (const action of ['burden', 'pick', 'moves', 'finish', 'meet', 'hear', 'shake', 'close', 'ring', 'pick', 'pick', 'pick']) {
    await wall
      .locator('#pane [data-a=' + action + ']')
      .first()
      .tap();
  }
  for (let i = 0; i < 26; i++) {
    await wall.waitForSelector('#pane button');
    const state = await wall.evaluate(inspect);
    assert.deepEqual(state.problems, []);
    if (await wall.locator('#pane.cork').count()) break;
    const act = state.buttons.find((b) => ['bed', 'vote', 'seal', 'wake', 'room'].includes(b.a)) || state.buttons[0];
    await wall
      .locator('#pane [data-a=' + act.a + ']')
      .first()
      .tap();
  }
  const text = await wall.innerText('#pane');
  assert.match(text, /El Presidente said he’d stay down. He got up./);
  if (dir) await wall.screenshot({ path: dir + '/word.jpg', quality: 92 });
  for (const a of ['close', 'need', 'room']) await wall.locator('[data-a=' + a + ']').tap();
  for (const selector of ['[data-a=meet][data-v=presidente]', '[data-a=ask]', '[data-a=pick][data-v=blame]', '[data-a=pick]']) {
    if (!(await wall.locator(selector).count())) await wall.locator('[data-a=more]').tap();
    await wall.locator(selector).first().tap();
    const state = await wall.evaluate(inspect);
    assert.deepEqual(state.problems, []);
    assert.ok(state.words <= 40);
  }
  console.log('Asked El Presidente', await wall.innerText('#pane'));
  if (dir) await wall.screenshot({ path: dir + '/blame.jpg', quality: 92 });
  await wall.locator('[data-a=leave]').tap();
  await wall.locator('[data-a=you]').tap();
  await wall.locator('[data-a=restart]').tap();
  await wall.locator('[data-a=again]').tap();
  await wall.waitForSelector('[data-a=burden]');
  assert.deepEqual(errors, []);
  await wall.close();

  // This opening puts you in the car with Silk and the tin.
  const passenger = await browser.newPage({
    viewport,
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce'
  });
  passenger.on('pageerror', (e) => errors.push(e.message));
  await passenger.goto(url + '/?season=19');
  for (const action of ['burden', 'pick', 'moves', 'finish', 'meet', 'hear', 'shake', 'close', 'ring', 'pick', 'pick', 'pick']) {
    await passenger
      .locator('#pane [data-a=' + action + ']')
      .first()
      .tap();
  }
  for (let i = 0; i < 26; i++) {
    await passenger.waitForSelector('#pane button');
    const state = await passenger.evaluate(inspect);
    assert.deepEqual(state.problems, []);
    assert.ok(state.words <= 40);
    if (state.screen === 'dip') break;
    await passenger.locator('#pane button').first().tap();
  }
  await passenger.waitForSelector('[data-a=take]', { timeout: 3000 });
  if (dir) await passenger.screenshot({ path: dir + '/dip.jpg', quality: 92 });
  await passenger.locator('[data-a=take]').tap();
  await passenger.waitForSelector('[data-a=bed]');
  assert.deepEqual(errors, []);
  await passenger.close();
}
