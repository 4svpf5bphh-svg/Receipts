// Why each of them is really here. Nobody knows anybody else's until the last page.
import { pick } from './dice.js';
import { scores, firstOf, npcs, TOUR } from './table.js';

const friends = { vic: ['colt'], ox: ['colt', 'vic'], rev: ['ox', 'colt'] };
const foes = { birdie: ['silk', 'chip'], ox: ['silk'], rev: ['silk', 'chip'], dutch: ['rev', 'chip'], matron: ['silk', 'dutch', 'birdie'], presidente: ['silk', 'chip'], you: ['silk', 'chip', 'dutch', 'presidente'] };
export function deal(S, id, k) {
  if (k === 'shepherd') return { k, who: pick(S, friends[id] || ['colt']) };
  if (k === 'maker') return { k, who: pick(S, ['colt', 'birdie', 'ox', 'rev']) };
  if (k === 'receipt') return { k, who: pick(S, foes[id] || npcs(S)) };
  if (k === 'stop') return { k, who: id === 'you' ? 'chip' : pick(S, ['chip', 'silk']) };
  // After the winter, the same aim asks for more.
  const later = S.show > TOUR;
  if (k === 'money') return { k, n: later ? Math.ceil((S.people[id].cash + 60) / 10) * 10 : 100 };
  if (k === 'scout') return { k, n: later ? 4 : 3.5 };
  if (k === 'stars') return { k, n: later ? 3 : 2 };
  return { k };
}
const need = (S, id, n) => S.people[id].agenda.n || n;
// An aim only lasts for a tour, so it only looks at this one.
const tour = (S) => S.results.filter((r) => r.show >= firstOf(S.show));
export function nightsNow(S, id) {
  const p = S.people[id] || scores(S)[id];
  return p.show && p.show < firstOf(S.show) ? 0 : p.nights - (p.before || 0);
}
const wins = (S, id) => tour(S).filter((r) => r.winner === id);
const mine = (S, id) => tour(S).filter((r) => r.a === id || r.b === id || r.third === id);
// Did they get it? Every one of them can be answered from what happened, so that nobody has to take the game's word for it.
export const TEST = {
  hold: (S, id) => nightsNow(S, id) >= 4,
  belt: (S, id) => nightsNow(S, id) > 0,
  draw: (S, id) => mine(S, id).filter((r) => r.pos === 4).length >= 3,
  stars: (S, id) => mine(S, id).filter((r) => r.stars >= 4).length >= need(S, id, 2),
  steal: (S, id) => mine(S, id).some((r) => r.winner === id && r.booked !== id),
  receipt: (S, id) => wins(S, id).some((r) => r.loser === S.people[id].agenda.who),
  maker: (S, id) => nightsNow(S, S.people[id].agenda.who) > 0,
  shepherd: (S, id) => S.people[S.people[id].agenda.who].body >= 50,
  stop: (S, id) => nightsNow(S, S.people[id].agenda.who) === 0,
  company: (S, id) => S.people[id].office >= 60 && !mine(S, id).some((r) => r.shooter === id),
  money: (S, id) => S.people[id].cash >= need(S, id, 100) && !S.money.some((m) => m.from === id) && !S.bills.some((b) => b.late),
  scout: (S, id) => mine(S, id).some((r) => r.scout && r.stars >= need(S, id, 3.5))
};
export const got = (S, id) => S.departed?.[id]?.got ?? TEST[S.people[id].agenda.k](S, id);
