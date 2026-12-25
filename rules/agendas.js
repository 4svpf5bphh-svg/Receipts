// Why each of them is really here. Nobody knows anybody else's until the last page.
import { pick } from './dice.js';
import { NPCS } from './table.js';

const friends = { vic: ['colt'], ox: ['colt', 'vic'], rev: ['ox', 'colt'] };
const foes = { birdie: ['silk', 'chip'], ox: ['silk'], rev: ['silk', 'chip'], dutch: ['rev', 'chip'], presidente: ['silk', 'chip'], you: ['silk', 'chip', 'dutch', 'presidente'] };
export function deal(S, id, k) {
  if (k === 'shepherd') return { k, who: pick(S, friends[id] || ['colt']) };
  if (k === 'maker') return { k, who: pick(S, ['colt', 'birdie', 'ox', 'rev']) };
  if (k === 'receipt') return { k, who: pick(S, foes[id] || NPCS) };
  if (k === 'stop') return { k, who: id === 'you' ? 'chip' : pick(S, ['chip', 'silk']) };
  return { k };
}
const wins = (S, id) => S.results.filter((r) => r.winner === id);
const mine = (S, id) => S.results.filter((r) => r.a === id || r.b === id);
// Did they get it? Every one of them can be answered from what happened, so that nobody has to take the game's word for it.
export const TEST = {
  hold: (S, id) => S.people[id].nights >= 4,
  belt: (S, id) => S.people[id].nights > 0,
  draw: (S, id) => mine(S, id).filter((r) => r.pos === 4).length >= 3,
  stars: (S, id) => mine(S, id).filter((r) => r.stars >= 4).length >= 2,
  steal: (S, id) => mine(S, id).some((r) => r.winner === id && r.booked !== id),
  receipt: (S, id) => wins(S, id).some((r) => r.loser === S.people[id].agenda.who),
  maker: (S, id) => S.people[S.people[id].agenda.who].nights > 0,
  shepherd: (S, id) => S.people[S.people[id].agenda.who].body >= 50,
  stop: (S, id) => S.people[S.people[id].agenda.who].nights === 0,
  company: (S, id) => S.people[id].office >= 60 && !mine(S, id).some((r) => r.shooter === id),
  money: (S, id) => S.people[id].cash >= 100 && !S.money.some((m) => m.from === id) && !S.bills.some((b) => b.late),
  scout: (S, id) => mine(S, id).some((r) => r.scout && r.stars >= 3.5)
};
export const got = (S, id) => TEST[S.people[id].agenda.k](S, id);
