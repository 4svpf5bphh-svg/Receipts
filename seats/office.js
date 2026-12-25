// The booker shuts the door. Fifty dollars and a contract, or a loan and a favour.
import { T } from '../rules/table.js';

import { topMen } from '../rules/record.js';
import { TEMPER, W } from './temper.js';
import { always, luck, temper } from './read.js';
import { blame, short } from './want.js';

// Why somebody would sign. It's what has happened to them, far more than who they are.
export function reasons(pg, later = false) {
  const me = pg.me,
    t = TEMPER[pg.id] || TEMPER.you;
  const night = me.night;
  return {
    money: (Math.min(40, short(pg)) / 10) * W.short,
    aim: W.aim[me.aim],
    burden: W.burden[me.burden],
    itch: t.itch,
    night: (topMen(pg, night).includes(pg.id) ? W.ownNight : 0) + (night === 9 ? -0.3 : night >= 8 ? -0.1 : 0.1),
    company: later ? W.later + W.fallen * pg.fell.length - 0.2 * Math.max(0, pg.day - 5) : 0,
    wronged: pg.log.some((e) => e.k === 'verdict' && e.who === pg.id && e.guilty) ? 0.5 : 0,
    mood: (always(pg, 'sign') - 0.5) * 2 * W.noise
  };
}
export function signs(pg, later) {
  if (pg.gone || pg.me.signed || !pg.me.asked || (later && (pg.me.called || pg.me.known))) return null;
  const why = reasons(pg, later);
  const total = W.sign + Object.values(why).reduce((a, b) => a + b, 0);
  if (total <= 0) return null;
  const { mood, company, night, ...real } = why;
  return Object.keys(real).reduce((a, b) => (real[b] > real[a] ? b : a));
}
export function favour(pg, mind, w, q) {
  const me = pg.me,
    t = temper(pg),
    V = w.V[pg.day] || 0;
  const owe = me.slate / 10;
  let n = owe * 0.55 + (me.cash < me.slate + 20 ? 0.8 : 0) - 0.4;
  if (q.kind === 'tell') n -= 0.35 + 0.8 * t.honest;
  if (q.kind === 'hurt') n -= W.foul * (0.5 + t.care) + 0.3 * (mind[q.who]?.friend || 0) + 0.4 * Math.max(0, w.V[pg.day + 1] || 0);
  if (q.kind === 'stop') n -= V + blame(pg, W.stop) * 0.8;
  if (q.kind === 'long') n -= (pg.lid < T.ring ? V : 0.15 * Math.max(0, V)) + blame(pg, W.truck) * 0.6;
  return { yes: n + (luck(pg, 'favour') - 0.5) > 0 };
}

