// A tour from start to finish. It stops at every choice, asks one seat, and goes on with the answer.
// The same questions go to everybody. Who is answering, a person or an NPC, is not known here.
import { SHOWS, KEEP, T } from './table.js';
import { page, seatOf, note, secret, others, look } from './state.js';
import { morning } from './jobs.js';
import { talking } from './talk.js';
import { settle, together } from './deals.js';
import { fight } from './match.js';
import { buy, count, stubs, owing, lastNight } from './house.js';
import { payUp, sleep, overhear } from './night.js';
import { ending } from './endings.js';

export function* tour(S) {
  while (S.day < SHOWS.length) { yield { ask: 'saved' }; yield* today(S); S.day++; }
  S.day = SHOWS.length - 1; S.over = ending(S);
  return S;
}
function* today(S) {
  stubs(S); morning(S); look(S);
  for (const p of S.seats) for (const item of (yield { seat: p.id, ask: 'morning', page: page(S, p.id) })?.buy || []) buy(S, p.id, item);
  yield* talking(S); overhear(S);

  // The bell. Everybody's page is made before anybody's card is read
  const t = S.tonight, cards = {}, asks = S.seats.map(p => ({ seat: p.id, ask: 'card', page: page(S, p.id) }));
  for (const q of asks) cards[q.seat] = (yield q) || {};
  const shirt = cards[t.ref].lean || [null, null], results = t.matches.map((m, i) => {
    const came = seatOf(S, m.w).over + seatOf(S, m.l).over, lean = [m.w, m.l].includes(shirt[i]) ? shirt[i] : null;
    return { ...fight(S, m, cards, lean), came };
  });
  secret(S, 'shirt', { who: t.ref, bent: results.some(r => r.lean) });
  settle(S, results); together(S, results);
  count(S, results, T.tin.includes(cards[t.tin].take) ? cards[t.tin].take : 0);
  yield* payUp(S);
  if (lastNight(S)) { owing(S); stubs(S); } else yield* sleep(S);
}
export const townsLeft = S => S.nights.filter(n => n.ok).length;
export { KEEP, others, note };
