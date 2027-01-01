import { clamp } from '../rules/dice.js';
import { even, receipt } from '../rules/state.js';
import { adjust } from './changes.js';
import { allSeats, boutSeats, isHuman, MT } from './table.js';

export function ringsideFor(S, id) {
  const main = S.card.bouts.find(b => b.kind === 'jacks');
  return main && !S.people[id].out && !boutSeats(main).includes(id) ? boutSeats(main) : null;
}

function wrestlerChoice(S, id, [a, b]) {
  const liking = S.like[id];
  const diff = (liking[a] || 0) - (liking[b] || 0);
  return diff > 0 ? a : diff < 0 ? b : 'fair';
}

export function resolveRingside(S, bout, sheets) {
  if (bout.kind !== 'jacks') return { events: [], bias: 0 };
  const ids = boutSeats(bout);
  let bias = 0;
  const events = [];
  for (const id of allSeats(S)) {
    if (!ringsideFor(S, id)) continue;
    const pick = isHuman(S, id) ? sheets[id].ringside || 'fair' : wrestlerChoice(S, id, ids);
    if (!ids.includes(pick)) {
      events.push({ k: 'ringside', by: id, on: null });
      continue;
    }
    const other = ids.find(wrestler => wrestler !== pick);
    const held = receipt(S, id, other);
    adjust(S, pick, 'body', MT.jacks.help, 'ringside');
    adjust(S, other, 'body', -(held ? MT.jacks.receipt : MT.jacks.hurt), 'ringside');
    if (held) even(S, id, other);
    bias += (pick === bout.lose ? 1 : -1) * MT.jacks.odds;
    events.push({ k: 'ringside', by: id, on: pick, receipt: !!held });
  }
  return { events, bias: clamp(bias, -MT.jacks.max, MT.jacks.max) };
}
