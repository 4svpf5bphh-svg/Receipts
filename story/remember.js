import { N, date, aimName } from './start.js';
import { quote, slip, promise } from './said.js';
import { sight } from './notice.js';
export const dayName = date;
export function standingDeal(pg, who) {
  const d = pg.deals.find((d) => d.day === pg.day && [d.a, d.b].includes(who));
  if (!d) return [];
  return [N(d.a) + ' · ' + slip(d.give, d.b), N(d.b) + ' · ' + slip(d.want, d.a)];
}
export function remember(pg, who) {
  const known = pg.log.slice().reverse(),
    out = [];
  const last = known.find((e) => e.k === 'claim' && e.by === who);
  for (const e of known) {
    const add = (rank, t) => out.push({ rank, t: date(e.day) + ' · ' + t });
    if (e.k === 'claim' && e.to === 'you' && (e.c.who === who || e.by === who || e.c.who === last?.c.who)) {
      const conflict = last && e.c.who === last.c.who && e.c.k === last.c.k && e.c.v !== last.c.v;
      if (e !== last || e.day !== pg.day) add(conflict ? 0 : 3, N(e.by) + ' ' + quote(e));
    }
    if (e.k === 'deal' && [e.a, e.b].includes(who))
      add(1, N(e.a) + ' · ' + slip(e.give, e.b) + ' / ' + N(e.b) + ' · ' + slip(e.want, e.a));
    if (e.k === 'word' && [e.from, e.to].includes(who)) add(1, N(e.from) + ' · ' + promise(e.term, e.to) + ' · ' + e.fate);
    if (e.k === 'case' && e.who === who) add(2, N(who) + ' · ' + (e.packed ? 'Packed' : 'Open') + ' · ' + aimName(e));
    if (e.k === 'moved' && e.by === who) add(2, 'Your case moved. You shared with ' + N(who) + '.');
    if (e.k === 'sight' && e.who === who) add(3, sight(e, pg.log));
    if (e.k === 'match' && e.necks.you && e.necks[who]) {
      const fall = e.necks.you;
      add(
        2,
        N(who) +
          (['small', 'big'].includes(fall)
            ? ' caught you.'
            : fall === 'wrong'
              ? ' dropped you. You don’t know if it was meant.'
              : ' dropped you on purpose.')
      );
    }
  }
  return [...new Set(out.sort((a, b) => a.rank - b.rank).map((x) => x.t))].slice(0, 3);
}
