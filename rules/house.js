// The count, the tin, the envelopes, and the cupboard.
import { T, SHOWS } from './table.js';
import { seatOf, note, owes, throwFor, lift, secret } from './state.js';
import { pick } from './dice.js';

export function buy(S, id, item) {
  const p = seatOf(S, id), g = T.goods[item];
  if (!g || S.day < 1 || p.cash < g.price || p.bag[item] || item === 'tape' && p.tape || Object.keys(p.bag).length >= T.bag) return false;
  p.cash -= g.price;
  if (item === 'tape') { p.tape = true; lift(p, g.over); note(S, 'all', 'tape', { who: id }); } else p.bag[item] = g.uses;
  note(S, [id], 'bought', { item }); return true;
}

export function count(S, results, took) {
  const t = S.tonight, crowd = results.reduce((n, r) => n + r.came, 0) * T.crowd, pts = results.reduce((n, r) => n + r.pts, 0);
  const tin = seatOf(S, t.tin); tin.cash += took;
  const house = crowd + pts - took, ok = house >= t.nut;
  S.nights.push({ town: t.town, house, nut: t.nut, ok });
  note(S, 'all', 'count', { town: t.town, house, nut: t.nut, ok, tin: t.tin });
  for (const p of S.seats) { const pay = Math.round((T.envelope + T.perOver * p.over) / (ok ? 1 : 2)); p.cash += pay; note(S, [p.id], 'pay', { pay, ok }); }
  if (took) {
    secret(S, 'took', { who: t.tin, n: took, lost: !ok && house + took >= t.nut });
    // in the morning Rev hands the stubs to one other seat, and that seat knows
    const q = pick(S.seats.filter(p => p.id !== t.tin), throwFor(S, 'stubs')); S.stubs = { to: q.id, on: t.tin, n: took };
  }
  return ok;
}
/* Rev is up before everybody else. Said in the morning, or on the last night before anybody goes home */
export function stubs(S) {
  if (!S.stubs) return; const { to, on, n } = S.stubs; S.stubs = null;
  note(S, [to], 'stubs', { who: on, n }); owes(S, to, on, { k: 'tin', n }, false);
}

/* What everybody owes, taken after the last show */
export function owing(S) {
  for (const p of S.seats) {
    p.paid = p.cash >= T.owe; if (p.paid) p.cash -= T.owe; else { p.short = T.owe - p.cash; p.body.knee = 0; }
    note(S, [p.id], 'owing', { paid: p.paid, short: p.short || 0 });
  }
}
export const lastNight = S => S.day === SHOWS.length - 1;
