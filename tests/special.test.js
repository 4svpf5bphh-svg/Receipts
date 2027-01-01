// The cage and the dog collars: each of them has to ask you something that an ordinary match doesn't.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { act } from '../rules/flow.js';
import { endings, fightOdds } from '../rules/match.js';
import { climbOdds } from '../rules/special.js';
import { beat, ending } from '../story/match.js';
import { result, review, verdict } from '../story/after.js';

// The first main event that somebody has on that night, when they're meant to lose it.
function until(show, phase) {
  for (let seed = 1; seed < 400; seed++) {
    let got;
    play(seed, 'climber', { shows: show, each: (S) => { if (!got && S.show === show && S.stage === 'match' && S.match.title && S.match.phase === phase && S.match.booked === 'lose') got = structuredClone({ ...S, trail: null }); } });
    if (got) return got;
  }
  throw new Error('Never happened');
}
test('you can climb out of the cage, and nobody has been beaten', () => {
  const S = until(6, 'under'), x = S.match.x, seen = new Set();
  assert.ok(ending.climb && endings(S).some((o) => o.k === 'climb'));
  for (let i = 0; i < 40; i++) {
    const c = structuredClone(S);
    c.rng = (c.rng + i * 7919) >>> 0;
    c.receipts = [];
    act(c, { do: 'last', k: 'climb' });
    const r = c.match.res;
    seen.add(r.winner === 'you');
    assert.equal(r.how, 'climb');
    assert.ok(!c.receipts.some((q) => q.by === x && q.on === 'you'), 'they weren’t beaten, so there’s nothing to pay back');
    if (r.winner === 'you') assert.equal(c.champ, 'you');
    else assert.ok(c.people.you.hurt.knees > 0);
    for (const t of [result(c, r), review(c, r), verdict(r), beat(c, c.match.log.at(-1))]) assert.ok(t && !/undefined|[{}]/.test(t), t);
    if (r.winner === 'you' && S.champ === x) assert.ok(c.people[x].marks.rematch, 'and they’re owed another go');
  }
  assert.equal(seen.size, 2);
});
test('getting out goes by how much you’ve got left, and by your knees', () => {
  const S = until(6, 'under'), x = S.match.x;
  S.people.you.body = 80;
  S.people[x].body = 30;
  S.people.you.hurt = {};
  const well = climbOdds(S, 'you', x);
  S.people.you.hurt.knees = 2;
  assert.ok(climbOdds(S, 'you', x) < well);
  S.people.you.body = 15;
  assert.ok(climbOdds(S, 'you', x) < 0.4);
});
test('on a chain, you can wear them out, and it counts at the end', () => {
  const S = until(12, 'one'), x = S.match.x, was = [S.people.you.body, S.people[x].body];
  assert.ok(!endings({ ...S, match: { ...S.match, phase: 'under' } }).some((o) => o.k === 'climb'), 'there’s no roof to go over');
  const c = structuredClone(S);
  act(c, { do: 'round', k: 'chain' });
  assert.ok(c.match.log.some((e) => e.k === 'chain' && beat(c, e)));
  assert.ok(was[1] - c.people[x].body > 0 && c.people.you.body < was[0]);
  // The same two people, with and without the chain: whoever's worse off does worse on it.
  const loose = (q) => fightOdds({ ...q, card: { ...q.card, collar: false } });
  Object.assign(S.people.you, { body: 70 });
  S.people[x].body = 40;
  assert.ok(fightOdds(S) > loose(S));
  S.people.you.body = 25;
  assert.ok(fightOdds(S) < loose(S));
});
