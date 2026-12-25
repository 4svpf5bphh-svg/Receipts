// Four cars, and a garage with a telephone box outside it.
import { SHOWS, T, price } from './table.js';
import { ahead, change, fell, here, lot, note, sealed, seatOf, secret, throwFor, topOf, trouble, trust } from './state.js';
import { readyNights } from './office.js';
import { neverMind, settleWhere } from './deals.js';
import { recast } from './week.js';

// The two who are on top tomorrow. Whoever has more fans is asked first.
export const stars = (S, people) => {
  const x = SHOWS[S.day + 1]?.big && !fell(S, S.day + 1) && topOf(S, S.day + 1);
  return x ? lot(S, [x.a, x.b].filter((id) => people.includes(id)), 'stars').sort((a, b) => seatOf(S, b).over - seatOf(S, a).over) : [];
};
export function* cars(S) {
  if (S.day < T.cars) return;
  const people = here(S),
    shut = (id) => seatOf(S, id).alone >= S.day,
    got = yield* sealed(S, 'cars', Object.fromEntries(people.filter((id) => !shut(id)).map((id) => [id, { ask: 'cars', first: stars(S, people).filter((x) => !shut(x)), free: people.filter((x) => x !== id && !shut(x)) }])));
  const want = (a, b) => {
    const i = (got[a]?.want || []).slice(0, T.preferences).indexOf(b);
    return i < 0 ? 0 : 1 / (i + 1);
  };
  const cars = {},
    solo = [];
  const pair = (a, b) => Object.assign(cars, { [a]: b, [b]: a });
  // Nobody will get in with somebody they've just found guilty. If there are two of those, they've got each other.
  const shunned = people.filter(shut);
  if (shunned.length > 1) pair(shunned[0], shunned[1]);
  if (shunned.length % 2) solo.push(shunned.at(-1));
  const free = (x) => people.includes(x) && !cars[x] && !solo.includes(x) && !shut(x);
  // There's only so much room for people who would rather be on their own.
  let room = Math.max(0, 2 * T.seats - people.length - solo.length);
  // Whoever is on top tomorrow chooses first, and nobody says no to them.
  for (const id of stars(S, people)) {
    if (!free(id)) continue;
    const mate = (got[id]?.want || []).slice(0, T.preferences).find((x) => x !== id && free(x));
    if (got[id]?.alone && room > 0) {
      solo.push(id);
      room--;
    } else if (mate) pair(id, mate);
  }
  const pairs = [];
  for (const a of people) for (const b of people) if (a < b && free(a) && free(b) && want(a, b) + want(b, a) > 0)
    // Both of them have to want it. One asking is half as good as two.
    pairs.push({ a, b, score: Math.min(want(a, b), want(b, a)) * 2 + Math.max(want(a, b), want(b, a)) * 0.5 + throwFor(S, 'pair|' + a + b) / 100 });
  pairs.sort((x, y) => y.score - x.score);
  for (const { a, b, score } of pairs) if (score > 1 && free(a) && free(b)) pair(a, b);
  for (const id of lot(S, people, 'alone')) if (room > 0 && free(id) && got[id]?.alone) {
    solo.push(id);
    room--;
  }
  for (const { a, b } of pairs) if (free(a) && free(b)) pair(a, b);
  const rest = lot(S, people.filter(free), 'pool');
  while (rest.length > 1) pair(rest.pop(), rest.pop());
  if (rest.length) solo.push(rest[0]);
  S.tonight.cars = cars;
  S.nights.at(-1).cars = { ...cars };
  settleWhere(S, ['ride'], (a, b) => (cars[a] === b ? true : (got[a]?.want || [])[0] === b ? 'lapsed' : (got[b]?.want || [])[0] === a ? false : 'lapsed'));
  neverMind(S);
  note(S, 'all', 'cars', { pairs: Object.entries(cars).filter(([a, b]) => a < b), alone: solo });
}

