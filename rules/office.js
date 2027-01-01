import { pick } from './dice.js';
import { OFFICE as O, PLAYER, SHOWS, T, tourOf, WORK } from './table.js';
import { change, fit, log } from './state.js';
import { barred } from './dirt.js';

export const giveOffice = (S, laid = false) => !laid && S.asks?.k === 'nephew' ? 2 : WORK.lay.office;
export const usedChair = (S, id) => S.people[id].marks.chair === tourOf(S.show);
export const eligible = (S, id) => S.people[id].marks.clear !== tourOf(S.show);
export function nextDefence(S, free) {
  const c = S.champ, show = SHOWS[S.show - 1];
  if (!c || !free.includes(c) || show.mine === 'tag' || c === 'apollo') return;
  const available = x => x !== c && free.includes(x) && fit(S, x) && !barred(S, x);
  if (S.sent === c && !show.big && eligible(S, c)) {
    // A new card for the same night mustn't spend another roll or count as a defence.
    const pool = O.hard.filter(x => x !== S.lastEnforcer && available(x) &&
      !S.pairs?.some(pair => pair.includes(c) && pair.includes(x)));
    if (pool.length) return { id: pick({ rng: S.first ^ S.show }, pool), enforcer: true };
  }
  if (S.again?.champ === c && available(S.again.id)) return { id: S.again.id, noDQ: true };
}
export function consequences(S, b, r) {
  const c = S.champ, x = r.shooter;
  if (r.chair) {
    const p = S.people[x];
    p.marks.chair = tourOf(S.show);
    if (p.side === 'face') change(S, x, 'over', -O.fan);
    if (r.held) {
      S.again = { champ: x, id: r.winner };
      log(S, { k: 'again', who: x, by: r.winner });
    }
  }
  if (!b.title) return;
  if (b.noDQ || S.again && S.again.champ !== c) S.again = null;
  if (b.enforcer) S.lastEnforcer = b.b;
  // A chair after a fight leaves the order open, even against the enforcer.
  if (r.extra && r.chair && r.held && eligible(S, c)) {
    S.sent = c;
    log(S, { k: 'sent', who: c });
  } else if (b.enforcer && c === b.a) {
    S.people[c].marks.clear = tourOf(S.show);
    S.sent = null;
  } else if (c && c !== b.win && c === r.winner && r.shooter === c && !r.gave && eligible(S, c)) {
    S.sent = c;
    log(S, { k: 'sent', who: c });
  } else if (S.sent && (c !== S.sent || r.loser === S.sent && !r.shooter)) S.sent = null;
}
// Which way of crossing him would be the second one this tour?
const tactic = r => !r.title || r.gave ? null : r.chair ? 'chair' :
  r.kind !== 'triple' && ['shoot', 'quit'].includes(r.how) ? 'fight' : null;
export function secondWay(S, id) {
  const ways = new Set();
  for (const r of S.results) {
    if (r.shooter === id && tourOf(r.show) === tourOf(S.show) && tactic(r)) ways.add(tactic(r));
  }
  if (ways.size === 1) return ways.has('chair') ? 'fight' : 'chair';
}

export function officeCost(S, id, cost, res) {
  if (tactic(res) && secondWay(S,id) === tactic(res)) {
    res.extra = O.both;
    cost += res.extra;
  }
  const short = Math.max(0, cost - S.people[id].office);
  change(S, id, 'office', -cost);
  if (!short) return;
  res.short = short * O.point;
  if (id !== PLAYER) {
    const big = SHOWS[S.show - 1].big ? T.big : 1;
    const purse = Math.floor(Math.round(T.pay[res.pos] * big) / 2) + Math.round(res.stars * T.star * big);
    change(S, id, 'cash', -Math.min(purse, res.short));
  }
}

// An enforcer comes prepared for a fight, but has to give the champion a match.
export const contest = p => O.centre + (p - O.centre) * O.spread;
