// Setting one of them on another. It's only any good if you see what came of it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { act } from '../rules/flow.js';
import { replies } from '../rules/approach.js';
import { offers } from '../rules/talk.js';
import { about, belief, ear, known, learn, tellings } from '../rules/stir.js';
import { boutOf, rival } from '../rules/booker.js';
import { road } from '../rules/later.js';
import { SCENES } from '../rules/scenes.js';
import { receipt } from '../rules/state.js';
import { npcs } from '../rules/table.js';
import { TEMPER } from '../seats/temper.js';
import { wildChoices } from '../rules/wild.js';

const nights = (n, ok = () => true, kind = 'casual') => {
  const out = [];
  for (let seed = 1; out.length < n && seed < n * 8; seed++) play(seed, kind, { shows: 5, each: (S) => { if (out.length < seed && S.stage === 'back' && !S.said && S.show > 1 && S.show < 5 && S.time && !S.did.told && ok(S)) out.push(structuredClone(S)); } });
  return out;
};
const onTo = (S, stage) => {
  for (let i = 0; i < 60 && S.stage !== stage; i++) {
    const action = S.said ? { do: 'ok' } : {
      receipt: { do: 'answer', k: S.returning?.where === 'chip' ? 'accident' : S.returning?.by === 'you' ? 'stiff' : 'take' },
      town: { do: 'in' },
      approach: S.asks && { do: 'reply', v: replies(S, S.asks).at(-1) },
      back: { do: 'bell' },
      doctor: { do: 'strap' },
      after: { do: 'ok' },
      eve: { do: 'ok' },
      missed: { do: 'ok' },
      bill: { do: 'pay', k: 'cannot' },
    }[S.stage] || next(S);
    assert.ok(action, `No way from ${S.stage} to ${stage} on show ${S.show}`);
    act(S, action);
  }
  assert.equal(S.stage, stage);
  return S;
};
const next = (S) => {
  if (S.stage === 'plus') {
    const { kind, answer } = S.plus.page;
    return answer ? { do: 'ok' } : { do: 'plus', k: { afternoon: 'no', studio: 'bed', beltMissing: 'booker' }[kind] };
  }
  if (S.stage === 'match') return S.match.phase === 'over' ? { do: 'ok' } : S.match.phase === 'plan' ? { do: 'round', k: 'call' } : S.match.phase === 'due' ? { do: 'round', k: 'keep' } : S.match.phase === 'answer' ? { do: 'round', k: 0 } : ['one', 'two'].includes(S.match.phase) ? { do: 'round', k: 'work' } : { do: 'last', k: { under: 'stay', cover: 'cover', gift: 'take' }[S.match.phase] };
  if (S.stage === 'court') return S.court.step === 'done' ? { do: 'ok' } : { do: 'plead', k: S.court.silly ? 'guilty' : S.court.who === 'you' ? 'own' : S.court.judge === 'you' ? 'let' : 'quiet' };
  if (S.stage === 'wild') return S.night.wild.step === 'done' ? { do: 'ok' } : { do: 'wild', k: wildChoices(S).find((c) => !c.off).k };
  if (S.stage === 'night') return S.night.step === 'where' ? { do: 'sleep', k: 'car' } : S.night.step === 'ride' ? { do: 'ride', who: 'alone' } : { do: 'scene', i: SCENES[S.night.scene].choices.findIndex((c) => !road(S, c)) };
};

test('there’s one name at a time, once a night, and never your own or theirs', () => {
  for (const S of nights(40)) {
    for (const x of npcs(S).filter((o) => !S.people[o].out)) {
      const y = about(S, 'you', x), e = ear(S, 'you', x, y);
      assert.ok(y && y !== x && y !== 'you' && !S.people[y].out);
      assert.ok(!e || ![x, y, 'you'].includes(e.who));
      assert.ok(offers(S, x).stir.some((o) => o.k === 'set' && !o.off));
      assert.ok(tellings(S, 'you', x).length <= 2);
    }
    const x = npcs(S).find((o) => !S.people[o].out);
    act(S, { do: 'talk', who: x, k: 'tale' });
    act(S, { do: 'ok' });
    S.time = 2;
    assert.ok(offers(S, x).stir.find((o) => o.k === 'set').off);
    assert.throws(() => act(S, { do: 'talk', who: x, k: 'tale' }));
  }
});
test('the truth is easier to believe, and you can only tell it if you know it', () => {
  for (const S of nights(20)) {
    S.known = [];
    assert.throws(() => act(S, { do: 'talk', who: 'ox', k: 'truth' }));
    learn(S, 'you', { k: 'dig', who: 'silk', on: 'ox' }, 'colt');
    if (S.people.silk.out || S.people.ox.out) continue;
    assert.equal(known(S, 'you', 'ox').by, 'silk');
    assert.equal(about(S, 'you', 'ox'), 'silk');
    assert.ok(belief(S, 'you', 'ox', 'silk', 'truth') > belief(S, 'you', 'ox', 'silk', 'tale'));
  }
});
test('when somebody settles it in the ring, they get them at the very next show, and you’re told how it went', () => {
  let met = 0, belts = 0, seen = 0;
  for (const S of nights(120)) {
    const x = npcs(S).filter((o) => TEMPER[o].way === 'ring' && !S.people[o].out && S.people[o].body > 60)[S.first % 3];
    if (!x) continue;
    act(S, { do: 'talk', who: x, k: 'tale' });
    const set = (S.sets || []).find((q) => q.show > S.show);
    if (!set) continue;
    const { a, b } = set, show = S.show;
    onTo(S, 'eve');
    if (!boutOf(S, a) || !boutOf(S, b) || S.eve.to === 'missed') continue;
    const main = S.card.bouts.at(-1);
    if ((main.enforcer || main.noDQ) && [main.a,main.b].some(id => [a,b].includes(id))) {
      assert.ok([main.a,main.b].includes(S.champ));
      continue;
    }
    seen++;
    if (rival(boutOf(S, a), a) === b) met++;
    if (boutOf(S, a).title) belts++;
    act(S, { do: 'ok' });
    onTo(S, 'after');
    const e = S.log.findLast((o) => o.k === 'set' && o.show === show);
    if (rival(boutOf(S, a), a) === b) assert.ok(e.met === S.show && [a, b].includes(e.won));
    assert.equal(S.sets.length, 0);
  }
  assert.ok(seen > 25 && met === seen, `${met} of ${seen}`);
  assert.ok(belts > 5);
});
test('never tell a lie to somebody who asks people to their face', () => {
  let n = 0;
  for (const S of nights(60)) {
    if (S.people.vic.out) continue;
    const y = about(S, 'you', 'vic');
    act(S, { do: 'talk', who: 'vic', k: 'tale' });
    if (S.said.e.how !== 'ask') continue;
    n++;
    assert.ok(receipt(S, 'vic', 'you') && receipt(S, y, 'you') && !(S.sets || []).some((q) => q.a === 'vic'));
  }
  assert.ok(n > 10);
});
test('if you’ve got the money, a bill comes out of your envelope, and nobody asks you to press anything', () => {
  let paid = 0;
  for (let seed = 1; seed <= 40; seed++) play(seed, 'climber', { shows: 12, each: (S) => {
    if (S.stage === 'after' && S.paid.length) paid++;
    if (S.stage === 'after') assert.ok(!S.bills.some((b) => b.due <= S.show && b.n <= S.people.you.cash && S.paid.every((q) => q !== b) && !S.paid.length));
  } });
  assert.ok(paid > 40);
});
