// The tin. What's written on the lid is what ought to be in it. What's really in it is only known to whoever is holding it.
import { SHOWS, T } from './table.js';
import { change, note, others, seatOf, secret, throwFor, trust } from './state.js';

export function put(S, n) {
  S.lid += n;
  S.tin += n;
}
// Something has to be paid for. If it isn't all there, everybody finds that out at the worst possible moment.
export function spend(S, n, what) {
  if (S.tin >= n) {
    put(S, -n);
    return true;
  }
  const { lid, tin } = S;
  if (lid > tin) counted(S, what);
  S.tin = S.lid = 0;
  note(S, 'all', 'empty', { what, n, had: tin });
  return false;
}
export function counted(S, where) {
  const { lid, tin: real } = S;
  note(S, 'all', 'counted', { where, lid, real, short: Math.max(0, lid - real), held: S.held.map((h) => ({ ...h })) });
  S.lid = S.tin;
  S.held = S.has.tin ? [{ id: S.has.tin, day: S.day }] : [];
}
export function bankIt(S) {
  if (!S.banking) return;
  S.banking = false;
  const by = S.has.tin;
  if (!by || by === S.gone) return;
  counted(S, 'bank');
  S.bank += S.tin;
  note(S, 'all', 'banked', { by, n: S.tin });
  S.tin = S.lid = 0;
}
// Now and then somebody sees them with the lid off. They could be taking some, lending some, or putting it back.
function lidOff(S, id) {
  const eyes = others(S, id).filter((x) => throwFor(S, 'lid|' + id + '|' + x) < T.notice);
  if (eyes.length) note(S, eyes, 'lidOff', { who: id });
}
// Whoever is holding it can take some out, or put some back. Whatever you've had out of it, you owe it.
export function dip(S, id, n) {
  const p = seatOf(S, id);
  if (S.has.tin !== id || !Number.isInteger(n) || !n) return false;
  if (n > 0 && (S.tin < n || !T.dip.includes(n))) return false;
  if (n < 0 && (p.cash < -n || p.tinDebt < -n)) return false;
  S.tin -= n;
  p.dipped += n;
  change(S, p, 'cash', n, 'tin');
  change(S, p, 'tinDebt', n, 'tin');
  if (n < 0 && p.written) {
    const back = Math.min(p.written, -n);
    p.written -= back;
    S.lid += back;
  }
  secret(S, 'dip', { who: id, n });
  note(S, [id], 'dip', { who: id, n });
  lidOff(S, id);
  return true;
}
export function lendTin(S, by, to, n, written) {
  if (S.has.tin !== by || by === to || S.tin < n || n <= 0) return false;
  const p = seatOf(S, to);
  S.tin -= n;
  change(S, p, 'cash', n, 'lent');
  change(S, p, 'tinDebt', n, 'lent');
  if (written) {
    S.lid -= n;
    p.written = (p.written || 0) + n;
    note(S, 'all', 'tinLoan', { by, to, n });
  } else {
    seatOf(S, by).dipped += n;
    note(S, [by, to], 'tinLoan', { by, to, n, quiet: true });
    secret(S, 'quietLoan', { by, to, n });
    lidOff(S, by);
  }
  trust(p, by, T.trust.lent);
  return true;
}
export function repayTin(S, id, n) {
  const p = seatOf(S, id),
    holder = S.has.tin;
  if (!holder || holder === id || p.cash < n || p.tinDebt < n || n <= 0) return false;
  change(S, p, 'cash', -n, 'repaid');
  change(S, p, 'tinDebt', -n, 'repaid');
  S.tin += n;
  const back = Math.min(p.written || 0, n);
  p.written = (p.written || 0) - back;
  S.lid += back;
  if (back < n) {
    seatOf(S, holder).dipped -= n - back;
    lidOff(S, holder);
  }
  note(S, back ? 'all' : [id, holder], 'tinBack', { who: id, to: holder, n });
  return true;
}

// The man in the door, before the bell. If he isn't paid, you don't go on.
export function door(S, cards = {}) {
  const due = T.due[S.day] || 0;
  for (const id of S.cast) {
    const p = seatOf(S, id);
    if (id === S.gone) continue;
    const n = due + p.arrears;
    if (!n) continue;
    const short = due && cards[id]?.door === 'short';
    if (p.cash >= n && !short) {
      change(S, p, 'cash', -n, 'paid');
      change(S, p, 'arrears', -p.arrears, 'paid');
      note(S, [id], 'paid', { who: id, n });
    } else if (due) {
      change(S, p, 'arrears', due + T.late, 'late');
      p.door = S.day;
      note(S, 'all', 'door', { who: id });
      note(S, [id], 'owes', { n: p.arrears, had: p.cash });
      if (short && p.cash >= n) {
        secret(S, 'pretended', { who: id });
        const eyes = others(S, id).filter((x) => throwFor(S, 'flush|' + id + '|' + x) < T.flush);
        if (eyes.length) note(S, eyes, 'flush', { who: id });
      }
    }
  }
}
// What's in the bank is shared between whoever is left, and it goes to whoever they still owe.
export function shareOut(S, left) {
  const total = S.bank + S.tin,
    each = left.length ? Math.floor(total / left.length) : 0;
  for (const id of left) {
    const p = seatOf(S, id);
    change(S, p, 'cash', each, 'share');
    for (const k of ['arrears', 'tinDebt', 'slate']) {
      const n = Math.min(p.cash, p[k]);
      change(S, p, 'cash', -n, 'settled');
      change(S, p, k, -n, 'settled');
    }
  }
  if (total || left.length) note(S, 'all', 'share', { total, each, left, bank: S.bank, tin: S.tin });
}
export const canBank = (S) => !!SHOWS[S.day].bank && S.lid >= T.banking && !!S.next;
