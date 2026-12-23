import test from 'node:test';
import assert from 'node:assert/strict';
import { newTour, seatOf, page } from '../rules/state.js';
import { morning } from '../rules/jobs.js';
import { bell, ride } from '../rules/cars.js';
import { lines } from '../rules/deals.js';
import { SEATS } from '../rules/table.js';
import { lookOf } from '../story/looks.js';
import { speeches } from '../story/ordinary.js';
import { load, newSave, newCompany, toCode, fromCode } from '../solo/game.js';

test('seven people fill seven jobs. One drives alone without the keys or tin', () => {
  for (let seed = 0; seed < 50; seed++) {
    const s = newTour(seed);
    for (s.day = 1; s.day <= 10; s.day++) {
      const prior = s.tonight?.keys;
      morning(s);
      const { keys, tin, ref, matches, cars } = s.tonight;
      assert.deepEqual([keys, tin, ref, ...matches.flatMap((m) => [m.w, m.l])].sort(), SEATS.slice().sort());
      assert.notEqual(keys, prior);
      if (s.day === 1) assert.deepEqual([matches[0].w, matches[0].l].sort(), ['vic', 'you']);
      if (s.day % 2 === 0) assert.notEqual(keys, s.belt);
      s.belt = matches[0].w;
      bell(s);
      assert.equal(Object.keys(cars).length, 6);
      assert.ok(cars[keys] && cars[tin]);
    }
  }
});
test('you cannot offer or agree a ride that strands the tin or keys', () => {
  for (const job of ['tin', 'keys']) {
    const s = newTour(1);
    s.day = 3;
    morning(s);
    const [a, b, c, d, e, f] = SEATS.filter((x) => x !== s.tonight[job]);
    assert.ok(ride(s, a, b) && ride(s, c, d));
    assert.ok(!lines(s, e, f).includes('ride'));
    assert.equal(ride(s, e, f), false);
    bell(s);
    assert.ok(s.tonight.cars[s.tonight[job]]);
  }
});
test('El Presidente’s announcement and face do not disclose a private choice', () => {
  for (let seed = 0; seed < 100; seed++) {
    const s = newTour(seed),
      p = seatOf(s, 'presidente');
    morning(s);
    const speech = speeches[s.tonight.speech],
      face = lookOf(page(s, 'you'), p.id);
    assert.match(speech, /El Presidente/);
    assert.ok(['family', 'ex', 'business'].includes(p.burden));
    p.packed = 1;
    p.aim = 'receipt';
    assert.equal(lookOf(page(s, 'you'), p.id), face);
    const loyal = newTour(seed, { presidente: { aim: 'company' } });
    morning(loyal);
    assert.equal(speeches[loyal.tonight.speech], speech);
  }
});
test('old saves restart with a message, and replay versions cannot be mixed', async () => {
  globalThis.localStorage = { getItem: (key) => (key === 'receipts-call-1' ? '{"v":1}' : null) };
  try {
    assert.deepEqual(load(), { restart: newCompany });
  } finally {
    delete globalThis.localStorage;
  }
  await assert.rejects(fromCode('C1.abc'), /new wrestler/);
  const save = newSave('7', 'Replay');
  assert.deepEqual(await fromCode(await toCode(save)), save);
});
