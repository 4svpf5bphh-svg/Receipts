import { chance, pick } from '../rules/dice.js';
import { MOVES } from '../rules/moves.js';
import { odds, receipt } from '../rules/state.js';
import { T } from '../rules/table.js';
import { TEMPER } from '../seats/temper.js';
import { bookedLoss, isHuman, MT, rival, seatPower } from './table.js';
import { lieChoice } from './three-match.js';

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

export function townMoves(style, rng) {
  const good = MOVE_LIST.filter(m => m.style === style);
  const pool = good.length >= 2 ? good : MOVE_LIST;
  const m1 = pick(rng, pool);
  const m2 = pick(rng, pool.filter(m => m.k !== m1.k)) || m1;
  return [m1.k, m2.k];
}
