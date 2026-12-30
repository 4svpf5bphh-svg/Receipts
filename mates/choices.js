// Valid choices for Visit 1 & Visit 2, instant NPC answers, and strict sheet validation.
import { chance } from '../rules/dice.js';
import { ASK, burnout, T } from '../rules/table.js';
import { debt, favour, receipt } from '../rules/state.js';
import { tourLength, CLOSER_RULES, boutOf, canLieDownRule, doctorThreshold, isHuman, MT, rival, rngOf } from './table.js';
import { backstageFact, claimOf, fakeStories } from './facts.js';
import { refCost } from './referee.js';
import { checkSheetPayload } from './post.js';

export function envKey(env) {
  if (env.ask !== 'favour') return { k: env.ask, val: env.val };
  const [k, val] = String(env.val || '').split(':');
  return { k, val };
}

export function npcAskOdds(S, seat, npc, k) {
  const p = S.people[seat], x = S.people[npc];
  if (p.items?.photo === npc) return 1;
  const base = { hang: 1, learn: 0.7, borrow: 0.55, work: 0.8, stay: 0.65, lie: 0.3, shot: 0.45 }[k] ?? 0.5;
  const like = (S.like[npc]?.[seat] || 0) * 0.08;
  const word = (p.word - 35) * 0.005;
  const fav = favour(S, npc, seat) ? 0.25 : 0;
  const grudge = receipt(S, npc, seat) ? -0.35 : 0;
  const price = (ASK[k] || 0) + MT.npcSurcharge;
  const penalty = price > 0 ? price * 0.008 : 0;
  const raw = base + like + word + fav + grudge - penalty + (x.over < p.over ? 0.05 : 0);
  return Math.max(0.05, Math.min(0.95, raw));
}

// Deterministic immediate answer during Visit 1 from tour.prevRoll.
export function npcInstantAnswer(S, seat, act) {
  const rng = rngOf(S.prevRoll, 'instant', S.show, seat, act.do, act.who || '', act.k || '', ...(act.k === 'work' ? [act.val] : []));
  if (act.do === 'mic') {
    const p = S.people[seat];
    const ok = chance(rng, Math.max(0.15, 0.55 + p.over * 0.004 - burnout(p.burn).mic));
    return { ok };
  }
  if (act.do === 'npc') {
    if (act.k === 'hang') return { ok: true, fact: backstageFact(S, seat, act.who) };
    if (act.k === 'repay') return { ok: true };
    if (act.k === 'lie' && !canLieDownRule(S, act.who, seat, boutOf(S, seat)).ok) return { ok: false };
    if (act.k === 'borrow') {
      const can = S.doors?.lend?.[act.who] === seat && S.people[act.who].cash >= T.borrow;
      return { ok: can && chance(rng, npcAskOdds(S, seat, act.who, 'borrow')) };
    }
    if (act.k === 'shot') {
      const can = S.champ === act.who && S.doors?.shot?.[act.who] === seat;
      return { ok: can && chance(rng, npcAskOdds(S, seat, act.who, 'shot')) };
    }
    return { ok: chance(rng, npcAskOdds(S, seat, act.who, act.k)) };
  }
  return { ok: true };
}

export function envelopeAsksFor(S, seat, mate) {
  const bMe = boutOf(S, seat), bMate = boutOf(S, mate);
  const vsMate = bMe && rival(bMe, seat) === mate;
  const asks = [];
  if (vsMate && bMe.lose === mate) asks.push({ g: 'business', ask: 'stay' });
  if (vsMate && bMe.win === mate) {
    const rule = canLieDownRule(S, mate, seat, bMe);
    if (rule.ok) asks.push({ g: 'business', ask: 'lie' });
    else if (rule.why === 'leader') asks.push({ g: 'business', ask: 'lie', blocked: 'leader' });
  }
  if (!vsMate && bMate && bMate.lose === mate) asks.push({ g: 'business', ask: 'kick' });
  if (S.champ === mate && !vsMate && S.show < tourLength(S)) asks.push({ g: 'business', ask: 'shot' });
  asks.push({ g: 'money', ask: 'lend', vals: [10, 20, 30] });
  if (S.court && S.court.who !== mate && S.court.by !== mate) {
    asks.push({ g: 'money', ask: 'vote', vals: S.court.who === seat ? ['not'] : ['guilty', 'not'] });
  }
  if (debt(S, seat, mate) > 0 && S.people[seat].cash >= debt(S, seat, mate)) asks.push({ g: 'money', ask: 'repay', n: debt(S, seat, mate) });
  asks.push({ g: 'hang', ask: 'ride' });
  if (vsMate) asks.push({ g: 'hang', ask: 'work', vals: ['easy', 'crowd', 'allout'] });
  if (favour(S, mate, seat)) {
    const fvals = [];
    for (const o of asks) {
      if (o.blocked || o.ask === 'lend' || o.ask === 'repay') continue;
      if (o.vals) o.vals.forEach(v => fvals.push(`${o.ask}:${v}`));
      else fvals.push(o.ask);
    }
    if (fvals.length) asks.push({ g: 'money', ask: 'favour', vals: fvals });
  }
  return asks;
}

