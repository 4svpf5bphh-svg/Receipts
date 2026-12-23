import { T } from '../rules/table.js';
import { haul } from '../rules/cars.js';
import { seatOf, hurts } from '../rules/state.js';
import { W, TEMPER } from './temper.js';
import { hash } from '../rules/dice.js';
export const roll = (pg, key) => hash(pg.luck + '|' + key);
export function danger(pg, id) {
  const seen = pg.me.cases[id];
  if (seen) return W.seen;
  const report = pg.log.findLast(
    (e) =>
      (e.k === 'sight' && e.who === id && e.packed) ||
      (e.k === 'claim' && e.to === pg.me.id && e.c.k === 'case' && e.c.who === id)
  );
  return report?.packed || report?.c.v ? W.seen : TEMPER[id].itch;
}
export function score(pg, id) {
  const p = pg.me,
    other = seatOf(pg, id);
  const free = [p.id, id].includes(pg.tonight.tin);
  let n = W.base + W.friendly * p.trust[id] + (free ? W.free + W.hurt * hurts(p) : W.ride);
  if (pg.day >= T.phone) {
    if (haul(pg, id, null).cargo.length) n += W.reputation * other.word - W.risk * danger(pg, id);
    if (p.packed) {
      n += Math.min(1, haul(pg, p.id, id).value / T.ask);
      if (p.aim === 'receipt' && p.pick === id) n += W.target;
    }
  }
  return n;
}
export function chooseVote(pg, names, terms, keep, read) {
  const p = pg.me,
    options = names.filter((x) => !p.cases[x]);
  const promised = terms.find((t) => t.k === 'vote' && options.includes(t.to));
  if (keep && promised) return promised.to;
  const value = (x) =>
    p.trust[x] +
    W.vote * seatOf(pg, x).word -
    W.suspicion * danger(pg, x) +
    W.noise * roll(pg, 'vote|' + x) -
    (read ? W.seen * read(x) : 0);
  return options.sort((a, b) => value(b) - value(a))[0] || null;
}
