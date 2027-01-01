// Mrs Lamb's table: what's in the tin tonight, the one ordinary thing beside it, and what they cost. None of it costs you any time.
import { shuffle } from './dice.js';
import { MOVES } from './moves.js';
import { firstOf, PLAYER, SHELF, tourOf } from './table.js';
import { isHurt } from './state.js';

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
// One ordinary thing a night, and it's gone tomorrow. Whatever's been out least comes next, if they could use it.
const GOES = Object.keys(GOODS).filter((k) => k !== 'strap');
function choose(S, id) {
  const p = S.people[id], out = p.shelf?.out || {}, last = (k) => out[k]?.at(-1) ?? -99;
  const rested = GOES.filter((k) => S.show - last(k) > SHELF.gap && !(k === 'coins' && out.coins && tourOf(last(k)) === tourOf(S.show)));
  const wanted = rested.filter((k) => !p.items[k] && !(k === 'dog' && p.dog));
  const from = shuffle({ rng: S.first ^ Math.imul(S.show, 0x9e3779b1) }, wanted);
  return from.sort((a, b) => (out[a]?.length || 0) - (out[b]?.length || 0))[0] || null;
}
export function putOut(S, id) {
  const p = S.people[id];
  if (p.shelf?.show === S.show) return;
  const k = choose(S, id), out = { ...p.shelf?.out };
  if (k) out[k] = [...(out[k] || []), S.show];
  p.shelf = { show: S.show, k, out };
}
export function sore(S, id) {
  const p = S.people[id];
  return p.body < 50 || p.strapped === S.show || Object.keys({ ...p.hurt, ...p.lasting }).some((k) => isHurt(S, id, k));
}
// Strapping isn't left to luck. She has it whenever somebody's hurt.
export function stock(S, id = PLAYER) {
  const p = S.people[id], k = p.shelf?.show === S.show ? p.shelf.k : choose(S, id);
  return [...(k ? [k] : []), ...(sore(S, id) ? ['strap'] : [])];
}
// Two ordinary lots and four places for papers. Five dates in January.
export function lotKind(S) {
  if (S.show === 1) return null;
  const goods = deck(S, 2, ['lesson', 'watch', 'coach']).slice(0, 2);
  const papers = deck(S, 3, ['photo', 'bill', 'letter', 'page', 'report']).slice(0, S.show <= 6 ? 3 : 4);
  return deck(S, 4, [...goods, ...papers])[day(S) - Number(S.show <= 6)];
}
