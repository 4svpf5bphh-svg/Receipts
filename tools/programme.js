import assert from 'node:assert/strict';
export async function readProgramme(p, inspect, photo, text, room) {
  const save = () => p.evaluate(() => localStorage.getItem('receipts-call-11'));
  const before = await save();
  const tap = async (a, v) => {
    await p
      .locator('#pane [data-a=' + a + ']' + (v ? '[data-v="' + v + '"]' : ''))
      .first()
      .tap();
    const s = await p.evaluate(inspect);
    assert.deepEqual(s.problems, [], s.text + JSON.stringify(s.problems));
    return s.text;
  };
  if (room) {
    console.log(await tap('cars'));
    await photo('rides');
    await tap('close');
    await tap('card');
    await photo('board');
    await tap('trouble');
    await photo('trouble');
    await tap('close');
    await tap('close');
    await tap('you');
    await photo('you');
    for (const v of ['word', 'over', 'body', 'cash', 'office', 'arrears']) {
      await tap('stat', v);
      await tap(v === 'body' ? 'back' : 'close');
    }
    await tap('help');
    await tap('close');
    await tap('close');
    await tap('lockers');
    await photo('roster');
    for (const id of ['silk', 'colt', 'birdie', 'ox', 'presidente', 'you']) {
      assert.match(await tap('profile', id), /What you know/);
      await tap('close');
    }
    await tap('profile', 'vic');
    await photo('programme');
  } else await tap('profile');
  await tap('know');
  const words = await tap('section', 'Their word to you');
  assert.match(words, room ? /Kept 2 of 2 settled promises/ : /No promises yet/);
  if (room) await photo('promises');
  for (let i = 0; i < (room ? 4 : 3); i++) await tap('close');
  assert.equal(await save(), before);
  assert.equal(await p.innerText('#pane'), text);
}
