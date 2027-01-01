import { eye, eyeOdds } from './guest.js';
import { shut } from './special.js';
import { DIRT } from './table.js';

export const noDQ = S => S.match.noDQ || shut(S, S.match.title) || ['quit', 'rope', 'anywhere', 'falls', 'barn', 'triple'].includes(S.match.kind);
const guest = S => S.match.title && S.card.guest;
export const referee = S => guest(S)?.ref || S.card.ref;
export function sight(S, trick, record = false) {
  if (guest(S)) return record ? eye(S) : eyeOdds(S);
  const ref = S.card.ref;
  return trick === 'dq' ? DIRT.chair[ref] : trick === 'coins' ? DIRT.coins[ref] : DIRT.ref[ref] + (trick - DIRT.ordinary);
}
