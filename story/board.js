import { tagLineup } from '../rules/tag.js';
import { kindOf } from '../rules/booker.js';
import { qualifierTitle } from './july.js';
import { KIND } from './kinds.js';
import { N, obj } from './people.js';

export const cardBouts = (S, tag = tagLineup(S, 'you')) => S.card.bouts.filter(b => b !== tag?.other);
export const tagTeams = tag => `You and a partner against ${obj(tag.opponent)} and a partner`;
export const tagPick = tag => `${N(tag.partners[0])} or ${obj(tag.partners[1])}. You pick first.`;
export function boardRows(S) {
  const tag = tagLineup(S, 'you'), kind = kindOf(S, 'you');
  return cardBouts(S, tag).map((b, i) => {
    const mine = [b.a, b.b].includes('you'), number = b.title ? '★' : i + 1;
    if (b === tag?.bout) {
      const [a, c] = tag.partners;
      const side = b.win === 'you' ? 'Your side' : `${N(tag.opponent)}’s side`;
      return { mine, number, title: tagTeams(tag), note: `${N(a)} or ${obj(c)} with you, and the other with ${obj(tag.opponent)}. You pick. ${side} is booked to win. Tag match` };
    }
    const title = `${N(b.a)} against ${obj(b.b)}${b.third ? ' and ' + obj(b.third) : ''}`;
    const note = `${N(b.win)} ${b.win === 'you' ? 'are' : 'is'} booked to win${mine && kind && kind !== 'tag' ? '. ' + KIND[kind] : ''}${b.qualifier ? '. ' + qualifierTitle : ''}`;
    return { mine, number, title, note };
  }).reverse();
}
