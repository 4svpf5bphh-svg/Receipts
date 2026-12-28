// The three nights in spring when your match isn't like the others. Each has to ask you something that no other match does.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { act } from '../rules/flow.js';
import { endings } from '../rules/match.js';
import { floors, outside, putOut, sides } from '../rules/jacks.js';
import { corners, handOdds, near } from '../rules/tag.js';
import { dashOdds, pulls } from '../rules/rope.js';
import { boutOf, claims, kindOf, standing } from '../rules/booker.js';
import { mend } from '../rules/mend.js';
import { claimSays, result, review, verdict } from '../story/after.js';
import { billed } from '../story/eve.js';
import { billing, floorLabel, matchBrief, noBelt, outLabel } from '../story/kinds.js';

const until = (show, phase, ok = () => true) => {
  for (let seed = 1; seed < 500; seed++) {
    let got;
    play(seed, 'climber', { shows: 12, each: (S) => { if (!got && S.show === show && S.stage === 'match' && S.match.phase === phase && ok(S)) got = structuredClone({ ...S, trail: null }); } });
    if (got) return got;
  }
  throw new Error('Never happened');
};
// The same moment, over and over, with different luck.
const tries = (S, a, n = 40) => Array.from({ length: n }, (_, i) => { const c = structuredClone(S); c.rng = (c.rng + i * 7919) | 0; act(c, a); return c; });
const said = (S) => { for (const t of [result(S, S.match.res), verdict(S.match.res)]) assert.ok(t && !/undefined|[{}]/.test(t), t); };

