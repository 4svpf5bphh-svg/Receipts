import { others } from '../rules/state.js';
import { apart, rowMate } from '../rules/rows.js';
import { pick } from '../rules/dice.js';
import { roll } from './worth.js';
import { say } from './words.js';
import { RELAY, W } from './temper.js';

export function roomAnswer(q) {
  const pg = q.page, id = pg.me.id;
  if (q.carryTo) return { to: q.carryTo };
  if (pg.log.some((e) => e.k === 'relayAsk' && e.from === id && e.day === pg.day)) return null;
  const row = rowMate(pg, id);
  if (roll(pg, 'lookForRunner') >= (row ? W.rowRelay : W.smallRelay)) return null;
  const available = q.available.filter((x) => !row || !apart(pg, x, row.a === id ? row.b : row.a));
  if (!available.length) return null;
  const preferred = available.includes('you') && roll(pg, 'preferRunner') < W.preferredRunner;
  return { to: preferred ? 'you' : pick(available, roll(pg, 'runner')) };
}

export function socialTalk(q, t) {
  const pg = q.page, id = pg.me.id;
  const style = RELAY[id];
  if (q.delivery) {
    const { c } = q.delivery;
    const r = roll(pg, 'carry|' + q.delivery.from + '|' + q.to);
    if (r < style.carry) return { deliver: { carry: true, public: style.public } };
    if (r >= style.carry + style.change) return { deliver: { keep: true, ack: style.ack } };
    const kinder = { blame: 'nobody', trust: true, case: false };
    const change = id === 'vic'
      ? Object.hasOwn(kinder, c.k) && { ...c, v: kinder[c.k] }
      : say(pg, t, c.k, c.who, q.to, c.key);
    return { deliver: change ? { change } : { carry: true, public: style.public } };
  }
  if (!q.pass) return null;
  const row = rowMate(pg, id);
  const mate = row && (row.a === id ? row.b : row.a);
  const out = roll(pg, 'pass|' + q.to);
  const target = mate && q.pass.includes(mate) ? mate : out < W.smallRelay ? pick(q.pass, roll(pg, 'passTo')) : null;
  if (!target) return null;
  const heard = pg.log.findLast((e) => e.k === 'heard' && e.c?.who === target && e.c.k === 'case');
  const c = heard && out < W.smallRelay ? { ...heard.c, src: 'overheard' }
    : mate === target ? { k: 'trust', v: true, who: target, src: 'say' }
    : say(pg, t, 'case', pick(others(id), roll(pg, 'passCase')), target) ||
      say(pg, t, 'aim', id, target) || { k: 'trust', v: pg.me.trust[target] >= 0, who: target, src: 'say' };
  return { pass: { to: target, c } };
}
