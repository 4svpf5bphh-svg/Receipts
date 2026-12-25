// The day. The only part of the game where what people do happens in the order that it arrives.
// Everybody can go and see a few people, answer whoever has come to see them, and then seal what they'll do tonight.
import { T } from './table.js';
import { about, change, here, note, seatOf, secret, throwFor } from './state.js';
import { options, tidy } from './match.js';
import { claim, claimLike, overhear } from './claims.js';
import { shake, valid } from './deals.js';
import { answerFavour, borrow, callIns, favours, payBack, refuse, sign } from './office.js';
import { dip, lendTin, repayTin } from './tin.js';
import { buy } from './shop.js';
import { ownUp } from './court.js';

export function cardFor(pg) {
  const out = options(pg);
  if (pg.tonight.keys === pg.id && !pg.tonight.stolen) out.drive = ['straight', 'long'];
  return out;
}
export function* day(S) {
  const D = (S.today = { left: {}, said: {}, inbox: {}, cards: {}, met: [], n: 0 });
  // Whoever is still on the road has nobody to talk to. They can only say what they'll do if they get there.
  const people = here(S),
    road = people.filter((id) => !about(S).includes(id));
  for (const id of people) Object.assign(D, { left: { ...D.left, [id]: road.includes(id) ? 0 : T.visits }, said: { ...D.said, [id]: {} }, inbox: { ...D.inbox, [id]: [] } });
  const send = (to, q) => !road.includes(to) && D.inbox[to]?.push({ id: ++D.n, to, ...q });
  for (const id of callIns(S)) if (people.includes(id)) send(id, { ask: 'office', night: seatOf(S, id).night, money: T.sign });
  for (const [id, q] of Object.entries(favours(S))) if (people.includes(id)) send(id, q);
  while (people.some((id) => !D.cards[id])) {
    const asks = {};
    for (const id of people) {
      const list = D.inbox[id].slice();
      if (!D.cards[id]) list.push({ id: 0, ask: 'day', ...(road.includes(id) ? { late: true } : {}) });
      if (list.length) asks[id] = list;
    }
    const got = yield { mode: 'open', name: 'day', asks };
    const { seat, id, a } = got || {};
    if (!people.includes(seat) || (road.includes(seat) && !a?.card)) continue;
    if (id) reply(S, seat, id, a || {}, send);
    else if (!D.cards[seat]) act(S, seat, a || {}, send);
  }
  // Whatever nobody got round to answering has gone by the time that the bell goes.
  for (const q of Object.values(D.inbox).flat()) {
    if (q.ask === 'office') refuse(S, q.to);
    if (q.ask === 'favour') answerFavour(S, q.to, q, false);
    if (['question', 'offer', 'loan'].includes(q.ask)) note(S, [q.from, q.to], 'unanswered', { by: q.to, to: q.from, ask: q.ask });
  }
  const cards = D.cards;
  S.today = null;
  return cards;
}
// Going to see somebody uses up one of your visits. You can say a few things to them once you're there.
function visit(S, a, b) {
  const D = S.today;
  if (a === b || !about(S).includes(b)) return false;
  if (!D.said[a][b]) {
    if (!D.left[a]) return false;
    D.left[a]--;
    D.said[a][b] = 0;
    if (!D.met.some((m) => m.includes(a) && m.includes(b))) {
      D.met.push([a, b]);
      note(S, 'all', 'met', { a, b });
    }
  }
  if (D.said[a][b] >= T.words) return false;
  D.said[a][b]++;
  return true;
}
function act(S, a, move, send) {
  const D = S.today,
    p = seatOf(S, a);
  if (move.card) {
    const allowed = cardFor({ day: S.day, id: a, me: p, tonight: S.tonight, here: here(S) });
    D.cards[a] = tidy(allowed, move.card);
    note(S, 'all', 'ready', { who: a });
    return;
  }
  const b = move.to;
  if (b) {
    if (move.offer && !valid(S, a, b, move.offer.give || [], move.offer.want || [])) return;
    if (move.tell && !claimLike(S, move.tell)) return;
    if (!visit(S, a, b)) return;
    if (move.ask) send(b, { ask: 'question', from: a, k: move.ask.k, who: move.ask.who || b, key: move.ask.key, v: move.ask.v });
    else if (move.tell) claim(S, a, b, move.tell);
    else if (move.offer) {
      // From where they're sitting, what you'd give is what they'd get.
      note(S, [a, b], 'offer', { a, b, give: move.offer.give, want: move.offer.want });
      send(b, { ask: 'offer', from: a, give: move.offer.want, want: move.offer.give, rounds: 0 });
    } else if (move.loan && S.has.tin === b && T.borrow.includes(move.loan)) {
      note(S, [a, b], 'askLoan', { a, b, n: move.loan });
      send(b, { ask: 'loan', from: a, n: move.loan });
    } else if (move.back && S.has.tin === b) repayTin(S, a, move.back);
  } else if (move.office === 'sign') {
    if (sign(S, a, move.why)) seen(S, a);
  } else if (move.office === 'borrow') {
    if (borrow(S, a)) seen(S, a);
  } else if (move.office === 'pay') {
    if (payBack(S, a)) seen(S, a);
  } else if (move.dip) dip(S, a, move.dip);
  else if (move.light && S.has.tin === a) note(S, 'all', 'light', { by: a, n: move.light });
  else if (move.buy) buy(S, a, move.buy, move);
  else if (move.alley) alley(S, p);
  else if (move.own) ownUp(S, a);
  else if (move.listen && !D['heard' + a]) {
    const [x, y] = move.listen;
    if (D.left[a] && x !== a && y !== a && D.met.some((m) => m.includes(x) && m.includes(y))) {
      D.left[a]--;
      D['heard' + a] = true;
      overhear(S, a, x, y);
    }
  }
}
// The door of the office is at the end of the corridor, and there's always somebody in the corridor.
function seen(S, who) {
  const eyes = here(S).filter((x) => x !== who && throwFor(S, 'corridor|' + who + '|' + x) < T.corridor);
  if (eyes.length) note(S, eyes, 'atOffice', { who });
}
// The man in the alley can get you through tonight. He can't get you through what comes after it, and he keeps a book.
function alley(S, p) {
  if (p.out < S.day || p.patched || p.cash < T.alley) return;
  change(S, p, 'cash', -T.alley, 'alley');
  p.patched = S.day;
  p.alley = S.day;
  p.out = Math.max(p.out, S.day + T.after2);
  note(S, [p.id], 'alley', { who: p.id });
  secret(S, 'alley', { who: p.id });
}
function reply(S, id, n, a, send) {
  const D = S.today,
    i = D.inbox[id].findIndex((q) => q.id === n);
  if (i < 0) return;
  const [q] = D.inbox[id].splice(i, 1);
  if (q.ask === 'office') a.sign ? sign(S, id, a.why) : refuse(S, id);
  else if (q.ask === 'favour') answerFavour(S, id, q, a.yes);
  else if (q.ask === 'question') {
    if (a.say && claim(S, id, q.from, a.say)) return;
    note(S, [id, q.from], 'silent', { by: id, to: q.from, about: q.k, who: q.who });
  } else if (q.ask === 'loan') {
    if (a.yes && lendTin(S, id, q.from, q.n, !!a.written)) return;
    note(S, [id, q.from], 'noLoan', { by: id, to: q.from, n: q.n, had: a.had });
  } else if (q.ask === 'offer') {
    if (a.yes && shake(S, q.from, id, q.want, q.give)) return;
    if (a.offer && q.rounds < T.counters && valid(S, id, q.from, a.offer.give || [], a.offer.want || [])) {
      note(S, [id, q.from], 'offer', { a: id, b: q.from, give: a.offer.give, want: a.offer.want });
      send(q.from, { ask: 'offer', from: id, give: a.offer.want, want: a.offer.give, rounds: q.rounds + 1 });
    } else note(S, [id, q.from], 'refused', { by: id, to: q.from, why: a.no || 'price' });
  }
}
// Whoever has the truck brings the ring. It can be late by accident.
export function drive(S, cards) {
  const by = S.tonight.keys;
  if (!by || S.astray) return;
  const meant = cards[by]?.drive === 'long';
  if (!meant && (S.day < T.truckFrom || throwFor(S, 'bolts') >= T.bolts)) return;
  if (meant) seatOf(S, by).astray = true;
  S.astray = { by };
  secret(S, 'truck', { who: by, meant });
}
