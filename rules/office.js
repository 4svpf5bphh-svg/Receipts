import { SEATS, T } from './table.js';
import { ask, change, here, isHome, matchOf, note, others, sealed, seatOf, secret, shuffle, throwFor } from './state.js';
import { settle, sides } from './deals.js';
import { caseContents } from './cupboard.js';
import { catchOut } from './receipts.js';

const list = (S, k) => S.secret.filter((e) => e.day === S.day && e.k === k);
const choices = ['push', 'bury'];

export function* recommendations(S) {
  if (!T.list.includes(S.day)) return;
  for (const p of S.seats) {
    if (!p.office) continue;
    const names = others(p.id);
    const a = yield ask(S, p.id, 'officeList', { names });
    if (!names.includes(a?.who) || !choices.includes(a.kind)) continue;
    change(S, p, 'office', -1, 'putInWord');
    secret(S, 'recommend', { by: p.id, who: a.who, kind: a.kind });
    note(S, [p.id], 'myWord', { who: a.who, kind: a.kind });
  }
}

export function* pickBookings(S) {
  if (!T.list.includes(S.day)) return;
  const words = list(S, 'recommend');
  const order = shuffle(SEATS, S.seed + '|' + S.day + '|bookings');
  const office = (id) => seatOf(S, id).office;
  const adjustment = (id) => words.reduce((n, e) =>
    n + (e.who === id ? (e.kind === 'push' ? T.influence : -T.influence) : 0), 0);
  const dealt = [];
  for (const kind of choices) {
    const candidates = order.filter((id) =>
      !dealt.includes(id) && !seatOf(S, id).booking &&
      !(kind === 'push' && seatOf(S, id).caught) &&
      !S.secret.some((e) => e.k === 'booking' && e.who === id && e.kind === kind));
    const sense = kind === 'push' ? -1 : 1;
    const raw = (id) => office(id) + Number(words.some((e) => e.by === id));
    const onlyOffice = candidates.slice().sort((a, b) => sense * (raw(a) - raw(b)))[0];
    const id = candidates.sort((a, b) => sense * (office(a) + adjustment(a) - office(b) - adjustment(b)))[0];
    if (!id) continue;
    const p = seatOf(S, id);
    dealt.push(id);
    p.booking = { kind, left: T.bookings };
    change(S, p, 'over', kind === 'push' ? 1 : -1, kind);
    const mentions = words.filter((e) => e.who === id && e.kind === kind).length;
    secret(S, 'booking', { who: id, kind, mentions, influenced: id !== onlyOffice });
    note(S, [id], 'booking', { kind, mentions });
  }
  for (const d of S.deals)
    if (!d.row && d.day === S.day)
      for (const [a, b, terms] of sides(d))
        if (terms.includes('putInWord'))
          settle(S, d, a, b, 'putInWord', words.some((e) => e.by === a && e.who === b && e.kind === 'push') ? 'kept' : 'broken');
  for (const id of dealt)
    yield ask(S, id, 'booking', { decision: seatOf(S, id).booking.kind,
      mentions: words.filter((e) => e.who === id && e.kind === seatOf(S, id).booking.kind).length });
}

export function borrowable(S, p, unaffordable = false) {
  return S.day <= T.slate.through && p.slate + T.slate.advance <= T.slate.limit &&
    (unaffordable || p.cash < (T.due[S.day + 1] || 0) + p.arrears && !!T.due[S.day + 1]);
}

export function lend(S, p) {
  change(S, p, 'cash', T.slate.advance, 'slate');
  p.slate += T.slate.advance;
  note(S, [p.id], 'loan', { n: T.slate.advance });
  secret(S, 'loan', { who: p.id, n: T.slate.advance });
}

export function* askForLoan(S) {
  if (T.shop.includes(S.day)) return;
  for (const p of S.seats)
    if (borrowable(S, p) && (yield ask(S, p.id, 'slate', { short: T.due[S.day + 1] + p.arrears - p.cash })))
      lend(S, p);
}

export function repay(S, p, n = T.slate.payment, reason = 'slatePay') {
  const amount = Math.min(n, p.slate);
  if (!amount) return;
  p.slate -= amount;
  note(S, [p.id], reason, { n: amount });
}

export function envelopeLoan(S, p) {
  const amount = Math.min(p.cash, p.slate, T.slate.payment);
  change(S, p, 'cash', -amount, 'slatePay');
  repay(S, p, amount);
}

