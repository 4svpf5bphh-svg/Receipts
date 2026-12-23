// An NPC. It is asked the same questions as a person, and answers them from its page.
import { T } from '../rules/table.js';
import { lines, same, sane } from '../rules/deals.js';
import { dice, temper, trust, promises, mine, weight, pull, willGetUp, willHold, lean, matchOf, foeOf } from './mind.js';
import { sayPlan, sayAbout, gossip } from './words.js';
import { weigh, wishes } from './worth.js';

export const answer = q => DO[q.ask](q.page, q);

const DO = {
  morning(pg) {
    if (pg.day < 1) return {}; const m = pg.me, ring = !!matchOf(pg.tonight, m.id), buy = [];
    if (!m.tape && m.cash >= T.goods.tape.price && dice(pg, 'tape') < (m.aim === 'draw' ? .85 : .08)) buy.push('tape');
    else if (ring && !m.bag.boots && m.cash >= 45 && dice(pg, 'boots') < (m.body.back <= 1 ? .5 : .12)) buy.push('boots');
    else if (ring && !m.bag.razor && m.cash >= 20 && dice(pg, 'razor') < .2) buy.push('razor');
    return { buy };
  },
  approach(pg, { free }) {
    const t = temper(pg); if (dice(pg, 'go') > t.go) return null;
    const w = wishes(pg, free)[0]; if (w && w.v > .15) return { to: w.to };
    const l = free.filter(x => gossip(pg, x)); return l.length && dice(pg, 'idle') < .6 ? { to: l[Math.floor(dice(pg, 'who') * l.length)] } : null;
  },
  move(pg, { to, done }) {
    if (!done.includes('tell') && !done.includes('offer') && dice(pg, 'gossip' + to) < .5) { const c = gossip(pg, to); if (c) return { do: 'tell', claim: c }; }
    if (!done.includes('ask') && !done.includes('offer') && matchOf(pg.tonight, to)?.l === to && foeOf(pg.tonight, to) === pg.me.id && dice(pg, 'enquire') < .35) return { do: 'ask', q: 'plan' };
    if (!done.includes('offer')) { const w = wishes(pg, [to])[0]; if (w && w.v > 0) return { do: 'offer', give: w.give, want: w.want }; }
    return { do: 'leave' };
  },
  question(pg, { from, q, about }) {
    if (dice(pg, `quiet|${from}|${q}`) < temper(pg).quiet) return null;
    return q === 'plan' ? sayPlan(pg, from) : sayAbout(pg, about, from);
  },
  answer(pg, { from, give, want }) {
    const r = weigh(pg, give, want, from); if (r.yes) return r;
    if (r.no === 'price' && r.edge > -.45) {                                  // there is always a price, if it is close
      const l = lines({ ...pg, me: { ...pg.me, id: null } }, from, pg.me.id).filter(g => sane(g, want) && !same(g, give) && g.k !== 'callin' && !(g.k === 'now' && g.n > 10 + 10 * temper(pg).greed));
      const best = l.map(g => [weigh(pg, g, want, from), g]).filter(x => x[0].yes).sort((a, b) => dice(pg, 'ask' + a[1].k + a[1].n) - dice(pg, 'ask' + b[1].k + b[1].n))[0];
      if (best) return { counter: { give: best[1] } };
    }
    return r;
  },
  counter(pg, { from, give, want }) { return wishes(pg, [from]).some(w => same(w.give, give) && same(w.want, want) && w.v > .05) ? { yes: true } : { no: 'price' }; },
  told: () => null,
  card(pg) {
    const t = pg.tonight, m = pg.me, g = temper(pg);
    if (t.ref === m.id) return { lean: t.matches.map(x => lean(pg, x)) };
    if (t.tin === m.id) { const want = g.skim + (pg.last && m.cash + 30 < T.owe ? .25 : 0) + (pg.last ? 0 : -.02); return { take: dice(pg, 'skim') < want ? (dice(pg, 'much') < g.greed * .6 ? 40 : 20) : 0 }; }
    const foe = foeOf(t, m.id), p = pull(pg, foe), rec = pg.receipts.some(r => r.by === m.id && r.on === foe && r.open), d = mine(pg, 'care', foe);
    let treat = dice(pg, 'treat') < g.care + .1 * trust(pg, foe) - (m.body.shoulder <= 1 ? .15 : 0) ? 'care' : dice(pg, 'rough') < .4 ? 'potato' : 'sandbag';
    if (rec && dice(pg, 'grudge') < g.grudge) treat = 'potato';
    if (m.aim === 'receipt' && p > 0 && dice(pg, 'pay') < .5) treat = 'potato';
    if (m.aim === 'lastrun' || m.aim === 'shepherd' && m.pick === foe) treat = 'care';
    if (d && dice(pg, 'kept') < weight(pg, d.deal)) treat = 'care';
    const fit = m.bag.boots || m.body.back > 1, give = m.bag.razor && m.body.neck > 1 && dice(pg, 'red') < .7 ? 'colour' : m.aim === 'lastrun' && (m.bag.boots || m.body.back > 0) || dice(pg, 'fall') < (fit ? .75 : m.body.back > 0 ? .3 : 0) ? 'fall' : 'safe';
    return { give, treat, back: dice(pg, 'back') < .25 + .6 * g.grudge, finish: matchOf(t, m.id).l === m.id ? (willGetUp(pg) ? 'up' : 'stay') : (willHold(pg) ? 'hold' : 'light') };
  },
  owed: (pg, { to }) => dice(pg, 'pays' + to) < temper(pg).pays && trust(pg, to) > -1.2,
  night(pg) {
    const m = pg.me, low = Math.min(...Object.values(m.body)), sore = Object.values(m.body).filter(x => x < 2).length, want = low === 0 ? 1 : sore >= 2 ? .6 : m.cut ? .4 : .2;
    if (dice(pg, 'bed') > want) return { place: 'car' };
    if (m.cash >= T.half && dice(pg, 'share') < .6) {
      const l = pg.seats.map(s => s.id).filter(x => x !== m.id && trust(pg, x) > -.5).sort((a, b) => trust(pg, b) + dice(pg, 'mate' + b) - trust(pg, a) - dice(pg, 'mate' + a));
      if (l[0]) return { place: 'half', with: l[0], or: m.cash >= 50 ? 'bed' : 'car' };
    }
    return { place: m.cash >= 35 || low === 0 && m.cash >= T.bed ? 'bed' : 'car' };
  },
  room: (pg, { from }) => pg.me.cash >= T.half && trust(pg, from) > -.6 && dice(pg, 'letin') < .35 + temper(pg).yes * .4,
  case: pg => dice(pg, 'case') < temper(pg).nosy
};
