import test from 'node:test';
import assert from 'node:assert/strict';
import { act, offers } from '../rules/flow.js';
import { bookerOffers } from '../rules/backstage.js';
import { book, boutOf } from '../rules/booker.js';
import { grantOdds, leave, willing } from '../rules/apollo.js';
import { SHOWS } from '../rules/table.js';
import { play } from '../tools/bots.js';
import { nextTour } from '../rules/tours.js';
import { result } from '../story/after.js';
import { G, load } from '../solo/game.js';
import { season, placeArt } from '../screens/art.js';

test('a saved spring can carry on to July. Each page still loads', () => {
  const seen = new Set();
  globalThis.localStorage = { getItem(key) {
    assert.equal(key, 'receipts-belt-1');
    return this.value;
  } };
  for (let seed = 1; seed <= 5; seed++) play(seed, 'random', { shows: 18, each(S) {
    if (S.show > 12) return;
    const mark = [S.show, S.stage, S.said?.kind, S.match?.phase, S.night?.step].join();
    if (seen.has(mark)) return;
    seen.add(mark);
    localStorage.value = JSON.stringify(S);
    G.S = null;
    const fresh = load();
    assert.equal(fresh.v, 1);
    assert.equal(fresh.stage, S.stage);
    if (S.show === 12 && S.stage === 'end') {
      act(fresh, { do: 'on' });
      assert.equal(fresh.show, 13);
      assert.equal(fresh.stage, 'home');
      assert.ok(fresh.people.apollo);
    }
  } });
  assert.ok([...seen].some(k => k.startsWith('10,match,,pick')));
  assert.ok([...seen].some(k => k.startsWith('12,end')));
});

test('the same six towns, with the snow gone', () => {
  assert.deepEqual(new Set(SHOWS.slice(12, 18).map(s => s.town)), new Set(SHOWS.slice(6, 12).map(s => s.town)));
  season(2);
  assert.equal(placeArt('drive').src, 'art/places/drive-spring.jpg');
  season(3);
  assert.equal(placeArt('drive').src, 'art/places/drive-summer.jpg');
  assert.equal(placeArt('diner').src, 'art/places/diner-spring.jpg');
});

test('Apollo’s contract holds for both sides of the card. Help is a favour', () => {
  let refused = 0, asked = 0, there = 0, away = 0, called = 0, booked = 0;
  for (let seed = 1; seed <= 18; seed++) {
    const S = play(seed, 'climber', { shows: 18, each(q) {
      if (q.show < 13 || !q.card) return;
      if (q.stage === 'approach' && !q.said && ['duecash', 'dueword'].includes(q.asks.k)) {
        const c = structuredClone(q), x = c.asks.who;
        if (c.favours.some(f => f.from === 'you' && f.to === x && f.why === 'help')) {
          act(c, { do: 'reply', v: 'no' });
          assert.ok(c.receipts.some(r => r.by === x && r.on === 'you'));
          refused++;
        }
      }
      const b = boutOf(q, 'apollo');
      if (!b) return;
      if (q.stage === 'town') {
        assert.equal(q.show === 18 ? b.lose : b.win, 'apollo');
        if (q.show === 18) assert.equal(q.plans.apollo, 'job');
        booked++;
      }
      if (q.stage === 'approach' && q.asks.k === 'second' && !q.said) {
        const c = structuredClone(q);
        act(c, { do: 'reply', v: 'no' });
        assert.ok(!c.vows?.some(v => v.by === 'you' && v.asked));
        called++;
      }
      if (q.stage !== 'back' || b.lose !== 'you') return;
      assert.ok(!bookerOffers(q).some(o => ['watch', 'finish'].includes(o.k)));
      assert.ok(!offers(q, 'apollo').business.some(o => o.k === 'lie'));
      if (q.said?.k === 'help') asked++;
    } });
    for (const r of S.results.filter(r => r.booked === 'apollo')) {
      there += r.hands.length;
      away += r.absent.length;
      if (r.loser === 'apollo' && r.hands.length === 2) assert.match(result(S, r), /three of them/);
    }
    assert.notEqual(S.champ, 'apollo');
    for (const k of ['favours', 'receipts', 'vows', 'money', 'promises']) assert.ok(!JSON.stringify(S[k]).includes('apollo'));
    assert.ok(!S.people.apollo);
    assert.equal(Object.values(S.people).reduce((n, p) => n + p.nights, S.departed.apollo.nights), 18);
    nextTour(S);
    assert.ok(!S.people.apollo);
    for (const r of S.results) assert.doesNotMatch(result(S, r), /undefined/);
  }
  assert.ok(refused && asked && away && there && called && booked > 80);
});

test('friends and debts count. An enemy can take back the advantage', () => {
  const S = play(2, 'climber', { shows: 12 });
  S.favours = S.receipts = [];
  S.like.vic.you = 0;
  const n = willing(S, 'vic', 'you');
  S.favours = [{ from: 'vic', to: 'you' }];
  assert.ok(willing(S, 'vic', 'you') > n);
  S.receipts = [{ by: 'vic', on: 'you' }];
  assert.ok(willing(S, 'vic', 'you') < n);
  const hands = ['vic', 'birdie'];
  assert.ok(grantOdds({}, 1) <= 0.05);
  assert.ok(grantOdds({ hands }, 0.5) > 0.45 && grantOdds({ hands }, 0.5) < 0.55);
  assert.ok(grantOdds({ hands, against: 'chip' }, 0.5) < grantOdds({ hands }, 0.5));
  act(S, { do: 'on' });
  S.champ = 'apollo';
  leave(S);
  assert.equal(S.champ, null);
  // Use a date already in the book for the first show after a handback.
  S.show++;
  S.sets = [{ a: 'vic', b: 'silk', show: S.show }];
  const main = book(S).bouts.at(-1);
  assert.ok(main.vacant && main.title);
  assert.deepEqual([main.a, main.b], S.line.slice(0, 2).map(q => q.id));
});

test('the fair remembers your partner, the turn and a night with the belt', async () => {
  const { fits } = await import('../rules/later.js');
  const S = play(7, 'casual', { shows: 12 });
  act(S, { do: 'on' });
  const r = S.results.find(q => q.kind === 'tag'), n = { mate: r.mate };
  r.walk = true;
  assert.ok(fits(S, n, 'stub') && !fits(S, n, 'doubles'));
  r.walk = false;
  assert.ok(!fits(S, n, 'stub') && fits(S, n, 'doubles'));
  S.log = [];
  S.people.you.before = 0;
  assert.ok(!fits(S, n, 'twoSides') && !fits(S, n, 'imitation'));
  S.log.push({ k: 'turn', who: 'you', show: 9 });
  S.people.you.before = 2;
  assert.ok(fits(S, n, 'twoSides') && fits(S, n, 'imitation'));
});
