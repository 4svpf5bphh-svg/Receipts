// Why you do this for a living: what each reason costs, what it gives you, and what happens when you can't pay.
// Everything in here takes a seat. A year that was started before the threats were real keeps its old ones: `terms` says which it is.
import { roll } from './dice.js';
import { carHelp } from './car-help.js';
import { firstOf, npcs, SHOWS, T, tourOf } from './table.js';
import { change, injure, log, oweFavour } from './state.js';

// [which show of the tour, how much]. Winter first, and then every tour after it.
export const DEBTS = {
  pills: [[[2, 50], [5, 80]], [[2, 70], [5, 95]], [[2, 80], [5, 105]], [[2, 90], [5, 110]]],
  ex: [[[4, 90]], [[4, 125]], [[4, 145]], [[4, 160]]],
  family: [[[2, 40], [5, 65]], [[2, 55], [5, 75]], [[2, 65], [5, 85]], [[2, 70], [5, 95]]],
  drink: [[[2, 35], [5, 60]], [[2, 50], [5, 70]], [[2, 60], [5, 80]], [[2, 70], [5, 85]]],
  parents: [[[2, 32], [4, 36], [6, 40]], [[2, 42], [4, 46], [6, 50]], [[2, 48], [4, 52], [6, 58]], [[2, 52], [4, 56], [6, 62]]],
  business: [[[2, 25], [5, 40]], [[2, 30], [5, 50]], [[2, 40], [5, 60]], [[2, 45], [5, 70]]]
};
export const PERK = {
  pills: { doctor: 10 }, // how low your body can go before anybody stops you
  family: { ease: -5, gone: 3 }, // burnout, every night
  parents: { over: 1 }, // after every match
  ex: { half: 0.5 }, // what they leave you with, once they've been to the booker
  drink: { heal: 4, gone: -4 }, // body, every night
  business: {}
};
const OLD = [{ family: [40, 70], parents: [35, 75], ex: [50, 60], pills: [45, 65], drink: [40, 65], business: [30, 80] }, { family: [55, 80], parents: [50, 85], ex: [60, 75], pills: [60, 75], drink: [55, 75], business: [45, 95] }];
const terms = (S, id) => S.people[id].terms;
export const total = (k, tour = 1) => DEBTS[k][Math.min(tour, 4) - 1].reduce((n, [, q]) => n + q, 0);
// Is it still doing you some good, or has it gone?
export const has = (S, id, k) => S.burden === k && !!terms(S, id) && !terms(S, id).lost;
export const lost = (S, id, k) => S.burden === k && !!terms(S, id)?.lost;
export const doctorAt = (S, id) => (has(S, id, 'pills') ? PERK.pills.doctor : T.doctor);
export function nightly(S, id) {
  return { body: has(S, id, 'drink') ? PERK.drink.heal : lost(S, id, 'drink') ? PERK.drink.gone : 0, burn: has(S, id, 'family') ? PERK.family.ease : lost(S, id, 'family') ? PERK.family.gone : 0 };
}

