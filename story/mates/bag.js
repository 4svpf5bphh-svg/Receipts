import { BAG } from '../../mates/plus.js';
import { name, pronoun } from './words.js';

export const bagHoldLabel = 'Keep it in your bag';
export const bagHoldHint = odds => `$${BAG.holding.cash}, or he doesn’t get a belt. About ${odds}%`;
export const holdLead = [
  'The booker’s got his hand out for the belt. You’ve got yours on the zip. “Thirty,” you say. He looks at you as if a chair had spoken.',
  '“I’ll have it now, so it’s ready,” says the booker. You tell him that it’s ready. You tell him that it’s in the bag, and that the bag’s thirty dollars.'
];
export const missingLead = [
  'You open your bag, and there’s a brick in it. It’s wrapped in your towel, and it weighs about the same. The note says “$20”, and where to leave it.',
  'The bag’s there. The belt isn’t. There’s a note, in capitals, with one of the letters backwards. It wants twenty dollars.'
];
export function missingBagLine(v) {
  return v.bagClue.repeated ? `On show ${v.show}, the belt’s gone again, and the note wants $${BAG.theft.cash}.`
    : missingLead[v.shelf || 0];
}
export const takeLead = [
  'You find out which car’s going to be last to leave.',
  'You’ve borrowed a coat with a big pocket.'
];

export function bagClawLine(v) {
  if (!v.bagClawed) return '';
  return [
    'He’s had the thirty dollars back. He took it out of your envelope, and he took the envelope.',
    'There’s a line on your pay that says “bag”. It says thirty.'
  ][v.shelf || 0];
}

export function bagAttempt(v) {
  const attempt = v.bagAttempt;
  if (!attempt) return '';
  const shelf = v.shelf || 0;
  if (attempt.k === 'cancel') return 'You didn’t go through with it. You can still have a go another night.';
  if (attempt.k === 'empty') return ['You got the bag open. Somebody had been there before you.', 'There was a space in it, the right shape. You’re not the only one.'][shelf];
  const t = name(v, attempt.who);
  return [`It’s under your spare wheel. ${t} hasn’t looked yet.`, `It’s in your bed, at the bottom. It’s cold. ${t}’s going to open that bag any minute.`][shelf];
}

export function bagNews(v) {
  const i = v.shelf || 0;
  const lines = [];
  if (v.bagHoldNews) lines.push((v.bagHoldNews.paid ? [
    'He gets it out of three different pockets. “I hope that it chokes you,” he says, and shakes your hand.',
    'He counts it onto the bag. Then he wants to know if you’ve got a bag for the bag.'
  ] : [
    'He gives a whistle. Two men come in and take the bag, and then they come back and take the chair.',
    '“That’s a pity,” he says. He takes the bag off you by the other handle. You find out that he’s much stronger than he looks.'
  ])[i]);
  const result = v.bagResult;
  if (!result) return lines;
  const x = result.on && name(v, result.on);
  const pr = result.on && pronoun(v, result.on);
  const t = result.who && name(v, result.who);
  if (result.repeated) {
    const fact = result.k === 'paid' ? 'you paid and got the belt back'
      : result.k === 'right' ? `${x} returned the belt`
      : result.k === 'wrong' ? `you asked ${x}, and the booker found the belt` : 'the booker found the belt';
    return [...lines, `On show ${v.show}, ${fact}.`];
  }
  switch (result.k) {
    case 'paid':
      lines.push([
        'You leave it under a bin. You go round the block. The money’s gone, and there’s the belt, and it’s been polished.',
        'It’s on the roof of your car when you get back. So is your brick.'
      ][i]);
      break;
    case 'right':
      lines.push([
        `${x} looks at you for a long time. Then ${pr.he} undoes ${pr.his} coat.`,
        `“I was minding it,” says ${x}. ${pr.He} gives you the belt, and then ${pr.he} gives you twenty dollars, for the minding.`
      ][result.amount < BAG.theft.cash ? 0 : i]);
      break;
    case 'wrong':
      lines.push([
        `${x} turns ${pr.his} bag out on the floor, sock by sock, and makes you wait till the end.`,
        `“No,” says ${x}. That’s all. ${pr.He} says it as though ${pr.he}’s putting it somewhere safe.`
      ][i]);
      break;
    case 'booker':
      lines.push([
        '“I’ve got a man for that,” says the booker. An hour later it’s on his desk. He doesn’t say where it was, and he doesn’t say that it’s all right.',
        'He finds it before you’ve finished telling him. He’s been doing this for a long time.'
      ][i]);
      break;
    case 'thief':
      lines.push(result.outcome === 'paid' ? `They paid. It’s $${result.amount}.`
        : result.outcome === 'right' ? `${t} knew that it was you.`
        : `The booker found it. ${t} still doesn’t know.`);
      break;
    case 'accused': lines.push(`${t} asked if you took the belt.`); break;
  }
  return lines;
}

export function bagReport(v) {
  return (v.end?.bags || []).map(({ show, victim, thief, outcome, answer }) => {
    const x = name(v, victim);
    const t = name(v, thief);
    const { He } = pronoun(v, victim, true);
    const line = outcome === 'paid' ? `${He} paid.` : outcome === 'right' ? `${He} worked it out.`
      : outcome === 'wrong' ? `${He} asked ${name(v, answer)}. It wasn’t ${name(v, answer)}.`
      : `${He} told the booker.`;
    return `Show ${show}. ${t} had the belt out of ${x}’s bag. ${line}`;
  });
}
