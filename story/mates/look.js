import { envKey } from '../../mates/choices.js';
import { WORK } from './words.js';

export function outgoingLine(ask, val, amount) {
  const call = ask === 'favour';
  const { k, val: detail } = envKey({ ask, val });
  const request = {
    stay: 'Stay down tonight, as booked.',
    lie: 'Lie down for me tonight.',
    kick: 'Kick out tonight.',
    shot: 'Give me the next shot at the belt.',
    lend: `Lend me $${detail}.`,
    vote: `Vote ${detail === 'guilty' ? 'guilty' : 'not guilty'} in court.`,
    repay: `Here’s the $${amount} I owe you.`,
    ride: 'Share a car with me tonight.',
    work: detail && `Let’s work the match together. ${WORK[detail]}.`
  }[k];
  return call ? `You owe me a favour. ${request}` : request;
}

export const MATE_GREETING = 'An envelope will reach them before the bell.';

export const ROOM_LINES = {
  booker: 'He looks at the clock, and then at you.',
  mic: 'There’s a man with a tape recorder. You’ve got a minute.',
  ref: 'Teddy has the shirt tonight.'
};

const RANK = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
export const placeInLine = place => place === 0 ? 'You have the belt' : RANK[place - 1] ? `You’re ${RANK[place - 1]} in line` : 'You’re out of the line';
export const thingsLeft = count => ['No things', 'One thing', 'Two things', 'Three things'][count];
