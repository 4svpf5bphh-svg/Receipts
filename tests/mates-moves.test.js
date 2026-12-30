import assert from 'node:assert/strict';
import test from 'node:test';
import { begin } from '../mates/tour.js';
import { runMatch, DEFAULT_PLAN } from '../mates/match.js';
import { learnMove, moveBar, prepareMoves, setMoves, validMoves } from '../mates/moves.js';
import { boutOf, hexRoll, rngOf } from '../mates/table.js';
import { view } from '../mates/view.js';

const start = () => begin({ rules: 2, seed: hexRoll('moves'), players: [{}, {}] });
test('moves are private before the bell and the kit keeps the four most recent choices', () => {
  const S = start();
  const a = S.people.p1;
  assert.deepEqual(setMoves(a), { work: 'headlock', spot: 'slam', fin: 'elbow' });
  assert.ok(moveBar(a, 'fin').includes('backslide'));
  for (const key of ['grind', 'hammerlock', 'hook', 'wristlock']) learnMove(a, key);
  assert.deepEqual(moveBar(a, 'work'), ['grind', 'hammerlock', 'hook', 'wristlock']);
  assert.equal(validMoves(a, { ...setMoves(a), spot: 'powerslam' }), false);
  const before = view(S, 'p2');
  learnMove(a, 'moonsault');
  assert.deepEqual(view(S, 'p2'), before);
});

test('repeating a move halves its noise and the choice never changes the current finish', () => {
  const S = start();
  const bout = boutOf(S, 'p1');
  const focus = S.people.p1;
  learnMove(focus, 'moonsault');
  const normal = setMoves(focus);
  const high = { ...normal, spot: 'moonsault' };
  const plans = { [bout.a]: DEFAULT_PLAN, [bout.b]: DEFAULT_PLAN, p1: { ...DEFAULT_PLAN, moves: high } };
  const fresh = prepareMoves(S, bout, plans).noise;
  focus.setMoves = { spot: 'moonsault' };
  focus.movesAt = 0;
  assert.ok(prepareMoves(S, bout, plans).noise < fresh);
  for (let n = 0; n < 20; n++) {
    const play = moves => {
      const P = structuredClone(S);
      return runMatch(P, bout, { ...plans, p1: { ...plans.p1, moves } }, rngOf('result', n));
    };
    assert.equal(play(normal).winner, play(high).winner);
    assert.equal(play(high).movePicks.p1.spot, 'moonsault');
  }
});
