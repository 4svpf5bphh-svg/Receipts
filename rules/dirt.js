import { DIRT, PLAYER, seats, tourOf, WILD } from './table.js';
import { chance, clamp, pick } from './dice.js';
import { change, isHurt, log, oweFavour, receipt, warm } from './state.js';

// Keep the evidence on the night it happened, before there is anything to bid on.
export function papers(S) {
  const n = S.night;
  if (!n) return;
  for (const id of seats(S)) {
    const where = id === n.id ? n.where : n.motel?.includes(id) ? 'motel' : n.bar?.includes(id) ? 'bar' : 'car';
    if (where === 'bar') log(S, { k: 'bill', who: id });
    if (where === 'motel' && chance(S, DIRT.room) && !(WILD.on && id === PLAYER)) log(S, { k: 'photo', who: id });
    if (S.card.scout && ['scout', 'money', 'draw'].includes(S.people[id].agenda.k) && chance(S, DIRT.write))
      log(S, { k: 'letter', who: id });
  }
}
export function evidence(S) {
  const pool = [];
  for (const who of seats(S)) {
    if (who === 'apollo') continue;
    const p = S.people[who];
    const part = Object.keys({ ...p.hurt, ...p.lasting }).find(k => isHurt(S, who, k));
    if (part) pool.push({ k: 'report', who, part, date: S.show });
    for (const k of ['photo', 'bill', 'letter', 'page']) {
      const e = S.log.findLast(e => k === 'page' ? ['buried', 'pressure'].includes(e.k) && e.by === who && S.people[e.who] && e.who !== 'apollo' : e.k === k && e.who === who);
      if (e && !S.log.some(q => q.k === 'sold' && q.subject === who && q.what === k && q.show >= e.show))
        pool.push({ k, who, date: e.show, ...(k === 'page' ? { on: e.who } : {}) });
    }
  }
  return pool;
}
export function choosePaper(S, k) {
  const pool = evidence(S), champ = pool.filter(q => q.who === S.champ);
  if (champ.length && S.race?.leader === S.champ && S.race.gap > 1 && chance(S, DIRT.runaway)) return pick(S, champ);
  const wanted = pool.filter(q => q.k === k);
  return pick(S, wanted.length ? wanted : pool);
}
export function interested(S, id, who) {
  if (id === S.champ && who !== id) return false;
  if (!who || who === id || receipt(S, id, who) || S.like[id][who] <= -2 || S.people[id].agenda.who === who) return true;
  const pos = x => S.line.findIndex(l => l.id === x);
  if (who === S.champ) return S.people[id].agenda.k === 'steal' || pos(id) >= 0 && pos(id) < DIRT.near;
  return pos(id) >= 0 && pos(who) >= 0 && Math.abs(pos(id) - pos(who)) <= DIRT.near;
}
export const file = (S, id, who, k) => S.people[id].papers?.find(p => p.who === who && p.k === k);
export const barred = (S, id) => S.people[id].report && isHurt(S, id, S.people[id].report);
export function advantage(S, id, x) {
  const report = file(S, id, x, 'report');
  return report && isHurt(S, x, report.part) ? DIRT.report : 0;
}
export function usePaper(S, id, x, k) {
  const p = S.people[id], q = file(S, id, x, k === 'tell' ? 'letter' : k);
  if (!q) throw new Error('Wrong envelope');
  disclose(S, id, x, k, q);
  p.papers = p.papers.filter(o => o !== q);
}
export function disclose(S, id, x, k, q, privateWord = false) {
  if (privateWord && q.on !== id && (k === 'lie' || k === 'page' || k === 'aim')) warm(S, q.on, x, -3);
  else if (privateWord && (k !== 'report' || !isHurt(S, x, q.part))) change(S, x, 'office', -DIRT.letter);
  else if (k === 'report') {
    if (!isHurt(S, x, q.part)) throw new Error('Already mended');
    S.people[x].report = q.part;
  }
  if (k === 'letter') change(S, x, 'office', -DIRT.letter);
  if (k === 'tell') oweFavour(S, x, id, 'letter');
  if (k === 'page' && !privateWord) {
    if (q.on === id) warm(S, q.on, x, -3);
    else {
      // A copy of what went to the booker. The same fact can be passed on under Stir It Up.
      (S.known ??= []).push({ to: id, by: x, on: q.on, k: 'dig', from: id, fact: true, paper: true, show: S.show });
      if (id !== PLAYER) {
        warm(S, q.on, x, -3);
      }
    }
  }
  log(S, { k: 'paper', what: k, by: id, who: x });
}
export function handle(S, id, l) {
  if (id === l.who) return;
  (S.people[id].papers ??= []).push({ k: l.k, who: l.who, part: l.part, on: l.on });
  if (l.k === 'page' || id !== PLAYER && l.k === 'letter') usePaper(S, id, l.who, l.k);
  if (id !== PLAYER && l.k === 'report' && advantage(S, id, l.who) && S.champ === l.who) usePaper(S, id, l.who, 'report');
}
export function chanceOfFinish(S, b, id, watch = false) {
  const p = S.people[id], o = S.people[id === b.a ? b.b : b.a];
  const base = clamp(0.32 + (p.office - 45) / 70 + (p.over - o.over) / 90 - (b.title ? 0.22 : 0) - (p.marks.given || 0) * 0.3, 0.03, 0.92);
  return watch ? base + (1 - base) * DIRT.watch : base;
}
export const price = S => DIRT.price[tourOf(S.show) - 1];