export function validFinishOptions(S, seat, locked = {}, replies = {}) {
  const b = boutOf(S, seat);
  if (!b) return [];
  const p = S.people[seat];
  if (locked.finish) return [locked.finish];
  if (b.lose === seat) {
    const opts = ['booked', 'kick'];
    if (S.champ === seat && !S.card.cage && !p.usedChair) opts.push('chair');
    return opts;
  }
  const opts = ['booked'];
  const opp = rival(b, seat);
  const envAgreed = S.envelopes.some(e => e.to === seat && e.from === opp && envKey(e).k === 'lie' && ['yes', 'fake'].includes(replies[e.id]));
  if (envAgreed && canLieDownRule(S, seat, opp, b).ok) opts.push('lie');
  return opts;
}

export function envelopeConflicts(envA, envB) {
  const a = envKey(envA), b = envKey(envB);
  if (a.k === 'work' && b.k === 'work' && a.val !== b.val) return true;
  if ((a.k === 'stay' && b.k === 'kick') || (a.k === 'kick' && b.k === 'stay')) return true;
  if ((a.k === 'stay' && b.k === 'lie') || (a.k === 'lie' && b.k === 'stay')) return true;
  if (a.k === 'shot' && b.k === 'shot' && envA.from !== envB.from) return true;
  if (a.k === 'vote' && b.k === 'vote' && a.val !== b.val) return true;
  return false;
}

export function optionsForReply(env, acceptedEnvs, funds) {
  const k = env.ask;
  const committed = acceptedEnvs.filter(e => e.ask === 'lend').reduce((n, e) => n + e.val, 0);
  const cash = funds - committed;
  if (k === 'lend') return cash >= (env.val || 10) ? ['yes', 'no'] : ['no'];
  if (k === 'repay') return ['yes', 'no'];
  const conflict = acceptedEnvs.some(prev => envelopeConflicts(prev, env));
  if (k === 'ride') return conflict ? ['no'] : ['yes', 'no'];
  if (k === 'favour') return conflict ? ['fake'] : ['yes', 'fake'];
  return conflict ? ['no', 'fake'] : ['yes', 'no', 'fake'];
}

export function replyOptions(S, seat, env, acceptedEnvs = []) {
  return optionsForReply(env, acceptedEnvs, S.people[seat].cash);
}

export function finishOptions(v, replies) {
  const answered = v.incoming.filter(e => replies[e.id] === 'yes');
  for (const env of answered) {
    const { k } = envKey(env);
    if (k === 'stay') return ['booked'];
    if (k === 'kick') return ['kick'];
    if (k === 'lie') return ['lie'];
  }
  const opp = rival(v.myBout, v.seat);
  const allowed = v.lieBlocked.ok && v.incoming.some(e => e.from === opp &&
    envKey(e).k === 'lie' && replies[e.id] === 'fake');
  return allowed ? [...v.finishOpts, 'lie'] : v.finishOpts;
}

export function lockedFromReplies(S, seat, replies) {
  const locked = { work: null, finish: null, vote: null, ride: null, shot: null };
  const incoming = S.envelopes.filter(e => e.to === seat);
  for (const e of incoming) {
    if (replies[e.id] !== 'yes') continue;
    const { k, val } = envKey(e);
    if (k === 'work') locked.work = val || 'crowd';
    if (k === 'stay') locked.finish = 'booked';
    if (k === 'kick') locked.finish = 'kick';
    if (k === 'lie') locked.finish = 'lie';
    if (k === 'vote') locked.vote = val;
    if (k === 'ride') locked.ride = e.from;
    if (k === 'shot') locked.shot = e.from;
  }
  return locked;
}

