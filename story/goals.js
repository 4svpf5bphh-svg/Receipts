import { wonBelt } from '../rules/endings.js';
import { T } from '../rules/table.js';
import { seatOf } from '../rules/state.js';
import { N, burdens } from './start.js';
import { WHO } from './people.js';
import { obj, names } from './plain.js';

export const results = {
  win: 'You got what you came for',
  away: 'You got away',
  standing: 'Still standing',
  lost: 'Went under',
  left: 'Left behind'
};
const was = (id) => (id === 'you' ? 'were' : 'was');
export const bank = (S) => T.note * S.day;
export const alive = (S) => S.tin + S.bank >= bank(S);
export const champion = (S) =>
  S.belt
    ? N(S.belt) + ' finished as champion.'
    : S.gone && S.cargo.some((x) => x.k === 'belt')
      ? 'The belt went with the car.'
      : 'The belt was vacant.';

function goal(S, p) {
  const id = p.id,
    n = N(id),
    x = obj(p.pick),
    friend = seatOf(S, p.pick),
    went = S.gone === id;
  const friendDebt = friend ? friend.arrears + friend.slate : 0;
  const best = Math.max(...S.seats.map((q) => q.over));
  const leader = names(S.seats.filter((q) => q.over === best).map((q) => q.id));
  const reason = {
    climber:
      'wanted to finish as champion on New Year’s Night or take the belt in the car. ' +
      (went
        ? S.cargo.some((c) => c.k === 'belt')
          ? 'The belt was aboard.'
          : 'The belt stayed behind.'
        : champion(S) + (S.day < T.last ? ' The season ended early.' : '')),
    outlaw: `needed to steal two wins against the booking. ${n} stole ${p.robs}.`,
    receipt:
      `had to leave ${x} or get them caught and stay. ` +
      (went ? N(S.left) + ' ' + was(S.left) + ' left behind.' : p.caughtFor.includes(p.pick) ? n + ' helped catch ' + x + '.' : 'Neither happened.'),
    kingmaker:
      `needed ${x} to win the belt once and avoid being left behind. ` +
      N(p.pick) +
      (wonBelt(S, p.pick) ? ' won it.' : ' never won it.') +
      (S.left === p.pick ? ' ' + N(p.pick) + ' ' + was(p.pick) + ' left behind.' : ''),
    shepherd:
      `wanted to see ${x} paid up and give ${x} $${T.fund}. ${n} gave ` +
      (p.gave ? '$' + p.gave : 'nothing') +
      '. ' +
      N(p.pick) +
      (friendDebt ? ' still owed $' + friendDebt + '.' : ' paid up.') +
      (S.left === p.pick ? ' Being left at the garage ruled that out.' : S.gone === p.pick ? ' But ' + x + ' left.' : ''),
    lastrun:
      `needed a match from night ${T.great} on with two big, safe falls and the booked finish. ` +
      (p.great ? n + ' got that match.' : 'It never came.'),
    draw: `wanted one of the top two spots with at least ${T.draw} Over. ${n} finished at ${p.over}. ${leader} led with ${best}.`,
    company:
      `came to keep the company alive, stay and reach ${T.loyal} Office without taking a penny. ` +
      `${n} reached ${p.office} Office and ` +
      (p.skim ? 'took $' + p.skim + '.' : 'left the tin alone.')
  };
  return n + ' ' + reason[p.aim];
}
export function why(S, p) {
  const n = N(p.id),
    went = S.gone === p.id,
    debt = went ? S.clear : !p.arrears;
  const money = debt
    ? p.id === 'you'
      ? 'You paid up.'
      : ''
    : n + ' still owed ' + burdens[p.burden][1].toLowerCase() + ' $' + (p.arrears + p.slate) + '.';
  const condition = went
    ? 'The car and cash had to cover everything through Christmas.'
    : S.left === p.id
      ? 'Being left behind ruled out a win.'
      : alive(S)
        ? p.id === 'you'
          ? 'The company survived.'
          : ''
        : p.id === 'you'
          ? 'The company missed the bank’s mark.'
          : '';
  const verdict =
    p.id === 'you' ? results[p.end] + '.' : n + (p.end === 'win' ? ' got what ' : ' didn’t get what ') + WHO[p.id].he + ' came for.';
  return [goal(S, p), (money + ' ' + condition).trim(), verdict].filter(Boolean);
}
