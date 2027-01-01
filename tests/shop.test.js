// Mrs Lamb's table: nobody sees a bid early, nobody bids what they haven't got, and everything does what it says.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { chanceOfFinish, interested } from '../rules/dirt.js';
import { act, newGame } from '../rules/flow.js';
import { seats, SHOWS } from '../rules/table.js';
import { GOODS, lotKind, LOTS, stock } from '../rules/shop.js';
import { bedtime, openEnvelopes, seal, spendThings, take, walkies, worth } from '../rules/lots.js';
import { bookerOffers } from '../rules/backstage.js';
import { offers } from '../rules/talk.js';
import { pleas } from '../rules/court.js';
import { boutOf, rival } from '../rules/booker.js';
import { apply, wakeUp } from '../rules/night.js';
import { GOOD } from '../story/office.js';
import { lotText } from '../story/shop.js';
import { result } from '../story/after.js';
import { MOVE } from '../story/moves.js';
import { existsSync } from 'node:fs';

const money = (S) => seats(S).reduce((n, x) => n + S.people[x].cash, 0);
// The first time that somebody's backstage and it's true.
function until(ok, kind = 'casual', from = 1, shows = SHOWS.length) {
  for (let seed = from; seed < from + 80; seed++) {
    let got = null;
    play(seed, kind, { shows, each: (S) => { if (!got && S.stage === 'back' && !S.said && ok(S)) got = structuredClone(S); } });
    if (got) return got;
  }
  throw new Error('It never came up');
}
const lot = (k) => (S) => S.lot?.k === k && S.champ !== 'you' && interested(S, 'you', S.lot.who) && S.lot.who !== 'you' && !S.lot.bids.you;

