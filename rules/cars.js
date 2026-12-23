import { T, SEATS } from './table.js';
import { others, throwFor, note } from './state.js';
import { pick } from './dice.js';
export function haul(S, id, withWhom = S.tonight.cars[id]) {
  const pair = [id, withWhom],
    cargo = [];
  for (const [k, owner, value] of [
    ['tin', S.tonight.tin, S.tin],
    ['keys', S.tonight.keys, T.keys],
    ['belt', S.belt, T.belt]
  ])
    if (owner && pair.includes(owner)) cargo.push({ k, owner, value });
  return { cargo, value: cargo.reduce((n, x) => n + x.value, 0) };
}
export function ride(S, a, b, forced = false) {
  const c = S.tonight.cars;
  if (S.day < T.cars || !SEATS.includes(b) || a === b || c[a] || c[b]) return false;
  c[a] = b;
  c[b] = a;
  note(S, 'all', 'ride', { a, b, forced });
  return true;
}
export function bell(S) {
  if (S.day < T.cars) return;
  const { tin, keys, cars } = S.tonight;
  for (const id of [tin, keys])
    if (id && !cars[id])
      ride(
        S,
        id,
        pick(
          others(id).filter((x) => !cars[x]),
          throwFor(S, 'passenger|' + id)
        ),
        true
      );
}
