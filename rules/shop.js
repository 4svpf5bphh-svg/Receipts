// The cupboard, and Mrs Lamb's tin. What there is, what it costs, and what she's got tonight. None of it costs you any time.
import { shuffle } from './dice.js';
import { MOVES } from './moves.js';
import { firstOf, tourOf } from './table.js';

export const GOODS = {
  boots: { price: 25 },
  strap: { price: 12, use: 'now' },
  tape: { price: 28 },
  robe: { price: 35 },
  pictures: { price: 18, uses: 3 },
  razor: { price: 6, uses: 2 },
  coins: { price: 14 },
  cigars: { price: 16 },
  blanket: { price: 5, heal: 6, ease: -5 }, // one night in the car, between the car and the motel
  card: { price: 20, costs: 15 }, // costs: what whoever took you to court pays you
  dog: { price: 15, food: 2, ease: -9, heal: 5 } // every night, and no motels
};
// min: what the bidding starts at. worth: what somebody would pay for it, before you ask who they are.
export const LOTS = {
  report: { min: 14, worth: 26 },
  letter: { min: 14, worth: 28 },
  page: { min: 8, worth: 18 },
  watch: { min: 15, worth: 26 },
  photo: { min: 12, worth: 20 },
  bill: { min: 8, worth: 22 },
  coach: { min: 10, worth: 20 },
  lesson: { min: 12, worth: 22 }
};
export const COACH = { over: 6, noise: 14, away: -6 };
// One finisher a tour that nobody in the company could teach you.
export const LESSONS = Object.keys(MOVES).filter((k) => MOVES[k].from === 'raffle');

// Shuffled from the number that the year started with, so it's the same for everybody and nobody can change it by waiting.
const deck = (S, n, list) => shuffle({ rng: S.first ^ Math.imul(tourOf(S.show) * 8 + n, 0x9e3779b1) }, list);
const day = (S) => S.show - firstOf(S.show);
// There's always strapping. The rest comes and goes, four at a time.
export function stock(S) {
  const d = deck(S, 1, Object.keys(GOODS).filter((k) => k !== 'strap')), from = day(S) * 4;
  return ['strap', ...[0, 1, 2, 3].map((i) => d[(from + i) % d.length])];
}
// Two ordinary lots and four places for papers. Five dates in January.
export function lotKind(S) {
  if (S.show === 1) return null;
  const goods = deck(S, 2, ['lesson', 'watch', 'coach']).slice(0, 2);
  const papers = deck(S, 3, ['photo', 'bill', 'letter', 'page', 'report']).slice(0, S.show <= 6 ? 3 : 4);
  return deck(S, 4, [...goods, ...papers])[day(S) - Number(S.show <= 6)];
}
