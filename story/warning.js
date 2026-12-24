import { N, date } from './start.js';
import { WHO } from './people.js';

export function warning(S, testimony = [], heard = []) {
  if (!S.gone || S.gone === 'you') return [];
  const id = S.gone;
  const signs = S.log.filter(({ event: e }) =>
    e.who === id && e.packed && ['sight', 'case', 'inspection', 'hands'].includes(e.k));
  const yours = signs.findLast(({ see }) => see === 'all' || see.includes('you'));
  const privateSigns = signs.filter(({ see }) => see !== 'all' && !see.includes('you'));
  const willing = (entry) => testimony.some((e) => e.k === 'wouldTell' && e.who === id &&
    e.by === entry.see[0] && e.day >= entry.event.day);
  const other = privateSigns.findLast(willing) || privateSigns.at(-1);
  const rows = [];
  if (yours) rows.push('You saw ' + (yours.event.k === 'sight' ? 'signs of packing' : 'a packed case') + ' on ' + date(yours.event.day) + '.');
  if (heard.length) rows.push('You heard ' + N(heard.at(-1).said.by) + ' say the case was packed on ' + date(heard.at(-1).day) + '.');
  if (other) {
    const id = other.see[0];
    const asked = S.log.some(({ event: e }) => e.k === 'claim' && e.by === id && e.to === 'you' && e.c.k === 'case' && e.c.who === S.gone && e.day >= other.event.day);
    rows.push(N(id) + ' saw ' + (other.event.k === 'sight' ? 'signs of packing' : 'the packed case') + ' on ' + date(other.event.day) + '.' +
      (asked ? '' : willing(other) ? ' You could have asked ' + WHO[id].him + '.' : ' You didn’t hear it from ' + WHO[id].him + '.'));
  }
  return rows.length ? rows : ['Nobody saw a thing. ' + WHO[id].he.replace(/^./, (x) => x.toUpperCase()) + ' was good.'];
}
