import assert from 'node:assert/strict';

export async function readProgramme(p, inspect, photo, text, room) {
  const save = () => p.evaluate(() => localStorage.getItem('receipts-call-2'));
  const before = await save();
  if (room) {
    await photo('rides');
    await p.locator('[data-a=programme]').tap();
    await p.locator('[data-a=profile][data-v=vic]').tap();
  } else await p.locator('[data-a=profile]').tap();
  const profile = await p.evaluate(inspect);
  assert.deepEqual(profile.problems, []);
  console.log(profile.text);
  if (room) {
    assert.match(profile.text, /Kept 2 of 2 settled promises/);
    assert.match(profile.text, /Thu 13 Dec · tin/);
    await photo('programme');
    await p.getByText('Their word to you', {exact:true}).evaluate(el => el.scrollIntoView({block:'center'}));
    await photo('promises');
    for (const id of ['silk','colt','birdie','ox','presidente','you']) {
      await p.locator('[data-a=profile][data-v=' + id + ']').tap();
      const state = await p.evaluate(inspect);
      assert.deepEqual(state.problems, []);
      assert.match(state.text,/What you know/);
    }
  } else assert.match(profile.text, /No promises yet/);
  await p.locator('[data-a=close]').tap();
  assert.equal(await save(), before);
  assert.equal(await p.innerText('#pane'), text);
}
