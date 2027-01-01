import { SHOWS } from '../rules/table.js';
import { billWho } from './after.js';
import { fill, obj } from './people.js';

const OFFERS = [
  'There’s a man on the telephone with a car showroom. He’s got a ring, a tent and a heater, and he’s had two cancellations. “Three o’clock,” he says. “It’s only an hour the other way.”',
  'It’s a school. They’ve raised the money for a new boiler, and this is how they’d like to spend some of it.',
  'It’s the fair, at Dunmore. You’d be on between the sheep and the raffle.',
  'It’s a supermarket, and it’s their birthday. There’s a cake the size of a ring, and a ring that’s a bit smaller.'
];
export function afternoonWords(S, q) {
  const b = q.bill, wage = '$' + q.wage;
  const who = b && (billWho(S, b)?.replace(/^The /, 'the ') || obj(b.who));
  return [OFFERS[q.tour - 1],
    b && `${q.withBelt ? '' : `It’s ${wage}. `}You owe ${who} $${b.n} by ${SHOWS[b.due - 1]?.date || 'the next show'}. You weren’t going to do the sum, but there it is.`,
    q.withBelt && `“You’ll bring the belt,” he says. It’s ${wage} if you bring the belt.`
  ].filter(Boolean);
}
export function afternoonLabel(p, q, k, forecast) {
  if (k === 'no') return ['Say no', 'He’s got a list'];
  const body = `Body ${p.body} to ${forecast.body}.${forecast.doctor ? ' You’ll have to see the doctor.' : ''}`;
  return k === 'proper' ? ['Give them a proper match', `$${q.wage}. You’ll feel it tonight, and you’ll be late. ${body}`]
    : ['Get through it', `$${q.wage}. You’ll be late, and people talk. ${body}`];
}
const PROPER = [
  'There are sixty people in coats. By the end, a few of them have stood up. {X} says that it was the best match of the week, and there’s nobody there to tell.',
  'The school bell goes off in the middle of it. Nobody leaves. {X}’s still talking about the last fall when you get to the car.',
  'The people waiting for the raffle put their tickets down. {X} stays to shake hands at the rail.',
  'Somebody stops cutting the cake to see the finish. {X} says you ought to do this again.'
];
const THROUGH = [
  'You do the four things that everybody knows. A small boy asks his dad if it’s finished. You’re both in the car by four.',
  'You’re done before they’ve brought the trestles out. A teacher gives you the envelope at the door.',
  'You go down before they start calling the numbers. You can hear the first one from the car.',
  'You leave while the cake’s still in one piece. Somebody asks if there’s another match.'
];
const NO = ['“Suit yourself,” he says. You can hear him cross something out.', 'He asks if you know anybody who would. You give him a minute to find his pencil.', 'He says he’s got another name, and puts the telephone down.', 'He says he’ll go to the next one on the list. You hear the page turn.'];
const WAY = [
  'You get there with your boots still on.',
  'You put your boots down under the bench beside somebody who’s already dressed.',
  'The hall’s in the shade and the car isn’t. You go straight in.',
  'There’s somebody selling programmes by the time you get to the door.'
];
const CAR = [
  'The car stops at a crossroads. It isn’t at a red light. By the time that it’s thought about it, they’re letting people in.',
  'You have to put water in it twice. By the time you arrive, the first people are inside.',
  'You put the bonnet up and wait for it to cool. They’re taking tickets when you get there.',
  'The car won’t start outside the supermarket. Somebody with a slice of cake gives you a push.'
];
export function afternoonAfter(q) {
  const i = q.tour - 1;
  if (q.answer === 'no') return [NO[i]];
  return [fill((q.answer === 'proper' ? PROPER : THROUGH)[i], { X: q.who }), (q.trouble ? CAR : WAY)[i]];
}
