// node tools/work-years.js [years per style] [first seed] [style]
// Old rules run on the same starts. The layer comparison also follows the same eligible starts with work on.
import assert from 'node:assert/strict';
import { WORK } from '../rules/table.js';
import { play } from './bots.js';
import { options } from '../rules/scrap.js';
import { layFor, tryLay } from './work-play.js';

const [count = 1200, first = 310001, only] = process.argv.slice(2);
const styles = {
  climber: ['climber', 'never'], loyal: ['climber', 'loyal'], casual: ['casual', 'never'],
  keeper: ['keeper', 'loyal'], breaker: ['breaker', 'loyal'], layer: ['layer', 'loyal']
};
const inc = (table, id) => { table[id] = (table[id] || 0) + 1; };
const rate = (n, total) => total ? +(100 * n / total).toFixed(2) : null;

function sample(kind, partner, enabled) {
  WORK.on = enabled;
  const seen = {}, agreed = {}, agreedYears = {}, kept = {}, broken = {}, won = new Map(), eligible = new Set();
  let stars = 0, bouts = 0, hurt = 0, court = 0, friends = 0, receipts = 0, fights = 0, fightWins = 0;
  let laid = 0, layTried = 0, asked = 0;
  const inRing = { eligible: 0, controlWins: 0, layerWins: 0 };
  for (let seed = +first; seed < +first + +count; seed++) {
    const plans = new Set();
    let fork;
    const S = play(seed, kind, { shows: 24, partner, each(q) {
      if (q.stage === 'match' && q.match.phase === 'plan') {
        plans.add(q.match.work.theirs);
        plans.add(q.match.work.yours);
      }
      if (q.stage === 'back' && q.show === 23 && layFor(q)) eligible.add(seed);
      if (kind === 'layer' && q.stage === 'match' && q.match.phase === 'three' && tryLay(q, options(q)))
        fork = structuredClone(q);
      if (q.stage === 'match' && q.match.phase === 'over' && q.match.log.some(e => e.k === 'fight')) {
        fights++;
        fightWins += Number(q.match.res.winner === 'you');
      }
    } });
    if (fork) {
      const finish = style => play(seed, style, { shows: 24, partner, resume: structuredClone(fork) }).year.winner === 'you';
      inRing.eligible++;
      inRing.controlWins += Number(finish('climber'));
      inRing.layerWins += Number(finish('layer'));
    }
    for (const plan of plans) inc(seen, plan);
    for (const [plan, times] of Object.entries(S.work?.counts || {})) {
      agreed[plan] = (agreed[plan] || 0) + times;
      inc(agreedYears, plan);
    }
    for (const e of S.log) {
      if (e.k === 'work') for (const [id, choice] of Object.entries(e.choices)) inc(choice === 'keep' ? kept : broken, id);
      if (e.who === 'you' && e.k === 'hurt') hurt++;
      if (e.who === 'you' && e.k === 'court') court++;
      if (e.by === 'you' && e.k === 'layDown') laid++;
    }
    for (const a of S.trail) {
      if (a.do === 'round' && a.k === 'lay') layTried++;
      if (a.do === 'talk' && a.k === 'pinme') asked++;
    }
    for (const r of S.results) if ([r.a, r.b, r.third].includes('you') && Number.isFinite(r.stars)) {
      stars += r.stars;
      bouts++;
    }
    friends += Object.entries(S.like).filter(([id, like]) => id !== 'you' && like.you >= 1).length;
    receipts += S.receipts.filter(r => r.on === 'you').length;
    won.set(seed, Number(S.year.winner === 'you'));
  }
  const wins = [...won.values()].reduce((a, b) => a + b, 0), mean = n => +(n / count).toFixed(3);
  const totalPlans = Object.values(agreed).reduce((a, b) => a + b, 0);
  const rates = (table, total) => Object.fromEntries(Object.entries(table).map(([k, n]) => [k, rate(n, total)]));
  return { won, eligible, inRing, stats: {
    wins, winRate: rate(wins, +count), stars: +(stars / bouts).toFixed(3), injuries: mean(hurt),
    court: mean(court), friends: mean(friends), receipts: mean(receipts), fights, fightWins,
    fightWinRate: rate(fightWins, fights), newOffers: rates(seen, +count), agreements: rates(agreedYears, +count),
    planShares: rates(agreed, totalPlans), kept, broken, asked, layTried, laid
  } };
}

const baseline = new Map(), current = new Map();
for (const name of only ? only.split(',') : Object.keys(styles)) {
  assert.ok(styles[name], name);
  const [kind, partner] = styles[name];
  // These three styles have the climber’s choices when there’s no work to agree on.
  const oldKind = ['keeper', 'breaker', 'layer'].includes(kind) ? 'climber' : kind;
  const key = oldKind + '/' + partner;
  if (!baseline.has(key)) baseline.set(key, sample(oldKind, partner, false));
  const before = baseline.get(key), after = sample(kind, partner, true);
  current.set(kind + '/' + partner, after);
  console.log(JSON.stringify({ style: name, count: +count, first: +first, before: before.stats, after: after.stats }));
  if (kind === 'layer') {
    const control = current.get(key) || sample('climber', partner, true);
    const sameStarts = [...control.eligible];
    const controlWins = sameStarts.reduce((n, seed) => n + control.won.get(seed), 0);
    const layerWins = sameStarts.reduce((n, seed) => n + after.won.get(seed), 0);
    console.log(JSON.stringify({ eligible: sameStarts.length, controlWins, layerWins,
      advantage: rate(layerWins - controlWins, sameStarts.length) }));
    const ring = after.inRing;
    console.log(JSON.stringify({ inRing: { ...ring, advantage: rate(ring.layerWins - ring.controlWins, ring.eligible) } }));
  }
}
