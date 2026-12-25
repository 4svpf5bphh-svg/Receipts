// What a promise is worth to whoever gets it, and what it costs whoever makes it.
import { BIG, SHOWS, T } from '../rules/table.js';
import { cashOf } from '../rules/deals.js';
import { foeOf, matchOf, sores } from '../rules/state.js';
import { topMen } from '../rules/record.js';
import { W } from './temper.js';
import { keeps, temper } from './read.js';
import { threat } from './card.js';
import { boot, fare, short } from './want.js';

const tomorrow = (pg) => pg.day + 1;
const soon = (pg) => BIG.includes(tomorrow(pg)) && topMen(pg, tomorrow(pg)).includes(pg.id);
// Do they want it in the bank? Above nought if they do.
export function banking(pg, mind, w) {
  const V = w.V[tomorrow(pg)] || 0;
  return (short(pg) > 0 ? -1.2 : 0.3) + (w.leave ? (w.phase === 'go' ? -W.fare : -W.fare * 0.8) : 0) + (w.phase === 'wreck' && V < 0 ? W.dry : 0) + (V > 0 && pg.lid < T.ring * 2 ? -0.4 : 0) + (pg.me.dipped > 0 ? -1 : 0);
}
export function gets(pg, mind, w, from, k) {
  const me = pg.me,
    m = matchOf(pg.tonight, pg.id),
    f = mind[from],
    sure = keeps(pg, mind, from),
    n = cashOf(k);
  const poor = short(pg) > 0 ? 1.5 : 1;
  if (k.startsWith('now')) return (n / 10) * poor;
  if (k.startsWith('after')) return (n / 10) * poor * sure;
  if (k.startsWith('loan')) return short(pg) > 0 ? (Math.min(n, short(pg) + 10) / 10) * 1.4 : 0.1;
  switch (k) {
    case 'care':
      return sure * (0.45 + 2.4 * threat(pg, mind, from) + 0.3 * sores(me).length + (soon(pg) ? 0.6 : 0));
    case 'wild':
      return sure * ((T.last - pg.day) * W.over * 0.5 + (me.aim === 'draw' ? 0.6 : 0) + greatTonight(pg, m) * 0.7) - 0.3 - 1.2 * threat(pg, mind, from) - 0.25 * sores(me).length - (soon(pg) ? 0.5 : 0);
    case 'stay': {
      const his = matchOf(pg.tonight, from);
      if (his !== m) return his?.title && me.aim === 'kingmaker' && his.w === me.pick ? 2.2 * sure : 0.05;
      return sure * (0.35 + (1 - sure) * 2 + (m?.title ? 0.6 : 0));
    }
    case 'up': {
      const his = matchOf(pg.tonight, from);
      return me.aim === 'kingmaker' && me.pick === from && his?.title ? 2.4 : 0.05;
    }
    case 'hurt': {
      const who = foeOf(pg.tonight, from),
        V = topMen(pg, tomorrow(pg)).includes(who) ? w.V[tomorrow(pg)] || 0 : 0;
      return V < 0 ? -V * 0.45 * sure : 0;
    }
    case 'light':
      return me.aim === 'outlaw' && me.robs < T.outlaw ? 1.6 : 0.3;
    case 'name':
      return m?.kind === 'loser' ? 5 * sure : 0.8;
    case 'straight':
      return 0.35;
    case 'ride': {
      const go = w.phase === 'go' && w.leave === pg.day;
      if (go && boot(pg, pg.id, from) >= fare(pg)) return 3;
      return 0.4 + 0.2 * f.friend - 1.5 * f.signed * (soon(pg) || pg.day >= T.go ? 0.6 : 0.15) + ((w.V[tomorrow(pg)] || 0) < 0 && topMen(pg, tomorrow(pg)).includes(from) ? 2 : 0);
    }
    case 'tin':
      return (me.aim === 'company' ? 1.1 : 0.15) + (['wreck', 'go'].includes(w.phase) ? 0.9 : 0) + (short(pg) > 0 ? 0.5 : 0);
    case 'bank':
      return 0.5 * banking(pg, mind, w);
    case 'keep':
      return -0.5 * banking(pg, mind, w);
    case 'shirt':
      return (w.V[tomorrow(pg)] || 0) < 0 ? 1.8 : 0.2;
    case 'callin':
      return 0.7;
    case 'favour':
      return 0.65 * sure;
  }
  return 0;
}
export function costs(pg, mind, w, to, k) {
  const me = pg.me,
    t = temper(pg),
    m = matchOf(pg.tonight, pg.id),
    f = mind[to],
    n = cashOf(k);
  const poor = me.cash - n < 0 || short(pg) + n > 0 ? 1.7 : 1;
  if (k.startsWith('now')) return (n / 10) * poor;
  if (k.startsWith('after')) return (n / 10) * poor * (0.25 + 0.75 * t.honest);
  if (k.startsWith('loan')) return 0.2 + Math.max(0, 0.9 * f.signed) + (BIG.includes(pg.day) && pg.tin - n < T.ring ? 0.4 * Math.max(0, w.V[pg.day] || 0) : 0) - (w.phase === 'wreck' ? 0.6 : 0) + (w.phase === 'go' ? 1 : 0);
  const word = 0.3 + 0.7 * t.honest; // somebody who isn't going to keep it doesn't mind saying it
  switch (k) {
    case 'care':
      return word * Math.max(0.1, (T.last - pg.day) * W.over * 0.45 * (me.over >= T.max ? 0 : 1));
    case 'wild':
      return word * (0.25 + 0.3 * t.care) - 0.6 * (me.over >= T.max ? 0 : 1) * 0.5;
    case 'stay':
      return word * ((me.aim === 'outlaw' && me.robs < T.outlaw ? 2.6 : 0.15) + (m?.title ? (me.aim === 'climber' ? 2.6 : 0.4) : 0));
    case 'up':
      return word * (1.6 + 1.2 * t.honest) * (me.aim === 'outlaw' || (me.aim === 'climber' && m?.title) ? 0.1 : 1);
    case 'hurt':
      return word * (1.2 + W.foul * t.care + 0.3 * (mind[foeOf(pg.tonight, pg.id)]?.friend || 0) + (topMen(pg, tomorrow(pg)).includes(foeOf(pg.tonight, pg.id)) ? 0.4 * Math.max(0, w.V[tomorrow(pg)] || 0) : 0));
    case 'light':
      return word * 0.2;
    case 'name':
      return m?.kind === 'loser' ? 6 * word : 0.4;
    case 'straight':
      return 0.1;
    case 'ride':
      return 0.08;
    case 'tin':
      return word * (0.25 + (w.phase === 'stay' ? 1.8 * f.signed : 0.2) - 0.15 * f.friend);
    case 'bank':
      return word * Math.max(0.1, -banking(pg, mind, w));
    case 'keep':
      return word * Math.max(0.1, banking(pg, mind, w));
    case 'shirt':
      return word * (0.2 + (w.V[tomorrow(pg)] > 0 ? 2.2 * f.signed : 0.2) - 0.15 * f.friend);
    case 'callin':
      return 0.6;
    case 'favour':
      return 0.7 * word;
  }
  return 0;
}
// Somebody who wants one great match, and has got a chance of it tonight.
export const greatTonight = (pg, m) => (pg.me.aim === 'lastrun' && !pg.me.great && m?.top && SHOWS[pg.day].big ? W.great : 0);
const sum = (list) => list.reduce((a, b) => a + b, 0);
// give and want are from where this one is sitting.
export function balance(pg, mind, w, other, give, want) {
  return sum(want.map((k) => gets(pg, mind, w, other, k))) - sum(give.map((k) => costs(pg, mind, w, other, k)));
}
// What it looks as if the other one would think of it.
export function guess(pg, mind, other, give, want) {
  const value = { care: 0.7, wild: 0.5, hurt: 2, up: 1.8, stay: 0.4, light: 0.3, name: 0.8, straight: 0.4, ride: 0.35, tin: 0.4, bank: 0.3, keep: 0.3, shirt: 0.4, callin: 0.7, favour: 0.6 };
  const at = (k) => value[k] ?? (cashOf(k) / 10) * (k.startsWith('after') ? 0.8 : 1);
  return sum(give.map(at)) - sum(want.map(at)) + 0.12 * mind[other].friend;
}

