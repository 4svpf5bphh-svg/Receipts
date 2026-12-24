import { promises } from '../rules/deals.js';
import { roll } from './worth.js';
import { W } from './temper.js';

const bad = ['vic', 'silk'];
export const taste = (id) => bad.includes(id) ? 'bad' : 'good';
export function shouldBorrow(q, t) {
  const { me } = q.page;
  return me.id !== 'ox' && (me.id === 'silk' || roll(q.page, 'borrow') < W.borrow * (t.greed + t.nerve));
}

export function word(q, t) {
  const pg = q.page, p = pg.me;
  const kept = promises(pg, p.id).find((x) => x.k === 'putInWord');
  if (kept && roll(pg, 'wordOffice') < t.honest) return { who: kept.to, kind: 'push' };
  if (p.aim === 'kingmaker') return { who: p.pick, kind: 'push' };
  if (roll(pg, 'wordOffice') >= W.putInWord) return null;
  const grievance = pg.receipts.find((r) => r.by === p.id && r.open && q.names.includes(r.on));
  if (grievance && roll(pg, 'bury') < W.buryWord) return { who: grievance.on, kind: 'bury' };
  const support = (id) => p.trust[id] + roll(pg, 'push|' + id);
  const who = q.names.filter((id) => !pg.seats.find((x) => x.id === id).caught).sort((a, b) => support(b) - support(a))[0];
  return who ? { who, kind: 'push' } : null;
}

export function hat(q, t) {
  const pg = q.page, p = pg.me;
  if (p.id === 'colt') return q.amounts.at(-1);
  if (roll(pg, 'hat') >= W.hat * (t.honest + t.care)) return 0;
  if (p.aim === 'company' || q.gap <= q.amounts.at(-1)) return q.amounts.at(-1);
  return q.amounts.find((n) => n > 0) || 0;
}

export function officeAnswer(q, t) {
  const pg = q.page, p = pg.me;
  if (q.ask === 'officeList') return word(q, t);
  if (q.ask === 'officeRequest') return roll(pg, 'officeFavour') < W.helpOffice;
  if (q.ask === 'slate') return shouldBorrow(q, t);
  if (q.ask === 'hat') return hat(q, t);
  if (q.ask === 'alignment') return taste(p.id);
  if (q.ask === 'turn') {
    const flip = roll(pg, 'turn') < W.turn * (t.greed + t.nerve);
    return (p.alignment === 'good') === flip ? 'enjoy' : 'sorry';
  }
  return null;
}
