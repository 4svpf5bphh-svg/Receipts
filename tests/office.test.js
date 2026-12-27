import assert from 'node:assert/strict';
import test from 'node:test';
import { act, newGame } from '../rules/flow.js';
import { book } from '../rules/booker.js';
import { settleBout } from '../rules/result.js';
import { startMatch, fightOdds, endings, noDQ } from '../rules/match.js';
import { wages } from '../rules/night.js';
import { OFFICE, T } from '../rules/table.js';
import { usedChair } from '../rules/office.js';

function defence() {
  const S = newGame({ seed: 23 });
  S.show = 2;
  S.champ = 'you';
  const b = book(S).bouts.at(-1);
  b.win = b.b;
  b.lose = b.a;
  return [S, b];
}
test('a stolen defence brings the office, a promise takes priority, a win clears the tour', () => {
  const [S,b] = defence();
  settleBout(S,b,{ winner:'you', shooter:'you', how:'shoot', stars:3 });
  assert.equal(S.sent, 'you');
  S.people.vic.marks.said = 'you';
  S.show++;
  const promised = book(S).bouts.at(-1);
  assert.equal(promised.b, 'vic');
  assert.ok(!promised.enforcer);
  S.show++;
  S.pairs = [['ox','you']];
  const next = book(S).bouts.at(-1);
  assert.ok(next.enforcer && next.win !== 'ox' && OFFICE.hard.includes(next.win));
  startMatch(S,'you');
  const p = fightOdds(S);
  S.people.you.marks.times = 4;
  assert.equal(fightOdds(S),p);
  settleBout(S,next,{ winner:'you', shooter:'you', how:'shoot', stars:3 });
  assert.equal(S.sent,null);
  assert.ok(!book(S).bouts.at(-1).enforcer);
});
test('a chair keeps the belt, costs a babyface fans, and the return has no disqualification', () => {
  const [S,b] = defence(), T = structuredClone(S);
  T.people.you.side = 'heel';
  for (const q of [S,T]) {
    settleBout(q,b,{winner:b.b, shooter:'you', chair:true, how:'dq', stars:3});
    assert.equal(q.champ,'you');
    assert.ok(usedChair(q,'you'));
    q.show++;
    const top = book(q).bouts.at(-1);
    assert.equal(top.b,b.b);
    startMatch(q,'you');
    q.match.phase = 'under';
    assert.ok(noDQ(q));
    assert.ok(!endings(q).some(o => o.k === 'dq'));
    q.show = 7;
    assert.ok(!usedChair(q,'you'));
  }
  assert.equal(T.people.you.over - S.people.you.over, OFFICE.fan);
});
test('Office shortfall takes at most the remaining wage', () => {
  const [S,b] = defence();
  S.people.you.office = 0;
  startMatch(S,'you');
  const r = settleBout(S,b,{ winner:b.b, shooter:'you', how:'shoot', stars:1 });
  assert.equal(r.short, OFFICE.hardCost * OFFICE.point);
  const pay = wages(S);
  assert.ok(pay.fine < 0 && pay.total >= 0);
  assert.equal(-pay.fine,Math.min(r.short,pay.base+pay.stars+pay.dock));
});

import { nextDefence } from '../rules/office.js';

test('every free enforcer can be sent, but a rebooking is not a second assignment', () => {
  const [S,b] = defence();
  S.people.matron = structuredClone(S.people.ox);
  S.sent = 'you';
  const free = Object.keys(S.people), seen = new Set(), rng = S.rng;
  for (let first=1; first<=60; first++) {
    S.first = first;
    const pick = nextDefence(S,free);
    assert.deepEqual(nextDefence(S,free),pick);
    seen.add(pick.id);
  }
  assert.equal(S.rng,rng);
  assert.deepEqual(seen,new Set(OFFICE.hard));
  assert.equal(S.lastEnforcer,undefined);
  b.b = 'ox';
  b.enforcer = true;
  settleBout(S,b,{winner:'ox',how:'pin',stars:3});
  assert.equal(S.lastEnforcer,'ox');
  S.champ = S.sent = 'you';
  S.pairs = [['you','rev']];
  S.show++;
  assert.equal(nextDefence(S,['you','ox','rev']),undefined);
  assert.equal(nextDefence(S,['you','ox','rev','dutch']).id,'dutch');
});

import { secondWay } from '../rules/office.js';
import { before, reply, skipped } from '../story/officeCost.js';

test('a chair after a fight costs extra and leaves the order ahead of the rematch', () => {
  const [S,b] = defence();
  settleBout(S,b,{winner:'you',shooter:'you',how:'shoot',stars:3});
  S.show++;
  const sent = book(S).bouts.at(-1);
  assert.ok(sent.enforcer);
  startMatch(S,'you');
  S.match.phase = 'under';
  S.people.you.office = OFFICE.soft;
  assert.match(before(S),/another 20 Office.*enforcer.*\$80 extra/);
  const r = settleBout(S,sent,{winner:sent.b,shooter:'you',chair:true,how:'dq',stars:3});
  assert.equal(r.extra,OFFICE.both);
  assert.equal(r.short,OFFICE.both * OFFICE.point);
  assert.equal(S.again.id,sent.b);
  assert.match(reply(S)[0],/First the enforcer.*return match/);
  S.show++;
  const next = book(S).bouts.at(-1);
  assert.ok(next.enforcer);
  assert.notEqual(next.b,sent.b);
  assert.equal(secondWay(S,'you'),undefined);
});

test('a fight after a chair incurs the same charge, only once and only that tour', () => {
  const [S,b] = defence();
  settleBout(S,b,{winner:b.b,shooter:'you',how:'dq',chair:true,stars:3});
  S.show++;
  startMatch(S,'you');
  S.match.phase = 'under';
  assert.match(before(S),/seen the chair.*another 20 Office/);
  const nextTour = structuredClone(S);
  nextTour.show = 7;
  assert.equal(secondWay(nextTour,'you'),undefined);
  for (const extra of [OFFICE.both,undefined]) {
    const r = settleBout(S,b,{winner:'you',how:'shoot',shooter:'you',stars:3});
    assert.equal(r.extra,extra);
    S.show++;
  }
});

test('leaving all three things twice running costs one Office at most once per tour', () => {
  const S = newGame({ seed:7 });
  S.time = T.things;
  const ring = () => {
    S.stage = 'back';
    const n = S.people.you.office;
    act(S,{ do:'bell' });
    return n - S.people.you.office;
  };
  assert.equal(skipped(S),'');
  assert.equal(ring(),0);
  S.show++;
  assert.match(skipped(S),/Office down 1/);
  S.time--;
  assert.equal(skipped(S),'');
  S.time++;
  S.did.told = true;
  assert.equal(skipped(S),'');
  S.did.told = false;
  assert.equal(ring(),1);
  S.show++;
  assert.equal(skipped(S),'');
  assert.equal(ring(),0);
});
