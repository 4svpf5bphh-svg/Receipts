// What the six do on tag night, over the holiday, and when everybody writes a name.
import { T } from '../rules/table.js';
import { foeOf, hurts, partnerOf } from '../rules/state.js';
import { promises } from '../rules/deals.js';
import { W } from './temper.js';
import { roll, suspicion } from './worth.js';

// Somebody who can't pay any more has nothing to lose by leaving town.
export const hopeless = (p) => p.arrears + p.slate > p.cash;

export function seasonAnswer(q) {
  const pg = q.page,
    p = pg.me;
  if (q.ask === 'home' && 'due' in q) {
    const free = !p.packed && p.aim !== 'company' && p.cash >= q.due + p.arrears;
    return free && roll(pg, 'home') < W.home * hurts(p);
  }
  if (q.ask === 'names' && q.names) return { who: worst(pg, q.names) };
  return null;
}
export function worst(pg, ids) {
  const p = pg.me,
    protects = ['kingmaker', 'shepherd'].includes(p.aim);
  const score = (id) =>
    suspicion(pg, id) -
    W.nameTrust * p.trust[id] +
    W.nameNoise * roll(pg, 'names|' + id) +
    (p.pick === id ? (protects ? -1 : p.aim === 'receipt' ? 1 : 0) : 0) +
    (p.aim === 'climber' && pg.belt === id ? W.title : 0);
  return ids.slice().sort((a, b) => score(b) - score(a))[0];
}
export function tagHand(pg, t, keeps) {
  const p = pg.me,
    mate = partnerOf(pg.tonight, p.id),
    trust = p.trust[mate];
  if (keeps && promises(pg, p.id).some((x) => x.k === 'tag')) return 'take';
  const chance = W.letReach + (p.aim === 'draw' ? W.draw : 0) + (trust < 0 ? t.grudge * W.letGrudge : -W.protect * trust);
  return roll(pg, 'card|tag') < chance ? 'let' : 'take';
}
// On the last night the only reason to write the other name is that it's over already.
export const lastName = (pg, keeps) =>
  keeps && hopeless(pg.me) && promises(pg, pg.me.id).some((x) => x.k === 'name' && x.to === foeOf(pg.tonight, pg.me.id)) ? 'other' : 'self';