export function validateVisit1(S, seat, sheet) {
  if (sheet === null) return;
  checkSheetPayload(sheet);
  if (sheet.visit !== 1) throw new Error('Expected visit 1 sheet');
  const p = S.people[seat];
  const needsDoc = !p.out && p.body < doctorThreshold(S, seat);
  if (p.terms.funeral ? !['go', 'stay'].includes(sheet.funeral) : sheet.funeral) throw new Error('Bad funeral choice');
  if (needsDoc && sheet.funeral !== 'go') {
    if (!['pill', 'out'].includes(sheet.doctor)) throw new Error('Doctor choice required');
    if (sheet.doctor === 'pill' && p.cash < T.pill.cost) throw new Error('Not enough cash for pills');
  } else if (sheet.doctor) {
    throw new Error('No doctor visit needed');
  }
  if (sheet.doctor === 'out' || p.out || sheet.funeral === 'go') {
    if ((sheet.things || []).length || sheet.bid || sheet.strap || sheet.stir) throw new Error('Cannot act while sitting out');
    return;
  }
  let cash = p.cash - (sheet.doctor === 'pill' ? T.pill.cost : 0);
  if (sheet.strap) {
    const hurt = Object.values(p.hurt || {}).some(Boolean);
    if (!hurt || cash < MT.strapPrice) throw new Error('Invalid strapping');
    cash -= MT.strapPrice;
  }
  const things = sheet.things || [];
  if (!Array.isArray(things) || things.length > T.things) throw new Error('Too many backstage things');
  const sentTo = new Set(), usedMic = new Set(), usedBooker = new Set(), usedNpc = new Set();
  let usedRef = false;
  for (const a of things) {
    if (!a || typeof a !== 'object') throw new Error('Bad thing');
    if (a.do === 'env') {
      if (!isHuman(S, a.to) || a.to === seat || sentTo.has(a.to)) throw new Error('Bad envelope recipient');
      sentTo.add(a.to);
      const valid = envelopeAsksFor(S, seat, a.to).find(o => o.ask === a.ask && !o.blocked);
      if (!valid) throw new Error('Impossible envelope ask');
      if (valid.vals ? !valid.vals.includes(a.val) : a.val != null) throw new Error('Bad envelope value');
      const give = a.give || { k: 'none', n: 0 };
      if (!['none', 'cash', 'favour'].includes(give.k)) throw new Error('Bad envelope offer');
      if (a.ask === 'lie' && give.k === 'none') throw new Error('Lying down requires a deal or favour');
      if (give.k === 'cash') {
        if (![10, 20, 30].includes(give.n) || cash < give.n) throw new Error('Bad envelope cash');
        cash -= give.n;
      }
      if (a.ask === 'repay') {
        const d = debt(S, seat, a.to);
        if (!d || cash < d) throw new Error('Cannot repay debt');
        cash -= d;
      }
    } else if (a.do === 'npc') {
      if (!S.npcs.includes(a.who)) throw new Error('Not a computer wrestler');
      if (!['hang', 'borrow', 'repay', 'stay', 'lie', 'shot', 'learn', 'work'].includes(a.k)) throw new Error('Bad npc action');
      const nk = `${a.who}:${a.k}`;
      if (usedNpc.has(nk)) throw new Error('Duplicate npc action');
      usedNpc.add(nk);
      const b = boutOf(S, seat);
      if (a.k === 'stay' && (!b || rival(b, seat) !== a.who || b.lose !== a.who)) throw new Error('Cannot ask npc to stay');
      if (a.k === 'lie' && !canLieDownRule(S, a.who, seat, b).ok) throw new Error('Cannot ask npc to lie');
      if (a.k === 'work' && (rival(b, seat) !== a.who || !['easy', 'crowd', 'allout'].includes(a.val))) throw new Error('Cannot ask npc for this plan');
      if (a.k === 'shot' && (S.champ !== a.who || S.show >= tourLength(S))) throw new Error('Cannot ask npc for shot');
      if (a.k === 'repay') {
        const d = debt(S, seat, a.who);
        if (!d || cash < d) throw new Error('Cannot repay npc');
        cash -= d;
      }
    } else if (a.do === 'booker') {
      if (!['belt', 'finish', 'errand'].includes(a.k) || usedBooker.has(a.k)) throw new Error('Bad booker action');
      usedBooker.add(a.k);
    } else if (a.do === 'mic') {
      if (!['call', 'sell'].includes(a.k) || usedMic.size) throw new Error('Bad mic action');
      usedMic.add(a.k);
    } else if (a.do === 'ref') {
      const cost = refCost(S, seat);
      if (usedRef || (!(S.rules >= CLOSER_RULES) && !cost) || cash < cost) throw new Error('Bad ref action');
      usedRef = true; cash -= cost;
    } else {
      throw new Error('Unknown action');
    }
  }
  if (sheet.stir) {
    const st = sheet.stir;
    const targets = [...S.humans, ...S.npcs].filter(id => id !== seat);
    if (!targets.includes(st.who) || !targets.includes(st.about) || st.who === st.about) throw new Error('Bad stir target');
    if (st.k === 'truth') {
      const heard = things.filter(a => a.do === 'npc' && a.k === 'hang').map(a => npcInstantAnswer(S, seat, a).fact);
      if (![...(S.facts[seat] || []), ...heard].some(f => f?.about === st.about && claimOf(f))) throw new Error('No known truth on target');
    } else if (!fakeStories(S, seat, st.who, st.about).some(f => f.k === st.k)) {
      throw new Error('Bad stir story');
    }
  }
  const bid = sheet.bid || 0;
  if (bid < 0 || !Number.isInteger(bid) || bid > cash || (bid > 0 && S.show < 2)) throw new Error('Invalid bid');
}

