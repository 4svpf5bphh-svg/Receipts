import assert from 'node:assert/strict';
import test from 'node:test';
import { play } from '../tools/bots.js';
import { act, offers } from '../rules/flow.js';
import { book, boutOf } from '../rules/booker.js';
import { noDQ, endings } from '../rules/match.js';
import { options, together } from '../rules/scrap.js';
import { BARN, SHOWS } from '../rules/table.js';
import { total } from '../rules/debts.js';
import { SCENES } from '../rules/scenes.js';
import { AUTUMN_WORDS } from '../story/autumn.js';
import { WORDS } from '../story/scenes.js';
import { AUTUMN } from '../rules/autumn.js';
import { fits } from '../rules/later.js';
import { beat } from '../story/match.js';
import { homeLine } from '../story/home.js';
import { remember } from '../story/autumn.js';

const saved = {};
for (let seed = 1; seed <= 12 && Object.keys(saved).length < 3; seed++) play(seed, 'climber', { shows: 24, each(S) {
  if ([19, 20, 23].includes(S.show) && S.stage === 'town') saved[S.show] ??= structuredClone(S);
} });
function start(show, champ) {
  const S = structuredClone(saved[show]);
  if (champ) {
    S.champ = champ;
    S.people[champ].marks.said = null;
    book(S);
  }
  // The saved match still uses the old card and referee.
  if (show === 20) Object.assign(S.card, { mine: 'barn', ref: 'teddy', scout: false });
  S.asks = null;
  act(S, { do: 'in' });
  return S;
}
function bell(S) {
  act(S, { do: 'bell' });
  assert.ok(noDQ(S));
  act(S, { do: 'round', k: 'trick' });
  if (S.stage === 'receipt') act(S, { do: 'answer', k: S.returning.by === 'you' ? 'stiff' : 'take' });
}
const round = (S, k) => act(S, { do: 'round', k });
test('six more halls, six new bills, and letters from home', () => {
  assert.equal(SHOWS.length, 24);
  assert.deepEqual(SHOWS.filter(s => s.snow).map(s => s.town), ['kettle', 'halloway']);
  const S = saved[19];
  assert.ok(!S.people.apollo && S.departed.apollo);
  for (const k of ['family','pills','drink','business','parents','ex']) {
    assert.ok(total(k, 4) > total(k, 3));
    const q = structuredClone(S);
    q.burden = k;
    q.bills = [];
    const paid = homeLine(q);
    q.bills.push({ who: 'burden' });
    assert.notEqual(homeLine(q), paid);
    q.people.you.terms.lost = 3;
    assert.notEqual(homeLine(q), paid);
    if (k === 'parents') assert.doesNotMatch(homeLine(q), /ward|asks your dad/);
  }
  assert.ok(Object.keys(AUTUMN).length >= 12);
  for (const key of Object.keys(AUTUMN)) {
    assert.equal(SCENES[key], AUTUMN[key]);
    assert.equal(WORDS[key], AUTUMN_WORDS[key]);
    assert.ok(!fits({ ...S, show: 9 }, {}, key));
  }
  assert.equal(SCENES.flood.tour, 2);
  assert.ok(fits(S, {}, 'marketDay'));
  assert.ok(!fits({ ...S, results: [] }, {}, 'marketDay'));
  assert.equal(remember({ ...S, results: [], log: [] }, 'vic'), '');
});
test('a summer with no champion goes on. School teaches a new hold and home heals one lasting injury', () => {
  const S = play(3, 'idle', { shows: 18 });
  S.champ = null;
  S.returned = 18;
  const p = S.people.you;
  p.moves.push('hook');
  p.cash = 100;
  p.lasting = { back: 3, neck: 12 };
  act(S, { do: 'on' });
  const copy = structuredClone(S);
  act(copy, { do: 'rest', k: 'home' });
  assert.deepEqual(copy.people.you.lasting, { neck: 12 });
  act(S, { do: 'rest', k: 'school' });
  assert.ok(p.moves.includes('hammerlock'));
  act(S, { do: 'keep', i: 0 });
  const top = S.card.bouts.at(-1);
  assert.ok(top.vacant && top.title && !S.champ);
  assert.deepEqual([top.a, top.b], S.line.slice(0, 2).map(l => l.id));
});
test('no count out, disqualification or pin in the yard. Each thing can go either way, once', () => {
  const S = start(20, 'you');
  bell(S);
  for (const k of Object.keys(BARN)) {
    assert.equal(S.match.phase, 'yard');
    assert.throws(() => act(structuredClone(S), { do: 'last', k: 'stay' }));
    const seen = new Set();
    for (let i = 1; i < 60; i++) {
      const q = structuredClone(S);
      q.rng = i;
      const n = q.match.log.length;
      round(q, k);
      seen.add(q.match.log[n].k);
    }
    assert.equal(seen.size, 2);
    round(S, k);
    assert.ok(!options(S).some(o => o.k === k));
  }
  assert.ok(S.match.inside && !endings(S).some(o => o.k === 'dq'));
  act(S, { do: 'last', k: endings(S)[0].k });
  assert.equal(S.match.phase, 'over');
  const q = start(20);
  bell(q);
  round(q, 'in');
  assert.ok(q.match.inside && !q.match.spent.length);
});
test('all three can pin, be pinned or save. One three ends it. An unpinned champion gets a claim', () => {
  const S = start(23, 'you'), b = boutOf(S, 'you');
  assert.ok(b.title && b.third);
  bell(S);
  const { x, third } = S.match;
  const ids = ['you', x, third].sort(), by = new Set(), on = new Set(), savedBy = new Set();
  for (let i = 1; i <= 120; i++) {
    const q = structuredClone(S);
    q.rng = i;
    round(q, ['steal', 'wait', 'save'][i % 3]);
    if (!q.match.res) round(q, ['booked', x, third][Math.floor(i / 3) % 3]);
    const m = q.match, r = m.res;
    assert.deepEqual([r.a, r.b, r.third].sort(), ids);
    assert.equal(q.champ, r.winner);
    assert.equal(r.loser, r.on);
    if (![r.winner, r.on].includes('you')) {
      assert.equal(r.claim, 'you');
      assert.ok(q.people.you.marks.rematch > 23);
      assert.ok(q.log.some(e => e.k === 'claim'));
    }
    by.add(r.winner);
    on.add(r.on);
    assert.equal(m.log.filter(e => beat(q, e).includes('Three.')).length, 1);
    m.log.forEach((e, i) => {
      if (!['leg', 'kickFree', 'fallInThree'].includes(e.k)) return;
      assert.equal(m.log[i - 1].k, 'onTop');
      assert.match(beat(q, e), /^One\. Two\. /);
      assert.doesNotMatch(beat(q, m.log[i - 1]), /One\.|Two\.|Three\./);
    });
    for (const e of m.log.filter(e => e.k === 'leg')) {
      savedBy.add(e.by);
      assert.match(beat(q, e), /^One\. Two\. A hand on the leg/);
    }
    assert.match(beat(q, m.log.at(-1)), /^One\. Two\. Three\./);
  }
  for (const set of [by, on, savedBy]) assert.deepEqual([...set].sort(), ids);
});
test('a bargain can hold or fail, and the two of them have a say', () => {
  const S = start(23), b = boutOf(S, 'you'), x = b.third, y = b.a === 'you' ? b.b : b.a;
  // Give the third wrestler a choice even in a year when the two became friends.
  S.like[x].you = S.like[y].you = 0;
  S.receipts = S.receipts.filter(r => r.on !== "you");
  S.favours = S.favours.filter(f => f.to !== "you");
  S.like[x][y] = -3;
  const before = together(S, 'you', x, y);
  S.like[x][y] = 4;
  assert.ok(together(S, 'you', x, y) > before);
  assert.ok(offers(S, x).business.some(o => o.k === 'pair'));
  act(S, { do: 'talk', k: 'pair', who: x });
  act(S, { do: 'ok' });
  assert.ok(!offers(S, y).business.some(o => o.k === 'pair'));
  const kept = new Set();
  for (let i = 0; i < 50; i++) {
    const q = structuredClone(S);
    q.rng = i;
    bell(q);
    kept.add(q.match.friend);
  }
  assert.ok(kept.has(null) && kept.has(x));
});
test('the winner of a qualifier goes straight to Halloway', () => {
  let n = 0;
  for (let seed = 1; seed <= 15; seed++) play(seed, 'idle', { shows: 24, each(S) {
    if (S.show !== 24 || S.stage !== 'town' || !S.finalist || S.people[S.finalist].out) return;
    const b = S.card.bouts.at(-1);
    assert.ok(b.title && [b.a, b.b].includes(S.finalist));
    n++;
  } });
  assert.ok(n);
});
