// What a deal is worth to an NPC. Money, promises and favours are all weighed on the same scale.
import { dice, temper, trust, fear, weight, pull, plan, matchOf, foeOf } from './mind.js';
import { KNOWN } from './temper.js';
import { lines, sane, dealt } from '../rules/deals.js';

const believes = (pg, who) => Math.max(.1, Math.min(1, KNOWN[who].word + .15 * trust(pg, who)));

/* what it is worth to be given this by somebody */
export const gain = (pg, term, from) => raw(pg, term, from) * (temper(pg).likes[term.k] ?? 1);
function raw(pg, term, from) {
  const t = temper(pg), me = pg.me, foe = foeOf(pg.tonight, me.id), need = foe ? pull(pg, foe) : 0, b = believes(pg, from), poor = me.cash < 60 ? 1.2 : .8;
  switch (term.k) {
    case 'now': return term.n * .035 * (.6 + t.greed) * poor;
    case 'after': return term.n * .035 * (.6 + t.greed) * poor * b;
    case 'stay': return .15 + fear(pg, from) * b * .9;
    case 'light': return (.25 + Math.max(0, need) * .8) * b;
    case 'care': return (.25 + (me.aim === 'lastrun' ? .5 : 0) + (Math.min(...Object.values(me.body)) <= 1 ? .1 : 0)) * b;
    case 'bend': return (.2 + Math.max(0, need) + (foe && matchOf(pg.tonight, me.id).l === me.id ? .15 : .1)) * b;
    case 'straight': return .22 * b;
    case 'favour': return .3 * b;
    case 'callin': return .45;
    case 'tear': return .5;
  }
}
/* what it costs to give it. Somebody whose word is worth nothing does not feel much */
export function cost(pg, term, to) {
  const t = temper(pg), me = pg.me, foe = foeOf(pg.tonight, me.id), need = foe ? pull(pg, foe) : 0, w = .25 + .75 * t.word;
  switch (term.k) {
    case 'now': case 'after': return term.n * .035 * (.6 + t.greed) * (term.k === 'after' && t.pays < .5 ? .3 : 1);
    case 'stay': return (.1 + Math.max(0, t.nerve * t.calm * .45 + need * .9)) * w;
    case 'light': return (.1 + fear(pg, to) * .35 + (me.aim === 'receipt' && need > 0 ? .5 : 0)) * w;
    case 'care': return (.18 + (me.body.shoulder <= 1 ? .2 : 0) + (me.aim === 'receipt' && need > 0 ? .5 : 0)) * w;
    case 'bend': return (.55 - t.greed * .25) * w + .1;
    case 'straight': return .08;
    case 'favour': return .3 * w;
    case 'callin': return .15;
    case 'tear': return .4 + .3 * t.grudge;
  }
}
/* yes, or a reason for no: 'trust', 'price' or 'aim' */
export function weigh(pg, give, want, from) {
  const t = temper(pg), g = gain(pg, give, from), c = cost(pg, want, from), tr = trust(pg, from);
  if (tr < -.9) return { no: 'trust' };
  if (want.k !== 'callin' && ['stay', 'bend'].includes(want.k) && c > .75 && t.word > .5) return { no: 'aim' };
  if (give.k === 'callin' && dice(pg, 'callin' + from) < t.word) return { yes: true };
  const edge = g - c + (t.yes - .7) * .9 + .12 * tr + (dice(pg, `mood|${from}|${give.k}|${want.k}`) - .5) * .25;
  return edge >= 0 ? { yes: true } : { no: 'price', edge };
}

/* the offers that this seat could go out and make today, best first */
export function wishes(pg, free) {
  const me = pg.me, t = temper(pg), foe = foeOf(pg.tonight, me.id), m = matchOf(pg.tonight, me.id), up = plan(pg) === 'up', out = [];
  const add = (to, want, extra = 0) => {
    if (!free.includes(to) || dealt({ deals: pg.deals, day: pg.day }, me.id, to) || trust(pg, to) < -1.2) return;
    for (const give of lines(pg, me.id, to)) {
      if (!sane(give, want) || !lines({ ...pg, me: { ...me, id: null } }, to, me.id).some(l => l.k === want.k && l.n === want.n)) continue;
      if (give.k === 'now' && me.cash - give.n < 10 || give.k === 'after' && give.n > 10 || ['tear', 'callin'].includes(give.k) && dice(pg, 'use' + to) < .5) continue;
      out.push({ to, give, want, v: gain(pg, want, to) - cost(pg, give, to) + extra + dice(pg, `wish|${to}|${give.k}${give.n || ''}|${want.k}`) * .3 });
    }
  };
  if (m && m.w === me.id) { add(foe, { k: 'stay' }, .15); add(foe, { k: 'care' }); }
  if (m && m.l === me.id) { add(foe, { k: 'light' }, up ? .35 : 0); add(foe, { k: 'care' }, .1); }
  if (m) { if (pull(pg, foe) > .2 || up) add(pg.tonight.ref, { k: 'bend' }, .1); else add(pg.tonight.ref, { k: 'straight' }, -.05); }
  if (pg.tonight.ref === me.id) for (const x of pg.tonight.matches.flatMap(q => [q.w, q.l])) { add(x, { k: 'now', n: 10 }, t.greed * .5 - .35); add(x, { k: 'after', n: 10 }, t.greed * .5 - .3); }
  return out.sort((a, b) => b.v - a.v);
}
export { weight };
