import { clamp, pick, weighted } from '../rules/dice.js';
import { CLOSER_RULES, boutSeats, isHuman, MT, tourLength } from './table.js';

export const refusalBreak = S => S.rules >= CLOSER_RULES ? 1 : 2;
export const refusedRecently = (S, id) => S.people[id].refusedAt && S.show - S.people[id].refusedAt <= refusalBreak(S);
export const threeNight = S => S.rules >= CLOSER_RULES && (S.show === MT.three.show || S.show === tourLength(S));

function canCatch(S, id, lead) {
  return isHuman(S, id) && S.people[id].nights >= lead - 1;
}

export function threeOrder(S, line) {
  const last = S.show === tourLength(S);
  const lead = Math.max(...S.humans.map(id => S.people[id].nights));
  const eligible = line.map(q => q.id).filter(id => id !== S.champ && !S.people[id].out);
  const people = eligible.filter(id => isHuman(S, id) && !refusedRecently(S, id));
  people.sort((a, b) => (last ? Number(canCatch(S, b, lead)) - Number(canCatch(S, a, lead)) : 0) ||
    S.people[a].shots - S.people[b].shots);
  return [...people, ...eligible.filter(id => !isHuman(S, id))];
}

export function bookThree(S, line, rng, lineScore, previous) {
  const keep = previous ? boutSeats(previous).filter(id => !S.people[id].out) : [];
  const ids = [...new Set([S.champ, ...keep, ...threeOrder(S, line)].filter(Boolean))].slice(0, 3);
  if (ids.length < 3) return null;
  const [a, b, c] = ids;
  const scores = ids.map(id => lineScore(S, id));
  const avg = scores.reduce((sum, n) => sum + n, 0) / ids.length;
  const last = S.show === tourLength(S);
  const lead = Math.max(...S.humans.map(id => S.people[id].nights));
  const { behind, first, outside, lineScale, lineLimit } = MT.three;
  const weights = ids.map((id, i) => {
    const p = S.people[id];
    const base = !isHuman(S, id) || last && !canCatch(S, id, lead)
      ? outside : 1 + behind * (lead - p.nights) + (p.shots ? 0 : first);
    return [id, base * Math.exp(lineScale * clamp(scores[i] - avg, -lineLimit, lineLimit))];
  });
  const win = weighted(rng, weights);
  const lose = pick(rng, ids.filter(id => id !== win));
  return { a, b, c, win, lose, title: true, pos: 4, ...(previous ? { changed: true } : {}) };
}

export const threeWhy = bout => ({ challenger: bout.b, third: bout.c, challengerWhy: 'three', winner: bout.win, winnerWhy: 'three' });
