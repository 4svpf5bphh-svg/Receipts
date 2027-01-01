import { barred } from '../rules/dirt.js';
import { CAGE } from '../rules/table.js';
import { obj } from './people.js';

export const cageNotice = S => S.show === CAGE.posted ?
  'At Halloway, whoever’s champion goes in the cage. A promised shot comes first. Otherwise the booker starts at the top of the line. A return, a quarrel, fitness or a recent meeting can change it.' : '';

const pairing = b => `${obj(b.a)} and ${obj(b.b)}`;
export function cagePreview(S) {
  if (S.show < CAGE.posted || S.show >= CAGE.last) return '';
  const b = S.card.bouts.at(-1);
  const book = `On tonight’s card the cage would be ${pairing(b)}.`;
  const chance = [b.a, b.b].includes('you') ? 'You’d be in it.' :
    barred(S, 'you') ? 'The booker would need the doctor to clear you.' :
    S.people.you.out ? 'You’d need to be back on the card.' :
    b.vacant ? 'With the belt vacant, you’d need one of the two places in the main event.' :
    'You’d need the belt, a promised shot or the booker’s pick among the challengers.';
  return book + ' ' + chance;
}
export function cageRoad(S) {
  const b = S.card.bouts.at(-1);
  if (S.show === CAGE.last - 1) return `The cage would be ${pairing(b)} on this card.`;
  if (S.show === CAGE.last) return `At Halloway, the cage is booked for ${pairing(b)}.`;
  return '';
}