export function firstBills(S, id) {
  const from = firstOf(S.show), t = terms(S, id);
  if (!t) return void OLD[from === 1 ? 0 : 1][S.burden].forEach((n, i) => S.bills.push({ who: 'burden', n, due: from + (i ? 4 : 1), i }));
  if (t.lost) return;
  DEBTS[S.burden][tourOf(S.show) - 1].forEach(([at, n], i) => S.bills.push({ who: 'burden', n, due: from + at - 1, i }));
  if (S.burden === 'ex') S.people[id].items.card = 1;
}
// How many times they've been paid, or have had to ask, so that the words can move on.
function tick(S, id, k) {
  const t = terms(S, id);
  if (!t) return 0;
  t.times ??= {};
  t.times[k] = (t.times[k] || 0) + 1;
  return t.times[k] - 1;
}
export const dueNow = (S) => S.bills.find((b) => b.due <= S.show);
// If you've got the money, it's gone before you've counted it. There's nothing to decide, so nobody asks.
export function settleUp(S, id) {
  const p = S.people[id];
  S.paid = [];
  for (const b of S.bills.filter((q) => q.due <= S.show)) {
    const helped = p.cash < b.n && carHelp(S, id, 'cash', b.n - p.cash);
    if (p.cash < b.n) continue;
    change(S, id, 'cash', -b.n);
    if (b.who === 'booker') change(S, id, 'office', 4);
    S.bills = S.bills.filter((q) => q !== b);
    S.paid.push({ who: b.who, n: b.n, i: b.i || 0, c: tick(S, id, 'pay ' + b.who), ...(helped ? { helped } : {}) });
  }
}
export function billOffers(S, b, id) {
  const p = S.people[id], list = [];
  if (p.cash >= b.n) return [{ k: 'pay', n: b.n }];
  if (p.cash >= (terms(S, id) ? b.n / 3 : 10) && !(b.part && terms(S, id))) list.push({ k: 'part', n: p.cash });
  // He'll do it once in a tour.
  if (b.who !== 'booker' && !S.bills.some((x) => x.who === 'booker') && terms(S, id)?.lent !== tourOf(S.show)) list.push({ k: 'booker', n: T.owed });
  // And nobody lends you more before they've had the last lot back.
  const mate = npcs(S).filter((x) => S.like[x][id] >= 2 && !(terms(S, id) && S.money.some((m) => m.from === id && m.to === x)) && S.people[x].cash >= b.n - p.cash).sort((x, y) => S.like[y][id] - S.like[x][id])[0];
  if (mate) list.push({ k: 'mate', who: mate, n: b.n - p.cash });
  list.push({ k: 'cannot', real: b.who === 'burden' && terms(S, id) ? (terms(S, id).warned ? 2 : 1) : 0 });
  return list;
}
export function payBill(S, k, id) {
  const b = dueNow(S), p = S.people[id], o = billOffers(S, b, id).find((x) => x.k === k);
  if (!o) throw new Error('Not that');
  const gone = () => { S.bills = S.bills.filter((x) => x !== b); };
  const c = tick(S, id, 'ask ' + b.who), paid = k === 'pay' ? tick(S, id, 'pay ' + b.who) : 0;
  let what = 0;
  if (k === 'pay') {
    change(S, id, 'cash', -b.n);
    if (b.who === 'booker') change(S, id, 'office', 4);
    gone();
  }
  if (k === 'part') {
    b.n = Math.round((b.n - p.cash) * 1.2);
    b.due = S.show + 1;
    b.late = 1;
    b.part = 1;
    change(S, id, 'cash', -p.cash);
  }
  if (k === 'booker') {
    change(S, id, 'office', -5);
    S.bills.push({ who: 'booker', n: T.owed, due: S.show + 2 });
    if (p.terms) p.terms.lent = tourOf(S.show);
    gone();
  }
  if (k === 'mate') {
    change(S, id, 'cash', -p.cash);
    change(S, o.who, 'cash', -o.n);
    S.money.push({ from: id, to: o.who, n: o.n, since: S.show });
    oweFavour(S, id, o.who, 'bill');
    gone();
  }
  if (k === 'cannot') {
    b.n = Math.round(b.n * 1.15);
    b.due = S.show + 2;
    b.late = 1;
    b.part = 0;
    if (o.real) what = o.real === 1 ? warn(S, id) : happens(S, id, b);
    else if (b.who === 'booker') change(S, id, 'office', -14);
    else if (terms(S, id)) change(S, id, 'office', -8);
    else {
      change(S, id, 'body', -16);
      change(S, id, 'burn', 10);
    }
  }
  S.said = { who: b.who, kind: 'bill', k, x: o.who, n: o.n, i: b.i || 0, c: k === 'pay' ? paid : c, r: Math.floor(roll(S) * 1000), what, big: !!SHOWS[S.show - 1].big };
}
// You get one of these in a year.
function warn(S, id) {
  terms(S, id).warned = S.show;
  change(S, id, 'burn', 6);
  log(S, { k: 'warned', who: id });
  return 'warn';
}
// And then it happens.
function happens(S, id, b) {
  const p = S.people[id], t = p.terms, big = !!SHOWS[S.show - 1].big, k = S.burden;
  log(S, { k: 'threat', who: id, what: k });
  if (k === 'pills') {
    // He still wants the rest of it, and he knows where you'll be.
    injure(S, id, 'knees', 4);
    change(S, id, 'body', -20);
    b.n = Math.round(b.n / 2);
    b.due = S.show + 3;
    p.out = 1;
    p.away = 'knees';
    return 'lost';
  }
  t.lost = S.show;
  S.bills = S.bills.filter((q) => q.who !== 'burden');
  if (k === 'family') change(S, id, 'burn', 25);
  if (k === 'parents') {
    change(S, id, 'burn', 15);
    if (!big) t.funeral = 1;
  }
  if (k === 'drink') {
    change(S, id, 'word', -12);
    change(S, id, 'office', -8);
    change(S, id, 'body', -10);
    t.late = S.show + 1;
  }
  if (k === 'business') {
    change(S, id, 'word', -12);
    change(S, id, 'office', -12);
  }
  return 'lost';
}
// It's on the same night as the show. You can't be at both.
export function funeral(S, id, go) {
  const p = S.people[id];
  p.terms.funeral = 0;
  log(S, { k: 'funeral', who: id, went: go ? 1 : 0 });
  if (go) {
    p.out = 1;
    p.away = 'funeral';
    change(S, id, 'burn', -10);
  } else change(S, id, 'burn', 20);
  S.said = { who: id, kind: 'funeral', k: go ? 'go' : 'stay' };
}

// The second missed call brings the warning. Ignore it and the ordinary
// consequences apply, even when every cash envelope was paid.
export function missedRequest(S,id) {
  const t = terms(S,id);
  if (t.lost) return;
  t.missed = (t.missed || 0) + 1;
  if (!t.warned && t.missed === 1) return 'miss';
  if (!t.warned) return warn(S,id);
  return happens(S,id,{});
}