export function validateVisit2(S, seat, sheet) {
  if (sheet === null) return;
  checkSheetPayload(sheet);
  if (sheet.visit !== 2) throw new Error('Expected visit 2 sheet');
  const p = S.people[seat];
  const incoming = S.envelopes.filter(e => e.to === seat);
  const incomingIds = new Set(incoming.map(e => e.id));
  const replies = sheet.replies || {};
  for (const k of Object.keys(replies)) {
    if (!incomingIds.has(k)) throw new Error(`Unknown envelope reply ${k}`);
  }
  const accepted = [];
  for (const e of incoming) {
    const r = replies[e.id];
    const opts = replyOptions(S, seat, e, accepted);
    if (!opts.includes(r)) throw new Error(`Invalid reply ${r} for envelope ${e.id}`);
    if (r === 'yes') accepted.push(e);
  }
  const locked = lockedFromReplies(S, seat, replies);
  if (S.court) {
    if (S.court.who === seat) {
      if (!['own', 'deny', 'drinks', ...(p.items?.card ? ['card'] : [])].includes(sheet.vote)) throw new Error('Invalid accused plea');
      if (sheet.vote === 'drinks' && p.cash < T.drinks) throw new Error('Not enough cash for drinks');
    } else if (S.court.by !== seat) {
      if (!['guilty', 'not'].includes(sheet.vote)) throw new Error('Invalid court vote');
      if (locked.vote && sheet.vote !== locked.vote) throw new Error('Vote must match accepted promise');
    }
  }
  const b = boutOf(S, seat);
  if (b && !p.out) {
    const pl = sheet.plan;
    if (!pl || typeof pl !== 'object') throw new Error('Missing match plan');
    if (!['easy', 'crowd', 'allout'].includes(pl.work)) throw new Error('Bad work style');
    if (locked.work && pl.work !== locked.work) throw new Error('Work style must match accepted promise');
    if (!['clean', 'stiff', 'dirty'].includes(pl.rough)) throw new Error('Bad roughness');
    if (!validFinishOptions(S, seat, locked, replies).includes(pl.finish)) throw new Error('Invalid finish');
    if (!['hit', 'fight', 'take'].includes(pl.cross)) throw new Error('Bad cross response');
  }
  if (!['motel', 'car', 'bar'].includes(sheet.bed || 'car')) throw new Error('Bad bed choice');
  if (sheet.ride && (!isHuman(S, sheet.ride) && !S.npcs.includes(sheet.ride))) throw new Error('Bad ride');
  if (sheet.ride === seat) throw new Error('Cannot ride with self');
  if (sheet.bill && !['part', 'booker', 'cannot'].includes(sheet.bill)) throw new Error('Bad bill fallback');
}

export function validateSheet(S, seat, sheet) {
  if (S.visit === 1) return validateVisit1(S, seat, sheet);
  return validateVisit2(S, seat, sheet);
}
