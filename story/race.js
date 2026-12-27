import { RECORD, scores } from '../rules/table.js';
import { order } from '../rules/year.js';
import { N, obj, names as together } from './people.js';

export function wall(n = 0, id) {
  const r = RECORD;
  if (n > r.nights) return N(id) + ' set the record. ' + n + ' nights.';
  const old = N(r.who) + ' holds the record. ' + r.nights + ' nights in ' + r.year + '.';
  return n === r.nights ? N(id) + ' drew level. ' + old : old;
}
export function pursuit(S, left) {
  const table = scores(S), [first, ...rest] = order(S), n = table[first].nights;
  const live = rest.filter(id => !S.departed?.[id] && table[id].nights + left >= n);
  const near = live[0], need = near && n - table[near].nights;
  const lines = [];
  if (left && near && live.length <= 3) {
    const list = live.map(obj);
    const last = list.pop();
    const names = list.length ? list.join(', ') + ' and ' + last : last;
    const top = S.card?.bouts.at(-1);
    if (left === 1 && need && top?.title && [top.a,top.b].includes(near) && !S.results.some(r => r.show === S.show && r.title)) {
      lines.push(near === 'you' ? 'Win tonight and you’re level, and the belt settles it.' :
        'A win tonight puts ' + obj(near) + ' level. The belt settles it.');
    } else if (left === 1 && need) lines.push('Only ' + names + ' can catch ' + obj(first) + '.');
    else lines.push(need ? 'Only ' + names + ' can catch ' + obj(first) + '. ' + N(near) +
      (near === 'you' ? ' need ' : ' needs ') + need + ' of the last ' + left + ' to draw level if ' +
      obj(first) + (first === 'you' ? ' stay' : ' stays') + ' on ' + n + '.' :
      N(first) + ' and ' + obj(near) + ' are level. ' + (live.length === 1 ? 'Only those two can win.' :
        together(live.slice(1)) + ' can still catch them.'));
  }
  if (n >= RECORD.near) lines.push(wall(n, first));
  return lines.join(' ');
}
export const HELP = {
  report: 'The doctor’s report rules you out. Get fit.',
  refused: 'The booker hasn’t forgiven you. Keep the next booking.',
  had: 'You’ve had a go lately. Give it another show.',
  talked: 'Somebody spoke against you. See the booker.',
  lost: 'You’ve been losing. A win helps.',
  low: 'Office is low. Work the finish you’re given.',
  cold: 'The crowd’s gone quiet. Give them a show.',
  waiting: 'Others have first call. Call the champion out.'
};
