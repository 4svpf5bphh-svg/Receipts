import { fillX } from './crossings.js';
import { lessonLine, moveTitle } from './moves.js';
import { ASKS, YES } from './offer-lines.js';
import { claim, name } from './words.js';

export const offerLine = (v, offer) => ASKS[offer.who][offer.kind][v.shelf || 0];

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
  if (fact) return `${name(v, offer.who)} tells you ${claim(v, fact)}.`;
  if (answer !== 'no' && offer.kind === 'move') return lessonLine(offer.move);
  const lines = answer === 'no' ? YES.no : YES;
  return fillX(lines[offer.kind][v.shelf || 0], v, offer.who);
}
