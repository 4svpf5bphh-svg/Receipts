// Exercise the controls that a player who always takes the first deal never sees.
import assert from 'node:assert/strict';

export async function missedPayment(browser, url, inspect, dir) {
  const p = await browser.newPage({
    viewport: { width: 390, height: 664 },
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
    assert.ok(i >= 0, action + ' ' + value + ' in ' + s.text);
    await p.locator('#pane button').nth(i).tap();
  }
  await tap('burden', 'business');
  await tap('pick', '0');
  await tap('finish');
  await tap('meet', 'vic');
  await tap('tell');
  for (const pick of ['aim', 'receipt', 'ox', 'say']) await tap('pick', pick);
  if (dir) await p.screenshot({ path: dir + '/tell.jpg', quality: 92 });
  await tap('confirm');
  assert.match(await p.innerText('#pane'), /You said/);
  for (const side of ['give', 'want']) {
    for (let i = 0; i < 2; i++) {
      const b = p.locator('[data-a=' + side + ']').first();
      if ((await b.innerText()).includes('Add')) break;
      await tap(side, '0');
      await tap('clear');
    }
  }
  await tap('give', '0');
  await tap('pick', 'now20');
  await tap('give', '1');
  await tap('pick', 'after10');
  await tap('shake');
  await tap('close');
  let paid = false,
    hammer = false,
    collected = false;
  for (let i = 0; i < 80; i++) {
    const s = await read();
    if (s.screen === 'room') await tap('ring');
    else if (s.screen === 'night') {
      await tap('bed', '"bed"');
      await tap('seal');
    } else if (s.screen === 'road' && s.buttons.some((b) => b.a === 'stop')) {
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
    } else if (hammer && s.screen === 'envelope') {
      assert.match(s.text, /knee/);
      collected = true;
      break;
    } else await p.locator('#pane button:not([data-a=back])').first().tap();
  }
  assert.ok(paid && hammer && collected);
  assert.deepEqual(errors, []);
  console.log('Muted play, tell, edited handshake, deferred cash, room, hammer ·', checks, 'checks');
  await p.close();

  // Ox saw El Presidente get up after promising to stay down. Follow that receipt to the wall.
  const wall = await browser.newPage({
    viewport: { width: 390, height: 664 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce'
  });
  wall.on('pageerror', (e) => errors.push(e.message));
  await wall.goto(url + '/?season=2');
  for (const action of ['burden', 'pick', 'finish', 'meet', 'shake', 'close', 'ring', 'pick', 'pick', 'pick', 'seal']) {
    await wall
      .locator('#pane [data-a=' + action + ']')
      .first()
      .tap();
  }
  for (let i = 0; i < 16; i++) {
    await wall.waitForSelector('#pane button');
    const state = await wall.evaluate(inspect);
    assert.deepEqual(state.problems, []);
    assert.ok(state.words <= 40);
    if (state.screen === 'approach') break;
    await wall.locator('#pane button:not([data-a=bed]):not([data-a=vote]):not([data-a=pin]):not([data-a=office])').first().tap();
  }
  const text = await wall.innerText('#pane');
  console.log('On the wall', text.replaceAll('\n', ' '));
  assert.match(text, /Ox has pinned .*El Presidente promised to stay down .*got up\. El Presidente loses 2 Word.*gets the tin/);
  await wall
    .getByText(/Ox has pinned/)
    .first()
    .evaluate((el) => el.scrollIntoView({ block: 'center' }));
  if (dir) await wall.screenshot({ path: dir + '/word.jpg', quality: 92 });
  assert.deepEqual(errors, []);
  await wall.locator('[data-a=room]').tap();
  await wall.locator('[data-a=room]').tap();
  for (const selector of ['[data-a=meet][data-v=presidente]', '[data-a=ask]', '[data-a=pick][data-v=blame]', '[data-a=pick]']) {
    await wall.locator(selector).first().tap();
    const state = await wall.evaluate(inspect);
    assert.deepEqual(state.problems, []);
    assert.ok(state.words <= 40);
  }
  console.log('Asked El Presidente', await wall.innerText('#pane'));
  if (dir) await wall.screenshot({ path: dir + '/blame.jpg', quality: 92 });
  await wall.locator('[data-a=leave]').tap();
  await wall.locator('[data-v=restart]').tap();
  await wall.locator('[data-a=again]').tap();
  await wall.waitForSelector('[data-a=burden]');
  assert.deepEqual(errors, []);
  await wall.close();

  // This opening puts you in the car with Silk and the tin.
  const passenger = await browser.newPage({
    viewport: { width: 390, height: 664 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce'
  });
  passenger.on('pageerror', (e) => errors.push(e.message));
  await passenger.goto(url + '/?season=19');
  for (const action of ['burden', 'pick', 'finish', 'meet', 'shake', 'close', 'ring', 'pick', 'pick', 'pick', 'seal']) {
    await passenger
      .locator('#pane [data-a=' + action + ']')
      .first()
      .tap();
  }
  for (let i = 0; i < 16; i++) {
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
  await passenger.waitForSelector('[data-a=seal]');
  assert.deepEqual(errors, []);
  await passenger.close();
}
