import { T, AIMS } from '../rules/table.js';
import { others, foeOf, matchOf, later } from '../rules/state.js';
import { lines, cashOf } from '../rules/deals.js';
import { W } from './temper.js';
import { roll, score } from './worth.js';
import { card } from './mind.js';

export function say(pg, t, k, who, to) {
  const p = pg.me,
    id = p.id,
    lie = roll(pg, 'bluff|' + k + '|' + to) > t.plan;
  const c = { k, who, src: 'say' };
  if (roll(pg, 'quiet|' + to) < t.quiet) return null;
  if (who !== id) {
    const heard = pg.log.findLast((e) => e.k === 'claim' && e.c.k === k && e.c.who === who && e.to === id);
    const saw = pg.log.findLast((e) => ['case', 'sight'].includes(e.k) && e.who === who);
    if (!lie && heard) return { ...heard.c, src: heard.by };
    if (k === 'case' && (lie || saw?.packed != null)) return { ...c, v: lie || saw.packed, src: 'saw' };
    if (k === 'aim' && saw?.aim) return { ...c, v: saw.aim, pick: saw.pick, src: 'saw' };
    if (k === 'trust') return { ...c, v: lie ? p.trust[who] < 0 : p.trust[who] >= 0 };
    return null;
  }
  if (k === 'case') return { ...c, v: !lie && !!p.packed };
  if (k === 'aim') return lie ? { ...c, v: AIMS[0] } : { ...c, v: p.aim, pick: p.pick };
  if (k === 'plan') {
    const action = card(pg, t),
      m = matchOf(pg.tonight, id);
    const expected = m ? (m.w === id ? 'light' : 'stay') : pg.tonight.ref === id ? 'straight' : 'count';
    return {
      ...c,
      v: lie ? expected : action.finish || (action.take ? 'take' : Object.values(action).some(Boolean) ? 'bend' : expected)
    };
  }
  return null;
}
export function approach(pg, t) {
  const p = pg.me,
    id = p.id,
    foe = foeOf(pg.tonight, id),
    candidates = others(id);
  const rides = {};
  if (pg.day >= T.cars) for (const x of candidates) rides[x] = score(pg, x) - W.threshold;
  const gift =
    p.aim === 'shepherd' &&
    p.gave < T.fund &&
    T.now.filter((n) => p.cash - n >= (later(pg.day)[0] || 0) * W.giftReserve).at(-1);
  const first = pg.day === T.first && id === 'vic';
  const wrestle = first || (foe && roll(pg, 'visit') < W.approach);
  const to = first ? 'you' : gift ? p.pick : wrestle ? foe : candidates.sort((a, b) => score(pg, b) - score(pg, a))[0];
  const give = [],
    want = [];
  if (gift && !first) want.push('now' + gift);
  if (to === foe) {
    want.push('care');
    give.push('care');
    if (!gift) {
      want.push(lines(pg, id, to)[0]);
      give.push(lines(pg, to, id)[0]);
    }
  } else if (!gift) {
    if (rides[to] > 0) want.push('ride');
    if (lines(pg, to, id).includes('vote')) give.push('vote');
    if (!want.length) want.push('favour');
  }
  const rival = pg.seats
    .filter((x) => x.id !== id && x.id !== to && x.id !== pg.tonight.tin && !x.caught)
    .sort((a, b) => b.word - a.word)[0];
  const tell =
    pg.day >= T.phone && rival && (id === 'vic' || id === 'silk')
      ? say(pg, t, 'case', rival.id, to)
      : say(pg, t, to === foe ? 'plan' : 'aim', id, to);
  return { to, offer: { give, want }, tell, rides };
}
export function respond(q, t) {
  if (!q.offer) return null;
  const pg = q.page,
    p = pg.me,
    { give, want } = q.offer;
  const ride = give.includes('ride') || want.includes('ride');
  if (ride && score(pg, q.to) <= W.threshold) return { no: 'trust' };
  if (give.some((k) => !lines(pg, p.id, q.to).includes(k))) return { no: 'price' };
  const price = give.reduce((n, k) => n + cashOf(k), 0) - want.reduce((n, k) => n + cashOf(k), 0);
  if (want.includes('callin') || price < 0) return { yes: true };
  if (p.trust[q.to] < W.angry) return { no: 'trust' };
  if (price > 0 || (!want.length && !ride) || roll(pg, 'ask|' + q.to) < W.cheap * t.greed) {
    if (q.rounds <= T.counters && want.length < T.terms && !want.some((k) => k.startsWith('now')))
      return { offer: { give, want: [...want, 'now' + T.now[0]] } };
    return { no: 'price' };
  }
  return { yes: true };
}
