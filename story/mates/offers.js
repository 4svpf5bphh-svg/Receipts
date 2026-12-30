import { moveTitle } from './moves.js';
import { claim, name } from './words.js';

const requests = {
  collect: ['I’ve still got that bit of paper. I can let it go if we put the account straight.', 'There won’t be anything in this pocket when I go out, if we can settle now.'],
  money: ['I didn’t ask you yesterday. I’m asking today.', 'I’ve left it as long as I can. Have you got what you owe me?'],
  borrow: ['Could I borrow twenty till I get paid? I don’t want to ask in the other room.', 'I’ve enough to get to the door. I could use twenty to get home.'],
  easy: ['Something’s pulling when I turn. Let me through the first hold and I’ll do the same for you.', 'Can we leave a bit in the tank tonight? I’ve got to get my boots off on my own.'],
  vote: ['You’ll be there when they count the hands. I could give you something for yours.', 'I’m asking before the vote. Whatever you decide, I’m putting the money down now.'],
  move: ['Give me a minute with the mat clear and I can show you where your feet go.', 'There’s something I know that you could do. It’s easier to show you than tell you.'],
  tell: ['I heard them put the card in order. Who did you want to know about?', 'I can tell you what’s on another line of the card. Give me a name.']
};

export const offerLine = (v, offer) => requests[offer.kind][v.shelf || 0];

export function offerYes(offer) {
  return {
    collect: ['Settle it', `$${offer.amount}. The receipt goes.`],
    money: ['Pay what you owe', `$${offer.amount}. You’re square.`],
    borrow: ['Lend it', `$${offer.amount} now. You’ll be owed it.`],
    easy: ['Work it easy', 'It goes into your plan.'],
    vote: ['Take the money', `$${offer.amount} now. Vote ${offer.vote === 'not' ? 'not guilty' : 'guilty'} or they’ll have a receipt.`],
    move: ['Show me', `${offer.move ? moveTitle(offer.move) : ''}. Body −4.`]
  }[offer.kind];
}

export function offerResult(v, offer, answer, fact) {
  const speaker = name(v, offer.who);
  if (answer === 'no') return [
    `${speaker} takes a step back to let somebody through.`,
    `${speaker} gives the bench a last look on the way back.`,
    `${speaker} puts a hand out to catch the door.`,
    `${speaker} goes back to where the coats are hanging.`,
    `${speaker} moves aside for the man with the towels.`,
    `${speaker} looks across the room for a spare chair.`
  ][v.show - 1];
  if (fact) return `${speaker} tells you ${claim(v, fact)}.`;
  return {
    collect: 'The paper comes out folded. It goes in the bin in two pieces.',
    money: 'The notes go away one at a time. The account’s clear.',
    borrow: 'You see the hand close round the money before it leaves yours.',
    easy: 'They give you a nod and go back to the bench.',
    vote: 'The money’s in your hand before anybody comes down the steps from court.',
    move: 'The second time through, your feet finish where they should.'
  }[offer.kind];
}