// What's in the car, between the two of you. Only whoever has the tin knows what's really in it.
export function haul(S, a, b, tin) {
  const cargo = [];
  for (const [k, owner, value] of [['tin', S.has.tin, tin], ['keys', S.has.keys, T.keys], ['belt', S.belt, T.belt]])
    if (owner && [a, b].includes(owner)) cargo.push({ k, owner, value });
  return { cargo, value: cargo.reduce((n, c) => n + c.value, 0) };
}
export function ready(S, id, mate) {
  const p = seatOf(S, id),
    { cargo, value } = haul(S, id, mate, S.has.tin === id ? S.tin : S.lid);
  return {
    cargo, value, price: price(p.over, S.fell.length),
    checks: {
      signed: !!p.signed && !p.owned,
      going: !S.gone,
      open: S.day >= T.go && S.day <= T.lastGo,
      fell: !!p.signed && fell(S, p.night),
      packed: readyNights(S, p) >= T.packed,
      call: !p.called && !p.known,
      enough: value + p.cash >= price(p.over, S.fell.length)
    }
  };
}
export function* garage(S) {
  if (S.day < T.garage) return;
  const c = S.tonight.cars,
    asks = {};
  for (const [id, mate] of Object.entries(c)) asks[id] = { ask: 'garage', mate, ...ready(S, id, mate) };
  const got = yield* sealed(S, 'garage', asks);
  const says = (id) => (['in', 'wait', 'leave', 'break', 'ring'].includes(got[id]?.does) ? got[id].does : 'in');
  // The café has two doors. Somebody can wait outside one of them all night, and lose whoever comes out of the other.
  // It's never anybody's choice that's undone: whoever is waiting did wait.
  const missed = (id) => says(c[id]) === 'in' && (says(id) === 'wait' || (says(id) === 'in' && lot(S, [id, c[id]], 'first')[0] === id)) && throwFor(S, 'doors|' + id) < T.doors;
  const late = new Set();
  // Cars break down. So do people who don't want to be somewhere.
  for (const id of here(S)) {
    const mate = c[id] || null;
    if (mate && mate < id) continue;
    const by = [id, mate].find((x) => x && says(x) === 'break' && says(c[x]) === 'in') || null;
    if (!by && throwFor(S, 'car|' + id) >= (mate ? T.breakdown : T.push)) continue;
    for (const x of [id, mate]) if (x) {
      seatOf(S, x).late = S.day + 1;
      late.add(x);
    }
    trouble(S, 'car', [id, mate], by, { late: [id, mate].filter(Boolean) });
  }
  const callers = [],
    cups = [];
  for (const [id, mate] of Object.entries(c)) {
    const mine = says(id),
      his = says(mate),
      p = seatOf(S, id);
    if (late.has(id)) continue;
    if (his === 'in') {
      if (mine === 'in') trust(p, mate, T.trust.coffee);
      if (mine === 'leave' || missed(id)) {
        seatOf(S, mate).late = S.day + 1;
        late.add(mate);
        trust(seatOf(S, mate), id, T.trust.left);
        if (missed(id)) note(S, [id], 'waited', { for: mate, in: mine === 'in' });
        else p.caughtFor.push(mate);
        trouble(S, 'left', [id], missed(id) ? null : id, { victim: mate });
      } else if (mine === 'ring') callers.push(id);
      else cups.push([mate, id]);
    } else if (mine === 'in') trust(p, mate, T.trust.coffee);
    else if (id < mate) {
      note(S, [id, mate], 'stayed', { a: id, b: mate });
      for (const [x, y] of [[id, mate], [mate, id]]) trust(seatOf(S, x), y, T.trust.stayed);
    }
  }
  // The calls are simultaneous. Take the price and what's in the car before anybody leaves.
  const calls = lot(S, callers, 'phone').map((id) => ({ id, mate: c[id], ...ready(S, id, c[id]), ...haul(S, id, c[id], S.tin) }));
  for (const call of calls) if (!phone(S, call)) cups.push([call.mate, call.id]);
  for (const [by, to] of cups) if (!late.has(by) && !late.has(to)) note(S, [by, to], 'coffee', { by, to });
  if (S.fell.length < T.fold && (late.size || S.gone)) recast(S);
}
// Has the call been made? If it hasn't, nobody saw anything.
function phone(S, { id, mate, checks, price: ask, cargo, value }) {
  if (!Object.entries(checks).every(([k, ok]) => ok || k === 'enough')) return false;
  const p = seatOf(S, id);
  p.called = true;
  secret(S, 'phone', { who: id, mate, value, price: ask, late: !!S.gone });
  // They count what's in the tin before they'll open the gate.
  if (S.gone || value + p.cash < ask) {
    note(S, [id], 'noJob', { why: S.gone ? 'gone' : 'short', value, price: ask });
    note(S, [mate], 'atPhone', { who: id });
    return true;
  }
  Object.assign(S, { gone: id, left: mate, cargo, value });
  // If the car's a bit short, they'll take the rest out of your pocket.
  change(S, p, 'cash', -Math.max(0, ask - value), 'fare');
  S.clear = p.cash + value >= p.arrears + p.slate + p.tinDebt + Object.entries(T.due).filter(([d]) => +d > S.day).reduce((n, [, v]) => n + v, 0);
  seatOf(S, mate).late = S.day + 1;
  trust(seatOf(S, mate), id, T.trust.left);
  if (cargo.some((x) => x.k === 'tin')) S.tin = S.lid = 0;
  if (cargo.some((x) => x.k === 'keys')) S.astray = { by: id };
  if (cargo.some((x) => x.k === 'belt')) S.belt = null;
  note(S, 'all', 'gone', { id, mate, cargo: cargo.map((x) => ({ ...x, ...(x.k === 'tin' ? { value: S.tin } : {}) })) });
  // The posters with their name on come down that night.
  for (const day of ahead(S)) {
    const x = topOf(S, day);
    if (![x.a, x.b].includes(id) || fell(S, day)) continue;
    x.state = 'fell';
    S.fell.push({ day, why: 'gone', who: [id] });
    note(S, 'all', 'fell', { night: day, n: S.fell.length, why: 'gone', who: [id], a: x.a, b: x.b });
  }
  if (S.fell.length >= T.fold) S.end = 'folded';
  return true;
}
