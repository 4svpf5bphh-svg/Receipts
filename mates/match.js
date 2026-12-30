// Match resolution for planned six-show bouts, button odds, NPC plans and replay data.
import { chance, clamp, pick } from '../rules/dice.js';
import { PERK } from '../rules/debts.js';
import { MOVES } from '../rules/moves.js';
import { accuse, even, grudge, odds, receipt, warm } from '../rules/state.js';
import { adjust, hurt } from './changes.js';
import { burnout, COUNT, DIRT, HALL, SHOWS, T } from '../rules/table.js';
import { TEMPER } from '../seats/temper.js';
import { bookedLoss, canLieDownRule, COACH, hasPerk, isHuman, MT, rival, seatPower } from './table.js';

import { ropeNoise, ropePull } from './rope.js';
import { lieChoice, runThree } from './three-match.js';

const PARTS = ['knees', 'back', 'neck'];

export const DEFAULT_PLAN = { work: 'crowd', rough: 'clean', finish: 'booked', cross: 'take' };

// Odds shown on the Kick Out button: assumes the other wrestler fights back in the ordinary way.
// Never reads another human seat's hidden body, pills, burden, lesson, plan, or cross.
export function kickOdds(S, seat, bout, refBonus = 0, effortBonus = 0) {
  if (!bookedLoss(bout, seat)) return 0;
  const opp = rival(bout, seat);
  const refusals = S.people[seat].refusals || 0;
  const myPow = seatPower(S, seat) - refusals * T.ready + refBonus + effortBonus;
  const pOpp = S.people[opp];
  const toughOpp = TEMPER[opp]?.tough ?? T.tough;
  const hurtsOpp = Object.keys(pOpp.hurt || {}).filter(k => pOpp.hurt[k]).length;
  const oppBody = isHuman(S, opp) ? 72 : pOpp.body;
  const oppPow = oppBody * 0.45 + toughOpp * 1.3 - hurtsOpp * T.lasting.pain + MT.bookedReady;
  return odds(myPow, oppPow);
}

export function npcPlan(S, id, bout, rng, agreedWork, npcPromise = null) {
  const t = TEMPER[id] || { loyal: 0.8, shoot: 0.04, tough: 14 };
  const opp = rival(bout, id);
  const hasGrudge = !!receipt(S, id, opp);
  const work = agreedWork && chance(rng, t.loyal) ? agreedWork
    : S.people[id].body < 45 ? 'easy' : chance(rng, 0.25) ? 'allout' : 'crowd';
  const rough = hasGrudge && chance(rng, 0.7) ? 'stiff'
    : t.side === 'heel' && chance(rng, 0.25) ? 'dirty' : 'clean';
  let finish = 'booked';
  if (npcPromise === 'lie' && bout.win === id && chance(rng, t.loyal)) {
    finish = lieChoice(bout, opp);
  } else if (npcPromise === 'stay' && bookedLoss(bout, id) && chance(rng, t.loyal)) {
    finish = 'booked';
  } else if (!bout.c && !bout.kind && bookedLoss(bout, id) && !S.card.cage && S.champ === id && !S.people[id].usedChair && chance(rng, t.shoot * 0.5)) {
    finish = 'chair';
  } else if (bookedLoss(bout, id) && chance(rng, t.shoot + (hasGrudge ? 0.08 : 0))) {
    finish = 'kick';
  }
  const cross = t.tough >= 18 ? 'hit' : t.loyal >= 0.85 ? 'fight' : 'take';
  return { work, rough, finish, cross };
}

const MOVE_LIST = Object.entries(MOVES).filter(([, m]) => m.slot === 'work' || m.slot === 'spot').map(([k, m]) => ({ k, ...m }));

function townMoves(style, rng) {
  const good = MOVE_LIST.filter(m => m.style === style);
  const pool = good.length >= 2 ? good : MOVE_LIST;
  const m1 = pick(rng, pool);
  const m2 = pick(rng, pool.filter(m => m.k !== m1.k)) || m1;
  return [m1.k, m2.k];
}

