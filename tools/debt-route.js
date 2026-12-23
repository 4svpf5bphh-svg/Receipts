// Exercise the controls that a player who always takes the first deal never sees.
import assert from 'node:assert/strict';

export async function missedPayment(browser, url, inspect) {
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
    assert.ok(s.words <= (s.screen === 'debt' ? 90 : 40), s.text);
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
  await tap('meet', 'vic');
  await tap('tell');
  for (const pick of ['aim', 'you', 'receipt', 'ox', 'say']) await tap('pick', pick);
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
    } else if (s.screen === 'road') {
      await tap('load');
      await tap('stop');
    } else if (s.screen === 'owed') {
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
}
