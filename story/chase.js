import { stale } from '../rules/chase.js';
import { YEAR } from '../rules/table.js';
import { N, obj, num } from './people.js';

export const due = 'Receipts due. They’ve got till New Year to settle up. One receipt a match.';
export const midnight = '“Kettle Point,” says the booker. “Win there and you get the champion at midnight. Win the belt there and you defend it.”';
export function pressure(S) {
  const notes = [];
  if (S.show === 21) notes.push(midnight);
  if (S.champ && S.show < YEAR) notes.push(`${N(S.champ)}, ${num(S.run)} in a row. Office down ${stale(S)} before the next card. ${S.run > 1 ? 'He’s looking at the others.' : 'Twice that if the belt stays put.'}`);
  const list = S.log.filter(e => e.show === S.show);
  for (const e of list.filter(e => e.k === 'paidBack')) notes.push(`${N(e.by)} collected a receipt from ${obj(e.who)}.`);
  const heard = list.filter(e => e.k === 'buried' || e.k === 'pressure');
  for (const who of new Set(heard.map(e => e.who))) {
    const group = heard.filter(e => e.who === who);
    const names = group.map(e => N(e.by)), last = names.pop();
    const cost = group.reduce((n, e) => n + (e.cost ?? 0), 0);
    notes.push((names.length ? names.join(', ') + ' and ' : '') + last + ' ran ' + obj(who) + ' down to the booker.' +
      (cost ? ' Office down ' + cost + '.' : ''));
  }
  return notes;
}
export function raceCard(S) {
  const r = S.race, out = [];
  if (!r) return out;
  if (r.leader) out.push(`${N(r.leader)} in front. The booker wants somebody to catch up. No favours from anyone still in it.`);
  if (r.hot.length) out.push('Up the line on nights held this year. ' + r.hot.map(N).join(' and ') + '.');
  return out;
}
