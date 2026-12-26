// After the bell: getting paid, the people you owe, where you sleep, who you ride with, and what happens on the way.
import { between, chance, clamp, pick, roll, shuffle } from './dice.js';
import { firstOf, npcs, SHOWS, T, tourOf } from './table.js';
import { dueBack, fits, road, short } from './later.js';
import {
  accuse, both, change, debt, even, grudge, injure, log, me, oweFavour, receipt, settle
} from './state.js';
import { overnight, whereTonight } from '../seats/mind.js';
import { SCENES } from './scenes.js';
import { bedtime, take } from './lots.js';
import { GOODS } from './shop.js';

export function wages(S) {
  const r = S.results.find((q) => q.show === S.show && (q.a === 'you' || q.b === 'you'));
  if (!r) return { total: 0 };
  const big = SHOWS[S.show - 1].big ? T.big : 1, p = me(S);
  const w = { base: Math.round(T.pay[r.pos] * big), stars: Math.round(r.stars * T.star * big), champ: S.champ === 'you' ? T.champ : 0, pictures: 0, dock: 0 };
  if (p.items.pictures) {
    w.pictures = Math.max(3, Math.round(p.over / 5));
    if (--p.items.pictures < 1) delete p.items.pictures;
  }
  if (r.shooter === 'you' && !r.gave) w.dock = -Math.round(w.base / 2);
  w.total = w.base + w.stars + w.champ + w.pictures + w.dock;
  change(S, 'you', 'cash', w.total);
  return w;
}
// The first bill's small, and the second isn't. Who's asking depends on why you do this for a living.
const DUE = { family: [40, 70], parents: [35, 75], ex: [50, 60], pills: [45, 65], drink: [40, 65], business: [30, 80] };
const LATER = { family: [55, 80], parents: [50, 85], ex: [60, 75], pills: [60, 75], drink: [55, 75], business: [45, 95] };
export function firstBills(S) {
  const from = firstOf(S.show), [a, b] = (from === 1 ? DUE : LATER)[S.burden];
  S.bills.push({ who: 'burden', n: a, due: from + 1, i: 0 }, { who: 'burden', n: b, due: from + 4, i: 1 });
}
export const dueNow = (S) => S.bills.find((b) => b.due <= S.show);
export function billOffers(S, b) {
  const p = me(S), list = [{ k: 'pay', n: b.n, off: p.cash < b.n }];
  if (p.cash >= b.n) return list;
  if (p.cash >= 10) list.push({ k: 'part', n: p.cash });
  if (b.who !== 'booker' && !S.bills.some((x) => x.who === 'booker')) list.push({ k: 'booker', n: T.owed });
  const mate = npcs(S).filter((x) => S.like[x].you >= 2 && S.people[x].cash >= b.n - p.cash).sort((x, y) => S.like[y].you - S.like[x].you)[0];
  if (mate) list.push({ k: 'mate', who: mate, n: b.n - p.cash });
  list.push({ k: 'cannot' });
  return list;
}
// If you've got the money, it's gone before you've counted it. There's nothing to decide, so nobody asks.
export function settleUp(S, id = 'you') {
  const p = S.people[id];
  S.paid = [];
  for (const b of S.bills.filter((q) => q.due <= S.show)) {
    if (p.cash < b.n) continue;
    change(S, id, 'cash', -b.n);
    if (b.who === 'booker') change(S, id, 'office', 4);
    S.bills = S.bills.filter((q) => q !== b);
    S.paid.push({ who: b.who, n: b.n, i: b.i || 0 });
  }
}
export function payBill(S, k) {
  const b = dueNow(S), p = me(S), o = billOffers(S, b).find((x) => x.k === k);
  const gone = () => { S.bills = S.bills.filter((x) => x !== b); };
  if (k === 'pay') {
    change(S, 'you', 'cash', -b.n);
    if (b.who === 'booker') change(S, 'you', 'office', 4);
    gone();
  }
  if (k === 'part') {
    b.n = Math.round((b.n - p.cash) * 1.2);
    b.due = S.show + 1;
    b.late = 1;
    change(S, 'you', 'cash', -p.cash);
  }
  if (k === 'booker') {
    change(S, 'you', 'office', -5);
    S.bills.push({ who: 'booker', n: T.owed, due: S.show + 2 });
    gone();
  }
  if (k === 'mate') {
    change(S, 'you', 'cash', -p.cash);
    change(S, o.who, 'cash', -o.n);
    S.money.push({ from: 'you', to: o.who, n: o.n, since: S.show });
    oweFavour(S, 'you', o.who, 'bill');
    gone();
  }
  if (k === 'cannot') {
    if (b.who === 'booker') change(S, 'you', 'office', -14);
    else {
      change(S, 'you', 'body', -16);
      change(S, 'you', 'burn', 10);
    }
    b.n = Math.round(b.n * 1.15);
    b.due = S.show + 2;
    b.late = 1;
  }
  S.said = { who: b.who, kind: 'bill', k, x: o.who, n: o.n, i: b.i || 0, r: Math.floor(roll(S) * 1000) };
}

