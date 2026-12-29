import test from 'node:test';
import assert from 'node:assert/strict';
import { act, newGame } from '../rules/flow.js';
import { boutOf } from '../rules/booker.js';
import { offers } from '../rules/talk.js';
import { kit } from '../rules/match.js';
import { canPlan, canPlanBout, planChoices } from '../rules/work.js';
import { promise } from '../rules/state.js';
import { WORK } from '../rules/table.js';
import { askWords, dueLabel, factLines, planChoiceLabel, planName } from '../story/work.js';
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

import { keepOdds, dueChoices } from '../rules/work.js';
import { fightOdds } from '../rules/endings.js';
import { receipt } from '../rules/state.js';
import { roll } from '../rules/dice.js';
import { charge } from '../story/court.js';
import { beat } from '../story/match.js';
import { look } from '../story/people.js';

function atDue(plan, { seed = 5, booked = 'win', x = null, hurtWho = null, part = 'knees' } = {}) {
  const S = toBell(seed), b = boutOf(S, 'you');
  if (x) { if (b.a === 'you') b.b = x; else b.a = x; }
  const rival = b.a === 'you' ? b.b : b.a;
  b.win = booked === 'win' ? 'you' : rival;
  b.lose = booked === 'win' ? rival : 'you';
  if (hurtWho) S.people[hurtWho].hurt[part] = 2;
  act(S, { do: 'bell' });
  S.match.work.theirs = plan;
  if (plan === 'knee') Object.assign(S.match.work, { target: hurtWho || rival, part });
  S.card.ref = 'teddy';
  S.bribe = 'you';
  S.people.you.body = S.people[rival].body = 80;
  act(S, { do: 'round', k: 'theirs' });
  if (S.stage === 'receipt') act(S, { do: 'answer', k: 'easy' });
  assert.equal(S.match.phase, 'due');
  return S;
}
function forceNpcKeep(S, wantKeep) {
  const p = keepOdds(S, S.match.x, 'you');
  let rng = 1;
  while ((roll({ rng }) < p) !== wantKeep) rng++;
  S.work.rng = rng;
}
test('section 2: both keep pays out each of the five plans and records choices by seat', () => {
  const H = atDue('house');
  forceNpcKeep(H, true);
  assert.match(dueLabel(H, dueChoices(H)[0])[1], /^If he does too: Noise up/);
  const m0 = H.match.meter, b0 = H.people.you.body, bx0 = H.people[H.match.x].body, l0 = H.like[H.match.x].you;
  act(H, { do: 'round', k: 'keep' });
  assert.deepEqual([H.match.work.kept, H.match.work.choices, H.match.meter, H.people.you.body, H.people[H.match.x].body, H.like[H.match.x].you, H.match.phase],
    [true, { you: 'keep', [H.match.x]: 'keep' }, m0 + WORK.house.noise, b0 + WORK.house.body, bx0 + WORK.house.body, l0 + 1, 'two']);
  const L = atDue('long', { seed: 6 }), lo0 = L.people.you.office, lb0 = L.people.you.burn;
  forceNpcKeep(L, true);
  act(L, { do: 'round', k: 'keep' });
  assert.deepEqual([L.people.you.office, L.people.you.burn], [lo0 + WORK.long.office, lb0 + WORK.long.burn]);
  const F = atDue('safe', { seed: 7 }), fm0 = F.match.meter;
  forceNpcKeep(F, true);
  act(F, { do: 'round', k: 'keep' });
  assert.deepEqual([F.match.work.saveBody, F.match.meter, F.match.clean], [WORK.safe.body, fm0 + WORK.safe.noise, true]);
  const K = atDue('knee', { seed: 8, hurtWho: 'you', part: 'knees' }), km0 = K.match.meter, kb0 = K.people.you.body;
  forceNpcKeep(K, true);
  act(K, { do: 'round', k: 'keep' });
  assert.deepEqual([K.match.meter, K.people.you.body], [km0 + WORK.knee.noise, kb0]);
  const G = atDue('strong', { seed: 9, booked: 'win' }), gw0 = G.people.you.word;
  forceNpcKeep(G, true);
  act(G, { do: 'round', k: 'keep' });
  assert.deepEqual([G.match.work.saveOver, G.people.you.word], [G.match.x, gw0 + WORK.strong.word]);
});
test('section 2: liberty quadrants apply body, m.hand edge, receipts, word, court, and never lasting knee', () => {
  const A = atDue('house', { seed: 10 }), xA = A.match.x, w0 = A.people.you.word, bx0 = A.people[xA].body, am0 = A.match.meter, odds0 = fightOdds(A);
  forceNpcKeep(A, true);
  act(A, { do: 'round', k: 'break' });
  assert.deepEqual([A.match.work.choices, A.match.hand, A.people[xA].body, A.people.you.word, receipt(A, xA, 'you')?.why, A.match.meter],
    [{ you: 'break', [xA]: 'keep' }, WORK.edge, bx0 - WORK.hit, w0 + WORK.word, 'plan', am0 + WORK.libertyNoise]);
  assert.ok(fightOdds(A) > odds0);
  const cText = charge(A, { k: 'plan', who: 'you', by: xA });
  assert.match(cText.h, /changing it halfway/);
  assert.match(cText.t, /was promised one thing, and you did another\. In front of everybody\./);
  const B = atDue('house', { seed: 11 }), xB = B.match.x, by0 = B.people.you.body, bm0 = B.match.meter;
  forceNpcKeep(B, false);
  assert.match(dueLabel(B, dueChoices(B)[0])[1], /^If he does too: Noise up/);
  act(B, { do: 'round', k: 'keep' });
  assert.deepEqual([B.match.work.choices, B.match.hand, B.people.you.body, !!receipt(B, 'you', xB), B.match.meter],
    [{ you: 'keep', [xB]: 'break' }, -WORK.edge, by0 - WORK.hit, true, bm0 + WORK.libertyNoise]);
  const C = atDue('house', { seed: 12 }), xC = C.match.x, cy0 = C.people.you.body, cx0 = C.people[xC].body, cm0 = C.match.meter, cw0 = C.people.you.word;
  forceNpcKeep(C, false);
  act(C, { do: 'round', k: 'break' });
  assert.deepEqual([C.people.you.body, C.people[xC].body, C.match.meter, C.people.you.word, receipt(C, xC, 'you'), receipt(C, 'you', xC)],
    [cy0 - WORK.both, cx0 - WORK.both, cm0 + WORK.clash, cw0, undefined, undefined]);
  const K = atDue('knee', { seed: 13, hurtWho: 'you', part: 'knees' });
  K.people.you.hurt.knees = 0; K.people.you.worked = { knees: true };
  forceNpcKeep(K, false);
  act(K, { do: 'round', k: 'keep' });
  assert.equal(K.people.you.hurt.knees, 1);
  assert.ok(!K.people.you.lasting?.knees);
  const G = atDue('strong', { seed: 14, booked: 'win' }), xG = G.match.x, go0 = G.people.you.over, gxo0 = G.people[xG].over, gxb0 = G.people[xG].body;
  forceNpcKeep(G, true);
  act(G, { do: 'round', k: 'break' });
  assert.deepEqual([G.people[xG].body, G.people[xG].over, G.people.you.over], [gxb0, gxo0 + WORK.strongLoss, go0 + WORK.strongWin]);
});

