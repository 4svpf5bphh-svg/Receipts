import { PLUS } from '../rules/plus.js';
import { SHOWS, tourOf } from '../rules/table.js';
import { fill, N, num } from './people.js';

const B = PLUS.belt;
const cash = n => '$' + n;
const amount = n => num(n) + ' dollars';
const CLUE = [
  ['Somebody’s left a playing card in your boot. It’s the four of clubs.', 'the card'],
  ['The bag smells of hair oil.', 'the smell'],
  ['Whoever it was has folded your towel.', 'the towel'],
  ['The zip’s been pulled clean off, and put in the side pocket so that you wouldn’t lose it.', 'the zip'],
  ['There’s an apple core in it.', 'the core'],
  ['They’ve left you a dollar.', 'the dollar']
];
const ENVELOPE = [
  'There’s no champion’s money in it. “It’s coming,” says the booker. He looks at the door, as if it might be coming through that.',
  '“That’s the insurance,” he says. You ask what it’s insured against. He thinks about it.',
  '“You’ll have it at Halloway,” he says. He writes it on his hand. It’s already got things on it.',
  '“I didn’t forget,” he says, before you’ve opened it.',
  'He’s put an extra ticket in the envelope. You turn it over. The back’s blank.',
  'The booker shuts the drawer just far enough to catch his sleeve.',
  '“Tomorrow,” he says. There’s a line under it in his book.',
  'He puts one finger on the pay sheet and folds the rest away.',
  '“I know,” he says. You haven’t said anything yet.',
  'He feels in a pocket. There’s a key in it, and nothing else.',
  'The line for the champion is still there. Somebody’s ruled through the amount.',
  'The envelope has a stamp on it. It doesn’t have the money in it.',
  '“Leave it with me,” he says. You leave with the envelope.',
  'The booker turns the page before you’ve finished looking.',
  'He says it’ll be with the next lot. He doesn’t say what lot.',
  'One corner of the envelope has come unstuck. It hasn’t come out through there.',
  'He reaches for the tin and then reaches past it.',
  'He’s written the date on it. It’s today’s date.',
  'He clears his throat and calls the next name.',
  '“I’ve made a note,” he says. The pencil’s behind his ear.',
  'The booker looks at the envelope and asks if you’ve signed for it.',
  '“Next week,” he says. He’s put the calendar away.',
  'You count the small notes again. There are still the same number.',
  'The booker seals the tin. There’s a strip of last week’s tape under this one.'
];
const SETTLED = [
  [
    'He gives you half, in ones, so that it looks like more.',
    'He puts half on the desk and keeps his hand over the rest.',
    'He counts half into your hand. You can see the other half in the tin.',
    'He’s put half in an envelope of its own.'
  ],
  [
    'He counts it out on the desk, twice. The second time’s for him.',
    'He’s got the whole lot ready. He wants you to check it with him.',
    'He empties the little tin and asks you to count it.',
    'You count it while he watches. It’s all there.'
  ]
];
export const beltDebtText = n => n ? `He owes you ${cash(n)}.` : '';
export function beltOfficeLabel(o) {
  return o.k === 'beltMoney'
    ? ['Ask him for it', `${beltDebtText(o.n)} ${o.p}% he pays. Lose ${B.askCost} Office if he doesn’t.`]
    : ['Keep the belt in your bag', `You’re booked to lose it, and he owes you ${cash(o.n)}`];
}
export function beltWageLines(S) {
  const w = S.pay;
  return [
    w.beltSettle && SETTLED[Number(w.beltAll)][Math.ceil(S.show / PLUS.clock.last) - 1],
    w.beltHeld && `${cash(w.beltHeld)} short. ${ENVELOPE[w.beltLine]}`,
    w.beltPaid && `He paid you ${amount(w.beltPaid)} for that belt this evening. He’s taken ${cash(w.beltBack)} out of your envelope, and he’s not speaking. He’s just breathing.`,
    w.beltLost && `The booker’s car isn’t there. Neither’s your ${amount(w.beltLost)}.`
  ].filter(Boolean);
}
export const holdWords = (q, show) => {
  if (!q.visit) return ['It’s in the bag, under your boots, and the bag’s under your arm. The booker’s holding out a cloth, to give it a wipe before you go on. “Hand it over, then,” he says.'];
  const line = `You’ve left the boots on top of it again. The booker taps the line for ${SHOWS[show - 1].date}.`;
  return q.visit === 1 ? [line, 'He’s seen this one.'] : [line];
};
export const holdLabel = q => [
  [`“When I’ve had my ${amount(q.n)}.”`, `${q.p}% he pays. Office down ${B.paidOffice} if he pays, ${B.seizedOffice} if he takes it.`, 'hold'],
  ['Give it to him', 'He’ll still owe you', 'give']
];
const ASK = {
  paid: ['He takes it out of a tin with somebody else’s name on.', 'He finds it between two pages of his book.', 'He peels off what he owes and puts the rest away.'],
  date: ['“Halloway,” he says. You ask him which year.', '“When we get to Halloway,” he says. He’s already looking at something else.', 'He puts a finger on the last night. It’s all he does.']
};
export function holdResult(q, show) {
  if (q.kind === 'beltMoney') return ASK[q.answer][q.visit] || (q.answer === 'paid'
    ? `He crosses off ${SHOWS[show - 1].date} and hands you ${cash(q.n)}.`
    : `He writes “Halloway” beside ${SHOWS[show - 1].date}.`);
  if (q.visit && q.answer === 'paid') return `You keep hold of the zip until he’s put ${cash(q.n)} on the card for ${SHOWS[show - 1].date}.`;
  if (q.answer === 'paid') return 'He looks at the bag. He looks at the clock. There’s a hall full of people out there who’ve paid to see a belt. He gets the tin out. He doesn’t count it twice.';
  const line = q.who === 'ox' ? '“Ox,” he says. He doesn’t raise his voice. Ox comes in and says sorry, and takes the bag.'
    : q.who ? `“${N(q.who)},” he says. ${N(q.who)} comes in and takes the bag.` : 'He leans over the desk and takes the bag himself.';
  return q.visit ? `${q.who ? N(q.who) : 'The booker'} takes the bag. He draws a line through what he owed you for ${SHOWS[show - 1].date}.`
    : line + ' “We’re straight now, you and me,” says the booker. You aren’t.';
}

