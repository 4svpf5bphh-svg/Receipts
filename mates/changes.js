import { change, injure } from '../rules/state.js';
import { CLOSER_RULES } from './table.js';

export const SCORES = ['over', 'office', 'word', 'body', 'burn', 'cash'];

function record(S, id, stat, amount, reason) {
  if (S.changes?.[id] && amount) S.changes[id].push({ stat, amount, reason });
}

export function beginChanges(S) {
  if (S.rules >= CLOSER_RULES) S.changes = Object.fromEntries(S.humans.map(id => [id, []]));
}

export function adjust(S, id, stat, amount, reason) {
  const applied = change(S, id, stat, amount);
  record(S, id, stat, applied, reason);
  return applied;
}

export function hurt(S, id, part, nights) {
  const before = S.people[id].body;
  injure(S, id, part, nights);
  record(S, id, 'body', S.people[id].body - before, 'injury');
}
