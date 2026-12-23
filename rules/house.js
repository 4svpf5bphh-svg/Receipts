import { SHOWS, T } from './table.js';
import { ask, change, seatOf, others, secret, throwFor, note } from './state.js';
import { pick } from './dice.js';
import { transfer, cashOf, sides, settle } from './deals.js';

function skim(S, p, n) {
  p.skim += n;
  change(S, p, 'cash', n, 'tin');
  S.tin -= n;
  secret(S, 'took', { who: p.id, n });
  S.stubs.push({ by: pick(others(p.id), throwFor(S, 'stubs|' + S.stubs.length)), on: p.id, n });
}
export function count(S, results, over, take) {
  const t = S.tonight,
    before = S.tin,
    christmas = S.day === T.christmas;
  S.tin += T.gate * over + results.reduce((v, r) => v + r.points, 0) + (christmas ? T.crowd : 0) - SHOWS[S.day].hall;
  if (take) skim(S, seatOf(S, t.tin), take);
  const loss = S.tin < before;
  for (const p of S.seats) {
    const pay = Math.round((T.pay + T.payOver * p.over) * (loss ? T.halve : 1) * (christmas ? T.double : 1));
    change(S, p, 'cash', pay, 'pay');
    if (p.id === t.keys) change(S, p, 'cash', T.petrol, 'keys');
  }
  S.nights.push({ ...t, belt: S.belt, before, total: S.tin, results });
}
export function* payUp(S) {
  for (const d of S.deals)
    if (d.day === S.day)
      for (const [a, b, terms] of sides(d))
        for (const k of terms) {
          if (!k.startsWith('after')) continue;
          const n = cashOf(k),
            can = seatOf(S, a).cash >= n;
          const paid = yield ask(S, a, 'owed', { to: b, n, can });
          if (can && paid) transfer(S, a, b, n);
          settle(S, d, a, b, k, paid && can ? 'kept' : 'broken');
        }
  const due = T.due[S.day];
  for (const p of S.seats) {
    if (due) change(S, p, 'arrears', due, 'due');
    else if (!p.arrears || p.cash < p.arrears) continue;
    const n = p.arrears;
    let paid = p.cash >= n;
    if (!paid) {
      p.late = true;
      const short = n - p.cash,
        tin = p.id === S.tonight.tin;
      const how = yield ask(S, p.id, 'debt', { short, tin });
      if (how === 'tin' && tin) {
        skim(S, p, short);
        paid = true;
      } else if (others(p.id).includes(how)) {
        const can = seatOf(S, how).cash >= short;
        const help = yield ask(S, how, 'help', { who: p.id, n: short, can });
        if (help && can) {
          transfer(S, how, p.id, short);
          S.favours.push({ by: p.id, to: how, open: true });
          paid = true;
        }
      }
    }
    if (paid) {
      change(S, p, 'cash', -n, 'paid');
      change(S, p, 'arrears', -n, 'paid');
    } else {
      change(S, p, 'arrears', T.late, 'late');
      p.body.knee = 0;
      p.limp = S.day + 1;
      note(S, [p.id], 'hammer', { n: p.arrears });
    }
    note(S, [p.id], 'payment', { n, paid });
  }
}