test('one thing a show from the second, five different slots in winter and six in each later tour, and the same for everybody', () => {
  for (let first = 1; first <= 40; first++) {
    const at = (show) => lotKind({ first, show });
    assert.equal(at(1), null);
    for (const from of [2, 7, 13, 19]) {
      const n = from === 2 ? 5 : 6;
      const list = Array.from({ length: n }, (_, i) => at(from + i));
      assert.equal(new Set(list).size, n);
      assert.ok(list.every(k => LOTS[k]));
      assert.equal(list.filter(k => ['watch', 'coach', 'lesson'].includes(k)).length, 2);
      assert.deepEqual(list, list.map((_, i) => at(from + i)));
    }
  }
});
test('one ordinary thing a night, each of them two or three times a year, and never twice in four shows', () => {
  const often = {};
  for (let seed = 1; seed <= 40; seed++) {
    const seen = [], kept = {};
    play(seed, seed % 2 ? 'climber' : 'random', { shows: 24, each(S) {
      if (S.stage !== 'back' || S.said) return;
      const list = stock(S), k = list.find((q) => q !== 'strap');
      assert.ok(list.length < 3);
      kept[S.show] ??= k;
      assert.equal(k, kept[S.show]);
      const p = S.people.you, hurt = p.body < 50 || [...Object.values(p.hurt), ...Object.values(p.lasting || {})].some(Boolean) || p.strapped === S.show;
      assert.equal(list.includes('strap'), hurt);
      if (seen.at(-1)?.[1] !== S.show) seen.push([k, S.show]);
    } });
    for (const [k, show] of seen) if (k) {
      assert.ok(!seen.some(([q, s]) => q === k && s < show && show - s <= 4), k);
      if (k === 'coins') assert.ok(!seen.some(([q, s]) => q === k && s < show && Math.ceil(s / 6) === Math.ceil(show / 6)));
      often[k] = (often[k] || 0) + 1;
    }
  }
  assert.deepEqual(Object.keys(often).sort(), Object.keys(GOODS).filter((k) => k !== 'strap').sort());
});
test('a year saved before there was only one shop gets tonight’s thing, and buying it changes nothing else', () => {
  const S = until((s) => s.show === 9 && stock(s)[0] !== 'strap' && !s.lot?.bids.you);
  delete S.people.you.shelf;
  const [k] = stock(S), lot = structuredClone(S.lot);
  S.people.you.cash = 90;
  act(S, { do: 'buy', item: k });
  assert.equal(S.people.you.cash, 90 - GOODS[k].price);
  assert.equal(stock(S)[0], k);
  act(S, { do: 'buy', item: k });
  assert.equal(S.people.you.cash, 90 - GOODS[k].price);
  assert.deepEqual(S.lot, lot);
});
test('your money goes in the envelope, comes back if you lose, and you can change your mind', () => {
  const S = until(lot('watch')), had = (S.people.you.cash = 60);
  const opening = S.lot.min;
  assert.throws(() => act(S, { do: 'bid', n: opening - 1 }), /Not that much/);
  act(S, { do: 'bid', n: opening });
  assert.equal(S.people.you.cash, had - opening);
  act(S, { do: 'bid', n: 60 });
  assert.equal(S.people.you.cash, 0);
  assert.throws(() => act(S, { do: 'bid', n: 61 }));
  assert.throws(() => act(S, { do: 'bid', n: 1 }));
  assert.throws(() => act(S, { do: 'bid', n: 20.5 }));
  assert.throws(() => act(S, { do: 'bid', n: -20 }));
  act(S, { do: 'bid', n: 0 });
  assert.equal(S.people.you.cash, had);
  act(S, { do: 'bid', n: opening });
  S.lot.eyes = ['ox'];
  S.people.ox.cash = 160;
  let lost = 0, won = 0;
  for (let i = 0; i < 40; i++) {
    const c = structuredClone(S), all = money(c);
    c.rng = i * 7919;
    openEnvelopes(c);
    const [who, n] = c.sold.bids[0];
    assert.equal(c.sold.to, who);
    assert.ok(c.sold.bids.every(([, m]) => m <= n));
    assert.equal(c.people.you.cash, who === 'you' ? had - opening : had);
    assert.equal(money(c), all + opening - n, 'only the winner pays');
    who === 'you' ? won++ : lost++;
  }
  assert.ok(lost);
});
test('nobody’s bid is written down before the tin’s opened, and the champion can only bury a paper', () => {
  const S = until((q) => lot('photo')(q) && q.lot.eyes.length);
  assert.deepEqual(S.lot.bids, {});
  S.champ = 'you';
  assert.throws(() => act(S, { do: 'bid', n: 20 }));
  S.lot.who = 'you';
  S.people.you.cash = 100;
  act(S, { do: 'bid', n: S.lot.min });
  S.lot.eyes = [];
  openEnvelopes(S);
  assert.equal(S.sold.to, 'you');
  assert.ok(!S.people.you.items.photo);
  for (let seed = 1; seed <= 20; seed++) play(seed, 'casual', { shows: SHOWS.length, each: (q) => {
    if (q.lot) assert.ok(Object.keys(q.lot.bids).every((x) => x === 'you'));
    if (q.stage === 'town' && q.lot) {
      if (q.lot.who !== q.champ) assert.ok(!q.lot.eyes.includes(q.champ));
      assert.ok(q.lot.eyes.every(x => interested(q, x, q.lot.who)));
    }
  } });
});
test('any seat can bid, not only yours', () => {
  const S = until(lot('coach'));
  S.lot.eyes = [];
  const x = seats(S).find((o) => o !== 'you' && o !== S.champ);
  S.people[x].cash = 50;
  seal(S, x, 30);
  openEnvelopes(S);
  assert.equal(S.sold.to, x);
  assert.equal(S.people[x].items.coach, 1);
});
test('the watch can change the finish, for you or for anybody else', () => {
  const S = until((q) => boutOf(q, 'you').lose === 'you' && q.time);
  S.people.you.items.watch = 1;
  S.promises = [];
  assert.ok(bookerOffers(S).some((o) => o.k === 'watch'));
  const b = boutOf(S, 'you');
  assert.ok(chanceOfFinish(S, b, 'you', true) > chanceOfFinish(S, b, 'you'));
  const failed = structuredClone(S);
  failed.rng = 4;
  act(failed, { do: 'booker', k: 'watch' });
  assert.equal(boutOf(failed, 'you').lose, 'you');
  assert.ok(!failed.people.you.items.watch);
  S.rng = 7;
  act(S, { do: 'booker', k: 'watch' });
  assert.equal(boutOf(S, 'you').win, 'you');
  assert.ok(!S.people.you.items.watch && !bookerOffers(S).some((o) => o.k === 'watch'));
  const T = until((q) => q.card.bouts.at(-1).lose !== 'you'), x = T.card.bouts.at(-1).lose;
  T.people[x].items.watch = 1;
  T.rng = 7;
  spendThings(T);
  assert.equal(T.card.bouts.at(-1).win, x);
  assert.equal(T.wound, x);
});
test('somebody who’s seen the photograph says yes, and sticks to it', () => {
  for (let i = 0; i < 25; i++) {
    const S = until((q) => boutOf(q, 'you').lose === 'you' && q.time > 1, 'casual', 1 + i * 3), x = rival(boutOf(S, 'you'), 'you');
    S.people.you.items.photo = 1;
    S.promises = [];
    S.like[x].you = -5;
    act(S, { do: 'talk', who: x, k: 'photo' });
    act(S, { do: 'ok' });
    assert.equal(offers(S, x).business.find((o) => o.k === 'lie').odds, 'yes');
    act(S, { do: 'talk', who: x, k: 'lie' });
    assert.equal(S.said.kind, 'yes');
    assert.equal(S.kept[x + S.show], true);
    assert.ok(!S.favours.some((f) => f.from === x && f.to === 'you'), 'and that’s it used');
  }
});
test('a bill, a lesson and a coach do what she says', () => {
  const win = (k) => {
    const S = until(lot(k));
    S.lot.eyes = [];
    S.people.you.cash = 60;
    const l = structuredClone(S.lot);
    act(S, { do: 'bid', n: 30 });
    openEnvelopes(S);
    return [S, l];
  };
  const [B, b] = win('bill');
  assert.ok(B.money.find((m) => m.from === b.who && m.to === 'you').n >= b.n);
  const [L, l] = win('lesson');
  assert.ok(L.people.you.moves.includes(l.move) && L.people.you.slots.fin === l.move);
  const [C] = win('coach'), was = C.people.you.over;
  act(C, { do: 'coach' });
  assert.equal(C.coach, 'you');
  assert.ok(C.people.you.over >= was);
  act(C, { do: 'ok' });
  assert.throws(() => act(C, { do: 'coach' }));
});
test('the solicitor’s card works once, in court or in a cell', () => {
  const S = until((q) => q.show > 2);
  S.people.you.items.card = 1;
  S.stage = 'court';
  S.court = { who: 'you', by: 'rev', k: 'shoot', weight: 3, judge: 'vic', step: 'charge' };
  S.people.rev.cash = 40;
  const had = S.people.you.cash;
  assert.ok(pleas(S).includes('card'));
  act(S, { do: 'plead', k: 'card' });
  assert.equal(S.court.guilty, false);
  assert.equal(S.people.you.cash, had + GOODS.card.costs);
  assert.ok(!S.people.you.items.card);
  S.people.you.items.card = 1;
  apply(S, { out: 1 }, null, { id: 'you' });
  assert.ok(!S.people.you.out && !S.people.you.items.card);
  apply(S, { out: 1 }, null, { id: 'you' });
  assert.equal(S.people.you.out, 1);
});
test('the blanket does one night, the dog does every night, and neither beats a motel for your body', () => {
  const S = until((q) => q.people.you.body < 60 && !q.people.you.pilled), p = S.people.you;
  S.night = { id: 'you' };
  p.dog = 0;
  p.items = {};
  const car = wakeUp(S, 'car').body, motel = wakeUp(S, 'motel').body;
  p.items.blanket = 1;
  assert.ok(wakeUp(S, 'car').body > car && wakeUp(S, 'car').body < motel);
  p.dog = 1;
  assert.equal(bedtime(p, 'car').own, 'dog');
  assert.ok(wakeUp(S, 'car').body < motel);
  p.cash = GOODS.dog.food;
  p.burn = 50;
  walkies(S);
  assert.deepEqual([p.cash, p.burn], [0, 50 + GOODS.dog.ease]);
  act(S, { do: 'dog' });
  assert.equal(p.dog, 0);
});
test('how you’d wake up is how you wake up, whatever you’ve brought with you', () => {
  for (const buys of [['dog'], ['blanket']]) for (let seed = 1; seed <= 20; seed++) {
    let due = null;
    play(seed, 'casual', { buys, shows: 12, each: (S) => {
      if (S.stage === 'night' && S.night.step === 'where') due = { car: wakeUp(S, 'car'), bar: wakeUp(S, 'bar'), motel: wakeUp(S, 'motel') };
      if ((S.stage === 'night' || S.stage === 'wild') && S.night?.step === 'ride' && due) {
        const p = S.people.you, want = due[S.night.where], owe = S.wild?.owe?.[0] || 0;
        const projected = Math.min(100, Math.max(0, Math.min(100, p.burn + owe) + (p.dog ? GOODS.dog.ease : 0)));
        if (!p.pilled) assert.equal(projected, want.burn);
        if (!p.pilled) assert.equal(p.body, want.body);
        due = null;
      }
    } });
  }
});
test('everything on sale has words and a picture, or knows that it hasn’t', () => {
  const S = until(lot('lesson'));
  for (const k of Object.keys(GOODS)) {
    assert.ok(GOOD[k][0] && GOOD[k][1], k);
    if (GOOD[k][2]) assert.ok(existsSync(`art/items/${GOOD[k][2]}.jpg`), k);
  }
  for (const k of Object.keys(LOTS)) {
    const t = lotText(S, { k, who: 'matron', n: 45, move: S.lot.move });
    assert.ok(t.length === 3 && !/[{}]|undefined/.test(t.join()), k);
    assert.ok(existsSync(`art/items/${t[2]}.jpg`), k);
    assert.ok(worth({ ...S, lot: { k, n: 45 } }, 'ox') >= LOTS[k].min, k);
  }
  take(Object.assign(S.people.you, { items: { watch: 2 } }), 'watch');
  assert.equal(S.people.you.items.watch, 1);
});

