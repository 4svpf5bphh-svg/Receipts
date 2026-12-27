import { CHASE, PLAYER, scores, seats, TOUR, YEAR } from './table.js';
import { change, even, fit, log, promised } from './state.js';
import { order } from './year.js';

// Take the standings once, before making the card. A tie isn't a lead.
export function field(S) {
  const table = scores(S), [a, b] = order(S), high = table[a].nights;
  const live = seats(S).filter(x => table[x].nights + YEAR + 1 - S.show >= high);
  const leader = S.show > TOUR && high > table[b].nights && S.people[a] ? a : null;
  const hot = S.show > YEAR - TOUR ? live.filter(x => x !== leader && x !== S.champ && table[x].nights && fit(S, x))
    .sort((x, y) => table[y].nights - table[x].nights || table[y].over - table[x].over).slice(0, 2) : [];
  S.race = { leader, live, hot, gap: high - table[b].nights };
}
export const chasing = (S, by, on) => !!on && S.race?.leader === on && on !== by && S.race.live.includes(by);
export const stale = S => S.run * CHASE.stale;
export function complain(S, by, who) {
  if (!chasing(S, by, who)) throw new Error('Out of the running');
  const cost = -change(S, who, 'office', -CHASE.complaint);
  log(S, { k: 'pressure', by, who, cost });
}
export function due(S, r) {
  return S.show > YEAR - TOUR || chasing(S, r.by, r.on);
}
// One receipt per show. An old score takes precedence over a new one.
export function collect(S, b) {
  const ids = [b.a, b.b, b.third].filter(Boolean);
  if (ids.includes(PLAYER) || S.did.receipt || b.paid || b.contract || S.card.cage && b.title) return;
  const r = S.receipts.find(r => r.by !== PLAYER && ids.includes(r.on) && (ids.includes(r.by) || due(S, r)) &&
    fit(S, r.by) && !promised(S, r.by, r.on, 'clean') && !S.log.some(e => e.show === S.show && e.k === 'paidBack' && e.by === r.by));
  if (!r) return;
  S.did.receipt = true;
  b.paid = r;
  change(S, r.on, 'body', -CHASE.collect);
  even(S, r.by, r.on);
  log(S, { k: 'paidBack', by: r.by, who: r.on });
  return r;
}
