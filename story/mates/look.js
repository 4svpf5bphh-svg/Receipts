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

export const NPC_GREETING = 'You’ve got a moment before the doors open.';
export const MATE_GREETING = 'An envelope will reach them before the bell.';