const found = {
  liked: '{X}’s got it on. {He}’s got it on under {his} coat, and {he}’s been stood there for ten minutes waiting for you to ask.',
  cold: '{X} doesn’t say anything. {He} opens {his} own bag and looks at you while you take it out.',
  wrong: '“You think that it was me,” says {X}. It isn’t a question. {He} lets you look in {his} bag, and holds it open, so that everybody can see you doing it.',
  away: 'There’s nothing under the seats except a receipt for petrol.',
  car: 'It’s on the back seat, with the seat belt on. You did that. You remember now.',
  booker: 'He’s got the old one in a drawer. It’s for a different weight, and there’s a name on the back that nobody says. He makes you sign for it.',
  without: 'You hold both arms up, and there’s nothing in them. A man in the third row asks where it is. Then he tells everybody else.'
};
export function missingWords(q) {
  if (!q.last) return ['You open your bag to give it a polish. There’s a boot, and another boot, and a space the shape of a belt.', CLUE[q.clue][0]];
  if (q.answer === 'car') return [found.car, `You never do find out about ${CLUE[q.clue][1]}.`];
  if (q.answer === 'booker' || q.answer === 'without') return [found[q.answer]];
  if (!q.answer && q.last === 'car') return [found.away];
  return [fill(found[q.answer ? q.friendly ? 'liked' : 'cold' : 'wrong'], { X: q.last })];
}
export function missingLabel(q, k) {
  if (k === 'car') return ['Look in your car', 'You did pack in a hurry'];
  if (k === 'booker') return ['Tell the booker', `He’ll find one. Office down ${B.replaceOffice}`];
  if (k === 'without') return ['Go on without it', `Office down ${B.replaceOffice}, Over down ${B.noBeltOver}`];
  const i = q.pair.indexOf(k);
  const facts = { receipt: 'Has a receipt for you', dislikes: 'Doesn’t like you', belt: 'Wants the belt', line: `Number ${q.line[i]} in line`, here: 'In the building' };
  return [i ? `“${N(k)}. A word.”` : `“Have you seen my belt, ${N(k)}?”`, facts[q.facts[i]]];
}
export const beltMorning = q => q.who === 'car' ? 'It’s in the back of your car. The seat belt’s still on.' :
  fill('It’s on the bonnet of your car, in a carrier bag. {X} waves.', { X: q.who });
const DESK = [
  ['You put it down next to the bell. The man reads the front of it, and then the back. He gives you the room with the window.',
    '“We had one of you in last week,” he says. “He had a crown.”'],
  ['The woman behind the desk puts her knitting down. She says she’ll let you have the room at the end.',
    'He reads the whole thing before he turns the tariff round.'],
  ['He’s seen it on television. He takes the key for the room over the office off its hook.',
    'He offers to polish it. You ask how much for the room, without the polish.'],
  ['The man slides the register away and puts a key down in its place.',
    'He asks if you’re going to wear it to breakfast. Then he tells you what the room costs.']
];
export const beltMotelText = (n, show) => {
  const [free, double] = DESK[tourOf(show) - 1];
  return n ? `${double} It’s ${amount(n)}.` : free;
};
