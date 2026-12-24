import { N, date } from './start.js';
import { T } from '../rules/table.js';
import { WHO } from './people.js';

const signs = ['sight', 'case', 'inspection', 'hands', 'heft', 'letterOut'];
const evidence = (id) => (e) => e.who === id && e.packed != null && signs.includes(e.k);
// The last thing that you saw for yourself. What somebody told you doesn't count.
export const seenPacking = (pg, id) => !pg.seats.find((p) => p.id === id).caught && !!pg.log.findLast(evidence(id))?.packed;
// On the main screen, when somebody you have seen packing is carrying something tonight.
export function carrying(pg) {
  const { tin, keys } = pg.tonight;
  if (pg.day < T.phone || pg.day > T.lastCall) return '';
  const load = { [tin]: 'the tin', [keys]: 'the keys', ...(pg.belt ? { [pg.belt]: 'the belt' } : {}) };
  const id = Object.keys(load).find((x) => x !== 'you' && pg.seats.some((p) => p.id === x) && seenPacking(pg, x));
  return id ? N(id) + ' has ' + load[id] + ' tonight, and you’ve seen ' + WHO[id].him + ' packing.' : '';
}
export function warning(S, testimony = [], heard = []) {
  if (!S.gone || S.gone === 'you') return [];
  const id = S.gone;
  const seen = S.log.filter(({ event: e }) =>
    e.who === id && e.packed && signs.includes(e.k));
  const yours = seen.findLast(({ see }) => see === 'all' || see.includes('you'));
  const privateSigns = seen.filter(({ see }) => see !== 'all' && !see.includes('you'));
  const willing = (entry) => testimony.some((e) => e.k === 'wouldTell' && e.who === id &&
    e.by === entry.see[0] && e.day >= entry.event.day);
  const other = privateSigns.findLast(willing) || privateSigns.at(-1);
  const rows = [];
  if (yours) rows.push('You saw ' + (['sight', 'heft'].includes(yours.event.k) ? 'signs of packing' : 'a packed case') + ' on ' + date(yours.event.day) + '.');
  if (heard.length) rows.push('You heard ' + N(heard.at(-1).said.by) + ' say the case was packed on ' + date(heard.at(-1).day) + '.');
  if (other) {
    const id = other.see[0];
    const asked = S.log.some(({ event: e }) => e.k === 'claim' && e.by === id && e.to === 'you' && e.c.k === 'case' && e.c.who === S.gone && e.day >= other.event.day);
    rows.push(N(id) + ' saw ' + (['sight', 'heft'].includes(other.event.k) ? 'signs of packing' : 'the packed case') + ' on ' + date(other.event.day) + '.' +
      (asked ? '' : willing(other) ? ' You could have asked ' + WHO[id].him + '.' : ' You didn’t hear it from ' + WHO[id].him + '.'));
  }
  return rows.length ? rows : ['Nobody saw a thing. ' + WHO[id].he.replace(/^./, (x) => x.toUpperCase()) + ' was good.'];
}
