import { report } from '../rules/social.js';
import { T } from '../rules/table.js';
import { haul } from '../rules/cars.js';
import { seatOf, hurts } from '../rules/state.js';
import { W, TEMPER } from './temper.js';
import { hash } from '../rules/dice.js';
export const roll = (pg, key) => hash(pg.luck + '|' + key);
export function witnessed(pg, id) {
  return (
    pg.log.findLast((e) => e.who === id && (['sight', 'heft', 'case', 'inspection'].includes(e.k) || (e.k === 'letterOut' && !e.packed)) && e.packed != null)?.packed ??
    pg.me.cases[id]
  );
}
export function wearing(pg, id, item) {
  return pg.log.findLast((e) => ['gear', 'gearLost'].includes(e.k) && e.who === id && e.item === item)?.k === 'gear';
}
export function emptyWeight(pg) {
  return pg.log.some((e) => e.k === 'shelfGone' && e.item === 'case') ? T.emptyDoubt : 1;
}
export function rumour(pg, id) {
  return pg.log.findLast((e) => report(e, pg.me.id) && e.c.k === 'case' && e.c.who === id && e.c.v && e.by !== id);
}
export function suspicion(pg, id) {
  let risk = 0;
  for (const e of pg.log) {
    if (e.k === 'fire' && e.left.includes(id)) risk += W.leftCase;
    if (e.k === 'letterOut' && e.who === id && e.packed) risk += W.believed;
    if (e.k === 'trouble' && e.job !== 'rib' && e.near.includes(id)) risk += W.danger / e.near.length;
    if (report(e, pg.me.id) && e.c.k === 'blame' && e.c.v === id)
      risk += W.danger * Math.max(0, 1 + pg.me.trust[e.by]);
  }
  return risk + (wearing(pg, id, 'padlock') ? W.padlock : 0);
}
// A question's log is a snapshot. A different log (including a comparison without a claim) gets a fresh index.
const readings = new WeakMap();
export function danger(pg, id) {
  let risk = readings.get(pg.log);
  if (!risk) {
    risk = {};
    readings.set(pg.log, risk);
  }
  if (risk[id] != null) return risk[id];
  const seen = witnessed(pg, id),
    report = rumour(pg, id);
  return (risk[id] =
    suspicion(pg, id) - (seen === false ? W.padlock * emptyWeight(pg) : 0) + (seen ? W.seen : TEMPER[id].itch + (report ? W.hearsay * Math.max(0, 1 + pg.me.trust[report.by]) : 0)));
}
export function score(pg, id) {
  const p = pg.me,
    other = seatOf(pg, id);
  const free = [p.id, id].includes(pg.tonight.tin);
  let n = W.base + W.friendly * p.trust[id] + (free ? W.free + W.hurt * hurts(p) : W.ride);
  if (pg.day >= T.phone) {
    if (haul(pg, p.id, id).value >= T.ask(pg.day, other.over)) n += W.richTrust * p.trust[id] - W.wary - W.risk * danger(pg, id);
    else if (haul(pg, id, null).cargo.length) n += W.reputation * other.word - W.risk * danger(pg, id);
    if (p.packed) {
      n += W.discount * Math.min(1, haul(pg, p.id, id).value / T.ask(pg.day, p.over));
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
