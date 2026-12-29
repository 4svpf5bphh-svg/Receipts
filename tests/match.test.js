// Nothing in a match gets said twice until everything has been said once, and the second half isn't the first half again.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { kit } from '../rules/match.js';
import { act } from '../rules/flow.js';
import { roll } from '../rules/dice.js';
import { sight } from '../rules/referee.js';
import { caughtLabel, earlyFinish } from '../story/referee.js';
import { BASICS, first, MOVES, SLOTS } from '../rules/moves.js';
import { OPENINGS } from '../rules/openings.js';
import { beat } from '../story/match.js';
import { MOVE } from '../story/moves.js';
import { OPEN } from '../story/openings.js';
import { BELL, HIT, LIKED, SEEN, THEIR_FIN, THEIRS } from '../story/ring.js';
import { standing } from '../rules/booker.js';
import { NPCS } from '../rules/table.js';

test('Two tours of matches hardly ever say the same line twice', () => {
  let all = 0, twice = 0;
  for (let seed = 1; seed <= 25; seed++) {
    const heard = new Set();
    let done = 0;
    play(seed, ['casual', 'idle', 'shooter'][seed % 3], { shows: 12, each: (S) => {
      if (S.stage !== 'match' || S.match.phase !== 'over' || done === S.show) return;
      done = S.show;
      for (const e of S.match.log) {
        const t = beat(S, e);
        all++;
        if (heard.has(t)) twice++;
        heard.add(t);
      }
    } });
  }
  assert.ok(twice / all < 0.03, `${twice} of ${all} lines had been read already`);
});
test('The second half has something in it that the first half didn’t, and nothing that everybody knows comes round again', () => {
  for (let seed = 1; seed <= 25; seed++) {
    let one = null, seen = [];
    play(seed, 'casual', { shows: 12, each: (S) => {
      const m = S.match;
      if (S.stage !== 'match' || !m) return;
      if (['one', 'plan'].includes(m.phase)) one = SLOTS.slice(0, 3).map((k) => kit(S)[k]);
      if (m.phase !== 'two' || !one) return;
      const two = SLOTS.slice(0, 3).map((k) => kit(S)[k]), known = [...BASICS, ...Object.values(first)];
      assert.ok(OPENINGS[m.open] && two.includes(m.open));
      assert.ok(!two.some((k) => one.includes(k) && known.includes(k)), `${one} and then ${two}`);
      if (S.card.cage && m.title) assert.ok(!OPENINGS[m.open].floor, 'nobody leaves a cage');
      assert.ok(!seen.slice(-4).includes(m.open), 'the same thing again: ' + m.open);
      seen.push(m.open);
      one = null;
    } });
  }
});
test('Every move and every wrestler has enough to say', () => {
  for (const k in OPENINGS) assert.ok(OPEN[k].t && MOVE[k].n && MOVES[k] && !BASICS.includes(k));
  for (const k of [...BASICS, ...Object.values(first)].filter((k) => MOVES[k].slot !== 'fin')) assert.ok(MOVE[k].hit.length >= 4, k);
  for (const x of [...NPCS, 'matron', 'apollo']) assert.ok(THEIRS[x].length >= 5 && THEIR_FIN[x].length >= 2, x);
  for (const l of [...Object.values(BELL), ...Object.values(LIKED), SEEN, HIT.three, HIT.mythree]) assert.ok(l.length >= 5 && new Set(l).size === l.length);
});
test('Holding the belt in one tour doesn’t count against anybody in the next', () => {
  let done = 0;
  for (let seed = 1; seed <= 12; seed++) play(seed, 'casual', { shows: 9, each: (S) => {
    if (S.show !== 9 || S.stage !== 'back' || S.champ === 'you') return;
    const p = S.people.you, now = standing(S, 'you');
    if (p.marks.shot || p.nights !== p.before) return;
    p.nights += 2;
    p.before += 2;
    assert.equal(standing(S, 'you'), now);
    p.before -= 2;
    assert.ok(standing(S, 'you') < now, 'having had it this tour does');
    p.nights -= 2;
    done++;
  } });
  assert.ok(done > 3);
});

test('the Bare Corner shows exactly the chance Teddy uses, and the log names what he saw', () => {
  let start;
  play(1, 'climber', { shows: 9, each(S) {
    if (!start && S.show === 9 && S.stage === 'match' && S.match.phase === 'one') start = structuredClone(S);
  } });
  assert.ok(start);
  start.bribe = null;
  // Put the basic trick on offer regardless of what this year's player was taught.
  start.people.you.moves = Object.values(first);
  start.people.you.used = {};
  start.match.used = [];
  start.match.offered = [];
  start.match.noDQ = false;
  assert.equal(kit(start).trick, 'buckle');
  const odds = sight(start, MOVES.buckle.dq);
  assert.equal(caughtLabel(start, MOVES.buckle.dq), '12% that Teddy sees it, and you’re out');
  for (let seed = 1; seed <= 60; seed++) {
    const S = structuredClone(start), dice = { rng: seed * 7919 };
    S.rng = dice.rng;
    roll(dice); // The move's own risk comes first.
    const caught = roll(dice) < odds;
    act(S, { do: 'round', k: 'trick' });
    assert.equal(S.match.res?.how === 'dq', caught);
    if (caught) assert.match(earlyFinish(S), /wins\. Teddy saw what you did to the corner\./);
  }
});