test('with everybody round the ring, it matters which side you land on', () => {
  const S = until(9, 'floor'), side = floors(S, 'you')[0], x = side.who[0];
  assert.equal(S.match.sides.flat().length, new Set(S.match.sides.flat()).size);
  assert.ok(!S.match.sides.flat().some((o) => o === 'you' || o === S.match.x));
  const land = (like, owed, settled = false) => {
    const c = structuredClone(S);
    // Leave room to measure both a catch and a kick, even after a good night’s sleep.
    c.people.you.body = 50;
    c.did.receipt = settled;
    c.receipts = owed ? [{ by: x, on: 'you', why: 'hurt', show: 8 }] : [];
    c.favours = [];
    for (const o of side.who) c.like[o].you = 0;
    c.like[x].you = like;
    const was = c.people.you.body, loud = c.match.meter;
    act(c, { do: 'round', k: 0 });
    return { body: c.people.you.body - was, loud: c.match.meter - loud, owed: c.receipts.length };
  };
  const friend = land(4), foe = land(-4), owed = land(0, true);
  assert.deepEqual([friend.body, foe.body, owed.body], [3, -5, -9]);
  assert.ok(friend.body > 0 && foe.body < 0 && owed.body < foe.body);
  assert.ok(foe.loud > friend.loud, 'the hall likes it better when they don’t like you');
  assert.equal(owed.owed, 0, 'that was the receipt');
  assert.equal(land(0, true, true).owed, 1, 'only one receipt settles in a match');
});
test('and at the end, they help whoever they like', () => {
  const S = until(9, 'under'), k = (c) => endings(c).find((o) => o.k === 'kick').p;
  assert.ok(!endings(S).some((o) => o.k === 'dq'), 'there’s no way out of it');
  const c = structuredClone(until(9, 'two', (q) => q.match.booked === 'lose'));
  c.vows = [];
  c.promises = [];
  const ending = (n) => { const d = structuredClone(c); d.people.you.body = d.people[d.match.x].body = 80; d.people.you.marks.times = 0; for (const o of d.match.sides.flat()) { d.like[o].you = n; d.like[o][d.match.x] = -n; } d.receipts = []; act(d, { do: 'round', k: 'spot' }); return d; };
  const loved = ending(5), hated = ending(-5);
  assert.ok(sides(loved, 'you').mine > 6 && sides(hated, 'you').theirs > 6);
  assert.ok(k(loved) > k(hated));
});
test('you choose a partner from another match, and the other one goes against you', () => {
  const S = until(10, 'pick'), c = near(S, 'you');
  assert.deepEqual(S.match.four, [c.a, c.b]);
  act(S, { do: 'round', k: c.b });
  assert.deepEqual([S.match.mate, S.match.foe, S.match.phase], [c.b, c.a, 'one']);
});
test('a partner who can’t stand you won’t take the tag', () => {
  const S = until(10, 'corner'), p = (n) => { S.like[S.match.mate].you = n; S.receipts = []; S.favours = []; return corners(S, 'you')[0].p; };
  assert.ok(p(5) > 0.9 && p(-5) < 0.3);
});
test('you can hand it over, or walk out, and it isn’t you that gets beaten', () => {
  const S = until(10, 'under'), m = S.match.mate;
  // Give the tag a fair chance regardless of earlier bad blood on this start.
  S.like[m].you = 1;
  S.receipts = [];
  S.favours = [];
  S.match.let = false;
  assert.ok(endings(S).length <= 4);
  let handed = 0;
  for (const c of tries(S, { do: 'last', k: 'hand' })) {
    said(c);
    const r = c.match.res;
    assert.equal(r.winner, S.match.x);
    if (r.how === 'tag') { handed++; assert.equal(r.on, m); assert.ok(c.favours.some((f) => f.from === 'you' && f.to === m) || S.favours.some((f) => f.to === 'you' && f.from === m)); }
  }
  assert.ok(handed && handed < 40 && handOdds(S, 'you') < 1);
  const [c] = tries(S, { do: 'last', k: 'walk' }, 1);
  said(c);
  assert.ok(c.receipts.some((r) => r.by === m && r.on === 'you'));
  assert.ok(c.charges.some((q) => q.k === 'walk'));
  // The other two aren't given a second match.
  act(c, { do: 'ok' });
  assert.equal(c.results.filter((r) => r.show === 10 && [r.a, r.b].includes(m)).length, 1);
});
const boss = (S) => S.match.x === S.champ;
test('the belt’s never on the line in a tag match, whatever happens in it', () => {
  let n = 0;
  for (let seed = 1; seed <= 60; seed++) play(seed, 'random', { shows: 11, each: (S) => {
    if (S.show !== 10 || !S.card) return;
    const top = S.card.bouts.at(-1), kind = kindOf(S, 'you');
    assert.equal(top.title, !!top.vacant);
    if (kind === 'tag') assert.ok(!boutOf(S, 'you').title);
    if (S.stage !== 'after') return;
    n++;
    assert.ok(top.vacant || !S.log.some((e) => e.k === 'crown' && e.show === 10));
  } });
  assert.ok(n > 30);
});
test('pin the champion in one, and you’re nearer a shot. So is your partner, if it’s them that does it', () => {
  const S = until(10, 'cover', boss), x = S.match.x, m = S.match.mate;
  const won = tries(S, { do: 'last', k: 'cover' }).find((c) => c.match.res.winner === 'you');
  assert.ok(claims(won, 'you') && !claims(won, m) && won.champ === x);
  const less = structuredClone(won);
  delete less.people.you.marks.pinned;
  assert.ok(standing(won, 'you') > standing(less, 'you') + 10);
  assert.ok(claimSays(won).startsWith('You pinned the champion'));
  const [gave] = tries(S, { do: 'last', k: 'hand' }, 1);
  assert.ok(claims(gave, m) && !claims(gave, 'you') && gave.champ === x);
  said(gave);
  // It's about this champion, and not the next one.
  won.champ = m;
  assert.ok(!claims(won, 'you'));
  const T = until(10, 'under', (q) => q.champ === 'you');
  const [lay] = tries(T, { do: 'last', k: 'stay' }, 1), [walked] = tries(T, { do: 'last', k: 'walk' }, 1);
  assert.ok(claims(lay, T.match.x) && !claims(walked, T.match.x));
  assert.deepEqual([lay.champ, walked.champ], ['you', 'you']);
});
test('a tag night that was saved when the belt was on the line comes back without it', () => {
  const S = until(10, 'pick', (q) => q.champ === 'you'), x = S.match.x;
  Object.assign(S, { stage: 'town', match: null, asks: null });
  S.card.bouts.at(-1).title = true;
  S.people[x].marks.shot = 10;
  mend(S);
  assert.ok(!S.card.bouts.at(-1).title && !S.people[x].marks.shot && noBelt(S) && billing(S, 'you')[0] === 'Tag match');
  assert.ok(!/line, against/.test(billed(S)));
});
test('on a rope, you can get ahead by force, or without anybody noticing', () => {
  const S = until(11, 'rope', (q) => q.match.booked === 'lose' && q.match.go === 1), before = structuredClone(S);
  assert.deepEqual(pulls(S, 'you').map((o) => o.k), ['haul', 'follow', 'cowbell']);
  before.match.lead = 0;
  before.people.you.body = before.people[before.match.x].body = 60;
  const p = (lead, sly) => dashOdds({ ...before, match: { ...before.match, lead, sly } }, 'you');
  assert.ok(p(2, 0) > p(0, 2) && p(0, 2) > p(0, 0) && p(0, 0) > p(-2, 0));
  const run = (k) => { const c = structuredClone(S); act(c, { do: 'round', k }); act(c, { do: 'round', k }); return c; };
  const U = until(11, 'under'), at = (sly) => ({ ...structuredClone(U), match: { ...structuredClone(U.match), sly, lead: 0 } });
  const cost = (sly) => tries(at(sly), { do: 'last', k: 'kick' }).filter((c) => { said(c); return c.match.res.winner === 'you'; }).map((c) => c.people.you.marks.refused);
  assert.ok(cost(2).length && cost(0).length);
  assert.ok(cost(2).every((x) => x !== 11) && cost(0).every((x) => x === 11), 'it only counts as refusing if it showed');
  assert.equal(run('follow').match.phase, run('haul').match.phase);
});