test('section 2: El Presidente always keeps and boasts; keepOdds follows wrestler order', () => {
  const P = atDue('house', { seed: 15, x: 'presidente' });
  assert.equal(keepOdds(P, 'presidente', 'you'), 1);
  act(P, { do: 'round', k: 'keep' });
  assert.equal(P.match.work.choices.presidente, 'keep');
  const line = beat(P, P.match.log.find(e => e.k === 'workKept'));
  assert.match(line, /El Presidente/);
  assert.ok(keepOdds(P, 'colt', 'you') > keepOdds(P, 'silk', 'you'));
  assert.ok(keepOdds(P, 'matron', 'you') > keepOdds(P, 'vic', 'you'));
  assert.ok(dueChoices(P).length === 0);
});

test('keeping or breaking comes from the hidden draw, with identical words, face and facts', () => {
  const at = toBell(5);
  act(at, { do: 'bell' });
  const { x } = at.match;
  at.match.work.theirs = 'long';
  at.card.ref = 'teddy';
  at.bribe = 'you';
  at.people.you.body = at.people[x].body = 80;
  const shown = [];
  for (const keeps of [true, false]) {
    const S = structuredClone(at);
    forceNpcKeep(S, keeps);
    const curtain = [look(S, x), askWords(S), factLines(S), planChoices(S).map(o => planChoiceLabel(S, o))];
    act(S, { do: 'round', k: 'theirs' });
    assert.equal(S.match.phase, 'due');
    const halfway = [look(S, x), beat(S, S.match.log.at(-1)), dueChoices(S).map(o => dueLabel(S, o))];
    act(S, { do: 'round', k: 'keep' });
    assert.equal(S.match.work.choices[x], keeps ? 'keep' : 'break');
    shown.push({ curtain, halfway });
  }
  assert.deepEqual(shown[0], shown[1]);
});
