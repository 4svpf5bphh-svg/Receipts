import { T } from './table.js';
import { seatOf } from './state.js';
import { haul } from './cars.js';
export const wonBelt = (S, id) => S.belt === id || S.nights.some((n) => n.results?.some((r) => r.title && r.win === id));
export const topBilling = (S, p) => p.over >= T.draw && S.seats.filter((q) => q.over > p.over).length <= T.drawAhead;
export function aimed(S, p, left = null, going = false) {
  switch (p.aim) {
    case 'climber':
      return going ? haul(S, p.id).cargo.some((x) => x.k === 'belt') : S.belt === p.id && S.day === T.last;
    case 'outlaw':
      return p.robs >= T.outlaw;
    case 'receipt':
      return going ? left === p.pick : p.caughtFor?.includes(p.pick);
    case 'kingmaker':
      return wonBelt(S, p.pick) && left !== p.pick;
    case 'shepherd':
      return p.gave >= T.fund && !seatOf(S, p.pick).arrears && !seatOf(S, p.pick).slate && left !== p.pick && S.gone !== p.pick;
    case 'lastrun':
      return p.great;
    case 'draw':
      return topBilling(S, p);
    case 'company':
      return !going && p.office >= T.loyal && !p.skim;
  }
}
export function ending(S) {
  const alive = S.tin + S.bank >= T.note * S.day;
  for (const p of S.seats) {
    if (S.gone === p.id) p.end = S.clear ? (S.good ? 'win' : 'away') : 'lost';
    else if (S.left === p.id) p.end = 'left';
    else if (p.arrears || p.slate || (!alive && !(p.aim === 'receipt' && aimed(S, p)))) p.end = 'lost';
    else p.end = aimed(S, p, S.left) ? 'win' : 'standing';
  }
  return S;
}
