import { GOODS, T, LESSONS, TAPES } from '../rules/table.js';
import { lessons, alley, helps } from '../rules/cupboard.js';
import { later, others } from '../rules/state.js';
import { pick } from '../rules/dice.js';
import { apart } from '../rules/rows.js';
import { roll, suspicion } from './worth.js';
import { SPEND, W } from './temper.js';

const spare = (pg, t) => pg.me.cash - (pg.me.id === 'silk' ? 0 : pg.me.arrears + (later(pg.day)[0] || 0) * (1 - t.tight));
const friends = ['kingmaker', 'shepherd'];
export function buy(q, t) {
  const pg = q.page,
    p = pg.me,
    tastes = SPEND[p.id];
  const grudge = pg.receipts.some((r) => r.by === p.id && r.open && r.why === 'hurt');
  const options = q.shelf.filter((k) =>
    tastes[k] && !q.blocked[k] && GOODS[k].price <= spare(pg, t) && (p.id !== 'ox' || grudge));
  const value = (k) =>
    (k === 'pictures' ? (tastes[k] * p.over) / W.pictures : tastes[k]) + (helps(p, k) ? W.needed : 0) + W.shopNoise * roll(pg, 'want|' + k);
  const item = options.sort((a, b) => value(b) - value(a))[0];
  if (!item || value(item) < W.shopFloor + roll(pg, 'buy')) return null;
  const to = friends.includes(p.aim) && T.gifts.includes(item) && !apart(pg, p.id, p.pick) && roll(pg, 'present') < W.present ? p.pick : null;
  return { item, ...(to ? { to } : {}), ...(item === 'tape' ? { tape: pick(TAPES, roll(pg, 'tape')) } : {}) };
}

export function morningChoice(pg) {
  if (lessons(pg).some((k) => pg.me.cash >= LESSONS[k]) && roll(pg, 'lesson') < SPEND[pg.me.id].learn) return 'mattress';
  if (alley(pg).length && roll(pg, 'alley') < W.alley) return 'alley';
  return null;
}

export function camera(pg) {
  if (!pg.me.bag.camera || roll(pg, 'camera') >= W.camera) return null;
  const options = others(pg.me.id);
  const score = (x) => suspicion(pg, x) + roll(pg, 'camera|' + x);
  return options.sort((a, b) => score(b) - score(a))[0];
}
