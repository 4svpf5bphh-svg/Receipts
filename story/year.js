import { SCOUT, scores, SHOWS } from '../rules/table.js';
import { notes, order } from '../rules/year.js';
import { BIG } from './company.js';
import { N, obj, poss, cap } from './people.js';
import { starText } from './after.js';

export const YEAR_LEVEL = {
  major: ['Major victory', 'You won the year and got what you came for.'],
  victory: ['Victory', 'You won the year. Your own aim got away.'],
  minor: ['Minor victory', 'You got what you came for. Somebody else won the year.'],
  none: ['No victory', 'Somebody else won the year. You missed your own aim too.']
};
export const MIDNIGHT = 'The timekeeper holds the hammer out to the boy who’s been sitting beside him all night. “Twelve,” he says. “Take your time.”';
export const holder = S => S.champ === 'you' ? 'You’ve got the belt' : S.champ ? N(S.champ) + ' has the belt' : 'The belt’s vacant';
export function verdict(S) {
  const table = scores(S), [x, y] = order(S), tied = table[x].nights === table[y].nights;
  return (x === 'you' ? 'You won the year.' : x === 'apollo' ? 'Apollo won the year from three hundred miles away.' : N(x) + ' won the year.') +
    (tied ? x === S.champ ? ' Level on nights. The belt at midnight settles it.' : ' Level on nights. Of those tied, ' + (x === 'you' ? 'you were' : obj(x) + ' was') + ' the last to hold it.' : '');
}

export const notebook = `${BIG.short}’s notebook`;
export function lines(S) {
  const p = S.people.you, { tests, count, stars, pills, hurt } = notes(S, 'you');
  const health = [hurt && 'A lasting injury', pills && 'On the pills'].filter(Boolean).join('. ');
  const dates = SHOWS.filter((s, i) => s.scout && i + 1 >= S.show && !S.results.some(r => r.show === i + 1)).map(s => s.date);
  const text = [
    `Over ${p.over}. He wants ${SCOUT.over}. A good match helps.`,
    `Best he saw ${stars ? starText(stars) : 'so far, none'}. He wants ${starText(SCOUT.stars)}.${dates.length ? ' He’s in on ' + dates.join(' and ') + '.' : ''}`,
    tests[2] ? 'You’ve done as you were told since the first night of autumn.' : S.results.some(r => r.show >= SCOUT.from) ? 'You’ve crossed the booker this autumn. He wants somebody who does as they’re told.' : 'He starts watching on the first night of autumn. He wants somebody who does as they’re told.',
    tests[3] ? 'No lasting injury, and off the pills.' : health + '. He wants somebody who’d pass the doctor.'
  ];
  return { h: `${count} out of four`, text: text.map((t, i) => (tests[i] ? 'Yes. ' : 'No. ') + t) };
}
export const terms = 'Three will do. There’s one contract. Somebody with more ticks gets it first.';
export function offerLine(S) {
  const x = S.year.offer;
  if (x === 'you') return 'He lays the contract on the closed lid of the piano. He’s brought a pen. He asks to borrow yours.';
  if (!x) return 'He puts the cap on his pen. The contract goes back in his case without a name on it.';
  return `${N(x)} got ${notes(S, x).count} out of four. The man walks past you and puts the contract in front of ${obj(x)}.`;
}
export const CHOICE = {
  sign: ['You sign', 'The first date is a Tuesday. You look for the name of the town on the map in the car. You have to turn the page.'],
  stay: ['You stay', 'You hand him his paper back. Downstairs the booker is taking the chairs down. “Tuesday?” he says. You take the other end.']
};
export function account(e) {
  const x = N(e.by);
  if (e.k === 'fib' && e.about) {
    const topic = { shoot: 'the finish', straight: 'the finish', agenda: 'what they wanted', bent: 'Teddy', buried: 'the booker', dig: 'the booker' };
    return `${SHOWS[e.show - 1].date}. ${cap(poss(e.by))} story about ${obj(e.about)} and ${topic[e.what]} was a lie.`;
  }
  const what = {
    fib: 'told you a lie', lied: 'promised to lie down and didn’t', stay: 'kept the promise to stay down',
    lie: 'lay down for you as promised', broke: 'promised to stay down and fought you instead',
    keptWord: 'gave you the title match you were promised', caller: 'turned up in your corner',
    absent: 'said you’d have help and never came', buried: 'ran you down to the booker',
    stoodBy: 'kept the deal till the first cover', doubleCross: 'broke the deal at Kettle Point',
    clean: 'kept it clean as agreed', brokePlan: 'broke the plan halfway through'
  };
  return `${SHOWS[e.show - 1].date}. ${x} ${what[e.k]}.`;
}
export const last = 'The ring’s down. The caretaker turns the key twice. From the other side of the door you can still hear the clock.';
