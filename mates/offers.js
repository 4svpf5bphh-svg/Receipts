import { chance, pick, shuffle } from '../rules/dice.js';
import { debt, even, grudge, nextScore, owe, receipt, settle, warm } from '../rules/state.js';
import { adjust } from './changes.js';
import { roadOptions, roadOutcome } from './road.js';
import { knownMoves, learnMove, signature } from './moves.js';
import { pairKey } from './three-match.js';
import { allSeats, boutOf, CLOSER_RULES, opponents, rngOf } from './table.js';

export function offerFor(S, seat) {
  if (!(S.rules >= CLOSER_RULES) || S.visit !== 1 || S.show < 2 || S.people[seat].out || S.people[seat].terms.funeral) return null;
  const rng = rngOf(S.prevRoll, 'offer', S.show, seat);
  if (!chance(rng, 2 / 3)) return null;
  const me = S.people[seat], road = S.roads?.[seat];
  const cash = Math.min(me.cash, ...roadOptions(road, me.cash).map(answer =>
    projectVisit(me, null, null, roadOutcome(road, answer, S.prevRoll, seat).changes).cash));
  const p = { ...me, cash };
  const past = S.offerHistory?.[seat] || [];
  const offers = [];
  const rivals = opponents(boutOf(S, seat), seat);
  for (const who of S.npcs) {
    const n = S.people[who], like = S.like[who][seat];
    const owes = debt(S, seat, who);
    const move = signature(who);
    const reserve = pick(rngOf(S.prevRoll, 'offer door', S.show, who), S.humans) === seat;
    const canVote = S.court && S.court.who !== seat && S.court.by !== seat;
    const add = (kind, data = {}) => { if (!past.includes(kind)) offers.push({ who, kind, ...data }); };
    if (p.cash >= 20 && receipt(S, who, seat)) add('collect', { amount: 20 });
    if (owes && owes <= p.cash) add('money', { amount: owes });
    if (reserve && n.cash < 22 && like >= 0 && p.cash >= 30) add('borrow', { amount: 20 });
    if (rivals.includes(who) && n.body < 45) add('easy');
    if (reserve && canVote && n.cash >= 10) {
      const vote = S.court.who === who || S.court.by !== who && like > 0 ? 'not' : 'guilty';
      add('vote', { amount: 10, vote });
    }
    if (like >= 1 && move && !knownMoves(p).includes(move)) add('move', { move });
    if (like >= 1) {
      const targets = shuffle(rng, allSeats(S).filter(id => id !== seat && id !== who)).slice(0, 2);
      add('tell', { targets });
    }
  }
  return pick(rng, offers) || null;
}

export function offerOptions(offer) {
  if (!offer) return [];
  return offer.kind === 'tell' ? [...offer.targets, 'no'] : ['yes', 'no'];
}

export function offerChanges(offer, answer) {
  if (!offer || !answer || !offerOptions(offer).includes(answer)) return [];
  if (answer === 'no') return offer.kind === 'money' ? [['word', -2]] : [];
  if (['collect', 'money', 'borrow'].includes(offer.kind)) return [['cash', -offer.amount]];
  if (offer.kind === 'vote') return [['cash', offer.amount]];
  if (offer.kind === 'move') return [['body', -4]];
  return [];
}

export function projectVisit(person, offer, answer, road = []) {
  const me = { ...person };
  for (const [stat, amount] of [...road, ...offerChanges(offer, answer)]) me[stat] = nextScore(me, stat, amount);
  if (person.doctorAt !== undefined) me.needsDoctor = me.body < person.doctorAt;
  return me;
}

export function wordAbout(S, offer, target) {
  const opponent = opponents(boutOf(S, target), target)[0];
  return { k: 'card', about: target, on: opponent || null, show: S.show, from: offer.who };
}

export function applyOffer(S, seat, offer, answer = 'no') {
  if (!offer) return;
  const { who, kind, amount } = offer;
  (S.offerHistory ??= {});
  (S.offerHistory[seat] ??= []).push(kind);
  for (const [stat, n] of offerChanges(offer, answer)) adjust(S, seat, stat, n, 'offer');
  if (answer === 'no') {
    if (['money', 'borrow', 'collect'].includes(kind)) warm(S, who, seat, -1);
    return;
  }
  if (kind === 'collect') { adjust(S, who, 'cash', amount, 'offer'); even(S, who, seat); }
  if (kind === 'money') { adjust(S, who, 'cash', amount, 'offer'); settle(S, seat, who); warm(S, who, seat, 1); }
  if (kind === 'borrow') { adjust(S, who, 'cash', amount, 'offer'); owe(S, who, seat, amount); }
  if (kind === 'easy') {
    const bout = boutOf(S, seat);
    const pair = bout?.c ? pairKey(who, seat) : who;
    S.npcPromises[pair] = { from: seat, k: 'work', val: 'easy', ...(bout?.c ? { who } : {}) };
  }
  if (kind === 'vote') {
    adjust(S, who, 'cash', -amount, 'offer');
    (S.boughtVotes ??= {})[seat] = { who, want: offer.vote };
  }
  if (kind === 'move') learnMove(S.people[seat], offer.move);
  if (kind === 'tell') S.facts[seat].push(wordAbout(S, offer, answer));
}

export function checkBoughtVotes(S, sheets) {
  if (!S.boughtVotes) return;
  for (const [seat, { who, want }] of Object.entries(S.boughtVotes)) {
    if (sheets[seat].vote && sheets[seat].vote !== want) grudge(S, who, seat, 'offerVote');
  }
  delete S.boughtVotes;
}
