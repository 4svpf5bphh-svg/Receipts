// Runs a tour with somebody in every seat. who: { seat: question => answer }. Any seat that is left out is an NPC.
import { newTour } from '../rules/state.js';
import { tour } from '../rules/tour.js';
import { answer } from '../seats/npc.js';

export function play(seed, setup = {}, who = {}, watch) {
  const S = newTour(seed, setup),
    g = tour(S);
  let r = g.next();
  while (!r.done) {
    const q = r.value,
      a = q.seat ? (who[q.seat] || answer)(q) : undefined;
    if (q.seat) watch?.(q, a, S);
    r = g.next(a);
  }
  return S;
}
