import test from 'node:test';
import assert from 'node:assert/strict';
import { roll } from '../rules/dice.js';
import { act, newGame } from '../rules/flow.js';
import { danger } from '../rules/kit.js';
import { startMatch } from '../rules/match.js';
import { openNight, wakeUp } from '../rules/night.js';
import { next } from '../rules/card.js';
import { burnout } from '../rules/table.js';
import { sleepBurnout } from '../story/start.js';

const cases = [[49, 'steady', 0, 1, 0], [50, 'frayed', 2, 1.1, 0.05],
  [69, 'frayed', 2, 1.1, 0.05], [70, 'careless', 5, 1.4, 0.2]];

test('49, 50, 69 and 70 give the same stages to the hall, moves and microphone', () => {
  const S = newGame({ seed: 4 });
  let opening;
  for (const [n, key, noise, risk, mic] of cases) {
    const q = structuredClone(S);
    q.people.you.burn = n;
    const step = burnout(n);
    assert.deepEqual([step.key, step.noise, step.risk, step.mic], [key, noise, risk, mic]);
    assert.equal(danger(q, { risk: 0.2 }).risk, 0.2 * risk);
    startMatch(q, 'you');
    opening ??= q.match.meter;
    assert.equal(q.match.meter, opening - noise);
  }
  const base = 0.55 + S.people.you.over / 220;
  for (const difference of [0.025, 0.1, 0.25]) {
    let rng = 1;
    while (Math.abs(roll({ rng }) - (base - difference)) > 0.006) rng++;
    for (const [n, , , , penalty] of cases) {
      const q = structuredClone(S);
      q.stage = 'back';
      q.rng = rng;
      q.people.you.burn = n;
      act(q, { do: 'mic', k: 'sell' });
      assert.equal(q.said.good, Number(difference > penalty));
    }
  }
});

test('the bed choices say when you’d cross a line in either direction', () => {
  const S = newGame({ seed: 4, burden: 'business' });
  for (const [burn, where, words] of [[48, 'car', 'You’d wake up frayed.'],
    [69, 'car', 'You’d wake up careless.'], [70, 'motel', 'You’d wake up frayed.'],
    [50, 'motel', 'You’d wake up below the frayed line.'], [40, 'car', '']]) {
    const q = structuredClone(S);
    q.people.you.burn = burn;
    q.stage = 'night';
    openNight(q);
    const next = wakeUp(q, where);
    assert.equal(sleepBurnout(burn, next.burn), words);
    act(q, { do: 'sleep', k: where });
    assert.equal(q.people.you.burn, next.burn);
  }
});

test('the bed forecast includes just the next room debt without spending it', () => {
  const S = newGame({ seed: 4, burden: 'business' });
  S.people.you.burn = 48;
  S.wild.owe = [4, 9];
  S.stage = 'night';
  openNight(S);
  const first = wakeUp(S, 'car');
  assert.equal(sleepBurnout(48, first.burn), 'You’d wake up frayed.');
  assert.deepEqual(S.wild.owe, [4, 9]);
  act(S, { do: 'sleep', k: 'car' });
  next(S);
  assert.equal(S.people.you.burn, first.burn);
  assert.deepEqual(S.wild.owe, [9]);

  S.stage = 'night';
  openNight(S);
  const second = wakeUp(S, 'car');
  assert.deepEqual(S.wild.owe, [9]);
  act(S, { do: 'sleep', k: 'car' });
  next(S);
  assert.equal(S.people.you.burn, second.burn);
  assert.deepEqual(S.wild.owe, []);
});
