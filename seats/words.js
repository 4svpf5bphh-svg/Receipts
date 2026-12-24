import { report, reportSource } from '../rules/social.js';
import { apart } from '../rules/rows.js';
import { T, AIMS, NAMED } from '../rules/table.js';
import { others, foeOf, matchOf, later, sealed } from '../rules/state.js';
import { lines, cashOf, valid } from '../rules/deals.js';
import { pick, hash } from '../rules/dice.js';
import { W } from './temper.js';
import { roll, score, rumour, witnessed, wearing } from './worth.js';
import { hopeless } from './season.js';
import { card } from './mind.js';

export function say(pg, t, k, who, to, key) {
  const p = pg.me,
    id = p.id,
    lie = roll(pg, 'bluff|' + k + '|' + to) > t.plan;
  const c = { k, who, src: 'say' };
  if (roll(pg, 'quiet|' + to) < t.quiet) return null;
  if (k === 'blame') {
    const trouble = pg.log.find((e) => e.k === 'trouble' && e.key === key);
    if (!trouble) return null;
    const heard = pg.log.findLast((e) => report(e, id) && e.c.k === k && e.c.key === key);
    if (heard && !lie) return { ...heard.c, src: reportSource(heard) };
    const suspect = trouble.near.filter((x) => x !== id).sort((a, b) => p.trust[a] - p.trust[b])[0];
    const v = suspect && roll(pg, 'blame|' + key) < t.grudge ? suspect : 'nobody';
    return { ...c, key, v, src: lie && v === suspect ? 'saw' : 'say' };
  }
  if (who !== id) {
    const heard = pg.log.findLast((e) => report(e, id) && e.c.k === k && e.c.who === who);
    const saw = pg.log.findLast((e) => ['case', 'sight', 'bar'].includes(e.k) && e.who === who);
    if (k !== 'case' && !lie && heard) return { ...heard.c, src: reportSource(heard) };
    if (k === 'case') {
      const known = witnessed(pg, who);
      const motive = who !== p.pick && pg.seats.find((x) => x.id === who).word >= p.word;
      if (motive && lie && roll(pg, 'smear|' + who) < W.bluff) return { ...c, v: true, src: 'saw' };
      if (known != null && roll(pg, 'tell|' + who) < W.report) return { ...c, v: known, src: 'saw' };
      if (heard && roll(pg, 'pass|' + who) < W.report) return { ...heard.c, src: reportSource(heard) };
      return null;
    }
    if (k === 'aim' && saw?.aim) return { ...c, v: saw.aim, pick: saw.pick, src: 'saw' };
    if (k === 'trust') return { ...c, v: lie ? p.trust[who] < 0 : p.trust[who] >= 0 };
    return null;
  }
  if (k === 'case') return { ...c, v: !lie && !!p.packed };
  if (k === 'slate') return { ...c, v: lie ? !p.slate : !!p.slate };
  if (k === 'buried') {
    const did = pg.log.some((e) => e.k === 'myWord' && e.who === to && e.kind === 'bury');
    return { ...c, target: to, v: lie ? !did : did };
  }
  if (k === 'officeUp') {
    const last = pg.nights.findLastIndex((n) => n.results.some((r) => [r.w, r.l].includes(id))) + 1;
    const asked = pg.log.some((e) => e.day === last && e.k === 'officeAskedUp');
    return { ...c, v: lie ? !asked : asked };
  }
  if (k === 'bought') {
    const bought = !!p.bag.case || pg.log.some((e) => e.k === 'decoyUsed');
    return { ...c, v: lie ? !bought : bought };
  }
  if (k === 'aim') {
    const honest = hash(p.storyLuck + '|tell') <= t.plan;
    const v = honest
      ? p.aim
      : pick(
          AIMS.filter((a) => a !== p.aim),
          p.storyLuck
        );
    const target = honest ? p.pick : pick(others(id), hash(p.storyLuck + '|target'));
    // Silence in front of the target must be possible for either story.
    if (v === 'receipt' && target === to) return null;
    return { ...c, v, pick: NAMED.includes(v) ? target : null };
  }
  if (k === 'plan') {
    const action = card(pg, t),
      m = matchOf(pg.tonight, id);
    const expected = sealed(m) ? 'other' : m ? (m.w === id ? 'light' : 'stay') : pg.tonight.ref === id ? 'straight' : 'count';
    const officiating = pg.tonight.ref === id;
    const job = officiating
      ? (pg.tonight.matches.some((match) => action[match.w]) ? 'bend' : 'straight')
      : action.take ? 'take' : expected;
    return { ...c, v: lie ? expected : action.finish || job };
  }
  return null;
}
export function approach(pg, t) {
  const p = pg.me,
    id = p.id,
    foe = foeOf(pg.tonight, id),
    candidates = others(id).filter((x) => !apart(pg, id, x) && !pg.tonight.home.includes(x));
  const rides = {};
  if (pg.day >= T.cars) for (const x of candidates) rides[x] = score(pg, x) - W.threshold;
  const gift =
    p.aim === 'shepherd' && p.gave < T.fund && T.now.filter((n) => p.cash - n >= (later(pg.day)[0] || 0) * W.giftReserve).at(-1);
  const first = pg.day === T.first && id === 'vic';
  const wrestle = first || (foe && roll(pg, 'visit') < W.approach);
  const to = first ? 'you' : gift && candidates.includes(p.pick) ? p.pick : wrestle && candidates.includes(foe) ? foe : candidates.sort((a, b) => score(pg, b) - score(pg, a))[0];
  const give = [],
    want = [];
  if (gift && !first && to === p.pick) want.push('now' + gift);
  if (to === foe) {
    const allowed = lines(pg, id, to);
    const receipt = pg.receipts.some((r) => r.by === id && r.on === to && r.open);
    const shirt = pg.tonight.ref;
    const special = shirt && p.trust[shirt] < W.cageTrust && allowed.includes('cage') ? 'cage'
      : (receipt || p.trust[to] >= W.collarTrust) && allowed.includes('collar') ? 'collar' : null;
    if (!gift && special && roll(pg, 'special') < W.special)
      return { to, offer: { give: [special], want: [special] }, rides };
    want.push('care');
    give.push('care');
    if (matchOf(pg.tonight, id).kind === 'loser') {
      // Money for your name on his slip. It's the last chance to spend it.
      const price = T.now.filter((n) => p.cash - p.arrears >= n).at(-1);
      if (price) return { to, offer: { give: ['now' + price], want: ['name'] }, rides };
    } else if (!gift) {
      want.push(lines(pg, id, to)[0]);
      give.push(lines(pg, to, id)[0]);
    }
  } else if (!gift) {
    if (rides[to] > W.threshold) want.push('ride');
    if (lines(pg, to, id).includes('vote')) give.push('vote');
    if (!want.length) want.push('favour');
  }
  if (lines(pg, to, id).includes('unpack') && roll(pg, 'pressure') < W.seek) {
    give.splice(0, give.length, 'unpack');
    want.splice(0, want.length, 'quiet');
  } else if (lines(pg, id, to).includes('callin') && give.length && want.length < T.terms) want.push('callin');
  const rival = pg.seats
    .filter((x) => x.id !== id && x.id !== to && x.id !== pg.tonight.tin && !x.caught)
    .sort((a, b) => b.word - a.word)[0];
  const tell =
    id === 'colt' && p.changes.some((e) => e.day === pg.day - 1 && e.why === 'hat' && -e.n === T.hat.amounts.at(-1))
      ? { k: 'hatGift', who: id, v: T.hat.amounts.at(-1), src: 'say' }
      : pg.day >= T.phone && rival && roll(pg, 'gossip') < W.gossip && (id === 'vic' || id === 'silk')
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
  const special = give.find((k) => T.specials.includes(k));
  if (special) {
    const receipt = pg.receipts.some((r) => r.by === p.id && r.on === q.to && r.open);
    if (special === 'collar' && !receipt && p.trust[q.to] < W.collarTrust) return { no: 'trust' };
    if (give.length === 1 && want.length === 1) return { yes: true };
  }
  const car = ride ? score(pg, q.to) : 0;
  if (ride && car <= W.threshold) return { no: 'trust', rumour: rumour(pg, q.to)?.by };
  const trust = p.trust[q.to],
    last = matchOf(pg.tonight, p.id)?.kind === 'loser';
  const value = (k, getting) => {
    const n = cashOf(k);
    if (n) return (n / W.money) * (getting && k.startsWith('after') ? Math.max(0, W.discount + trust * W.favour) : 1);
    if (k === 'ride') return 1;
    if (k === 'care' && !getting && wearing(pg, q.to, 'boots')) return 1 - W.boots;
    if (k === 'care' && getting && p.learned.includes('top')) return T.topCare;
    if (k === 'care' && !getting && pg.log.some((e) => e.k === 'learned' && e.who === q.to && e.move === 'top')) return T.topCare;
    if (k === 'favour') return getting ? Math.max(0, W.favour * (1 + trust)) : W.discount;
    if (k === 'callin') return W.pressure;
    if (k === 'quiet' || k === 'tear') return W.pressure;
    if (k === 'unpack') return p.packed && !getting ? W.pressure : 1;
    if (['vote', 'open', 'shut'].includes(k)) return getting ? Math.max(0, W.discount + trust * W.favour) : W.discount;
    if (k === 'name' && !getting && last) return hopeless(p) ? 1 : roll(pg, 'bluff') < t.honest ? T.max : W.pressure;
    if (k === 'stay' && p.aim === 'outlaw' && !getting) return W.pressure;
    return 1;
  };
  let price = W.demand * t.greed - trust * W.favour;
  for (const k of give) if (k !== 'ride') price += value(k, false);
  for (const k of want) if (k !== 'ride') price -= value(k, true);
  if (ride) price += W.demand - car * W.favour;
  if (!want.length && give.length) price = Math.max(price, W.insist);
  if (trust < W.angry && !want.includes('callin')) return { no: 'trust' };
  if (price <= W.insist) return !want.length && give.length ? { no: 'price' } : { yes: true };
  if (!give.some((k) => k.startsWith('now')) && q.rounds <= T.counters && want.length < T.terms) {
    const extra = T.now.find((n) => n / W.money >= price - W.insist && valid(pg, p.id, q.to, give, [...want, 'now' + n]));
    if (extra) return { offer: { give, want: [...want, 'now' + extra] } };
  }
  return { no: 'price' };
}
