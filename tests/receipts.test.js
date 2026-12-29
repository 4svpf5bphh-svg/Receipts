import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, act } from '../rules/flow.js';
import { startMatch } from '../rules/match.js';
import { boutOf, rival } from '../rules/booker.js';
import { grudge, receipt, favour } from '../rules/state.js';
import { options, outside } from '../rules/receipts.js';
import { account } from '../story/receipts.js';
import { RETURN } from '../rules/table.js';

function prepare(mine = false) {
  const S = newGame({ seed: 12 });
  const x = rival(boutOf(S, 'you'), 'you');
  grudge(S, mine ? 'you' : x, mine ? x : 'you', 'shoot');
  const body = S.people.you.body;
  S.stage = 'match';
  startMatch(S, 'you');
  assert.equal(S.people.you.body, body);
  assert.deepEqual(S.match.log.map(e => e.k), ['bell']);
  if (S.match.phase === 'plan') act(S, { do: 'round', k: 'call' });
  act(S, { do: 'round', k: 'work' });
  assert.equal(S.stage, 'receipt');
  assert.ok(account(S)[1].includes('booking'));
  return JSON.parse(JSON.stringify(S));
}
test('a receipt waits for a move, survives saving and leaves the booking alone', () => {
  for (const k of ['take', 'back', 'easy', 'stiff', 'proper', 'wait']) {
    const S = prepare(['stiff', 'proper', 'wait'].includes(k));
    const { by, on } = S.returning, before = S.people[on].body, meter = S.match.meter;
    S.people.you.word = 80;
    act(S, { do: 'answer', k });
    assert.equal(S.stage, 'match');
    assert.equal(!!receipt(S, by, on), k === 'wait');
    assert.equal(S.match.meter, meter - (k === 'back' ? RETURN.noise : 0));
    assert.equal(S.people[on].body, before - (['easy','wait'].includes(k) ? 0 : k === 'proper' ? RETURN.proper : RETURN.stiff));
    assert.equal(S.match.booked === 'win', boutOf(S, 'you').win === 'you');
  }
});
test('behind the curtain a fight leaves it open, a favour or cash settles it', () => {
  for (const k of ['pay', 'owe', 'back', 'take']) {
    const S = newGame({ seed: 7 });
    S.show = 21;
    S.stage = 'after';
    S.match = { x: 'vic', res: { show: 21 } };
    grudge(S, 'silk', 'you', k === 'pay' ? 'money' : 'shoot');
    S.receipts.at(-1).show = 20;
    outside(S, 'you');
    assert.equal(S.returning.where, 'back');
    assert.equal(options(S,'you').includes('pay'), k === 'pay');
    delete S.returning.cashOK;
    assert.ok(options(S,'you').includes('pay')); // already open in an old year
    act(S, { do: 'answer', k });
    assert.equal(!!receipt(S, 'silk', 'you'), k === 'back');
    assert.equal(!!favour(S, 'you', 'silk'), k === 'owe');
    outside(S, 'you');
    assert.equal(S.stage, 'after');
  }
});

test('a saved blow from the old bell cannot bring a second one', () => {
  const S = newGame({ seed: 12 });
  startMatch(S, 'you');
  const x = S.match.x;
  S.stage = 'match';
  S.match.gave = true;
  S.match.log.push({ k: 'paidBack', by: x, on: 'you' });
  grudge(S, x, 'you', 'shoot');
  if (S.match.phase === 'plan') act(S, { do: 'round', k: 'call' });
  act(S, { do: 'round', k: 'work' });
  assert.equal(S.stage, 'match');
  assert.ok(receipt(S, x, 'you'));
});

test('Chip can be forgiven. His mistake leaves the result alone', () => {
  for (const k of ['accident', 'owed']) {
    const S = newGame({ seed: 14 });
    S.stage = 'after';
    S.match = { x: 'chip', accident: true, res: { show: S.show, winner: 'chip' } };
    outside(S, 'you');
    act(S, { do: 'answer', k });
    assert.equal(!!receipt(S, 'you', 'chip'), k === 'owed');
    assert.equal(S.match.res.winner, 'chip');
  }
});