export function runMatch(S, bout, plans, rng, agreed = {}) {
  if (bout.c) return runThree(S, bout, plans, rng, agreed.pairs || {}, townMoves);
  const { a, b, win, lose, title, pos } = bout;
  const show = SHOWS[S.show - 1], rope = bout.kind === 'rope';
  const ref = S.card.ref;
  const pa = plans[a] || DEFAULT_PLAN, pb = plans[b] || DEFAULT_PLAN;
  const pA = S.people[a], pB = S.people[b];

  const agreedWork = agreed.work || null;
  const aKeptWork = !agreedWork || pa.work === agreedWork;
  const bKeptWork = !agreedWork || pb.work === agreedWork;
  const bothKeptWork = !!agreedWork && aKeptWork && bKeptWork;
  const aBrokeWork = !!agreedWork && !aKeptWork;
  const bBrokeWork = !!agreedWork && !bKeptWork;

  // Determine who got crossed
  const aKicked = lose === a && pa.finish === 'kick';
  const bKicked = lose === b && pb.finish === 'kick';
  const aChair = lose === a && pa.finish === 'chair' && S.champ === a && !bout.kind && !S.card.cage && !pA.usedChair;
  const bChair = lose === b && pb.finish === 'chair' && S.champ === b && !bout.kind && !S.card.cage && !pB.usedChair;
  const aLied = win === a && pa.finish === 'lie' && canLieDownRule(S, a, b, bout).ok;
  const bLied = win === b && pb.finish === 'lie' && canLieDownRule(S, b, a, bout).ok;

  const aCrossed = bKicked || bBrokeWork || (rope ? pb.rough === 'dirty' && pa.rough !== 'dirty' : pb.rough !== 'clean' && pa.rough === 'clean');
  const bCrossed = aKicked || aBrokeWork || (rope ? pa.rough === 'dirty' && pb.rough !== 'dirty' : pa.rough !== 'clean' && pb.rough === 'clean');

  // Stars / noise calculation
  let noise = T.noise * 4 + (TEMPER[a]?.work || 12) * 0.8 + (TEMPER[b]?.work || 12) * 0.8;
  noise += (MT.work[pa.work].noise + MT.work[pb.work].noise) / 2;
  noise += MT.matchNoise;
  const bigWork = bothKeptWork || (pa.work === 'allout' && pb.work === 'allout');
  if (bothKeptWork) noise += MT.agree.noise;
  if (bigWork) noise += MT.alloutNoise;
  else noise = Math.min(noise, 74);
  if (HALL.side[show.town] === pA.side) noise += HALL.noise;
  if (HALL.side[show.town] === pB.side) noise += HALL.noise;
  if (S.coach === a || S.coach === b) noise += COACH.noise;
  noise -= (burnout(pA.burn).noise + burnout(pB.burn).noise) / 2;
  if (aLied || bLied) noise -= 8;
  if (rope) noise += ropeNoise(pa) + ropeNoise(pb);
  const stars = clamp(Math.round((noise / 10)) / 2, 1, 5);

  // Wear
  const baseWear = T.wear[pos] || 12;
  const wearMod = bothKeptWork ? MT.agree.wear : 1;
  adjust(S, a, 'body', -Math.round(baseWear * MT.work[pa.work].wear * wearMod * (TEMPER[a]?.wears || 1)), 'match');
  adjust(S, b, 'body', -Math.round(baseWear * MT.work[pb.work].wear * wearMod * (TEMPER[b]?.wears || 1)), 'match');
  adjust(S, a, 'burn', T.tired, 'match');
  adjust(S, b, 'burn', T.tired, 'match');

  // Work plan broken consequences
  const events = [...(agreed.ringside?.events || [])];
  for (const [broken, by, on] of [[aBrokeWork, a, b], [bBrokeWork, b, a]]) {
    if (!broken) continue;
    grudge(S, on, by, 'plan');
    accuse(S, by, 'plan', on, 45);
    events.push({ k: 'workBreak', by, on });
  }
  if (bothKeptWork) { warm(S, a, b, 1); warm(S, b, a, 1); }

  const powerBonus = { [a]: 0, [b]: 0 };
  // Roughness effects
  for (const [atk, def, pAtk] of [[a, b, pa], [b, a, pb]]) {
    if (rope) powerBonus[atk] += ropePull(S, atk, def, pAtk, events);
    else if (pAtk.rough === 'stiff') {
      adjust(S, def, 'body', -MT.stiff.body, 'stiff');
      if (receipt(S, atk, def)) {
        even(S, atk, def);
        events.push({ k: 'stiffSettle', by: atk, on: def });
      } else {
        grudge(S, def, atk, 'stiff');
        events.push({ k: 'stiff', by: atk, on: def });
      }
    } else if (pAtk.rough === 'dirty') {
      adjust(S, atk, 'over', S.people[atk].side === 'heel' ? MT.dirty.heelOver : MT.dirty.faceOver, 'dirty');
      const seen = chance(rng, DIRT.ref[ref] || 0.12);
      if (seen) adjust(S, atk, 'office', MT.dirty.seenOffice, 'dirty');
      events.push({ k: 'dirty', by: atk, on: def, seen });
    }
  }

  // Crossing responses
  if (aBrokeWork) powerBonus[a] += MT.agree.breakPower;
  if (bBrokeWork) powerBonus[b] += MT.agree.breakPower;
  if (!rope && pa.rough === 'dirty') powerBonus[a] += MT.dirty.power;
  if (!rope && pb.rough === 'dirty') powerBonus[b] += MT.dirty.power;
  if (S.refBought === a) powerBonus[a] += MT.refPower;
  if (S.refBought === b) powerBonus[b] += MT.refPower;

  const injuries = [];
  for (const [meId, oppId, pMe, crossed] of [[a, b, pa, aCrossed], [b, a, pb, bCrossed]]) {
    if (!crossed) continue;
    if (pMe.cross === 'hit') {
      powerBonus[meId] += MT.cross.hit.power;
      adjust(S, meId, 'body', MT.cross.hit.body, 'cross');
      adjust(S, oppId, 'body', MT.cross.hit.body, 'cross');
      adjust(S, meId, 'word', MT.cross.hit.word, 'cross');
      if (chance(rng, MT.cross.hit.hurtChance)) {
        const part = pick(rng, PARTS);
        hurt(S, oppId, part, 2);
        injuries.push({ who: oppId, part });
      }
      events.push({ k: 'hitBack', by: meId, on: oppId });
    } else if (pMe.cross === 'take') {
      powerBonus[meId] += MT.cross.take.power;
      adjust(S, meId, 'word', MT.cross.take.word, 'cross');
      accuse(S, oppId, 'cross', meId, MT.cross.take.courtWeight);
      events.push({ k: 'tookIt', by: meId, on: oppId });
    }
  }

  // Finish resolution
  let winner = win, how = 'booked', shooter = null, gave = false, chairSeen = false, nearFall = false, lieSpotted = false;
  if (aLied || bLied) {
    const lier = aLied ? a : b, taker = aLied ? b : a;
    winner = taker;
    how = 'lie';
    gave = true;
    if (chance(rng, MT.lieCaught)) {
      lieSpotted = true;
      adjust(S, lier, 'office', MT.lieOffice, 'dive');
      adjust(S, lier, 'over', -4, 'dive');
      adjust(S, taker, 'office', MT.lieOffice, 'dive');
      adjust(S, taker, 'over', -4, 'dive');
      if (title) { S.diveChamp = taker; S.diveLier = lier; }
    }
    events.push({ k: 'lied', by: lier, to: taker, spotted: lieSpotted });
  } else if (aChair || bChair) {
    const user = aChair ? a : b, opp = aChair ? b : a;
    S.people[user].usedChair = true;
    chairSeen = chance(rng, DIRT.chair[ref] || 0.8);
    if (chairSeen) {
      // Champion is DQ'd and keeps the belt (solo rule: never on cage night; must defend next show).
      winner = opp;
      how = 'chairDQ';
      if (S.people[user].side === 'face') adjust(S, user, 'over', MT.chairFaceOver, 'chair');
      adjust(S, user, 'office', MT.chairOffice, 'chair');
      accuse(S, user, 'chair', opp, 70);
    } else {
      // Ref missed the chair: no DQ, booked opponent pins champion and takes the belt (solo rules/last.js).
      winner = opp;
      how = 'chairMiss';
      adjust(S, user, 'office', MT.chairOffice, 'chair');
      grudge(S, opp, user, 'chair');
      accuse(S, user, 'chair', opp, 65);
    }
    shooter = user;
    events.push({ k: 'chair', by: user, seen: chairSeen });
  } else if (aKicked || bKicked) {
    shooter = aKicked ? a : b;
    const bookedWin = shooter === a ? b : a;
    const refusals = S.people[shooter].refusals || 0;
    const sPow = seatPower(S, shooter, powerBonus[shooter]) - refusals * T.ready;
    const wPow = seatPower(S, bookedWin, powerBonus[bookedWin]) + MT.bookedReady;
    const pWin = clamp(odds(sPow, wPow) + (agreed.ringside?.bias || 0), 0.05, 0.95);
    nearFall = chance(rng, title ? COUNT.belt : COUNT.near);
    const wonFight = chance(rng, pWin);
    winner = wonFight ? shooter : bookedWin;
    how = 'shoot';
    S.people[shooter].refusals = refusals + 1;
    S.people[shooter].refusedAt = S.show;
    adjust(S, shooter, 'office', title ? MT.kickOfficeTitle : MT.kickOfficeOther, 'refusal');
    adjust(S, shooter, 'word', MT.kickWord, 'refusal');
    grudge(S, bookedWin, shooter, 'shoot');
    accuse(S, shooter, 'shoot', bookedWin, title ? 85 : 55);
    events.push({ k: 'kick', by: shooter, won: wonFight });
  } else {
    nearFall = chance(rng, title ? COUNT.belt : COUNT.near);
  }

  // Random match injury
  for (const [id, pPlan] of [[a, pa], [b, pb]]) {
    const bRisk = burnout(S.people[id].burn).risk;
    if (chance(rng, MT.hurtBase * MT.work[pPlan.work].hurt * bRisk)) {
      const part = pick(rng, PARTS);
      hurt(S, id, part, 2);
      injuries.push({ who: id, part });
    }
  }

  // Standard Over/Office/Perk updates
  const loser = winner === a ? b : a;
  if (!lieSpotted) adjust(S, winner, 'over', MT.winOver, 'win');
  adjust(S, loser, 'over', MT.loseOver, 'loss');
  if (stars >= MT.starsHigh) {
    adjust(S, a, 'over', MT.starsOver, 'stars');
    adjust(S, b, 'over', MT.starsOver, 'stars');
    adjust(S, a, 'office', MT.starsOffice, 'stars');
    adjust(S, b, 'office', MT.starsOffice, 'stars');
  }
  for (const [id, pl] of [[a, pa], [b, pb]]) {
    const w = MT.work[pl.work];
    if (w.over) adjust(S, id, 'over', w.over, 'work');
    if (w.office) adjust(S, id, 'office', w.office, 'work');
    if (hasPerk(S, id, 'parents')) adjust(S, id, 'over', PERK.parents.over, 'parents');
    if (hasPerk(S, id, 'business')) adjust(S, id, 'office', MT.businessOffice, 'business');
  }

  // Belt update
  let beltChanged = false;
  if (title) {
    if (how !== 'chairDQ') {
      if (S.champ !== winner) {
        S.champ = winner;
        S.run = 1;
        beltChanged = true;
      } else {
        S.run++;
      }
    } else {
      // DQ: champion keeps belt
      S.run++;
    }
    if (S.champ && S.people[S.champ]) S.people[S.champ].nights++;
    if ((how === 'shoot' && winner === shooter || how === 'chairDQ') && isHuman(S, shooter)) {
      S.mustDefend = shooter;
    } else if (how === 'lie' && lieSpotted && isHuman(S, winner)) {
      S.mustDefend = winner;
    } else if (S.mustDefend === a || S.mustDefend === b) {
      S.mustDefend = null;
    }
    S.titleHistory.push([a, b]);
  }

  const moves = townMoves(show.style, rng);
  return {
    ...(bout.kind ? { kind: bout.kind } : {}), show: S.show, a, b, win, lose, winner, loser, title, pos, stars,
    how, shooter, gave, chairSeen, beltChanged, nearFall,
    agreedWork, bothKeptWork, aBrokeWork, bBrokeWork,
    events, injuries, moves, bigWork,
    work: { [a]: pa.work, [b]: pb.work },
    // Keep private plans out of public result (stored separately in audit/lies)
    crossed: { [a]: aCrossed, [b]: bCrossed }
  };
}
