import { nextScore } from '../rules/state.js';
import { CLOSER_RULES, MT, boutOf } from './table.js';

export const refCost = (S, seat) => (S.card.ref === MT.bribeRef && boutOf(S, seat) ? MT.refCost : 0);
export const refEffects = ref => MT.refEffects[ref] || {};

export function refDraft(v, draft) {
  if (!(v.rules >= CLOSER_RULES) || !draft.things?.some(a => a.do === 'ref')) return v.me;
  const me = { ...v.me };
  for (const [stat, amount] of Object.entries(refEffects(v.card.ref))) me[stat] = nextScore(me, stat, amount);
  return me;
}