test('even under Norris, a dirty move on a rope never gets you thrown out', () => {
  const S = until(11, 'one');
  S.card.ref = 'norris';
  S.bribe = null;
  const dirty = { do: 'round', k: 'trick' };
  assert.ok(tries(S, dirty).every(c => c.match.res?.how !== 'dq'));
  S.match.kind = null;
  assert.ok(tries(S, dirty).some(c => c.match.res?.how === 'dq'));
});

test('a bell or a change of hands breaks a run. Quiet touches can follow it all the way', () => {
  const S = until(11, 'rope', q => q.match.booked === 'lose');
  const pull = k => ({ do: 'round', k });
  const first = tries(S, pull('follow')).find(c => c.match.sly);
  assert.deepEqual(first.match.run, [1, 1]);
  const next = tries(first, pull('follow')).find(c => c.match.sly);
  assert.deepEqual(next.match.run, [3, 3]);
  for (const c of [tries(first, pull('cowbell'), 1)[0], tries(first, pull('haul')).find(c => c.match.log.some(e => e.k === 'haul'))]) {
    assert.deepEqual(c.match.run, [0, 3]);
    assert.equal(c.match.sly, 0);
    assert.ok(c.match.log.some(e => e.k === 'broken'));
  }
  const old = structuredClone(first);
  delete old.match.run;
  assert.deepEqual(mend(old).match.run, [1, 1]);
});

test('both partners can save a pin at two. A tag back comes before the next move', () => {
  const C = until(10, 'corner');
  const tag = tries(C, { do: 'round', k: 'tag' }).find(c => c.match.log.some(e => e.k === 'tag'));
  assert.deepEqual(tag.match.log.slice(-2).map(e => e.k), ['backin', 'open']);
  const S = until(10, 'under'), { mate, foe, x } = S.match;
  const saves = like => {
    S.like[mate].you = S.like[foe][x] = like;
    return tries(S, { do: 'last', k: 'kick' }, 120).flatMap(c => c.match.log.filter(e => e.k === 'savepin').map(e => e.about));
  };
  const friends = saves(5);
  assert.deepEqual(new Set(friends), new Set([mate, foe]));
  assert.ok(friends.length > saves(-5).length);
});

test('Dot can cost you the belt in singles. A stoppage in a tag is no pin', () => {
  for (const show of [8, 10]) {
    const S = until(show, 'one', q => q.champ === 'you');
    S.card.ref = 'dot';
    S.people.you.body = 1;
    act(S, { do: 'round', k: 'spot' });
    const r = S.match.res;
    assert.equal(r.how, 'stop');
    if (show === 8) {
      assert.equal(S.champ, r.winner);
      assert.ok(S.people.you.marks.rematch > show);
      for (const line of [result(S, r), verdict(r), review(S, r)]) assert.match(line, /belt/);
    } else {
      assert.equal(S.champ, 'you');
      assert.ok(!claims(S, r.winner));
    }
  }
});

test('the rules box covers every special match, with cages and collars only for the belt', () => {
  const names = {
    jacks: 'Lumberjack match', tag: 'Tag match', rope: 'Bull rope match',
    anywhere: 'Falls count anywhere', falls: 'Best of three falls', quit: 'I Quit',
    triple: 'Triple threat', barn: 'Barn fight'
  };
  for (const [kind, name] of Object.entries(names)) {
    const [title, lines] = matchBrief({ match: { kind, x: 'birdie' }, card: {} });
    assert.equal(title, name);
    assert.equal(lines.length, 4);
    assert.ok(!lines.join(' ').includes('{'));
  }
  for (const collar of [false, true]) {
    const S = { match: { x: 'birdie' }, card: { cage: true, collar } };
    assert.equal(matchBrief(S), null);
    S.match.title = true;
    assert.equal(matchBrief(S)[0], collar ? 'Dog collar match' : 'Cage match');
  }
});

test('every lumberjack button shows the Body that actually changes and when a receipt settles', () => {
  const S = until(9, 'floor');
  const bodyNote = (n, who = 'Body') => n ? who + (n < 0 ? ' down ' : ' up ') + Math.abs(n) : who + ' stays the same';
  const owed = S.match.sides[0][0];
  S.receipts = [{ by: owed, on: 'you', why: 'hurt', show: 8 }];
  for (const body of [0, 50, 100]) for (const spent of [false, true]) {
    S.people.you.body = body;
    S.did.receipt = spent;
    for (const floor of floors(S, 'you')) {
      const copy = structuredClone(S), note = floorLabel(S, floor)[1];
      act(copy, { do: 'round', k: floor.k });
      assert.ok(note.includes(bodyNote(copy.people.you.body - body)), note);
      assert.equal(note.includes('you’ll be square'), !copy.receipts.some(r => r.by === owed && r.on === 'you'));
    }
  }
  const T = until(9, 'two');
  T.people[T.match.x].body = 2;
  const outsideMove = outside(T, 'you');
  putOut(T, 'you');
  assert.equal(T.people[T.match.x].body, 0);
  assert.match(outLabel(T, outsideMove)[1], /Body down 2/);
});
