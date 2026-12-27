// Why each of them is really here. It lasts for half the year, and nobody knows anybody else's until that's over.
import { pick } from './dice.js';
import { TEMPER } from '../seats/temper.js';
import { AIM, firstOf, HALF, npcs, scores } from './table.js';

const friends = { vic: ['colt'], ox: ['colt', 'vic'], rev: ['ox', 'colt'] };
const foes = { birdie: ['silk', 'chip'], ox: ['silk'], rev: ['silk', 'chip'], dutch: ['rev', 'chip'], matron: ['silk', 'dutch', 'birdie'], presidente: ['silk', 'chip'], you: ['silk', 'chip', 'dutch', 'presidente'] };
// brief: they're only here for the one tour.
export function deal(S, id, k, brief = false) {
  return { ...choose(S, id, k, Number(brief)), from: S.show || 1 };
}
function choose(S, id, k, i) {
  if (k === 'shepherd') return { k, who: pick(S, friends[id] || ['colt']) };
  if (k === 'maker') return { k, who: pick(S, ['colt', 'birdie', 'ox', 'rev']) };
  if (k === 'receipt') return { k, who: pick(S, foes[id] || npcs(S)) };
  if (k === 'stop') return { k, who: id === 'you' ? 'chip' : pick(S, ['chip', 'silk']) };
  if (k === 'money') return { k, n: S.show > 1 ? Math.ceil((S.people[id].cash + AIM.money) / 10) * 10 : AIM.january };
  // The booker decides who's on when the scout's in, and the others don't get to ask him about it.
  if (k === 'scout') return { k, n: AIM.scout, times: TEMPER[id] ? 1 : AIM.times };
  if (k === 'company') return { k, once: 1 };
  if (['stars', 'draw', 'hold'].includes(k)) return { k, n: AIM[k][i] };
  return { k };
}
// The numbers are from before an aim lasted for two tours, when it didn't carry its own.
const need = (S, id, n) => S.people[id].agenda.n || n;
export const since = (S, id) => S.people[id].agenda.from ?? firstOf(S.show);
export function nightsNow(S, id) {
  const p = S.people[id] || scores(S)[id];
  return p.show && p.show < firstOf(S.show) ? 0 : p.nights - (p.before || 0);
}
// Nights since the aim was given out: this tour, this half, or the whole year so far.
export function nightsSince(S, id, from) {
  if (from === firstOf(S.show)) return nightsNow(S, id);
  const p = S.people[id] || scores(S)[id];
  return p.nights - (from >= HALF ? p.half || 0 : 0);
}
const held = (S, id, who) => nightsSince(S, who, since(S, id));
const wins = (S, id) => mine(S, id).filter((r) => r.winner === id);
const mine = (S, id) => S.results.filter((r) => r.show >= since(S, id) && (r.a === id || r.b === id || r.third === id));
// How far they've got, for the ones that can be counted: [so far, how many they need].
export const COUNT = {
  hold: (S, id) => [held(S, id, id), need(S, id, 4)],
  draw: (S, id) => [mine(S, id).filter((r) => r.pos === 4).length, need(S, id, 3)],
  stars: (S, id) => [mine(S, id).filter((r) => r.stars >= 4).length, need(S, id, 2)],
  scout: (S, id) => [mine(S, id).filter((r) => r.scout && r.stars >= need(S, id, 3.5)).length, S.people[id].agenda.times || 1]
};
export const refusals = (S, id) => mine(S, id).filter((r) => r.shooter === id).length;
const counted = (k) => (S, id) => { const [n, all] = COUNT[k](S, id); return n >= all; };
// Did they get it? Every one of them can be answered from what happened, so that nobody has to take the game's word for it.
export const TEST = {
  hold: counted('hold'),
  belt: (S, id) => held(S, id, id) > 0,
  draw: counted('draw'),
  stars: counted('stars'),
  steal: (S, id) => mine(S, id).some((r) => r.winner === id && r.booked !== id),
  receipt: (S, id) => wins(S, id).some((r) => r.loser === S.people[id].agenda.who),
  maker: (S, id) => held(S, id, S.people[id].agenda.who) > 0,
  shepherd: (S, id) => S.people[S.people[id].agenda.who].body >= 50,
  stop: (S, id) => held(S, id, S.people[id].agenda.who) === 0,
  company: (S, id) => S.people[id].office >= AIM.office && refusals(S, id) <= (S.people[id].agenda.once || 0),
  money: (S, id) => S.people[id].cash >= need(S, id, 100) && !S.money.some((m) => m.from === id) && !S.bills.some((b) => b.late),
  scout: counted('scout')
};
export const got = (S, id) => S.departed?.[id]?.got ?? TEST[S.people[id].agenda.k](S, id);
