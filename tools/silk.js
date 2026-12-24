import assert from 'node:assert/strict';
export async function silk(browser, url, viewport, inspect, dir) {
  const p = await browser.newPage({ viewport, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await p.goto(url + '/?season=11');
  const tap = async (a, v) =>
    p
      .locator('#pane [data-a=' + a + ']' + (v ? '[data-v="' + v + '"]' : ''))
      .first()
      .tap();
  const read = async () => {
    await p.waitForSelector('#pane button');
    const s = await p.evaluate(inspect);
    assert.deepEqual(s.problems, [], s.text + JSON.stringify(s.problems));
    return s;
  };
  const photo = async (name) => {
    if (dir) {
      await p.waitForTimeout(180);
      await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 92 });
    }
  };
  for (let i = 0; i < 95; i++) {
    const { screen, text, buttons } = await read();
    const has = (a) => buttons.some((b) => b.a === a);
    if (buttons.some((b) => b.a === 'swap') && text.includes('Silk')) {
      console.log(text);
      await photo('silk-note');
      assert.match(text, /You hurt me on purpose/);
    }
    if (screen === 'room' && text.startsWith('Night 3 ')) {
      console.log(text);
      await photo('silk-room');
      await tap('cars');
      console.log((await read()).text);
      await photo('silk-cars');
      await tap('close');
    }
    if (screen === 'night' && has('office') && text.includes('Anything else')) {
      await tap('office');
      await tap('person', 'silk');
      console.log((await read()).text);
      await tap('back');
      await tap('back');
      if (await p.locator('[data-a=board]').count()) throw Error('Unexpected room');
      if (await p.evaluate(() => document.body.dataset.checked === 'yes')) {
        await p.close();
        return;
      }
      await p.evaluate(() => (document.body.dataset.checked = 'yes'));
    }
    if (screen === 'card' && text.includes('Their neck')) {
      await tap('pick', '2');
      continue;
    }
    if (has('ring') && screen === 'room') {
      await tap('ring');
      continue;
    }
    const choice = buttons.find((b) =>
      [
        'burden',
        'pick',
        'moves',
        'finish',
        'seal',
        'beat',
        'next',
        'bed',
        'vote',
        'wake',
        'room',
        'close',
        'need',
        'pass',
        'short',
        'stop',
        'wait',
        'hammer'
      ].includes(b.a)
    );
    if (has('pack')) await tap('pack', 'false');
    else await tap(choice?.a || buttons[0].a);
  }
  throw Error('Missing office');
}
