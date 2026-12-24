import { N, date, aimName } from './start.js';
import { quote, handshake, outcome } from './said.js';
import { sight } from './notice.js';
import { heft, barFact } from './life.js';
export const dayName = date;
export function standingDeal(pg, who) {
  const d = pg.deals.find((d) => d.day === pg.day && [d.a, d.b].includes(who));
  if (!d) return [];
  return [handshake(d)];
}
export function remember(pg, who) {
  const known = pg.log.slice().reverse(),
    out = [];
  const last = known.find((e) => e.k === 'claim' && e.by === who);
  for (const e of known) {
    const add = (rank, t) => out.push({ rank, t: date(e.day) + ', ' + t });
    if (((e.k === 'claim' && e.to === 'you') || ['heard', 'repeat'].includes(e.k)) && e.c && !e.deal && (e.c.who === who || e.by === who || e.c.who === last?.c.who)) {
      const conflict = last && e.c.who === last.c.who && e.c.k === last.c.k && e.c.v !== last.c.v;
      if (e !== last || e.day !== pg.day) add(conflict ? 0 : 3, N(e.by) + ' ' + quote(e));
    }
    if (e.k === 'heard' && e.deal?.k === 'deal' && [e.a, e.b].includes(who)) add(1, handshake(e.deal));
    if (e.k === 'deal' && [e.a, e.b].includes(who)) add(1, handshake(e));
    if (e.k === 'word' && [e.from, e.to].includes(who)) add(1, outcome(e.from, e.to, e.term, e.fate));
    if (e.unpacked && e.who === who) add(1, N(who) + ' unpacked in front of you.');
    if (!e.unpacked && e.k === 'case' && e.who === who)
      add(2, N(who) + (e.packed ? ' packed.' : ' left the case open.') + ' The envelope said “' + aimName(e) + '”.');
    if (e.k === 'heft' && e.who === who) add(1, heft(e));
    if (e.k === 'bar' && e.who === who && e.to === 'you') add(1, barFact(e));
    if (e.k === 'roadChoice' && e.who === who) add(3, N(who) + (e.self ? ' paid for the trouble on the road.' : ' let the company pay for the trouble on the road.'));
    if (e.k === 'moved' && e.by === who) add(2, 'Your case moved. You shared with ' + N(who) + '.');
    if (e.k === 'sight' && e.who === who) add(e.day === pg.day ? -1 : 3, sight(e, pg.log));
    if (e.k === 'match' && e.necks.you && e.necks[who]) {
      const fall = e.necks.you;
      add(
        2,
        N(who) +
          (['small', 'big'].includes(fall)
            ? ' kept you safe.'
            : fall === 'wrong'
              ? ' made the move. You landed wrong.'
              : ' hurt you on purpose.')
      );
    }
  }
  return [...new Set(out.sort((a, b) => a.rank - b.rank).map((x) => x.t))].slice(0, 3);
}
