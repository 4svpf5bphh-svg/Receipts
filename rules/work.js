// Working the match: agreeing a plan behind the curtain, and keeping or breaking it halfway.
import { chance, weighted } from './dice.js';
import { ASK, JULY, PLAYER, SHOWS, WORK } from './table.js';
import { shut } from './special.js';
import { kit } from './kit.js';
import { favour, isHurt, receipt } from './state.js';
import { kindOf } from './booker.js';
import { agreement, likely } from '../seats/mind.js';
import { TEMPER } from '../seats/temper.js';

export const PLANS = ['safe', 'house', 'long', 'knee', 'strong'];
const PARTS = ['knees', 'back', 'neck'];

export function ensureWork(S) {
  if (!S.work) S.work = { rng: (S.first ^ WORK.salt) | 0, hist: [], counts: {} };
  S.work.hist ??= [];
  S.work.counts ??= {};
  if (S.work.rng === undefined) S.work.rng = (S.first ^ WORK.salt) | 0;
  return S.work;
}

export function hurtOf(S, first, second) {
  for (const who of [first, second].filter(Boolean)) {
    const p = S.people[who];
    if (!p) continue;
    const part = PARTS.find(k => p.hurt?.[k]) || PARTS.find(k => p.lasting?.[k]);
    if (part) return { target: who, part };
  }
  return null;
}

export function canPlanBout(S, b, id = PLAYER) {
  if (!WORK.on || !b || b.third || b.enforcer) return false;
  if (kindOf(S, id) || shut(S, b.title) || (b.title && S.card.guest)) return false;
  if (S.show === JULY.last && [b.a, b.b].includes('apollo')) return false;
  return true;
}

export function canPlan(S, m = S.match) {
  if (!WORK.on || !m || m.kind || m.third || m.enforcer) return false;
  if (shut(S, m.title) || (m.title && S.card.guest)) return false;
  if (S.show === JULY.last && m.x === 'apollo') return false;
  return true;
}

function pickTheirs(S, m, id, hurt) {
  const w = ensureWork(S), x = m.x, px = S.people[x], pi = S.people[id], t = TEMPER[x] || {};
  const counts = w.counts, total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const share = k => (counts[k] || 0) / total;
  const cap = (k, base) => Math.max(0.25, base * (share(k) > 0.28 ? 0.35 : share(k) < 0.14 ? 1.5 : 1));
  const list = [];
  if (hurt) list.push(['knee', cap('knee', 3.4)]);
  const tired = px.body < 68 || px.burn >= 45 || (t.wears || 1) >= 1.1 || pi.body < 55 || !!hurtOf(S, x);
  if (tired) list.push(['safe', cap('safe', px.body < 55 || isHurt(S, x, 'knees') ? 1.9 : 1.2)]);
  const loud = S.card.scout || m.title || ['air', 'power', 'dirty'].includes(S.card.style) || (t.work || 0) >= 14;
  if (loud) list.push(['house', cap('house', S.card.scout || m.title ? 1.5 : 1.1)]);
  const steady = S.card.style === 'ground' || S.card.scout || px.office < 58 || ['rev', 'vic', 'colt', 'matron', 'dutch', 'apollo'].includes(x);
  if (steady) list.push(['long', cap('long', S.card.style === 'ground' ? 1.6 : 1.1)]);
  const loser = m.booked === 'win' || S.like[x][id] >= 1 || ['shepherd', 'maker'].includes(px.agenda?.k) || (t.loyal || 0) >= 0.9;
  if (loser) list.push(['strong', cap('strong', m.booked === 'win' ? 1.7 : 0.9)]);
  if (!list.length) list.push(['house', 1], ['long', 1]);
  return weighted(w, list);
}