export function openNight(S) {
  S.night = { ...whereTonight(S), id: 'you', step: 'where' };
}
// How you'd wake up after each, before anything happens on the road. The screen shows this, so it has to be right.
export function wakeUp(S, k) {
  const p = me(S), pill = p.pilled ? T.pill.after - p.pills * 5 : 0, c = (n) => clamp(n, 0, 100), more = bedtime(p, k);
  return { body: c(c(p.body + T.heal[k] + more.heal) + pill), burn: c(c(c(p.burn + easeOf(S, k) + more.ease) + (p.pilled ? 8 : 0)) + (p.dog ? GOODS.dog.ease : 0)) };
}
// A night at the bar is less of a rest when you can't have what everybody else is having.
const easeOf = (S, k) => (k === 'bar' && S.burden === 'drink' ? T.sober : T.ease[k]);
export function sleep(S, k) {
  const p = me(S), n = S.night;
  if (p.dog && k === 'motel') throw new Error('Not with a dog');
  n.where = k;
  change(S, 'you', 'cash', -T.cost[k]);
  const more = bedtime(p, k);
  change(S, 'you', 'body', T.heal[k] + more.heal);
  change(S, 'you', 'burn', easeOf(S, k) + more.ease);
  if (more.own === 'blanket') take(p, 'blanket');
  n.snug = more.own;
  p.hung = 0;
  if (k === 'bar') {
    p.hung = 1;
    n.with = shuffle(S, n.bar).slice(0, 3);
    for (const x of n.with) both(S, 'you', x, 1);
  }
  // Three of them have room. Somebody from the bar offers first.
  const pool = shuffle(S, npcs(S).filter((x) => !S.people[x].out && !(receipt(S, x, 'you') && S.like[x].you < -1)));
  const first = pool.filter((x) => n.with?.includes(x) || S.like[x].you >= 2 || dueBack(S, { ...n, mate: x }).length);
  n.rides = [...new Set([...first, ...pool])].slice(0, 3);
  // And now and then the only seat left is next to somebody who can't stand you.
  const foe = npcs(S).find((x) => !S.people[x].out && !pool.includes(x));
  if (foe && chance(S, 0.5)) n.rides[Math.min(2, n.rides.length)] = foe;
  n.step = 'ride';
}
export const crossed = (S, x) => S.people[x].side !== me(S).side;
export function ride(S, x) {
  const n = S.night, id = (n.id ??= 'you');
  n.mate = x === 'alone' ? null : x;
  // No money for petrol means that somebody else pays, or that you push.
  const broke = short(S, n.mate);
  if (broke && !n.mate) change(S, id, 'body', -6);
  change(S, id, 'cash', -(n.mate ? T.petrol : T.petrol * 2));
  if (n.mate) {
    if (!broke) both(S, id, x, 1);
    change(S, id, 'burn', -2);
  }
  n.scene = choose(S);
  if (SCENES[n.scene].who && SCENES[n.scene].who !== 'mate') n.cast = SCENES[n.scene].who;
  S.seen.push(n.scene);
  n.step = 'scene';
}
// A babyface and a heel in the same car is a story waiting for somebody to see it.
function choose(S) {
  const n = S.night, m = n.mate;
  const risky = (m && crossed(S, m)) || (n.where === 'bar' && n.with.some((x) => crossed(S, x)));
  const all = Object.keys(SCENES).filter((k) => fits(S, n, k)), list = all.filter((k) => !SCENES[k].kayfabe);
  const seen = all.filter((k) => SCENES[k].kayfabe);
  if (risky && seen.length && chance(S, 0.42)) return pick(S, seen);
  // Something that you started comes back first. Then whatever's between you and whoever is in the car.
  const back = dueBack(S, n), between = list.filter((k) => SCENES[k].between);
  if (back.length && chance(S, 0.75)) return pick(S, back);
  if (between.length && chance(S, 0.45)) return pick(S, between);
  // Then the ones about them, and the ones about where you slept.
  const rest = list.filter((k) => !SCENES[k].between), near = rest.filter((k) => SCENES[k].mate || SCENES[k].where);
  return near.length && chance(S, 0.7) ? pick(S, near) : rest.length ? pick(S, rest) : 'quiet';
}
export function scene(S, i) {
  const n = S.night, s = SCENES[n.scene], c = s.choices[i];
  if (road(S, c)) throw new Error('You can’t afford that');
  const lucky = c.odds === undefined ? null : chance(S, c.odds);
  const fx = { ...c.fx, ...(lucky === null ? {} : lucky ? c.win : c.lose) };
  n.answer = i;
  n.lucky = lucky;
  log(S, { k: 'scene', scene: n.scene, i, lucky, mate: n.mate });
  apply(S, fx, n.mate, n);
}
export function apply(S, fx, mate, n = {}) {
  const cast = (x) => (x === 'mate' ? mate : x === 'bar' ? n.with?.[0] : x);
  for (const k of ['over', 'office', 'word', 'body', 'burn', 'cash']) if (fx[k]) change(S, 'you', k, fx[k]);
  for (const [x, d] of Object.entries(fx.like || {})) if (cast(x)) both(S, 'you', cast(x), d);
  if (fx.owed && cast(fx.owed)) oweFavour(S, cast(fx.owed), 'you', 'road');
  if (fx.owe && cast(fx.owe)) oweFavour(S, 'you', cast(fx.owe), 'road');
  if (fx.receipt && cast(fx.receipt)) grudge(S, cast(fx.receipt), 'you', 'road');
  if (fx.even) even(S, cast(fx.even), n.id);
  // They pay you back what they've got, or you let them off.
  if (fx.collect || fx.forgive) {
    const x = cast(fx.collect || fx.forgive), owed = debt(S, x, n.id);
    if (fx.collect) {
      change(S, x, 'cash', -owed);
      change(S, n.id, 'cash', owed);
    }
    settle(S, x, n.id);
  }
  if (fx.taught) S.people[fx.taught].taught = S.show;
  if (fx.ask && mate) S.heardFrom = { by: mate, to: n.id };
  if (fx.pills) me(S).pills += fx.pills;
  if (fx.hurt) injure(S, 'you', fx.hurt, 2);
  if (fx.charge) accuse(S, 'you', fx.charge, mate === 'dutch' ? 'birdie' : 'dutch', 2);
  if (fx.bill) S.bills.push({ who: fx.bill, n: between(S, 22, 34), due: S.show + 2, i: 0 });
  if (fx.out && me(S).items.card) {
    take(me(S), 'card');
    log(S, { k: 'bailed', who: n.id });
  } else if (fx.out) {
    me(S).out = 1;
    log(S, { k: 'cell', who: 'you' });
  }
  if (fx.mateBody && mate) change(S, mate, 'body', fx.mateBody);
  if (fx.mateOver && mate) change(S, mate, 'over', fx.mateOver);
}
export function morning(S) {
  const p = me(S);
  overnight(S);
  if (p.pilled) {
    p.pilled = 0;
    change(S, 'you', 'body', T.pill.after - p.pills * 5);
    change(S, 'you', 'burn', 8);
    // Taken often enough, one morning you don't wake up in time.
    if (p.pills >= 3 && chance(S, 0.15 * (p.pills - 1))) {
      p.out = 1;
      p.slept = 1;
      log(S, { k: 'slept', who: 'you' });
    }
  }
  for (const k in p.hurt) p.hurt[k] = Math.max(0, p.hurt[k] - (S.night?.where === 'motel' ? 1 : S.show % 2));
  if (p.crew) p.crew--;
}
