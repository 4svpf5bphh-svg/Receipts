// What an NPC makes of its own page: who it trusts, what it is afraid of, and what it means to do tonight.
import { TEMPER, KNOWN } from './temper.js';
import { hash } from '../rules/dice.js';
import { matchOf, foeOf } from '../rules/state.js';
import { wordsOf } from '../rules/deals.js';

export const dice = (pg, label) => hash(`${pg.luck}|${label}`);
export const temper = pg => TEMPER[pg.me.id];

/* from -3 to 2, and only ever moved by what happened */
export function trust(pg, who) {
  const g = temper(pg).grudge, me = pg.me.id; let t = 0;
  for (const e of pg.log) {
    if (e.k === 'word' && e.from === who && e.to === me) t += e.fate === 'broken' ? -.8 - .7 * g : e.fate === 'kept' ? .4 : 0;
    if (e.k === 'ring' && e.treat[who] && e.treat[me]) t += e.treat[who] === 'potato' ? -.4 - .5 * g : e.treat[who] === 'care' ? .2 : -.1;
    if (e.k === 'match' && e.win === who && e.robbed && e.w === me) t -= .4;
    if (e.k === 'match' && e.w === who && e.l === me && e.hold) t -= .3;
    if (e.k === 'stubs' && e.who === who) t -= .6;
    if (e.k === 'moved' && e.by === who) t -= .5;
    if (e.k === 'claim' && e.to === me && e.by !== who && e.c.who === who) {     // what somebody else says about them
      if (e.c.k === 'did') t -= .5 * temper(pg).belief;
      if (e.c.k === 'aim' && e.c.v === 'receipt' && e.c.pick === me) t -= .6 * temper(pg).belief;
    }
  }
  return Math.max(-3, Math.min(2, t));
}
const promises = (pg, from, to) => wordsOf(pg.deals, pg.day, from).filter(s => s.to === to).map(s => s.term.k);

/* how likely it is that somebody gets up, as far as this seat can tell */
export function fear(pg, who) {
  const t = temper(pg), rep = KNOWN[who], me = pg.me.id; let p = rep.up + .2 * pg.seats.find(s => s.id === who).robs - .06 * trust(pg, who);
  for (const e of pg.log) if (e.k === 'claim' && e.day === pg.day && e.to === me && e.c.k === 'plan' && e.c.who === who) {
    const w = t.belief * Math.max(.2, Math.min(1.2, .8 + .2 * trust(pg, e.by)));
    p += e.c.v === 'up' ? .5 * w : e.c.v === 'stay' ? (e.by === who ? -.15 : -.1) * w : 0;
  }
  for (const e of pg.log) if (e.k === 'aim' && e.who === who && e.aim === 'outlaw') p += .3;
  for (const e of pg.log) if (e.k === 'claim' && e.to === me && e.by !== who && e.c.k === 'aim' && e.c.who === who && e.c.v === 'outlaw') p += .25 * t.belief;
  if (promises(pg, who, me).includes('stay')) p *= 1.15 - rep.word;
  return Math.max(.02, Math.min(.97, p));
}

/* how much of a promise is left by the bell */
export function weight(pg, d) {
  const t = temper(pg), me = pg.me.id, back = d.a === me ? d.want : d.give;
  if (back.k === 'after') return t.paid;
  return wordsOf(pg.deals, pg.day, me).some(s => s.deal.i > d.i) ? t.crowded : t.word;
}
const mine = (pg, kind, to) => wordsOf(pg.deals, pg.day, pg.me.id).filter(s => s.term.k === kind && (!to || s.to === to)).at(-1);

/* what this seat came for, as a pull towards beating somebody (above nothing) or lying down for them (below it) */
export function pull(pg, foe) {
  const m = pg.me, top = Math.max(...pg.seats.map(s => s.over));
  if (m.aim === 'outlaw') return m.robs ? -.1 : pg.last ? .65 : .4;
  if (m.aim === 'draw') return pg.last ? (m.over >= top - 2 ? .45 : .1) : .15;
  if (m.aim === 'receipt') return m.pick === foe ? .6 : 0;
  if (m.aim === 'shepherd') return m.pick === foe ? -.9 : 0;
  if (m.aim === 'lastrun') return m.great ? 0 : -.35;
  return 0;
}

/* The finish. The dice are thrown once a day, so what somebody says at noon is what they mean at noon */
export function willGetUp(pg) {
  const t = temper(pg), foe = foeOf(pg.tonight, pg.me.id), need = pull(pg, foe); if (pg.me.body.knee <= 0) return false;
  const presses = pg.me.lost > 0 || pg.last && need > 0;
  let p = t.nerve * (presses ? 1 : t.calm) + need - .08 * trust(pg, foe);
  if (pg.log.some(e => e.k === 'claim' && e.day === pg.day && e.to === pg.me.id && e.c.k === 'plan' && e.c.who === foe && e.c.v === 'hold')) p *= 1 - .5 * t.belief;
  const d = mine(pg, 'stay', foe); if (d) p = Math.min(1, Math.max(p, .3)) * (1 - weight(pg, d.deal) * (need > .3 ? t.bends : 1));
  return dice(pg, 'up') < p;
}
export function willHold(pg) {
  const t = temper(pg), foe = foeOf(pg.tonight, pg.me.id), need = pull(pg, foe); if (pg.me.body.hands <= 0) return false;
  if (need <= -.3) return false;
  let p = t.tight * (.55 + .9 * (fear(pg, foe) - .35)) + (pg.me.aim === 'receipt' && need > 0 ? .5 : 0) + (pg.me.aim === 'draw' ? .08 : 0);
  const d = mine(pg, 'light', foe); if (d) p = Math.min(1, Math.max(p, .35)) * (1 - weight(pg, d.deal) * (need > .3 ? t.bends : 1));
  return dice(pg, 'hold') < p;
}
/* the shirt: who the count leans to, in one match */
export function lean(pg, m) {
  const t = temper(pg), me = pg.me, all = wordsOf(pg.deals, pg.day, me.id).filter(s => [m.w, m.l].includes(s.to));
  const last = all.filter(s => s.term.k === 'bend').at(-1), straight = all.filter(s => s.term.k === 'straight').at(-1);
  const wish = me.aim === 'shepherd' && [m.w, m.l].includes(me.pick) ? me.pick : me.aim === 'receipt' && [m.w, m.l].includes(me.pick) ? (m.w === me.pick ? m.l : m.w) : null;
  if (last && (!straight || last.deal.i > straight.deal.i) && dice(pg, 'bend' + m.w) < weight(pg, last.deal)) return last.to;
  if (straight && dice(pg, 'straight' + m.w) < weight(pg, straight.deal)) return null;
  if (wish && dice(pg, 'wish') < .55) return wish;
  for (const x of [m.w, m.l]) if (pg.receipts.some(r => r.by === me.id && r.on === x && r.open) && dice(pg, 'spite' + x) < .5 * t.grudge) return x === m.w ? m.l : m.w;
  return null;
}
export const plan = pg => {
  const t = pg.tonight, me = pg.me.id, m = matchOf(t, me);
  if (m) return m.l === me ? (willGetUp(pg) ? 'up' : 'stay') : (willHold(pg) ? 'hold' : 'light');
  return t.ref === me ? (t.matches.some(x => lean(pg, x)) ? 'bend' : 'straight') : null;
};
export { promises, mine, matchOf, foeOf };