function pickYours(S, m, id, theirs, hurt) {
  const pi = S.people[id], x = m.x;
  const ok = k => k !== theirs && (k !== 'knee' || !!hurt);
  const scores = [];
  if (ok('knee')) scores.push(['knee', (hurt.target === x ? 3.2 : 1.4) + (pi.side === 'heel' ? 1.2 : 0) + (S.card.style === 'dirty' ? 1 : 0)]);
  if (ok('safe')) scores.push(['safe', (pi.body < 58 ? 3.5 : 0.8) + (pi.burn >= 50 ? 2 : 0) + (hurtOf(S, id) ? 2.5 : 0)]);
  if (ok('strong')) scores.push(['strong', m.booked === 'lose' ? 3.4 : 1.2]);
  if (ok('long')) scores.push(['long', (S.card.style === 'ground' ? 2.6 : 1.4) + (pi.office < pi.over ? 1.2 : 0) + (S.card.scout ? 0.6 : 0)]);
  if (ok('house')) scores.push(['house', (S.card.scout ? 2.4 : 1.5) + (['air', 'power'].includes(S.card.style) ? 1.2 : 0) + (m.title ? 0.8 : 0)]);
  return scores.sort((a, b) => b[1] - a[1])[0][0];
}

function planPrice(S, m, id, plan) {
  const x = m.x, px = S.people[x];
  let n = WORK.ask;
  if (plan === 'strong') n += m.booked === 'lose' ? 4 : -4;
  if (plan === 'safe' && (px.body < 65 || hurtOf(S, x))) n -= 4;
  if (favour(S, x, id)) n -= ASK.favour;
  return n;
}

export function gatherFacts(S, x, id = PLAYER) {
  const facts = [], hist = (S.work?.hist || []).filter(h => h.who === x);
  if (hist.length) {
    const last = hist.at(-1);
    if (!last.kept) facts.push({ k: 'broke', on: last.on, town: last.town });
    else {
      let streak = 0;
      for (let i = hist.length - 1; i >= 0 && hist[i].kept; i--) streak++;
      facts.push(streak >= 2 ? { k: 'kept', n: streak } : { k: 'keptOne', on: last.on, town: last.town });
    }
  }
  if (receipt(S, x, id)) facts.push({ k: 'theirReceipt' });
  else if (receipt(S, id, x)) facts.push({ k: 'myReceipt' });
  else if (S.like[x][id] <= -2) facts.push({ k: 'cold' });
  else if (S.like[x][id] >= 3) facts.push({ k: 'warm' });
  return facts.slice(0, 2);
}

export function initWork(S, id = PLAYER) {
  const m = S.match;
  if (!canPlan(S, m)) return;
  ensureWork(S);
  if (m.clean) {
    m.work = { plan: 'safe', agreed: true, by: id, pre: true, choices: {} };
    return;
  }
  const hurt = hurtOf(S, m.x, id);
  const theirs = pickTheirs(S, m, id, hurt);
  const yours = pickYours(S, m, id, theirs, hurt);
  const price = planPrice(S, m, id, yours);
  const p = agreement(S, m.x, price, id);
  const odds = likely(S, m.x, price, id);
  m.phase = 'plan';
  m.work = {
    theirs, yours,
    target: hurt?.target || null, part: hurt?.part || null,
    price, p, odds,
    facts: gatherFacts(S, m.x, id),
    plan: null, agreed: false, refused: false, choices: {}
  };
}

export function planChoices(S, id = PLAYER) {
  const m = S.match, w = m?.work;
  if (!w || m.phase !== 'plan') return [];
  const have = kit(S);
  return [
    { k: 'theirs', plan: w.theirs, move: have[WORK[w.theirs].slot], target: w.target, part: w.part },
    { k: 'yours', plan: w.yours, move: have[WORK[w.yours].slot], odds: w.odds, p: w.p, target: w.target, part: w.part },
    { k: 'call' }
  ];
}

export function workRound(S, k, id, runRound, addBeat) {
  const m = S.match, w = m.work;
  if (!['theirs', 'yours', 'call'].includes(k)) throw new Error('Not that plan');
  if (k === 'call') {
    w.plan = null;
    w.agreed = false;
    m.phase = 'one';
    return;
  }
  if (k === 'yours') {
    const yes = chance(ensureWork(S), w.p);
    if (!yes) {
      w.plan = null;
      w.agreed = false;
      w.refused = true;
      m.phase = 'one';
      addBeat(S, 'workNo');
      return;
    }
  }
  const plan = k === 'theirs' ? w.theirs : w.yours;
  w.plan = plan;
  w.agreed = true;
  w.by = k === 'theirs' ? m.x : id;
  ensureWork(S).counts[plan] = (S.work.counts[plan] || 0) + 1;
  if (plan === 'safe') m.clean = true;
  m.phase = 'one';
  runRound(S, WORK[plan].slot, id);
}
