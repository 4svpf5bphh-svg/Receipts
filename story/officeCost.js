import { eligible, usedChair } from '../rules/office.js';
import { OFFICE, YEAR } from '../rules/table.js';
import { N, obj } from './people.js';

export function notice(S, b) {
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
  if (p.office < OFFICE.hardCost) lines.push('Cross him and he keeps half your wage, then $' + OFFICE.point +
    ' for each point short. Up to $' + (OFFICE.hardCost - p.office) * OFFICE.point + ' extra.');
  return lines.join(' ');
}
export function reply(S) {
  const e = S.log.findLast(e => e.show === S.show && ['again', 'sent'].includes(e.k));
  if (!e) return [];
  if (e.k === 'again') return ['“' + N(e.who) + ' and ' + obj(e.by) + ' again,” says the booker. “No disqualification.”'];
  return ['The booker puts a ring round ' + (e.who === 'you' ? 'your name' : obj(e.who)) + '. “I’ll send somebody.”'];
}
