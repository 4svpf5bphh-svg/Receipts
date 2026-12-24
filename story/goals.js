import { wonBelt, alive } from '../rules/endings.js';
import { T } from '../rules/table.js';
import { seatOf } from '../rules/state.js';
import { N, burdens } from './start.js';
import { lastNight } from './calendar.js';
import { WHO } from './people.js';
import { obj, names } from './plain.js';
import { results } from './levels.js';

export { results };
const was = (id) => (id === 'you' ? 'were' : 'was');
export const bank = (S) => T.note * S.day;
export { alive };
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
      'wanted to finish as champion on ' + lastNight() + ' or take the belt in the car. ' +
      (went
        ? S.cargo.some((c) => c.k === 'belt')
          ? 'The belt was aboard.'
          : 'The belt stayed behind.'
        : champion(S) + (S.day < T.last ? ' The season ended early.' : '')),
    outlaw: `needed to steal ${T.outlaw} wins against the booking. ${n} stole ${p.robs}.`,
    receipt:
      `had to leave ${x}, get them caught, or see them leave town. ` +
      (went ? N(S.left) + ' ' + was(S.left) + ' left behind.' : p.caughtFor.includes(p.pick) ? n + ' helped catch ' + x + '.' : S.loser === p.pick ? N(p.pick) + ' lost Loser Leaves Town.' : 'None of it happened.'),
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
const owed = (p) => '$' + (p.arrears + p.slate);
// The three things to do, and what became of each. The words are only ever about what happened.
export function ticks(S, p) {
  const m = p.marks,
    you = p.id === 'you',
    n = N(p.id),
    went = S.gone === p.id;
  const creditor = burdens[p.burden][1].toLowerCase();
  return [
    {
      yes: m.paid,
      title: 'Owe nobody',
      text: went
        ? m.paid
          ? 'The car covered everything ' + obj(p.id) + ' still owed.'
          : 'The car didn’t cover everything ' + obj(p.id) + ' still owed.'
        : m.paid
          ? n + ' paid ' + creditor + (S.day < T.last && S.gone ? ' everything that was due so far.' : '.')
          : n + ' still ' + (you ? 'owe' : 'owes') + ' ' + owed(p) + '.'
    },
    {
      yes: m.up,
      title: 'Finish on your feet',
      text: went
        ? n + ' drove away.'
        : S.left === p.id
          ? n + ' ' + was(p.id) + ' left at the garage.'
          : S.loser === p.id
          ? n + ' lost Loser Leaves Town.'
          : alive(S)
            ? 'The company is still alive.'
            : S.tin < 0
              ? 'The company went under.'
              : 'The company is $' + (bank(S) - S.tin - S.bank) + ' short of what the bank wanted. It goes under.'
    },
    { yes: m.aim, title: 'Get what you came for', text: goal(S, p) }
  ];
}
export const verdict = (p) =>
  N(p.id) +
  (p.marks.aim ? ' got what ' : ' didn’t get what ') +
  WHO[p.id].he +
  ' came for' +
  (p.marks.aim === (p.marks.paid && p.marks.up) ? ' and ' : ', but ') +
  (p.marks.paid && p.marks.up ? 'got out.' : 'didn’t get out.') +
  ' ' +
  results[p.marks.level] +
  '.';
export const why = (S, p) => [...ticks(S, p).map((x) => x.text), verdict(p)];
