import { PLUS } from '../rules/plus.js';
import { tourOf } from '../rules/table.js';
import { fill, N, num, obj, turn } from './people.js';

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
  'It’s twenty short. “That’s the insurance,” he says. You ask what it’s insured against. He thinks about it.',
  'The champion’s twenty isn’t there. “You’ll have it at Halloway,” he says. He writes it on his hand. It’s already got things on it.',
  '“I didn’t forget,” he says, before you’ve opened it. The champion’s cut is missing.',
  'He’s put an extra ticket in the envelope instead of the twenty. You turn it over. The back’s blank.',
  'The booker shuts the drawer on the champion’s twenty, just far enough to catch his sleeve.',
  '“Tomorrow,” he says, with your twenty still in the tin. There’s a line under it in his book.',
  'He puts one finger on the champion’s line of the pay sheet and folds the rest away.',
  '“I know,” he says, before you can mention the twenty.',
  'He feels in a pocket for the champion’s share. There’s a key in it, and nothing else.',
  'The line for the champion is still there. Somebody’s ruled through the amount.',
  'The envelope has a stamp on it. It doesn’t have the champion’s money in it.',
  '“Leave the twenty with me,” he says. You leave with the envelope.',
  'The booker turns the page past the champion’s cut before you’ve finished looking.',
  'He says the twenty will be with the next lot. He doesn’t say what lot.',
  'One corner of the envelope has come unstuck. The twenty hasn’t come out through there.',
  'He reaches for the tin to fetch your share, and then reaches past it.',
  'He’s written a date where the champion’s twenty should be. It’s today’s date.',
  'He clears his throat, leaves the twenty out, and calls the next name.',
  '“I’ve made a note of the twenty,” he says. The pencil’s behind his ear.',
  'The booker looks at the light envelope and asks if you’ve signed for it.',
  '“Next week for the belt money,” he says. He’s put the calendar away.',
  'You count the small notes again. There are still twenty dollars missing.',
  'The booker seals the tin with your twenty inside. There’s a strip of last week’s tape under this one.'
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
const RECOVERY = [
  {
    kept: [
      (p, b) => `He paid you ${amount(p)} for that belt this evening. You’ve still got it. He’s taken ${cash(b)} out of your envelope, and he’s not speaking. He’s just breathing.`,
      p => `He paid you ${amount(p)} for that belt this evening. You’ve still got it. There was nothing left in your envelope for him to take, and he’s not speaking. He’s just breathing.`
    ],
    lost: [
      (p, b) => `He paid you ${amount(p)} for a clean finish this evening, and you fought for it anyway. He’s taken ${cash(b)} out of your envelope, and he’s not speaking. He’s just breathing.`,
      p => `He paid you ${amount(p)} for a clean finish this evening, and you fought for it anyway. There was nothing left in your envelope for him to take, and he’s not speaking. He’s just breathing.`
    ]
  },
  [
    (p, b) => `The ${amount(p)} he gave you before the bell hasn’t been forgotten. He’s clawed ${cash(b)} straight back out of tonight’s pay.`,
    p => `The ${amount(p)} he gave you before the bell hasn’t been forgotten. He looked in the envelope for it, found nothing left to take, and shut the lid hard.`
  ],
  {
    kept: [
      (p, b) => `You kept the belt after taking his ${amount(p)}. He takes ${cash(b)} back off the pay sheet without looking up.`,
      p => `You kept the belt after taking his ${amount(p)}. By the time the fines were done there wasn’t a dollar left in the envelope to take.`
    ],
    lost: [
      (p, b) => `You took his ${amount(p)} and went into business for yourself anyway. He takes ${cash(b)} back off the pay sheet without looking up.`,
      p => `You took his ${amount(p)} and went into business for yourself anyway. By the time the fines were done there wasn’t a dollar left in the envelope to take.`
    ]
  },
  [
    (p, b) => `He puts a minus sign beside ${cash(b)} for the ${amount(p)} he handed over earlier. The pen goes through the paper.`,
    p => `He checks your envelope for the ${amount(p)} he paid earlier, finds it bare, and underlines your name twice.`
  ],
  [
    (p, b) => `The booker remembers every dollar of the ${amount(p)} from before the bell. ${cash(b)} stays in his tin.`,
    p => `The booker remembers every dollar of the ${amount(p)} from before the bell. Only the empty envelope stops him taking any back.`
  ],
  {
    kept: [
      (p, b) => `You walked out still champion after pocketing his ${amount(p)}. He docks ${cash(b)} before the envelope reaches your hand.`,
      p => `You walked out still champion after pocketing his ${amount(p)}. There’s nothing left in the envelope to dock, which only makes him quieter.`
    ],
    lost: [
      (p, b) => `You pocketed his ${amount(p)} and still kicked out against orders. He docks ${cash(b)} before the envelope reaches your hand.`,
      p => `You pocketed his ${amount(p)} and still kicked out against orders. There’s nothing left in the envelope to dock, which only makes him quieter.`
    ]
  }
];
export const beltDebtText = n => n ? `He owes you ${cash(n)}.` : '';
export function beltOfficeLabel(o) {
  return o.k === 'beltMoney'
    ? ['Ask him for it', `${beltDebtText(o.n)} ${o.p}% he pays. Lose ${B.askCost} Office if he doesn’t.`]
    : ['Keep the belt in your bag', `You’re booked to lose it, and he owes you ${cash(o.n)}`];
}
export function beltWageLines(S) {
  const w = S.pay;
  const pick = turn(RECOVERY, (S.plus?.belts?.you?.recovered || 1) - 1);
  const rec = Array.isArray(pick) ? pick : pick[S.champ === 'you' ? 'kept' : 'lost'];
  return [
    w.beltSettle && SETTLED[Number(w.beltAll)][Math.ceil(S.show / PLUS.clock.last) - 1],
    w.beltHeld && ENVELOPE[w.beltLine % ENVELOPE.length],
    w.beltPaid && (w.beltBack ? rec[0](w.beltPaid, w.beltBack) : rec[1](w.beltPaid)),
    w.beltLost && `The booker’s car isn’t there. Neither’s your ${amount(w.beltLost)}.`
  ].filter(Boolean);
}
const HOLD_OPEN = [
  ['It’s in the bag, under your boots, and the bag’s under your arm. The booker’s holding out a cloth, to give it a wipe before you go on. “Hand it over, then,” he says.'],
  ['You’ve left the boots on top of it again. The booker doesn’t fetch the cloth this time.', 'He’s seen this one.'],
  ['The zip’s half shut and the strap’s sticking out. The booker looks at the strap, then at the clock.'],
  ['You set the bag on the corner of his desk and keep one hand on the handle. He sighs before you’ve opened your mouth.'],
  ['The booker opens his drawer, sees it’s empty, and looks back at the bag under your arm.'],
  ['You haven’t taken the belt out since you got to the hall. The booker taps his watch and waits.'],
  ['The bag stays on your shoulder. The booker puts his pencil down and folds his hands.'],
  ['He asks if the belt’s in there. You tell him it’s right where it was last time.']
];
export const holdWords = q => turn(HOLD_OPEN, q.visit || 0);
export const holdLabel = q => [
  [`“When I’ve had my ${amount(q.n)}.”`, `${q.p}% he pays. Office down ${B.paidOffice} if he pays, ${B.seizedOffice} if he takes it.`, 'hold'],
  ['Give it to him', 'He’ll still owe you', 'give']
];
const ASK = {
  paid: [
    () => 'He takes it out of a tin with somebody else’s name on.',
    () => 'He finds it between two pages of his book.',
    () => 'He peels off what he owes and puts the rest away.',
    n => `He counts out ${cash(n)} from the float and shuts the lid before you can blink.`,
    n => `He reaches behind the calendar and comes back with ${cash(n)}.`,
    () => 'He pays up in creased fives and mutters about the light bill.',
    n => `He unlocks the bottom drawer, hands over ${cash(n)}, and ticks your name off.`,
    n => `He takes a rubber band off a thin roll and gives you the ${cash(n)}.`,
    n => `He pays the ${cash(n)} without looking up from the running order.`,
    n => `He empties a brown envelope onto the desk until it makes ${cash(n)}.`,
    n => `He slides ${cash(n)} across the wood as if it’s a favour.`,
    n => `He fishes ${cash(n)} out of his coat pocket and tells you not to spend it in the bar.`
  ],
  date: [
    '“Halloway,” he says. You ask him which year.',
    '“When we get to Halloway,” he says. He’s already looking at something else.',
    'He puts a finger on the last night. It’s all he does.',
    '“End of the tour,” he says, without turning round.',
    'He taps the closed cash box and tells you the bank shut early.',
    '“After the main event next week,” he says. He doesn’t write it down.',
    'He says the float’s short and asks if you’ve seen the weather.',
    '“Not tonight,” he says. He pulls the ledger closer to his chest.',
    'He says he’s waiting on the promoter’s cheque. You didn’t know there was one.',
    '“Soon as the gate settles,” he says. The hall’s already half full.',
    'He checks his pockets, finds a stub of pencil, and promises you the next hall.',
    '“You’re on the list,” he says. He doesn’t turn the page to show you.',
    'He tells you the takings are still at the door and shuts the conversation down.',
    '“Give it a couple of shows,” he says, and reaches for the telephone.',
    'He looks at the ceiling as if the money might be up there, then shakes his head.',
    '“When the tour wraps,” he says, and opens the door for you.'
  ]
};
const HOLD_PAID = [
  () => 'He looks at the bag. He looks at the clock. There’s a hall full of people out there who’ve paid to see a belt. He gets the tin out. He doesn’t count it twice.',
  n => `You keep hold of the zip until he’s counted ${cash(n)} onto the blotter.`,
  n => `He swears under his breath, unlocks the cash box, and slides ${cash(n)} across.`,
  n => `He checks the door, checks the crowd noise, and pays out the ${cash(n)} in crumpled notes.`,
  n => `The booker doesn’t argue for long. He lays ${cash(n)} beside the bag and waits for you to open it.`,
  n => `He mutters about the gate, pulls ${cash(n)} from his jacket, and tells you to get dressed.`,
  n => `He counts ${cash(n)} onto the desk with stiff fingers and points at the curtain.`,
  n => `The tin opens with a snap. He pushes ${cash(n)} towards you and looks straight through you.`
];
const HOLD_TAKEN = [
  who => (who === 'ox' ? '“Ox,” he says. He doesn’t raise his voice. Ox comes in and says sorry, and takes the bag.'
    : who ? `“${N(who)},” he says. ${N(who)} comes in and takes the bag.`
    : 'He leans over the desk and takes the bag himself.') + ' “We’re straight now, you and me,” says the booker. You aren’t.',
  who => `${who ? `${N(who)} steps in and takes the bag. The booker` : 'The booker takes the bag off the desk and'} draws a line through what he owed you.`,
  who => `${who ? `A nod brings ${obj(who)} through the door for the bag. The booker` : 'The booker lifts the bag by the strap and'} shuts his ledger on the debt.`,
  who => `${who ? `${N(who)} collects the bag without a word. The booker` : 'The booker pulls the bag across the desk and'} tells you the account’s closed.`,
  who => `${who ? `${N(who)} takes the handle out of your grip. Behind the desk, the booker` : 'The booker pries the handle loose himself and'} crosses your name off the sheet.`,
  who => `${who ? `${N(who)} carries the bag out. The booker` : 'The booker sets the bag behind his chair,'} folds the pay sheet and says nothing’s owing now.`,
  who => `${who ? `The booker waves ${obj(who)} in to fetch the bag, then` : 'The booker takes the bag back and'} tears up the slip with your balance on it.`,
  who => `${who ? `${N(who)} doesn’t wait to be asked twice for the bag. The booker` : 'The booker doesn’t argue; he takes the bag and'} puts his pen through the figure beside your name.`
];
export function holdResult(q) {
  const i = q.visit || 0;
  if (q.kind === 'beltMoney') return q.answer === 'paid' ? turn(ASK.paid, i)(q.n) : turn(ASK.date, i);
  return q.answer === 'paid' ? turn(HOLD_PAID, i)(q.n) : turn(HOLD_TAKEN, i)(q.who);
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
  return [i ? `“${N(k)}. A word.”` : `“Have you seen my belt, ${obj(k)}?”`, facts[q.facts[i]]];
}
export const beltMorning = q => q.who === 'car' ? 'It’s in the back of your car. The seat belt’s still on.' :
  fill('It’s on the bonnet of your car, in a carrier bag. {X} waves.', { X: q.who });
const DESK = [
  ['You put it down next to the bell. The man reads the front of it, and then the back. He gives you the room with the window.',
    n => `“We had one of you in last week,” he says. “He had a crown.” It’s ${amount(n)}.`],
  ['The woman behind the desk puts her knitting down. She says she’ll let you have the room at the end.',
    n => `He reads the whole thing before turning the tariff round and asking for ${amount(n)}.`],
  ['He’s seen it on television. He takes the key for the room over the office off its hook.',
    n => `He offers to polish it, and quotes ${amount(n)} for the room without the polish.`],
  ['The man slides the register away and puts a key down in its place.',
    n => `He asks if you’re going to wear it to breakfast, then writes ${cash(n)} on the card.`]
];
export const beltMotelText = (n, show) => {
  const [free, double] = DESK[tourOf(show) - 1];
  return n ? double(n) : free;
};
