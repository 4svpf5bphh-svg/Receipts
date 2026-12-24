import test from 'node:test';
import assert from 'node:assert/strict';
import { newTour, seatOf, note } from '../rules/state.js';
import { aimed, ending } from '../rules/endings.js';
import { catchOut } from '../rules/receipts.js';
import { warning } from '../story/warning.js';

test('Kingmaker keeps credit after a title loss, Draw allows one seat ahead, Receipt credits the actual catch', () => {
  const s = newTour(1, { you: { aim: 'kingmaker', pick: 'vic' } });
  const you = seatOf(s, 'you');
  s.belt = 'silk';
  s.nights.push({ results: [{ title: true, win: 'vic' }] });
  assert.equal(aimed(s, you), true);
  assert.equal(aimed(s, you, 'vic'), false);
  you.aim = 'draw';
  you.over = 5;
  seatOf(s, 'vic').over = 6;
  assert.equal(aimed(s, you), true);
  seatOf(s, 'silk').over = 6;
  assert.equal(aimed(s, you), false);
  you.aim = 'receipt';
  catchOut(s, 'vic', ['you']);
  catchOut(s, 'vic', ['silk']);
  assert.equal(aimed(s, you), true);
  assert.deepEqual(seatOf(s, 'silk').caughtFor, []);
  s.tin = 0;
  ending(s);
  assert.equal(you.marks.level, 'minor');
});

test('what gave a getaway away uses actual observations and never counts a rumour', () => {
  const s = newTour(1);
  s.gone = 'silk';
  note(s, ['you'], 'claim', { by: 'ox', to: 'you', c: { k: 'case', who: 'silk', v: true, src: 'saw' } });
  assert.deepEqual(warning(s), ['Nobody saw a thing. He was good.']);
  note(s, ['ox'], 'sight', { who: 'silk', packed: true });
  assert.match(warning(s)[0], /Ox saw signs of packing/);
  note(s, ['you'], 'sight', { who: 'silk', packed: true });
  assert.match(warning(s)[0], /You saw signs of packing/);
  assert.equal(warning(s).length, 2);
});
