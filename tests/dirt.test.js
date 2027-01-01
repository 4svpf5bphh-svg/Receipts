import assert from 'node:assert/strict';
import test from 'node:test';
import { act, newGame } from '../rules/flow.js';
import { evidence, advantage, barred, handle, usePaper } from '../rules/dirt.js';
import { known } from '../rules/stir.js';
import { play } from '../tools/bots.js';
import { favour, heal, injure } from '../rules/state.js';

test('every paper has a subject and a source on the night it goes into the tin', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 10; seed++) play(seed, 'climber', { shows: 24, each(S) {
    const l = S.lot;
    if (S.stage !== 'town' || !l?.who) return;
    assert.ok(evidence(S).some(e => e.who === l.who && e.k === l.k && e.date === l.date));
    seen.add(l.k);
  } });
  assert.deepEqual([...seen].sort(), ['bill', 'letter', 'page', 'photo', 'report']);
});
test('the report buys an edge or a place, only until they heal', () => {
  const S = newGame({ seed: 1 });
  injure(S, 'rev', 'neck');
  handle(S, 'you', { k: 'report', who: 'rev', part: 'neck' });
  assert.ok(advantage(S, 'you', 'rev'));
  usePaper(S, 'you', 'rev', 'report');
  assert.ok(!advantage(S, 'you', 'rev') && barred(S, 'rev'));
  heal(S.people.rev, 3);
  assert.ok(!barred(S, 'rev'));
});
test('only the named wrestler answers for it. A page gives you the truth', () => {
  const S = newGame({ seed: 4 });
  act(S, { do: 'in' });
  handle(S, 'you', { k: 'photo', who: 'rev' });
  assert.throws(() => act(structuredClone(S), { do: 'talk', k: 'photo', who: 'vic' }));
  act(S, { do: 'talk', k: 'photo', who: 'rev' });
  assert.equal(favour(S, 'rev', 'you').why, 'photo');
  handle(S, 'you', { k: 'letter', who: 'ox' });
  const copy = structuredClone(S);
  usePaper(S, 'you', 'ox', 'letter');
  assert.ok(S.people.ox.office < copy.people.ox.office);
  usePaper(copy, 'you', 'ox', 'tell');
  assert.ok(favour(copy, 'ox', 'you'));
  handle(S, 'you', { k: 'page', who: 'vic', on: 'chip' });
  assert.ok(known(S, 'you', 'chip').fact);
});

import { preview } from '../rules/match.js';
import { openNight, wakeUp } from '../rules/night.js';
import { chanceOfFinish } from '../rules/dirt.js';
import { boutOf } from '../rules/booker.js';
import { DIRT } from '../rules/table.js';

test('strapping works for tonight and costs Body in the morning', () => {
  const S = newGame({ seed: 3 });
  act(S, { do: 'in' });
  injure(S, 'you', 'knees');
  assert.ok(preview(S, 'dropkick').hurt);
  act(S, { do: 'buy', item: 'strap' });
  assert.ok(!preview(S, 'dropkick').hurt);
  openNight(S);
  S.stage = 'night';
  const copy = structuredClone(S);
  delete copy.people.you.strapped;
  const n = wakeUp(S, 'car').body;
  assert.equal(wakeUp(copy, 'car').body - n, DIRT.strap);
  act(S, { do: 'sleep', k: 'car' });
  assert.equal(S.people.you.body, n);
  S.show++;
  assert.ok(preview(S, 'dropkick').hurt);
});

test('the same watch helps both wrestlers and the booker still has a say', () => {
  const S = newGame({ seed: 1 }), b = boutOf(S, 'you');
  const chances = [b.a, b.b].map(x => [20, 40, 65].map(n => {
    S.people[b.a].over = S.people[b.b].over = 50;
    S.people[x].office = n;
    const p = chanceOfFinish(S, b, x, true);
    assert.ok(p < 1 && p > chanceOfFinish(S, b, x));
    return p;
  }));
  assert.deepEqual(chances[0], chances[1]);
  assert.ok(chances[0][0] < chances[0][1] && chances[0][1] < chances[0][2]);
});

test('Norris catches the coins more often than Teddy. Both can bring a charge', () => {
  const S = newGame({ seed: 8 });
  act(S, { do: 'in' });
  act(S, { do: 'bell' });
  S.match.phase = 'under';
  S.people.you.items.coins = 1;
  const caught = ref => {
    let n = 0;
    for (let i = 1; i <= 200; i++) {
      const q = structuredClone(S);
      q.card.ref = ref;
      q.rng = i;
      act(q, { do: 'last', k: 'coins' });
      if (q.match.res.how === 'dq') {
        n++;
        assert.ok(q.charges.some(c => c.k === 'coins' && c.who === 'you'));
      }
      assert.ok(!q.people.you.items.coins);
    }
    return n;
  };
  const a = caught('norris'), b = caught('teddy');
  assert.ok(a > 70 && a < 110 && b > 0 && b < 25);
});

import { offers } from '../rules/talk.js';
test('the champion cannot promise a shot the doctor has ruled out', () => {
  const S = newGame({ seed: 11 });
  act(S, { do: 'in' });
  const shot = () => offers(S, S.champ).business.find(o => o.k === 'shot');
  assert.ok(shot() && !shot().off);
  injure(S, 'you', 'back');
  S.people.you.report = 'back';
  assert.ok(shot().medical && shot().off);
  assert.throws(() => act(structuredClone(S), { do: 'talk', k: 'shot', who: S.champ }));
  heal(S.people.you, 2);
  assert.ok(!shot().off);
});
