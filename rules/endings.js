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
      return going ? left === p.pick : p.caughtFor?.includes(p.pick) || S.loser === p.pick;
    case 'kingmaker':
      return wonBelt(S, p.pick) && left !== p.pick;
    case 'shepherd':
      return p.gave >= T.fund && !seatOf(S, p.pick).arrears && !seatOf(S, p.pick).slate && left !== p.pick && S.gone !== p.pick;
    case 'lastrun':
      return p.great;
    case 'draw':
      return topBilling(S, p);
    case 'company':
      return !going && p.office >= T.loyal && !p.skim && alive(S);
  }
}
export const alive = (S) => S.tin + S.bank >= T.note * S.day;
export const LEVELS = ['defeat', 'minor', 'victory', 'major'];
// Three things to do. Owe nobody, finish on your feet, and get what you came for.
export function marks(S, p) {
  const went = S.gone === p.id;
  const paid = went ? S.clear : !p.arrears && !p.slate;
  const up = went || (S.left !== p.id && S.loser !== p.id && alive(S));
  const aim = !!(went ? S.good : aimed(S, p, S.left));
  return { paid, up, aim, level: paid && up ? (aim ? 'major' : 'victory') : aim ? 'minor' : 'defeat' };
}
export function ending(S) {
  for (const p of S.seats) p.marks = marks(S, p);
  return S;
}
