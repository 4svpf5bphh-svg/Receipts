import test from 'node:test';
import assert from 'node:assert/strict';
import { act, newGame } from '../rules/flow.js';
import { heal, injure, isHurt, warnings, wrestleHurt } from '../rules/state.js';
import { preview } from '../rules/match.js';
import { warning, permanent } from '../story/injury.js';

test('the doctor warns before you wrestle twice on the same knee', () => {
  const S = newGame({ seed: 7, side: 'heel' }), p = S.people.you;
  const sound = preview(S, 'dropkick'), safe = preview(S, 'headlock');
  for (const id of ['you', 'colt']) {
    injure(S, id, 'knees');
    wrestleHurt(S, id);
    assert.deepEqual(warnings(S.people[id]), ['knees']);
  }
  assert.match(warning(p), /knees/);
  act(S, { do: 'in' });
  act(S, { do: 'bell' });
  for (const id of ['you', 'colt']) {
    heal(S.people[id], 5);
    assert.ok(isHurt(S, id, 'knees'));
    assert.deepEqual(warnings(S.people[id]), []);
  }
  assert.match(permanent(p)[0], /knees/);
  const sore = preview(S, 'dropkick');
  assert.ok(sore.pop < sound.pop && sore.risk > sound.risk);
  assert.deepEqual(preview(S, 'headlock'), safe);
});

test('a healed injury starts afresh. A lasting one survives the break', () => {
  // Start with a sound back. A simulated winter can already have left a lasting injury.
  const S = newGame({ seed: 4 }), p = S.people.you;
  S.show = 6;
  S.stage = 'end';
  assert.ok(!isHurt(S, 'you', 'back'));
  for (let i = 0; i < 2; i++) {
    injure(S, 'you', 'back');
    wrestleHurt(S, 'you');
    heal(p, 3);
    assert.ok(!isHurt(S, 'you', 'back'));
  }
  assert.ok(!isHurt(S, 'you', 'back'));
  injure(S, 'you', 'neck');
  wrestleHurt(S, 'you');
  wrestleHurt(S, 'you');
  act(S, { do: 'on' });
  assert.ok(isHurt(S, 'you', 'neck'));
});
