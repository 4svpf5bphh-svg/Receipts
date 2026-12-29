// Working the match: agreeing a plan behind the curtain, and keeping or breaking it halfway.
import { chance, clamp, weighted } from './dice.js';
import { ASK, JULY, PLAYER, SHOWS, tourOf, WORK } from './table.js';
import { shut } from './special.js';
import { kit } from './kit.js';
import { accuse, both, change, favour, grudge, isHurt, log, receipt, warm } from './state.js';
import { kindOf } from './booker.js';
import { agreement, likely } from '../seats/mind.js';
import { TEMPER } from '../seats/temper.js';

export const PLANS = ['safe', 'house', 'long', 'knee', 'strong'];
const PARTS = ['knees', 'back', 'neck'];

export function ensureWork(S) {
  if (!S.work) S.work = { rng: (S.first ^ WORK.salt) | 0, hist: [], counts: {}, used: {}, asked: {} };
  S.work.hist ??= [];
  S.work.counts ??= {};
  S.work.used ??= {};
  S.work.asked ??= {};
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
  return !(S.show === JULY.last && [b.a, b.b].includes('apollo'));
}
export function canPlan(S, m = S.match) {
  if (!WORK.on || !m || m.kind || m.third || m.enforcer) return false;
  if (shut(S, m.title) || (m.title && S.card.guest)) return false;
  return !(S.show === JULY.last && m.x === 'apollo');
}
function pickTheirs(S, m, id, hurt) {
  const w = ensureWork(S), x = m.x, px = S.people[x], pi = S.people[id], t = TEMPER[x] || {};
  const counts = w.counts, total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const share = k => (counts[k] || 0) / total;
  const cap = (k, base) => Math.max(0.25, base * (share(k) > 0.28 ? 0.35 : share(k) < 0.14 ? 1.5 : 1));
  const list = [];
  if (hurt) list.push(['knee', cap('knee', WORK.knee.weight)]);
  if (px.body < 68 || px.burn >= 45 || (t.wears || 1) >= 1.1 || pi.body < 55 || hurtOf(S, x))
    list.push(['safe', cap('safe', px.body < 55 || isHurt(S, x, 'knees') ? 1.9 : 1.2)]);
  if (S.card.scout || m.title || ['air', 'power', 'dirty'].includes(S.card.style) || (t.work || 0) >= 14)
    list.push(['house', cap('house', S.card.scout || m.title ? 1.5 : 1.1)]);
  if (S.card.style === 'ground' || S.card.scout || px.office < 58 || ['rev', 'vic', 'colt', 'matron', 'dutch', 'apollo'].includes(x))
    list.push(['long', cap('long', S.card.style === 'ground' ? 1.6 : 1.1)]);
  if (m.booked === 'win' || S.like[x][id] >= 1 || ['shepherd', 'maker'].includes(px.agenda?.k) || (t.loyal || 0) >= 0.9)
    list.push(['strong', cap('strong', m.booked === 'win' ? 1.7 : 0.9)]);
  if (!list.length) list.push(['house', 1], ['long', 1]);
  const fresh = list.filter(([k]) => !w.asked[`${x}:${k}`] && (counts[k] || 0) < 6);
  const under = list.filter(([k]) => (counts[k] || 0) < 6);
  return weighted(w, fresh.length ? fresh : under.length ? under : list);
}
function pickYours(S, m, id, theirs, hurt) {
  const pi = S.people[id], x = m.x, ok = k => k !== theirs && (k !== 'knee' || !!hurt), scores = [];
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
  const work = ensureWork(S);
  if (m.clean) {
    m.work = { plan: 'safe', agreed: true, by: id, pre: true, choices: {} };
    return;
  }
  const hurt = hurtOf(S, m.x, id);
  const theirs = pickTheirs(S, m, id, hurt), yours = pickYours(S, m, id, theirs, hurt);
  const askKey = `${m.x}:${theirs}`, askN = work.asked[askKey] || 0;
  work.asked[askKey] = askN + 1;
  const price = planPrice(S, m, id, yours), p = agreement(S, m.x, price, id), odds = likely(S, m.x, price, id);
  m.phase = 'plan';
  m.work = {
    theirs, yours, askN, target: hurt?.target || null, part: hurt?.part || null,
    price, p, odds, facts: gatherFacts(S, m.x, id), plan: null, agreed: false, refused: false, choices: {}
  };
}
export function planChoices(S) {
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
  if (k === 'call') { w.plan = null; w.agreed = false; m.phase = 'one'; return; }
  if (k === 'yours' && !chance(ensureWork(S), w.p)) {
    Object.assign(w, { plan: null, agreed: false, refused: true });
    m.phase = 'one';
    addBeat(S, 'workNo');
    return;
  }
  const plan = k === 'theirs' ? w.theirs : w.yours;
  Object.assign(w, { plan, agreed: true, by: k === 'theirs' ? m.x : id });
  ensureWork(S).counts[plan] = (S.work.counts[plan] || 0) + 1;
  const have = kit(S);
  if (plan === 'safe') m.clean = true;
  m.phase = 'one';
  runRound(S, WORK[plan].slot, id, have);
}
export function keepOdds(S, x, other) {
  if (x === 'presidente') return 1;
  const base = WORK.keepBy[x] ?? clamp(WORK.keep + ((TEMPER[x]?.loyal ?? 0.8) - 0.8) * 0.25, 0.72, 0.94);
  const like = clamp(S.like[x]?.[other] || 0, -4, 4) * 0.03;
  return clamp(base + like - (receipt(S, x, other) ? 0.18 : 0) - (S.plans?.[x] === 'shoot' ? 0.22 : 0), 0.15, 0.99);
}
export function openDue(S, addBeat) {
  const m = S.match, w = m.work;
  const sub = w.plan === 'knee' ? (w.target === m.id ? m.id : 'them') : w.plan === 'strong' ? m.booked : '';
  m.meter += tourOf(S.show) === 1 ? WORK.winterMid : WORK.mid;
  m.phase = 'due';
  addBeat(S, 'workDue', { plan: w.plan, sub, target: w.target, part: w.part });
}
export function dueChoices(S) {
  const m = S.match, w = m?.work;
  if (!w || m.phase !== 'due') return [];
  return [
    { k: 'keep', plan: w.plan, target: w.target, part: w.part },
    { k: 'break', plan: w.plan, target: w.target, part: w.part, squash: w.plan === 'strong' && m.booked === 'win', onKnee: w.plan === 'knee' && w.target === m.x }
  ];
}
function hurtOneStep(S, who, part) {
  const p = S.people[who];
  if (!p.hurt[part] && p.worked) delete p.worked[part];
  p.hurt[part] = Math.max(p.hurt[part] || 0, 1);
  change(S, who, 'body', -WORK.hit);
  log(S, { k: 'hurt', who, part });
}
export function resolveDue(S, k, id, openSecond, endMatch, tooHurt, addBeat) {
  if (k !== 'keep' && k !== 'break') throw new Error('Not that choice');
  const m = S.match, w = m.work, x = m.x, work = ensureWork(S), plan = w.plan;
  const sub = plan === 'knee' ? (w.target === id ? id : 'them') : plan === 'strong' ? m.booked : '';
  const them = chance(work, keepOdds(S, x, id)) ? 'keep' : 'break';
  w.choices = { [id]: k, [x]: them };
  w.done = true;
  const town = SHOWS[S.show - 1].town;
  work.hist.push({ show: S.show, who: id, on: x, kept: k === 'keep', plan, town }, { show: S.show, who: x, on: id, kept: them === 'keep', plan, town });
  log(S, { k: 'work', plan, a: id, b: x, choices: { ...w.choices } });
  if (k === 'keep' && them === 'keep') {
    w.kept = true;
    both(S, id, x, 1);
    if (plan === 'safe') { w.saveBody = WORK.safe.body; m.meter += WORK.safe.noise; }
    else if (plan === 'house') { m.meter += WORK.house.noise; change(S, id, 'body', WORK.house.body); change(S, x, 'body', WORK.house.body); }
    else if (plan === 'long') {
      m.meter += WORK.long.noise;
      for (const who of [id, x]) { change(S, who, 'office', WORK.long.office); change(S, who, 'body', WORK.long.body); change(S, who, 'burn', WORK.long.burn); }
    } else if (plan === 'knee') m.meter += WORK.knee.noise;
    else if (plan === 'strong') {
      const loser = m.booked === 'win' ? x : id, winner = m.booked === 'win' ? id : x;
      w.saveOver = loser;
      warm(S, loser, winner, 1);
      change(S, winner, 'word', WORK.strong.word);
    }
    addBeat(S, 'workKept', { plan, sub, target: w.target, part: w.part, pres: x === 'presidente' });
  } else if (k === 'keep' && them === 'break') {
    m.meter += WORK.libertyNoise;
    if (plan === 'safe') m.clean = false;
    m.hand = (m.hand || 0) - WORK.edge;
    grudge(S, id, x, 'plan');
    const squash = plan === 'strong' && m.booked === 'lose';
    if (squash) { change(S, id, 'over', WORK.strongLoss); change(S, x, 'over', WORK.strongWin); }
    else if (plan === 'knee' && w.target === id) hurtOneStep(S, id, w.part);
    else change(S, id, 'body', -WORK.hit);
    addBeat(S, 'workTheyBroke', { plan, sub, target: w.target, part: w.part, squash });
  } else if (k === 'break' && them === 'keep') {
    m.meter += WORK.libertyNoise;
    if (plan === 'safe') m.clean = false;
    m.hand = (m.hand || 0) + WORK.edge;
    grudge(S, x, id, 'plan');
    change(S, id, 'word', WORK.word);
    if (chance(work, WORK.court)) accuse(S, id, 'plan', x, 2);
    const squash = plan === 'strong' && m.booked === 'win';
    if (squash) { change(S, x, 'over', WORK.strongLoss); change(S, id, 'over', WORK.strongWin); }
    else if (plan === 'knee' && w.target === x) hurtOneStep(S, x, w.part);
    else change(S, x, 'body', -WORK.hit);
    addBeat(S, 'workYouBroke', { plan, sub, target: w.target, part: w.part, squash });
  } else {
    if (plan === 'safe') m.clean = false;
    change(S, id, 'body', -WORK.both);
    change(S, x, 'body', -WORK.both);
    m.meter += WORK.clash;
    addBeat(S, 'workBothBroke', { plan, target: w.target, part: w.part });
  }
  if (tooHurt(S)) return endMatch(S, { winner: x, how: 'stop' });
  openSecond(S, k === 'break' || them === 'keep');
}
export function simWork(S, b) {
  if (!WORK.on || !b || b.third || b.contract || b.enforcer) return;
  const work = ensureWork(S), town = SHOWS[S.show - 1].town;
  work.hist.push(
    { show: S.show, who: b.a, on: b.b, kept: chance(work, keepOdds(S, b.a, b.b)), town },
    { show: S.show, who: b.b, on: b.a, kept: chance(work, keepOdds(S, b.b, b.a)), town }
  );
}
export function workAdjust(S, b, id, over, wear) {
  const m = S.match, w = m?.work;
  if (!w?.kept || ![b.a, b.b].includes(m.id)) return { over, wear };
  return { over: w.saveOver === id ? Math.max(0, over) : over, wear: w.saveBody ? Math.max(0, wear - w.saveBody) : wear };
}
