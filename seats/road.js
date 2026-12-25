// Who to get into a car with, and what to do when they've gone in for the coffees.
import { BIG, T } from '../rules/table.js';
import { topMen } from '../rules/record.js';
import { W } from './temper.js';
import { luck, temper } from './read.js';
import { jitter, pledged } from './card.js';
import { blame, boot, fare } from './want.js';

const last = (pg) => pg.day === T.lastGo;
const readyNow = (pg, w) => w.phase === 'go' && w.leave === pg.day;
// Is there something that they'd rather have done before they go?
export function done(pg) {
  const me = pg.me;
  if (me.aim === 'outlaw') return me.robs >= T.outlaw;
  if (me.aim === 'lastrun') return !!me.great;
  if (me.aim === 'draw') return me.over >= T.draw;
  return true;
}
function fear(pg, mind, id) {
  const m = mind[id],
    tomorrow = topMen(pg, pg.day + 1).includes(pg.id) && BIG.includes(pg.day + 1);
  const away = !pg.gone && pg.day >= T.go ? Math.min(1, boot(pg, pg.id, id) / 260) * 0.5 : 0;
  return Math.max(0, m.signed * (away + (tomorrow ? 0.4 : 0.06)) - 0.03 * m.friend);
}
export function cars(pg, mind, w, q) {
  const t = temper(pg),
    me = pg.me,
    next = pg.day + 1,
    target = (w.V[next] || 0) < 0 ? topMen(pg, next) : [],
    score = {};
  for (const id of q.free) {
    const m = mind[id];
    let n = 0.35 * m.friend + luck(pg, 'car|' + id) + (pledged(pg, pg.id, id, 'ride') ? 2.5 * t.honest : 0);
    if (w.phase === 'stay' || w.phase === 'stuck') n -= (q.first.includes(pg.id) ? 9 : 4) * fear(pg, mind, id);
    if (target.includes(id) && !target.includes(pg.id)) n += 3;
    // The best place for somebody you don't trust is next to you, as long as you're not on tomorrow and there's nothing in the boot.
    if (w.phase === 'stay' && BIG.includes(next) && !topMen(pg, next).includes(pg.id) && boot(pg, pg.id, id) < 60) n += W.mind * m.signed * Math.max(0, w.V[next] || 0);
    if (readyNow(pg, w)) {
      n += boot(pg, pg.id, id) >= fare(pg) ? 4 : 0;
      if (me.aim === 'receipt' && me.pick === id) n += 2;
      if (['kingmaker', 'shepherd'].includes(me.aim) && me.pick === id) n -= 3;
    } else if (w.phase === 'go' && [pg.has.tin, pg.has.keys, pg.belt].includes(id)) n += 0.8;
    if (me.aim === 'receipt' && me.pick === id && pg.day >= T.garage && !me.caughtFor.includes(id)) n += 1.6;
    score[id] = n;
  }
  const want = q.free.slice().sort((a, b) => score[b] - score[a]).slice(0, T.preferences);
  // Nobody to push, against somebody who might not want to.
  const on = q.first.includes(pg.id),
    risk = fear(pg, mind, want[0]);
  return { want, alone: !target.length && !readyNow(pg, w) && (on ? risk > 0.16 : risk > 0.2 && Math.max(...q.free.map((id) => fear(pg, mind, id))) > 0.25) };
}
export function garage(pg, mind, w, q) {
  const t = temper(pg),
    me = pg.me,
    m = mind[q.mate],
    next = pg.day + 1;
  if (Object.values(q.checks).every(Boolean)) {
    // Whoever has the tin knows what's in it. Anybody else is hoping.
    const sure = pg.has.tin === q.mate ? (q.value - pg.lid * 0.12 >= fare(pg) ? 1 : 0.4) : 1;
    const right = me.aim === 'receipt' ? q.mate === me.pick || me.caughtFor.includes(me.pick) : me.aim === 'climber' ? pg.belt === pg.id || pg.belt === q.mate : ['kingmaker', 'shepherd'].includes(me.aim) ? q.mate !== me.pick : done(pg);
    const go = sure * (right ? 1 : 0.55) + (last(pg) ? 0.6 : 0.12 * (pg.day - T.go)) + (luck(pg, 'go') - 0.5) * 0.4;
    if (go > W.sure) return { does: 'ring' };
  }
  const V = BIG.includes(next) ? w.V[next] || 0 : 0,
    his = topMen(pg, next).includes(q.mate),
    mine = topMen(pg, next).includes(pg.id);
  const score = { in: 0.42 + 0.12 * m.friend + 0.2 * t.care + jitter(pg, 'in', 0.4), wait: fear(pg, mind, q.mate) * (W.wait + (pg.has.tin === pg.id ? 0.6 : 0)) + jitter(pg, 'wait', 0.4) };
  if (V < 0 && his) score.leave = -V - blame(pg, W.drove) - 0.2 + jitter(pg, 'leave', 0.6);
  if (V < 0 && (his || mine)) score.break = -V - blame(pg, W.car) - (mine ? 1.8 : 1.6) + jitter(pg, 'break', 0.6);
  if (me.aim === 'receipt' && me.pick === q.mate && !me.caughtFor.includes(q.mate)) score.leave = Math.max(score.leave || -9, 2.6 - blame(pg, W.drove) - (V > 0 && his ? V : 0) + (luck(pg, 'strand') - 0.5) * 2);
  if (w.phase === 'go' && !readyNow(pg, w)) score.in += 0.6; // being good for ages
  return { does: Object.keys(score).reduce((a, b) => (score[b] > score[a] ? b : a)) };
}
