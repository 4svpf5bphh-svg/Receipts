// What one of them is after: which big nights they want to come off, which one they don't, and when they mean to go.
import { BIG, SHOWS, T, price } from '../rules/table.js';
import { topMen } from '../rules/record.js';
import { found } from '../rules/state.js';
import { W } from './temper.js';
import { always, temper } from './read.js';

export const seat = (pg, id) => pg.seats.find((p) => p.id === id);
export const down = (pg) => new Set(pg.fell.map((f) => f.day));
export const wage = (over) => T.pay + T.payOver * over;
// How far short somebody will be when the man's next at the door. Nought if they'll manage.
export function short(pg, me = pg.me, day = pg.day) {
  const due = Object.keys(T.due).map(Number).find((d) => d >= day && !(d === pg.day && pg.nights.at(-1)?.day === d));
  if (!due) return 0;
  const shows = due - pg.day - (pg.nights.at(-1)?.day === pg.day ? 1 : 0);
  let income = 0;
  for (let i = 0; i < shows; i++) {
    const d = due - 1 - i;
    income += wage(me.over) * (topMen(pg, d).includes(me.id ?? pg.id) && SHOWS[d].big ? T.topPay : 1) - T.bed.half;
  }
  return Math.max(0, T.due[due] + me.arrears - me.cash - income);
}
export function dueDay(pg) {
  return Object.keys(T.due).map(Number).find((d) => d > pg.day) || 0;
}
export function want(pg) {
  const me = pg.me,
    fell = down(pg),
    left = BIG.filter((d) => (d > pg.day || (d === pg.day && pg.nights.at(-1)?.day !== d)) && !fell.has(d)),
    n = Math.min(2, pg.fell.length),
    V = {};
  const signed = me.signed && !me.owned,
    // Once everybody knows, it's no good to them if the company goes under. They need one to come back to.
    sink = found(me) ? W.save[n] : W.sink;
  const open = !pg.gone && !me.known && !me.called;
  const phase = !signed ? 'stay' : !open ? 'stuck' : fell.has(me.night) ? 'go' : left.includes(me.night) ? 'wreck' : 'stuck';
  for (const d of left) {
    const mine = topMen(pg, d).includes(pg.id) ? W.mine : 0;
    if (phase === 'stay') V[d] = W.save[n] + mine;
    // Once theirs has gone, every other one that goes makes the job cheaper. One too many, and there's nowhere to go from.
    if (phase === 'go') V[d] = n < 2 && cheaper(pg) ? W.cheaper : W.save[n] * W.spare + mine;
    if (phase === 'wreck') V[d] = d === me.night ? (n === 2 ? sink : W.wreck + (d >= 8 ? W.hurry : 0)) : W.save[n] * W.spare + mine;
    if (phase === 'stuck') V[d] = sinks(pg) ? sink : W.save[n];
  }
  return { phase, V, left, short: short(pg), leave: phase === 'go' || phase === 'wreck' ? leaveDay(pg, phase) : null };
}
// Could they go with what there is about now? They count on getting two of the three things that he wants.
const cheaper = (pg) => {
  const best = [pg.lid * 0.8, T.keys, pg.belt ? T.belt : 0].sort((a, b) => b - a);
  return fare(pg) > best[0] + best[1] * 0.35;
};
// Somebody who has signed, and isn't going anywhere now. Finish the company, or own up?
export const sinks = (pg) => pg.fell.length === 2 || (pg.fell.length === 1 && pg.day <= 7 && always(pg, 'sink') < 0.55);
// The first night that they could be away, with a case packed for long enough.
function leaveDay(pg, phase) {
  const me = pg.me,
    from = phase === 'go' ? pg.day : me.night,
    ready = me.packed ? me.packed + T.packed : pg.day + T.packed;
  const day = Math.max(T.go, from, ready);
  return day <= T.lastGo ? day : null;
}
// What's in a car, as far as they know. The tin is only what's written on the lid, unless they're holding it.
export function boot(pg, a, b) {
  let n = 0;
  const has = (id) => id && [a, b].includes(id);
  if (has(pg.has.tin)) n += pg.has.tin === pg.id ? pg.tin : pg.lid * 0.92;
  if (has(pg.has.keys)) n += T.keys;
  if (has(pg.belt)) n += T.belt;
  return n;
}
// What they still need, once they've turned out their own pockets.
export const fare = (pg) => price(pg.me.over, pg.fell.length) - pg.me.cash;
// What having been told on is worth avoiding. It costs more if you're hoping that somebody will get into a car with you.
export const blame = (pg, notches) => notches * W.blame * (1 - W.calm * temper(pg).nerve);
