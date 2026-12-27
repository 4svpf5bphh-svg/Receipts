import { willing } from '../rules/apollo.js';
import { chasing } from '../rules/chase.js';
import { boutOf, place } from '../rules/booker.js';
import { favour } from '../rules/state.js';
import { npcs } from '../rules/table.js';
import { N, nth } from './people.js';

export function seconds(S) {
  return npcs(S).filter(x => x !== 'apollo').map(x => {
    const reason = S.people[x].out ? 'Away' : favour(S, 'you', x) ? 'You owe a favour' :
      chasing(S, x, 'you') && !willing(S, x, 'you') ? 'You’re in front' : null;
    return N(x) + ' · ' + (reason || Math.round(willing(S, x, 'you') * 100) + '%');
  });
}
export const help = 'Ask under Talk Business when you face him. A friend or somebody who owes you is likelier to agree. A receipt hurts. If they come, you owe them or you’re square.';
export function closing(S) {
  if (S.show < 14 || S.show > 16 || !S.people.apollo) return '';
  const b = boutOf(S, 'apollo'), a = place(S, 'apollo'), p = place(S, 'you');
  const title = S.champ === 'apollo' ? 'Apollo has the belt.' : b?.title ? 'Apollo’s up for the belt.' : a ? 'Apollo’s ' + nth(a) + ' in line.' : 'Apollo’s out.';
  return title + (b && [b.a, b.b].includes('you') ? ' You’ve got him next.' : S.champ === 'you' ? ' You’ve got the belt.' : p ? ' You’re ' + nth(p) + '.' : ' You’re out.');
}
