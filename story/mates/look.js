import { envKey } from '../../mates/choices.js';
import { cap, name, WORK } from './words.js';

// What's written on the paper, in the words of whoever wrote it.
export function letterLines(v, { from, to, ask, val, give, n }) {
  const { k, val: detail } = envKey({ ask, val });
  const bout = v.card.bouts.find(b => b.a === to || b.b === to);
  const opponent = bout && (bout.a === to ? bout.b : bout.a);
  // "me" is the writer and "you" is the reader, whichever of them is holding the phone.
  const said = id => id === from ? 'me' : id === to ? 'you' : name(v, id);
  const owed = n ?? v.money.find(m => m.from === from && m.to === to)?.n;
  const request = {
    stay: `Stay down for ${opponent === from ? 'me' : said(opponent)} tonight, as booked.`,
    lie: `Lie down for ${opponent === from ? 'me' : said(opponent)} tonight.`,
    kick: `Kick out on ${said(opponent)} tonight.`,
    shot: 'Give me the next shot at the belt.',
    lend: detail ? `Lend me $${detail}.` : 'Lend me some money.',
    vote: detail ? `Vote ${detail === 'guilty' ? 'guilty' : 'not guilty'} on ${said(v.court?.who)} in court.` : 'Vote my way in court.',
    repay: `Here’s the $${owed} I owe you.`,
    ride: 'Share a car with me tonight.',
    work: detail ? `Let’s work the match together. ${WORK[detail]}.` : 'Let’s work the match together.'
  }[k];
  return [ask === 'favour' && 'You owe me a favour.', request,
    give?.k === 'favour' && 'I’d owe you one.', give?.k === 'cash' && `There’s $${give.n} in here.`].filter(Boolean);
}

const CAN_ASK = {
  stay: 'ask them to stay down for you', lie: 'ask them to lie down for you', kick: 'ask them to kick out tonight',
  shot: 'ask for the next shot at the belt', lend: 'ask for a loan', vote: 'ask for a vote in court',
  repay: 'pay back what you owe', ride: 'share a car tonight', work: 'plan your match together',
  favour: 'call in a favour', learn: 'ask about a move', borrow: 'borrow $20',
  hang: 'have a word'
};
// One line for a talking button: everything that's behind it.
export function canAsk(keys) {
  const lines = [...keys].sort((a, b) => (b === 'work') - (a === 'work')).map(k => CAN_ASK[k]);
  const last = lines.pop();
  return cap(lines.length ? `${lines.join(', ')} or ${last}` : last) + '.';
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
