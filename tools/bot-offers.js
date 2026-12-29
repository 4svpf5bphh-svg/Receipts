import { offers } from '../rules/flow.js';
import { bookerOffers, micOffers } from '../rules/backstage.js';
import { npcs } from '../rules/table.js';
import { me } from '../rules/state.js';
import { tellings } from '../rules/stir.js';

export function acts(S) {
  const list = [], p = me(S);
  if (!S.did?.told) for (const x of npcs(S)) if (!S.people[x].out) for (const o of tellings(S, 'you', x)) list.push({ do: 'talk', who: x, k: o.k, o });
  if (S.time > 0) {
    for (const x of npcs(S)) for (const [g, l] of Object.entries(offers(S, x))) for (const o of l) {
      if (!o.off && !['set', 'callin'].includes(o.k)) list.push({ do: 'talk', who: x, k: o.k, g, o });
    }
    for (const o of bookerOffers(S)) if (!o.off && o.k !== 'beltHold') list.push({ do: 'booker', k: o.k, o });
    for (const o of micOffers(S)) if (!o.off) list.push({ do: 'mic', k: o.k, o });
    if ((!S.card.guest || ![S.card.bouts.at(-1).a, S.card.bouts.at(-1).b].includes('you')) && (S.card.ref !== 'teddy' || p.cash >= 15)) list.push({ do: 'ref' });
  }
  return list;
}
