// Years that were saved before a rule changed, put right as they're opened. Each of these can go once nobody could have one.
import { boutOf, rival, tagNight } from './booker.js';

export function mend(S) {
  const b = S.card?.bouts.at(-1);
  // The belt used to be on the line in a tag match. It doesn't touch one that's already over.
  if (!b?.title || !tagNight(S.show) || S.results.some((r) => r.show === S.show)) return S;
  const wrestling = S.match?.kind === 'tag' && S.stage === 'match';
  if (b.vacant && !wrestling) return S;
  b.title = false;
  if (wrestling) S.match.title = false;
  if (S.champ) delete S.people[rival(b, S.champ)].marks.shot; // so that wasn't their go at it
  if (S.stage !== 'approach' && ['easy', 'lastnight'].includes(S.asks?.k) && boutOf(S, S.asks.who) === b) S.asks = null;
  return S;
}
