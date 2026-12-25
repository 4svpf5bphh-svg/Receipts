// Somebody hasn't turned up. The game keeps their word for them until they come back, and does nothing else.
import { T } from '../rules/table.js';
import { cardFor } from '../rules/day.js';
import { foeOf, matchOf, sealedName, sores } from '../rules/state.js';
import { pledged } from './card.js';
import { read } from './read.js';
import { safe } from './night.js';

const kind = (pg, list) => {
  const mind = read(pg);
  return list.filter((x) => x !== pg.id).reduce((a, b) => (a && safe(pg, mind[a]) >= safe(pg, mind[b]) ? a : b), null);
};
function card(pg) {
  const m = matchOf(pg.tonight, pg.id),
    out = Object.fromEntries(Object.entries(cardFor(pg)).map(([k, list]) => [k, list[0]]));
  if (m && sealedName(m)) {
    const ret = pg.board.find((r) => r.id === m.ret);
    out.finish = m.kind === 'loser' ? (pledged(pg, pg.id, foeOf(pg.tonight, pg.id), 'name') ? 'other' : 'self') : ret ? (ret.a === pg.id ? 'self' : 'other') : m.w === pg.id ? 'self' : 'other';
  }
  return out;
}
export function standin(pg, q) {
  switch (q.ask) {
    case 'day': {
      const due = T.due[pg.day] || 0;
      if (due && pg.me.cash < due + pg.me.arrears && pg.has.tin && pg.has.tin !== pg.id && !pg.today.waiting.length && !pg.log.some((e) => e.day === pg.day && ['noLoan', 'tinLoan'].includes(e.k)))
        return { to: pg.has.tin, loan: T.borrow.find((n) => n >= due + pg.me.arrears - pg.me.cash) || T.borrow.at(-1) };
      return { card: card(pg) };
    }
    case 'date':
      return { day: q.nights[0] };
    case 'count':
      return { bank: false, why: 'trouble', tin: kind(pg, q.able), shirt: q.shirt && kind(pg, q.shirt), pay: q.owes.map(() => true) };
    case 'names':
      return { pair: 0, who: kind(pg, q.free) };
    case 'sheet': {
      const one = kind(pg, q.free);
      return { who: [one, kind(pg, q.free.filter((x) => x !== one))] };
    }
    case 'cars':
      return { want: [kind(pg, q.free)] };
    case 'garage':
      return { does: 'in' };
    case 'motel':
      return { bed: q.beds.includes('half') && sores(pg.me).length ? 'half' : q.beds.at(-1) };
    case 'loan':
      return { yes: pg.tin >= q.n + T.ring, written: true };
    case 'offer':
      return { no: 'price' };
  }
  return {}; // They don't sign, they don't say anything, and they don't put a hand up
}
