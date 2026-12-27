import { HALL, SHOWS } from './table.js';
import { memory } from './tours.js';
import { change } from './state.js';

export function bias(town, side) {
  const likes = HALL.side[town];
  return !likes ? 0 : likes === side ? HALL.noise : -HALL.noise;
}

export function welcome(S, id) {
  return bias(SHOWS[S.show - 1].town, S.people[id].side) + (memory(S, id)?.n || 0);
}

// Take the side they wrestled on. They might turn before the paper comes out.
export function reception(S, id, r) {
  const town = SHOWS[S.show - 1].town, side = S.people[id].side;
  const n = bias(town, side);
  const cheer = n < 0 && side === 'face' && r.stars >= HALL.cheer;
  const walk = n < 0 && side === 'heel' && r.stars <= HALL.walk;
  const over = cheer || walk ? change(S, id, 'over', cheer ? HALL.over : -HALL.over) : 0;

  // One encounter outside each hall, even if somebody missed the first date.
  let outside, burn;
  if (!memory(S, id) && !S.results.some(q => q.show === S.show && q.hall?.[id])) {
    outside = n > 0 || cheer || (!n && r.stars >= HALL.cheer) ? 'warm' : 'cold';
    burn = change(S, id, 'burn', outside === 'warm' ? -HALL.rest : HALL.rest);
  }
  if (cheer || walk || outside) (r.hall ??= {})[id] = { cheer, walk, over, outside, burn };
}
