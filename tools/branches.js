import assert from 'node:assert/strict';
export async function branches(p, inspect, photo, act) {
  const saved = () => p.evaluate(() => localStorage.getItem('receipts-call-11'));
  const before = await saved();
  const read = async () => {
    const s = await p.evaluate(inspect);
    assert.deepEqual(s.problems, [], s.text + JSON.stringify(s.problems));
    return s.text;
  };
  const tap = async (a, v) => {
    await p
      .locator('#pane [data-a=' + a + ']' + (v ? '[data-v="' + v + '"]' : ''))
      .first()
      .tap();
    return read();
  };
  const root = await read();
  if (act === 'bed') {
    await tap('bed', 'half');
    await photo('look');
    assert.equal(await tap('back'), root);
    assert.equal(await p.getAttribute('[data-v=half]', 'aria-pressed'), 'true');
  } else if (act === 'seal') {
    const vote = await tap('back');
    const selected = await p.getAttribute('[data-a=vote][aria-pressed=true]', 'data-v');
    await tap('back');
    await photo('pack');
    assert.equal(await tap('pack', 'true'), vote);
    assert.equal(await tap('vote', selected), root);
    const office = await tap('office');
    await photo('office');
    await tap('person', 'silk');
    await photo('name');
    assert.equal(await tap('back'), office);
    assert.equal(await tap('back'), root);
  } else {
    await photo('garage');
    const numbers = await tap('walk');
    await photo('numbers');
    for (const a of ['national', 'bank'])
      if (await p.locator('[data-a=' + a + ']:enabled').count()) {
        await tap(a);
        await photo(a);
        assert.equal(await tap('back'), numbers);
      }
    assert.equal(await tap('back'), root);
  }
  assert.equal(await saved(), before);
}
// Go again asks first, and the season that has just ended is on the first page.
export async function goAgain(p, photo) {
  await p.locator('[data-a=leave]').tap();
  await photo('leave');
  await p.locator('[data-a=again]').tap();
  await p.locator('[data-a=past]').tap();
  await photo('past');
  await p.locator('[data-a=close]').tap();
}
export async function swapNotes(p) {
  const top = await p.locator('.note').first().innerText();
  const second = p.locator('[data-a=swap]').first();
  await second.tap();
  assert.equal(await second.innerText(), top);
  await second.tap();
  assert.equal(await p.locator('.note').first().innerText(), top);
}
