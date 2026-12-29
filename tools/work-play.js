// The layer can use the same sums as the Board. An agreed finish that already helps is free.
import { boutOf } from '../rules/booker.js';
import { laySum, layTarget } from '../rules/lay.js';

export function layFor(S, id = 'you') {
  const b = boutOf(S, id);
  if (!b?.title || !b.third || b.win === id) return null;
  const [x, third] = [b.a, b.b, b.third].filter(who => who !== id);
  const { target, other } = layTarget(S, { x, third }, id);
  return b.win !== target && laySum(S, id, target, other) ? target : null;
}

// If an ordinary pin would leave the belt with either you or the safe wrestler,
// there is no reason to pay for the lay-down.
export function tryLay(S, choices) {
  const lay = choices.find(o => o.k === 'lay');
  if (!lay || !layFor(S)) return false;
  const ordinary = choices[1];
  if (ordinary.p >= 0.4) return ordinary.k !== lay.other;
  return S.plans[S.match.lose] !== 'shoot' || S.match.lose === lay.other;
}
