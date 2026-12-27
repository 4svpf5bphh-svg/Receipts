import { LINE, CHASE, STIR, T } from './table.js';
import { barred } from './dirt.js';

// Use the same deductions as the score. Compare Office and Over with the middle of the queue.
export function obstacle(S, id, line) {
  if (barred(S, id)) return 'report';
  const p = S.people[id], m = p.marks;
  const below = key => {
    const values = line.map(l => S.people[l.id][key]).sort((a, b) => b - a);
    return (values[Math.floor(values.length / 2)] - p[key]) * LINE[key];
  };
  const recent = S.results.filter(r => [r.a, r.b, r.third].includes(id)).slice(-2);
  const costs = {
    refused: m.refused && S.show - m.refused <= 2 ? CHASE.refused / (S.show - m.refused < 2 ? 1 : 2) : 0,
    had: m.shot && S.show - m.shot <= 2 ? (S.show - m.shot <= 1 ? LINE.recent : LINE.second) : 0,
    talked: m.talked === S.show ? STIR.talked : 0,
    lost: recent.filter(r => r.winner !== id).length * T.won / 2,
    cold: below('over'), low: below('office')
  };
  const worst = Object.keys(costs).sort((a,b) => costs[b] - costs[a])[0];
  return costs[worst] > 0 ? worst : 'waiting';
}
