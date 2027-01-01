import { absent } from '../rules/card.js';
import { endings } from '../rules/endings.js';
import { eligible, usedChair, secondWay } from '../rules/office.js';
import { OFFICE, T, YEAR } from '../rules/table.js';
import { N, obj } from './people.js';

export function notice(S, b) {
  if (b.refusedTicket === 'you') return 'You can’t be caught. You also can’t be trusted with the last match. The booker’s put you on before it.';
  if (!b.title) return '';
  if (b.tickets) return '“I don’t have to like you,” says the booker. “They’ve bought the tickets.”';
  if (b.enforcer) return 'Sent by the office. ' + N(b.b) + ' to win.';
  if (b.noDQ) return 'Return match. No disqualification.';
  if (S.show < YEAR && S.champ === 'you' && b.lose === 'you' && eligible(S, 'you'))
    return '“Take this one and I’ll send somebody for you,” says the booker.';
  return '';
}
export function before(S) {
  const m = S.match, p = S.people.you, lines = [];
  if (!['under', 'ask'].includes(m.phase) || m.booked !== 'lose') return '';
  if (m.title && !m.enforcer && eligible(S, 'you') && S.show !== YEAR)
    lines.push('Steal the belt and the office sends an enforcer.');
  if (m.title && S.champ === 'you' && usedChair(S, 'you')) lines.push('No more chairs. He’s told every referee.');
  const way = m.title && secondWay(S, 'you');
  const fight = way === 'fight' && m.kind !== 'rope';
  const chair = way === 'chair' && endings(S).some(o => o.k === 'dq');
  if (fight || chair) lines.push('“' + (fight ? 'I’ve seen the chair. Fight me on this one' :
    'I’ve had the fight. Get caught with the chair') + ' and it’s another ' + OFFICE.both + ' Office,” says the booker.');
  if (chair && eligible(S, 'you')) lines.push('The enforcer comes before the return match.');
  const cost = fight ? OFFICE.hardCost + OFFICE.both : chair ? Math.max(OFFICE.hardCost, OFFICE.soft + OFFICE.both) : OFFICE.hardCost;
  if (p.office < cost) lines.push('Cross him and he keeps half your wage, then $' + OFFICE.point +
    ' for each point short. Up to $' + (cost - p.office) * OFFICE.point + ' extra.');
  return lines.join(' ');
}
export function reply(S) {
  const e = S.log.findLast(e => e.show === S.show && ['again', 'sent'].includes(e.k));
  if (!e) return [];
  if (e.k === 'sent' && S.log.some(q => q.show === S.show && q.k === 'again' && q.who === e.who))
    return ['“First the enforcer,” says the booker. “Then the return match if you’ve still got it. No disqualification.”'];
  if (e.k === 'again') return ['“' + N(e.who) + ' and ' + obj(e.by) + ' again,” says the booker. “No disqualification.”'];
  return ['The booker puts a ring round ' + (e.who === 'you' ? 'your name' : obj(e.who)) + '. “I’ll send somebody.”'];
}

export const skipped = S => !S.card.guest?.offer && absent(S, 'you')
  ? '. Two nights without a word backstage. Office down ' + T.absent + '.' : '';