test('A result says the finisher that was used, and not one that was learnt afterwards', () => {
  let n = 0;
  for (let seed = 1; seed < 400 && n < 5; seed++) {
    const said = {};
    const S = play(seed, 'casual', { shows: 6, not: ['lesson'], each: (S) => { if (S.stage === 'match' || S.stage === 'after') for (const r of S.results) said[`${r.show} ${r.a} ${r.b}`] ??= result(S, r); } });
    const s = S.log.find((e) => e.k === 'sold' && e.what === 'lesson');
    if (!s || !S.results.some((r) => r.winner === s.who && r.show <= s.show && r.how === 'pin')) continue;
    n++;
    const the = MOVE[S.people[s.who].fin].the;
    for (const r of S.results) {
      assert.equal(result(S, r), said[`${r.show} ${r.a} ${r.b}`]);
      if (r.show <= s.show) assert.ok(!result(S, r).includes(the), result(S, r));
      const { fin, ...old } = r;
      if (r.show <= s.show && r.winner === s.who) assert.ok(!result(S, old).includes(the), 'an old save');
    }
  }
  assert.equal(n, 5);
});

test('the big company’s card leaves room for the solicitor’s', () => {
  const S = until(s => stock(s).includes('card') && !s.people.you.items.card);
  const p = S.people.you;
  p.card = true;
  p.cash = GOODS.card.price;
  act(S, { do:'buy', item:'card' });
  assert.ok(p.card && p.items.card);
  assert.equal(p.cash, 0);
});
