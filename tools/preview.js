// Isolate the draft from the tour. A receipt can be previewed and put away.
import assert from 'node:assert/strict';
export async function preview(browser, url, viewport, inspect, dir) {
  const p = await browser.newPage({ viewport, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await p.goto(url);
  await p.evaluate(async () => {
    const { night } = await import('/screens/night.js');
    const { newTour, page } = await import('/rules/state.js');
    const { owes } = await import('/rules/receipts.js');
    const { morning } = await import('/rules/jobs.js');
    const s = newTour(3);
    morning(s);
    owes(s, 'you', 'vic', 'word', true, { term: 'stay', day: 1 });
    night({
      pg: page(s, 'you'),
      q: { prices: { car: 0 }, names: ['vic'], office: true },
      go: (a) => (document.body.dataset.answer = JSON.stringify(a))
    });
  });
  const tap = async (a) => {
    await p
      .locator('[data-a=' + a + ']')
      .first()
      .tap();
    const state = await p.evaluate(inspect);
    assert.deepEqual(state.problems, [], state.text);
    return state.text;
  };
  await tap('bed');
  const menu = await tap('vote');
  assert.match(await tap('note'), /Vic said he’d stay down/);
  await p.evaluate(() => document.fonts.ready);
  if (dir) await p.screenshot({ path: dir + '/preview.jpg', quality: 92 });
  assert.equal(await tap('back'), menu);
  await tap('note');
  await tap('pin');
  assert.equal(await p.getAttribute('body', 'data-answer'), null);
  await p.locator('[data-a=seal]').tap();
  assert.equal(JSON.parse(await p.getAttribute('body', 'data-answer')).pin, 0);
  await p.close();
}
