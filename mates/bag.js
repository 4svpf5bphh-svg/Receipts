import { chance, clamp, pick, shuffle } from '../rules/dice.js';
import { grudge } from '../rules/state.js';
import { markUnseen } from './aims.js';
import { adjust } from './changes.js';
import { BAG, hasFriends } from './plus.js';
import { allSeats, bookedLoss, boutOf, isHuman, rngOf } from './table.js';

export function holdBag(S, seat) {
  if (!hasFriends(S) || S.champ !== seat || S.bagHold?.[seat]) return null;
  const bout = boutOf(S, seat);
  if (!bout?.title || !bookedLoss(bout, seat)) return null;
  const { base, office, step, min, max } = BAG.holding;
  return clamp(base + Math.trunc((S.people[seat].office - office) / step), min, max);
}

export function holdItUp(S, source, seat) {
  const odds = holdBag(source, seat);
  if (odds === null || holdBag(S, seat) === null) return;
  const paid = chance(rngOf(source.prevRoll, 'hold belt', S.show, seat), odds / 100);
  (S.bagHold ??= {})[seat] = { show: S.show, paid };
  if (paid) adjust(S, seat, 'cash', BAG.holding.cash, 'bagHold');
  adjust(S, seat, 'office', paid ? BAG.holding.yes : BAG.holding.no, 'bagHold');
}

export function reclaimBagMoney(S, plans) {
  if (!hasFriends(S)) return;
  for (const [seat, hold] of Object.entries(S.bagHold || {})) {
    if (hold.show !== S.show || !hold.paid || !plans[seat] || plans[seat].finish === 'booked') continue;
    adjust(S, seat, 'cash', -BAG.holding.cash, 'bagHold');
    adjust(S, seat, 'office', BAG.holding.claw, 'bagHold');
    hold.clawed = true;
  }
}

export function canTakeBelt(S, seat) {
  const { first, last } = BAG.theft;
  return hasFriends(S) && S.visit === 2 && S.show >= first && S.show <= last &&
    !S.people[seat].out && !S.bagTried?.includes(seat);
}

export function settleTheft(S, sheets, roll) {
  if (!hasFriends(S)) return;
  S.bagAttempt = {};
  if (S.show < BAG.theft.first || S.show > BAG.theft.last) return;
  const victim = S.champ;
  const candidates = S.humans.filter(id => id !== victim && canTakeBelt(S, id) && sheets[id]?.bagTake);
  const rng = rngOf(roll, 'belt theft', S.show);
  const news = {};
  for (const seat of S.humans) if (sheets[seat]?.bagTake && (!isHuman(S, victim) || seat === victim)) news[seat] = { k: 'cancel' };
  S.bagAttempt = news;
  if (!isHuman(S, victim)) return;

  let thief = pick(rng, candidates);
  if (!thief && !S.npcThief && chance(rng, BAG.theft.npc)) {
    thief = pick(rng, S.npcs.filter(id => id !== 'presidente' && (S.like[id][victim] || 0) < 0));
    if (thief) S.npcThief = thief;
  }
  if (!thief) return;
  const innocent = pick(rng, allSeats(S).filter(id => id !== victim && id !== thief));
  (S.bagTried ??= []).push(...candidates);
  for (const seat of candidates) news[seat] = seat === thief ? { k: 'got', who: victim } : { k: 'empty' };
  S.bagMissing = { show: S.show, victim, thief, suspects: shuffle(rng, [thief, innocent]) };
}

export function bagClue(S, seat) {
  if (!hasFriends(S) || S.visit !== 1 || S.bagMissing?.victim !== seat || S.bagMissing.show !== S.show - 1) return null;
  return {
    suspects: [...S.bagMissing.suspects],
    repeated: (S.bagAudit || []).some(entry => entry.victim === seat)
  };
}

export function validateBagAnswer(S, seat, answer) {
  if (answer === undefined) return;
  const clue = bagClue(S, seat);
  if (!clue || !['booker', 'pay', ...clue.suspects].includes(answer) ||
      (answer === 'pay' && S.people[seat].cash < BAG.theft.cash)) throw new Error('Bad belt answer');
}

export function recoverBelt(S, sheets) {
  const bag = S.bagMissing;
  if (!hasFriends(S) || !bag || bag.show !== S.show - 1) return;
  const { victim, thief } = bag;
  const { cash, right, wrong, booker } = BAG.theft;
  const answer = sheets[victim]?.bagAnswer || 'booker';
  let outcome = 'booker', amount = 0;
  if (answer === 'pay' && S.people[victim].cash >= cash) {
    adjust(S, victim, 'cash', -cash, 'beltTheft');
    amount = adjust(S, thief, 'cash', cash, 'beltTheft');
    outcome = 'paid';
  } else if (answer === thief) {
    amount = Math.min(cash, S.people[thief].cash);
    adjust(S, thief, 'cash', -amount, 'beltTheft');
    adjust(S, victim, 'cash', amount, 'beltTheft');
    adjust(S, thief, 'word', right, 'beltTheft');
    grudge(S, victim, thief, 'beltTheft');
    outcome = 'right';
  } else if (bag.suspects.includes(answer)) {
    adjust(S, victim, 'word', wrong, 'beltTheft');
    grudge(S, answer, victim, 'beltTheft');
    outcome = 'wrong';
  }
  if (outcome === 'wrong' || outcome === 'booker') adjust(S, victim, 'office', booker, 'beltTheft');
  if (outcome !== 'right' && isHuman(S, thief)) markUnseen(S, thief, 'belt');
  (S.bagAudit ??= []).push({ ...bag, answer, outcome, amount });
  S.bagMissing = null;
}

export function bagView(S, seat) {
  if (!hasFriends(S)) return {};
  const last = (S.bagAudit || []).find(row => row.show === S.show - 1);
  const ownHold = S.bagHold?.[seat];
  return {
    bagOdds: S.visit === 1 ? holdBag(S, seat) : null,
    bagHoldNews: S.visit === 2 && ownHold?.show === S.show ? { paid: ownHold.paid } : null,
    bagClawed: !!(ownHold?.clawed && ownHold.show === S.lastShow?.show),
    bagClue: bagClue(S, seat),
    bagCanTake: canTakeBelt(S, seat),
    bagAttempt: S.bagAttempt?.[seat] ? { ...S.bagAttempt[seat] } : null,
    bagResult: last && seat === last.victim ? {
      repeated: S.bagAudit.some(entry => entry.show < last.show && entry.victim === seat && entry.outcome === last.outcome),
      k: last.outcome, on: ['right', 'wrong'].includes(last.outcome) ? last.answer : null, amount: last.outcome === 'right' ? last.amount : null
    } : last && seat === last.thief ? {
      k: 'thief', who: last.victim, outcome: last.outcome, amount: last.outcome === 'paid' ? last.amount : null
    } : last?.outcome === 'wrong' && seat === last.answer ? { k: 'accused', who: last.victim } : null
  };
}
