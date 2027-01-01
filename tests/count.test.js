// The count. Nobody's beaten without a one and a two in front of the three, and nothing that comes before the count gives it away.
import { result, review } from '../story/after.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { act } from '../rules/flow.js';
import { beat } from '../story/match.js';
import { HIT } from '../story/ring.js';
import { KIND_HIT } from '../story/kinds.js';

test('no two things in a match go by the same name', () => {
  for (const k in KIND_HIT) assert.ok(!(k in HIT), k);
});
test('there’s never a three without a one and a two', () => {
  for (const [k, l] of Object.entries({ ...HIT, ...KIND_HIT })) for (const t of l) {
    const n = t.match(/\b(One|Two|Three)\./g) || [];
    if (n.includes('Three.')) assert.deepEqual(n, ['One.', 'Two.', 'Three.'], `${k}: ${t}`);
    else if (n.length) assert.deepEqual(n, ['One.', 'Two.'], `${k}: ${t}`);
    assert.ok(!/\bThree\b(?!\.)/.test(t), `${k}: ${t}`);
  }
  // Up to two, a pin that works and a pin that doesn't are the same words.
  for (const k of ['three', 'theykick', 'late', 'ikick', 'fightwon', 'fightlost', 'myout', 'theirout']) for (const t of HIT[k]) assert.ok(t.startsWith('One. Two. '), `${k}: ${t}`);
});
test('stealing one ends with somebody being pinned, and either of you might be on top first', () => {
  const ways = new Set();
  let late = 0;
  let stolen = 0;
  for (let seed = 1; seed <= 60; seed++) {
    play(seed, 'shooter', { shows: 6, each: (S) => {
      if (S.stage !== 'match' || S.match.phase !== 'under' || S.match.kind) return;
      const c = structuredClone({ ...S, trail: null });
      act(c, { do: 'last', k: 'kick' });
      const l = c.match.log.slice(S.match.log.length), k = l.map((e) => e.k), won = c.match.res.winner === 'you';
      ways.add(k.join());
      if (k.at(-1) === 'late') {
        assert.equal(c.match.res.late, true);
        assert.doesNotMatch(result(c, c.match.res) + review(c, c.match.res), /fight|wouldn’t lie down/);
        late++;
      }
      if (won) {
        stolen++;
        assert.deepEqual(k.slice(-2), ['mypin', 'fightwon']);
        assert.ok(beat(c, l.at(-1)).startsWith('One. Two. Three.'));
      } else assert.ok(['late', 'fightlost'].includes(k.at(-1)));
    } });
  }
  assert.ok(late > 0);
  assert.ok(stolen > 10);
  assert.equal(ways.size, 5, [...ways].join(' / '));
});
