// What everybody came for, and who got it.
import { KEEP } from './table.js';
import { seatOf } from './state.js';

/* Works from a seat's own page as well, so that the game can always say where you stand */
export function standing(aim, me, seats, log) {
  const who = seats.find(p => p.id === me.pick), top = Math.max(...seats.map(p => p.over));
  if (aim === 'outlaw') return me.robs > 0;
  if (aim === 'lastrun') return !!me.great;
  if (aim === 'draw') return me.over === top;
  if (aim === 'receipt') return who.over < me.over && who.over <= 3;
  if (aim === 'shepherd') return who.over >= 4 && me.over >= 4;
}
export function ending(S) {
  const towns = S.nights.filter(n => n.ok).length, saved = towns >= KEEP, seats = {};
  for (const p of S.seats) {
    const got = standing(p.aim, p, S.seats, S.log), held = S.receipts.filter(r => r.on === p.id && r.open);
    seats[p.id] = { got, wins: saved && got, paid: p.paid, clean: saved && got && p.paid && !held.length, receipts: held.length };
  }
  return { towns, saved, seats };
}
export { seatOf };
