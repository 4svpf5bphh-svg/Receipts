import { T } from './table.js';
import { seatOf } from './state.js';
import { haul } from './cars.js';
export function aimed(S, p, left = null, going = false) {
  switch (p.aim) {
    case 'climber':
      return going ? haul(S, p.id).cargo.some((x) => x.k === 'belt') : S.belt === p.id && S.day === T.last;
    case 'outlaw':
      return p.robs >= T.outlaw;
    case 'receipt':
      return going && left === p.pick;
    case 'kingmaker':
      return S.belt === p.pick && left !== p.pick;
    case 'shepherd':
      return p.gave >= T.fund && !seatOf(S, p.pick).arrears && left !== p.pick && S.gone !== p.pick;
    case 'lastrun':
      return p.great;
    case 'draw':
      return p.over >= T.draw && S.seats.every((q) => q.over <= p.over);
    case 'company':
      return !going && p.office >= T.loyal && !p.skim;
  }
}
export function ending(S) {
  const alive = S.tin + S.bank >= T.note * S.day;
  for (const p of S.seats) {
    if (S.gone === p.id) p.end = S.clear ? (S.good ? 'win' : 'away') : 'lost';
    else if (S.left === p.id) p.end = 'left';
    else if (!alive || p.arrears) p.end = 'lost';
    else p.end = aimed(S, p, S.left) ? 'win' : 'standing';
  }
  return S;
}
