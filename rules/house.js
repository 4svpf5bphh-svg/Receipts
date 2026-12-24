import { SHOWS, T } from './table.js';
import { ask, change, isHome, seatOf, others, secret, throwFor, note } from './state.js';
import { incident, cover } from './incidents.js';
import { envelopeLoan, repay } from './office.js';
import { use } from './cupboard.js';
import { transfer, cashOf, sides, settle } from './deals.js';

export function shortage(S, who) {
  const n = T.take[1],
    t = S.tonight;
  if (who && S.tin < n) return;
  if (who) {
    const p = seatOf(S, who);
    p.skim += n;
    change(S, p, 'cash', n, 'tin');
    secret(S, 'took', { who, n });
  }
  S.tin -= n;
  incident(S, 'tin', [t.tin, t.cars[t.tin]], who, { n });
  cover(S);
}
export function count(S, results, over, take) {
  const t = S.tonight,
    before = S.tin + S.bank,
    christmas = S.day === T.christmas;
  S.tin += T.gate * over + results.reduce((v, r) => v + r.points, 0) + (christmas ? T.crowd : 0) - SHOWS[S.day].hall;
  take = take && S.tin >= T.take[1];
  if (t.tin && (take || throwFor(S, 'miscount') < T.wrong)) shortage(S, take ? t.tin : null);
  cover(S);
  const loss = S.tin + S.bank < before;
  for (const p of S.seats) {
    if (isHome(S, p.id)) continue;
    const pay = Math.round((T.pay + T.payOver * p.over) * (loss ? T.halve : 1) * (christmas ? T.double : 1));
    change(S, p, 'cash', pay, 'pay');
    if (p.bag.pictures && p.out !== S.day) {
      change(S, p, 'cash', T.photo * p.over, 'pictures');
      use(p, 'pictures');
    }
    envelopeLoan(S, p);
    if (p.id === t.keys) change(S, p, 'cash', T.petrol, 'keys');
  }
  S.nights.push({ ...t, over: Object.fromEntries(S.seats.map((p) => [p.id, p.over])), belt: S.belt, before, total: S.tin, bank: S.bank, results });
}
export function* payUp(S) {
  for (const d of S.deals)
    if (!d.row && d.day === S.day)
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
    if (due) {
      const slate = S.day === T.slate.due ? p.slate : 0;
      change(S, p, 'arrears', due + slate, 'due');
      repay(S, p, slate, 'slateDue');
    }
    else if (!p.arrears || p.cash < p.arrears) continue;
    const n = p.arrears;
    let paid = p.cash >= n;
    if (!paid) {
      const away = isHome(S, p.id);
      p.late = true;
      const short = n - p.cash,
        tin =
          p.id === S.tonight.tin &&
          S.tin >= T.take[1] &&
          short <= T.take[1] &&
          !S.secret.some((x) => x.day === S.day && x.k === 'took' && x.who === p.id);
      const how = away ? null : yield ask(S, p.id, 'debt', { short, tin });
      if (how === 'tin' && tin) {
        shortage(S, p.id);
        paid = true;
      } else if (others(p.id).includes(how) && !isHome(S, how)) {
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
      // He doesn't go to the house. He rings it.
      if (!isHome(S, p.id)) {
        p.body.knee = 0;
        p.limp = S.day + 1;
        note(S, [p.id], 'hammer', { n: p.arrears });
      }
    }
    note(S, [p.id], 'payment', { n, paid });
  }
}