export function* requests(S) {
  const pending = {};
  for (const p of S.seats) {
    if (!p.slate || isHome(S, p.id) || throwFor(S, 'office-request|' + p.id) >= T.slate.ask) continue;
    const m = matchOf(S.tonight, p.id);
    const mate = S.tonight.cars[p.id];
    const claim = S.log.findLast(({ event: e }) => e.k === 'claim' && e.to === p.id)?.event;
    const options = [];
    if (m?.l === p.id && !sealed(m) && m.kind !== 'collar' && p.body.knee) options.push({ kind: 'up', who: m.w });
    if (claim) options.push({ kind: 'tell', who: claim.by, claim });
    const passenger = seatOf(S, mate);
    if (passenger && !passenger.bag.padlock && p.carNight !== S.day && passenger.carNight !== S.day &&
      ([p.id, mate].includes(S.tonight.tin) || Math.min(p.cash, passenger.cash) >= T.half))
      options.push({ kind: 'look', who: mate });
    const request = shuffle(options, S.seed + '|' + S.day + '|office|' + p.id)[0];
    if (!request) continue;
    const yes = (yield ask(S, p.id, 'officeRequest', { request })) === true;
    secret(S, 'officeRequest', { who: p.id, request, yes });
    if (!yes) change(S, p, 'office', -T.penalty, 'officeDeclined');
    else if (request.kind === 'tell') {
      repay(S, p, T.slate.payment, 'officeFavour');
      const c = request.claim.c;
      if (c.k === 'case' && c.v && !seatOf(S, c.who).caught && throwFor(S, 'office-check|' + p.id) < T.slate.check) {
        const packed = caseContents(S, seatOf(S, c.who), 'office', []);
        note(S, 'all', 'officeCheck', { who: c.who, packed });
        if (packed) catchOut(S, c.who);
      }
    } else pending[p.id] = request.kind;
    if (yes && request.kind === 'look') note(S, [p.id], 'officeLook', { who: request.who });
    if (request.kind === 'up') note(S, [p.id], 'officeAskedUp', { who: request.who });
    if (yes && request.kind === 'up') note(S, [p.id], 'officeUp', { who: request.who });
  }
  return pending;
}

export function settleUps(S, requests, cards) {
  const helped = new Set();
  for (const [id, kind] of Object.entries(requests)) {
    if (kind !== 'up') continue;
    const p = seatOf(S, id);
    if (cards[id]?.finish === 'up') {
      helped.add(id);
      repay(S, p, T.slate.payment, 'officeFavour');
    } else change(S, p, 'office', -T.penalty, 'officeDeclined');
  }
  return helped;
}

export function settleLook(S, p, plan, looked) {
  const pending = list(S, 'officeRequest').some((e) => e.who === p.id && e.yes && e.request.kind === 'look');
  if (!pending) return;
  if (looked) repay(S, p, T.slate.payment, 'officeFavour');
  else if (plan.bed !== 'half' || !plan.look) change(S, p, 'office', -T.penalty, 'officeDeclined');
}

export function* collectHat(S) {
  const gap = T.note * S.day - S.tin - S.bank;
  if (T.shop.includes(S.day)) {
    S.hatWaiting ||= gap > 0 && gap <= T.hat.gap;
    return;
  }
  const waiting = S.hatWaiting;
  S.hatWaiting = false;
  if (gap <= 0 || (!waiting && gap > T.hat.gap)) return;
  const gifts = {};
  for (const p of here(S).map((id) => seatOf(S, id))) {
    const amounts = T.hat.amounts.filter((n) => n <= p.cash);
    const amount = amounts.length > 1 ? yield ask(S, p.id, 'hat', { gap, amounts }) : 0;
    gifts[p.id] = amounts.includes(amount) ? amount : 0;
  }
  const total = Object.values(gifts).reduce((n, v) => n + v, 0);
  S.tin += total;
  for (const p of S.seats) {
    if (!gifts[p.id]) continue;
    change(S, p, 'cash', -gifts[p.id], 'hat');
    if (total >= gap) change(S, p, 'office', 1, 'hat');
  }
  secret(S, 'hat', { gifts, total });
}

export function officeMorning(S) {
  const hat = S.secret.findLast((e) => e.k === 'hat' && e.day === S.day - 1);
  if (hat) note(S, 'all', 'hatTotal', { total: hat.total });
  for (const p of S.seats) {
    if (!p.turn) continue;
    p.alignment = p.turn;
    note(S, 'all', 'turn', { who: p.id, alignment: p.alignment });
    delete p.turn;
  }
}

export function* crowd(S, results) {
  if (S.day === T.first) {
    const sides = {};
    for (const p of S.seats) {
      const a = yield ask(S, p.id, 'alignment');
      sides[p.id] = a === 'bad' ? 'bad' : 'good';
    }
    for (const p of S.seats) p.alignment = sides[p.id];
  }
  for (const r of results.filter((r) => r.robbed)) {
    const p = seatOf(S, r.win);
    if (p.turned) continue;
    const a = yield ask(S, p.id, 'turn', { foe: r.w });
    const alignment = a === 'sorry' ? 'good' : a === 'enjoy' ? 'bad' : p.alignment;
    if (alignment !== p.alignment) {
      p.turn = alignment;
      p.turned = true;
      change(S, p, 'over', 1, 'turn');
      secret(S, 'turn', { who: p.id, alignment });
    }
  }
}
