import { willing } from '../rules/apollo.js';
import { chasing } from '../rules/chase.js';
import { boutOf, place } from '../rules/booker.js';
import { favour } from '../rules/state.js';
import { JULY, npcs } from '../rules/table.js';
import { barred } from '../rules/dirt.js';
import { summerCandidates, summerPromise } from '../rules/summer-shot.js';
import { N, nth, WHO } from './people.js';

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

export const qualifierTitle = 'For the last shot at Halloway';
export const qualifierPlan = 'The last night’s shot gets decided at Fallow Cross. The best two without a match for the belt wrestle for it.';
const promised = 'The last night’s shot has been promised.';
const pair = b => `${N(b.a)} and ${N(b.b)}`;
export function qualifierCard(S) {
  if (!S.card.summer) return '';
  if (S.card.summer.promise) return promised;
  const b = S.card.bouts.find(b => b.qualifier);
  return b ? `${pair(b)} wrestle for the last shot at Halloway.` : 'There aren’t two eligible wrestlers for the last shot tonight.';
}
export function qualifierPreview(S) {
  if (!JULY.enabled || S.show < JULY.announce || S.show >= JULY.qualifier) return '';
  const main = S.card.bouts.at(-1), title = [main.a, main.b, main.third], held = summerPromise(S);
  if (held) return `If it were decided tonight, ${held === 'you' ? 'you’d' : N(held) + ' would'} have the promised shot.`;
  const [a, b] = summerCandidates(S, title);
  if (!b) return 'There wouldn’t be two free for the last shot tonight.';
  const inIt = [a, b].includes('you');
  const where = title.includes('you') ? 'You’re in the title match already.' : inIt ? 'You’d have a place.'
    : barred(S, 'you') ? 'The booker has your report.' : S.people.you.out ? 'You’re off tonight.' : `You’re ${nth(place(S, 'you'))} in line.`;
  return `Tonight the two for Fallow Cross would be ${N(a)} and ${N(b)}. ${where}`;
}
export function qualifierWin(r) {
  return `${N(r.winner)} won the last shot at Halloway.`;
}
export function qualifierRoad(S) {
  if (S.show === JULY.qualifier) return qualifierCard(S);
  if (S.show !== JULY.last) return '';
  const winner = S.results.find(r => r.qualifier)?.winner;
  if (!winner) return '';
  const main = S.card.bouts.at(-1);
  if (![main.a, main.b].includes(winner)) return `${N(winner)} won the last shot. ${winner === 'you' ? 'You can’t' : WHO[winner].he + ' can’t'} take it.`;
  return `${N(winner)} won at Fallow Cross. ${winner === 'you' ? 'You’re' : N(winner) + ' is'} in the main event at Halloway.`;
}
