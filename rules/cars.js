import { T, SEATS } from './table.js';
import { here, isHome, others, shuffle, throwFor, note } from './state.js';
import { apart, dropRide } from './rows.js';
import { compareNotes } from './social.js';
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
export function stranded(t, a, b, S = {}) {
  const left = SEATS.filter((x) => !t.home?.includes(x) && x !== a && x !== b && !t.cars[x]);
  const required = [t.tin, t.keys].filter((id) => left.includes(id));
  if (left.length === 1 || (left.length === T.pair && apart(S, ...left))) return required[0] || null;
  if (left.length === T.social.rowSeats && required.length === T.pair && apart(S, ...required)) return required[0];
  return null;
}
export function ride(S, a, b, forced = false) {
  const c = S.tonight.cars;
  if (isHome(S, a) || isHome(S, b) || (!forced && S.day < T.cars) || !SEATS.includes(b) || a === b || apart(S, a, b) || c[a] || c[b] || stranded(S.tonight, a, b, S)) return false;
  c[a] = b;
  c[b] = a;
  compareNotes(S, a, b);
  note(S, 'all', 'ride', { a, b, forced });
  return true;
}
export function bell(S) {
  const { tin, keys, cars } = S.tonight;
  if (tin && keys && !cars[tin] && !cars[keys] && apart(S, tin, keys) &&
      here(S).filter((id) => !cars[id]).length === T.social.rowSeats) {
    const a = here(S).find((id) => cars[id]);
    if (a) dropRide(S, a, cars[a]);
  }
  for (const id of [tin, keys])
    if (id && !cars[id]) {
      // Nobody carries the tin or the keys alone. If only somebody who won't speak to them is left, a car is split up.
      if (!here(S).some((x) => x !== id && !cars[x] && !apart(S, id, x))) {
        const a = here(S).find((x) => cars[x] && !apart(S, id, x) && ![tin, keys].includes(cars[x]));
        if (a) dropRide(S, a, cars[a]);
      }
      ride(
        S,
        id,
        pick(
          others(id).filter((x) => !isHome(S, x) && !cars[x] && !apart(S, id, x) && !stranded(S.tonight, id, x, S)),
          throwFor(S, 'passenger|' + id)
        ),
        true
      );
    }
  const loose = shuffle(
    here(S).filter((x) => !cars[x]),
    S.seed + '|' + S.day + '|pool'
  );
  while (loose.length >= T.pair) {
    const a = loose.pop();
    const b = loose.findLastIndex((x) => !apart(S, a, x));
    if (b !== -1) ride(S, a, loose.splice(b, 1)[0], true);
  }
}
