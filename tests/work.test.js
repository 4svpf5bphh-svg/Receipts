import test from 'node:test';
import assert from 'node:assert/strict';
import { act, newGame } from '../rules/flow.js';
import { boutOf } from '../rules/booker.js';
import { offers } from '../rules/talk.js';
import { kit } from '../rules/match.js';
import { canPlan, canPlanBout, planChoices } from '../rules/work.js';
import { promise } from '../rules/state.js';
import { WORK } from '../rules/table.js';
import { askWords, factLines, planChoiceLabel, planName } from '../story/work.js';
import { MOVE } from '../story/moves.js';
import { play } from '../tools/bots.js';

function toBell(seed = 1, side = 'face') {
  const S = newGame({ seed, side });
  act(S, { do: 'in' });
  if (S.stage === 'approach') act(S, { do: 'reply', v: 'no' });
  if (S.said) act(S, { do: 'ok' });
  return S;
}

test('section 1: ordinary match opens on plan behind the curtain and executes the agreed first move', () => {
  const S = toBell(5);
  const b = boutOf(S, 'you');
  assert.equal(canPlanBout(S, b, 'you'), true);
  // Look after each other takes over from Talk Business clean promise on ordinary matches.
  const rival = b.a === 'you' ? b.b : b.a;
  assert.ok(!offers(S, rival).business.some(o => o.k === 'clean'));
  act(S, { do: 'bell' });
  assert.equal(S.stage, 'match');
  assert.equal(S.match.phase, 'plan');
  const opts = planChoices(S);
  assert.deepEqual(opts.map(o => o.k), ['theirs', 'yours', 'call']);
  assert.notEqual(opts[0].plan, opts[1].plan);
  // Button names the actual first move from kit().
  const firstMove = kit(S)[WORK[opts[0].plan].slot];
  assert.equal(opts[0].move, firstMove);
  assert.ok(planChoiceLabel(S, opts[0])[1].includes(MOVE[firstMove].n));
  assert.ok(askWords(S).length > 10 && !/\{|\}|undefined/.test(askWords(S)));
  // Choosing their way skips phase 'one' and plays that first move.
  act(S, { do: 'round', k: 'theirs' });
  assert.ok(S.match.work.agreed);
  assert.equal(S.match.work.plan, opts[0].plan);
  assert.ok(S.match.used.includes(firstMove));
  assert.notEqual(S.match.phase, 'plan');
  assert.notEqual(S.match.phase, 'one');
});

test('section 1: call it out there and refused counter-plan fall back to normal phase one', () => {
  const S = toBell(7);
  act(S, { do: 'bell' });
  assert.equal(S.match.phase, 'plan');
  const C = structuredClone(S);
  act(C, { do: 'round', k: 'call' });
  assert.equal(C.match.phase, 'one');
  assert.equal(C.match.work.agreed, false);
  assert.equal(C.match.used.length, 0);

  // Force a refusal on 'yours'.
  const R = structuredClone(S);
  R.match.work.p = 0;
  act(R, { do: 'round', k: 'yours' });
  assert.equal(R.match.phase, 'one');
  assert.equal(R.match.work.agreed, false);
  assert.equal(R.match.work.refused, true);
  assert.ok(R.match.log.some(e => e.k === 'workNo'));
});

test('section 1: pre-existing clean promise sets safe plan with no curtain plan page', () => {
  const S = toBell(9);
  const b = boutOf(S, 'you'), x = b.a === 'you' ? b.b : b.a;
  promise(S, x, 'you', 'clean');
  promise(S, 'you', x, 'clean');
  act(S, { do: 'bell' });
  assert.equal(S.stage, 'match');
  assert.equal(S.match.phase, 'one');
  assert.equal(S.match.clean, true);
  assert.equal(S.match.work.plan, 'safe');
  assert.equal(S.match.work.agreed, true);
});

test('section 1: special matches, enforcer, and Apollo at Halloway skip the plan page', () => {
  const seenSpecial = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    play(seed, 'climber', {
      shows: 24,
      each(S) {
        if (S.stage !== 'match') return;
        const m = S.match;
        if (m.kind || (S.card.cage && m.title) || m.enforcer || (S.card.guest && m.title) || (S.show === 18 && m.x === 'apollo')) {
          assert.notEqual(m.phase, 'plan');
          assert.equal(canPlan(S, m), false);
          seenSpecial.add(m.kind || (m.enforcer ? 'enforcer' : S.card.guest && m.title ? 'guest' : S.card.collar ? 'collar' : 'cage'));
        }
      }
    });
  }
  for (const k of ['jacks', 'tag', 'rope', 'anywhere', 'quit', 'triple']) assert.ok(seenSpecial.has(k), 'checked ' + k);
});

test('section 1: knee plan only offered when someone is hurt and names part and owner', () => {
  const S = toBell(11);
  const b = boutOf(S, 'you'), x = b.a === 'you' ? b.b : b.a;
  S.people[x].hurt.back = 2;
  act(S, { do: 'bell' });
  assert.equal(S.match.work.target, x);
  assert.equal(S.match.work.part, 'back');
  assert.match(planName(S, 'knee', x, 'back'), /back/);

  const U = toBell(11);
  act(U, { do: 'bell' });
  assert.equal(U.match.work.target, null);
  assert.notEqual(U.match.work.theirs, 'knee');
  assert.notEqual(U.match.work.yours, 'knee');
});

test('section 1: WORK.on = false disables plan completely', () => {
  const was = WORK.on;
  WORK.on = false;
  try {
    const S = toBell(3);
    const b = boutOf(S, 'you'), x = b.a === 'you' ? b.b : b.a;
    assert.ok(offers(S, x).business.some(o => o.k === 'clean'));
    act(S, { do: 'bell' });
    assert.equal(S.match.phase, 'one');
    assert.equal(S.match.work, undefined);
    assert.equal(S.work, undefined);
  } finally {
    WORK.on = was;
  }
});

test('section 1: facts never exceed two and reflect real history and receipts', () => {
  const S = toBell(13);
  const b = boutOf(S, 'you'), x = b.a === 'you' ? b.b : b.a;
  S.work = { rng: 123, hist: [{ show: 1, who: x, on: 'colt', kept: false, town: 'lakes' }], counts: {} };
  S.receipts.push({ by: x, on: 'you', why: 'shoot', show: 1 });
  act(S, { do: 'bell' });
  const lines = factLines(S);
  assert.equal(lines.length, 2);
  assert.match(lines[0], /caught Colt with one at the Lakes/i);
  assert.match(lines[1], /still got a receipt for you/i);
});
