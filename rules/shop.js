// The cupboard. It sells things that you might need, to anybody with the money, and it doesn't ask what for.
import { GOODS, SEATS, SHOWS, T } from './table.js';
import { change, note, seatOf, secret, shuffle, trust } from './state.js';
import { use } from './cupboard.js';

export const shelf = (S) => {
  if (!T.shop.days.includes(S.day)) return [];
  const sold = (S.sold ||= {});
  const some = Object.keys(GOODS).filter((k) => !T.shop.always.includes(k));
  return [...shuffle(some, S.seed + '|' + S.day + '|shelf').slice(0, T.shop.shelf), ...T.shop.always].filter((k) => !sold[S.day + k]);
};
export function buy(S, id, item, { tape, to } = {}) {
  const p = seatOf(S, id),
    q = to ? seatOf(S, to) : p,
    g = GOODS[item];
  if (!g || !q || !shelf(S).includes(item) || p.cash < g.price || q.bag[item] || (item !== 'cigars' && Object.keys(q.bag).length >= T.shop.bag)) return false;
  if (to && !T.shop.gifts.includes(item)) return false;
  change(S, p, 'cash', -g.price, item);
  if (!T.shop.always.includes(item)) S.sold[S.day + item] = true;
  S.shelf = shelf(S);
  if (item === 'cigars') change(S, p, 'office', 1, item);
  else q.bag[item] = item === 'tape' ? tape || T.shop.tapes[0] : g.uses || 1;
  if (['tape', 'robe'].includes(item)) change(S, q, 'over', 1, item);
  if (q !== p) {
    if (p.pick === q.id) p.gave += g.price;
    trust(q, id, T.trust.lent);
    note(S, [id, q.id], 'gift', { by: id, who: q.id, item });
  } else note(S, [id], 'bought', { item });
  if (g.public) note(S, 'all', 'gear', { who: q.id, item, ...(item === 'tape' ? { tape: q.bag.tape } : {}) });
  secret(S, 'purchase', { who: id, item, to: q.id });
  return true;
}
// What somebody sees when a case is opened. A second case is always an open one.
export function caseContents(S, p, place) {
  if (p.bag.padlock && place === 'room') return null;
  const decoy = !!p.packed && use(p, 'case'),
    packed = !!p.packed && !decoy;
  secret(S, 'caseOpened', { who: p.id, place, packed, decoy, actual: !!p.packed });
  if (decoy) note(S, [p.id], 'decoyUsed', { place });
  return packed;
}
export { SEATS, SHOWS };
