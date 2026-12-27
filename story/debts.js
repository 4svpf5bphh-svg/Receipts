// The six reasons: what each one costs, what it does for you, and what happens when you can't pay.
// Pills, drink and anybody dying are written straight.
import { has, lost, total } from '../rules/debts.js';
import { SHOWS } from '../rules/table.js';
import { visitor } from '../rules/missed.js';
import { cap, fill, N, turn, WHO } from './people.js';
import { rumourText } from './talk.js';

// Before you choose. [how much, what's good about it, what they'll do]
const PLAN = {
  pills: ['The most of anybody', 'You can wrestle hurt, and you won’t feel it until afterwards', 'you’ll get the hammer, and miss a show'],
  ex: ['One court date, all due at once', 'You start each tour with a solicitor’s card', 'they’ll take half of every wage'],
  family: ['A bit at a time', 'You ring home every night, and it brings your burnout down', 'they’ll leave'],
  drink: ['A bit at a time', 'You wake up with a clear head, and your body heals faster', 'you’ll be drinking again'],
  parents: ['A bit at a time, three times a tour', 'The crowd likes you more after every match', 'your dad will die'],
  business: ['The least of anybody', 'The ring school lets you train free between tours', 'the school will tell everybody why']
};
export const PLAN_TOP = 'You’ll owe this much by the end of the winter. If you can’t pay, you get one warning, and then it happens.';
export const plan = (k) => [PLAN[k][0] + '.', PLAN[k][1] + '.', `If you can’t pay, ${PLAN[k][2]}.`];
export const perk = (S) => (S.people.you.terms ? [PLAN[S.burden][1] + '.', lost(S, 'you', S.burden) ? '' : `${S.people.you.terms.warned ? 'You’ve had your warning' : 'You’ll get one warning'}. If you still can’t pay, ${PLAN[S.burden][2]}.`] : []);

// Only one of them has a hammer. [where they find you, where you hear the worst of it]
const PLACE = { pills: ['collector', 'collector'], family: ['town', 'phonebox'], parents: ['phonebox', 'hospital'], ex: ['stagedoor', 'office'], drink: ['stagedoor', 'bar'], business: ['corridor', 'phonebox'], booker: ['office'], bar: ['bar'], bail: ['police'], ditch: ['breakdown'], doctor: ['hospital'] };
export const billPlace = (S, who, what) => PLACE[who === 'burden' ? S.burden : who]?.[what ? 1 : 0] || 'collector';

// The last thing on the list, when you're short.
const NEXT = {
  pills: 'It’s the hammer. You’ll miss the next show', family: 'You’ve had your warning. They’ll go', parents: 'You’ve had your warning. They can’t keep him', ex: 'You’ve had your warning. They’ll take half of every wage',
  drink: 'You’ve had your warning. You’ll be working for him', business: 'You’ve had your warning. He’ll tell everybody'
};
export const cannot = (S, o) => (o.real === 2 ? NEXT[S.burden] + (S.burden === 'pills' && S.champ === 'you' && !SHOWS[S.show - 1].big ? ', and lose the belt' : '') : o.real === 1 ? 'You’ll get one warning, and it’ll go up' : 'They won’t like it');
const WARN = {
  pills: ['He doesn’t shout. He takes a hammer out of the car, and puts it on the roof. “Two shows,” he says. He leaves it there while you both look at it.', 'That was the warning.'],
  family: ['“I’ve told the bank two shows,” says Frankie, on the phone. “I’ve told my sister as well. She’s got a spare room.” You can hear Nell, asking if it’s you.', 'That was the warning.'],
  parents: ['They’ve moved your dad out into the corridor. There’s a draught. The ward sister can keep him there for two shows. She says that she’s sorry, and she is.', 'That was the warning.'],
  ex: ['The short deputy reads you the paper, out loud. It takes a while. “Two shows,” says the tall one. “Then we go and see your booker. It’ll come out of your wage.”', 'That was the warning.'],
  drink: ['“You could always work it off,” he says. “I’ve got a bar. You’d only be pouring.” He gives you two shows to find the money. You think about the other thing all night.', 'That was the warning.'],
  business: ['Your photograph’s off the wall. It’s on the front seat of his car, and he’s done the belt up round it. “Two shows,” he says.', 'That was the warning.']
};
const LOST = {
  pills: ['There are two of them tonight. One of them holds your coat. The other one’s got the hammer. It’s your left knee, and then it’s your right.', 'You won’t be at the next show. You still owe him half of it.'],
  family: ['Frankie’s sister picks up the phone. “They’re asleep,” she says. It’s half past six. The bank’s got the house now. Nell did you a drawing before they left. It’s the three of you.', 'You won’t be paying the bank again. There’s nobody to ring.'],
  parents: ['Your dad died at ten past four. The ward sister rings you herself. He’d asked her if you won. She told him that you did.', 'You won’t be paying the ward again.'],
  ex: ['The two deputies have been to see the booker. Half of your wage goes to the solicitor now, before you see it. “It’s only until New Year,” says the tall one.', 'There won’t be any more court dates.'],
  drink: ['You stand behind his bar, to work it off. You last until eleven o’clock. You don’t remember the rest. You’d been counting the weeks.', 'You’ll be late for the next show. The boys can tell, and so can the booker.'],
  business: ['He has taken your name off the board at the school, and he’s rung the booker to say why. “You said that you’d do it for nothing,” he says. “I never did.”', 'He won’t be asking again. Everybody knows.']
};
export function threatSays(S, s) {
  const [t, after] = (s.what === 'warn' ? WARN : LOST)[S.burden];
  if (S.show === SHOWS.length && s.what === 'lost' && S.burden === 'pills') return [t, 'You still owe him half of it.'];
  return [t, s.big && s.what === 'lost' && S.burden === 'pills' ? 'The break won’t be long enough. You’ll miss the first show of the next tour. You still owe him half of it.' : after];
}
export const FUNERAL = {
  h: 'It’s on the same night as the show', t: 'They’ve asked you to help carry him. It’s at two o’clock, and it’s four hours each way.',
  go: ['Go to the funeral', 'You’ll miss the show'], stay: ['Go to the show', 'You’ll have that to carry instead. A lot of burnout']
};
export const funeralSays = (k) => (k === 'go' ? ['You ring the booker. He doesn’t ask how long you’ll be. “Take your time,” he says. You’ve never heard him say that before.'] : ['You ring your aunt, and tell her. She says that he’d have understood. You both know what he was like, so neither of you says anything for a bit.']);

// Nights that you miss. Why, and what you can do with it.
export const AWAY = {
  school: ['The school hall', 'Nell finds your face in the third row. She gets every word right.', 'town'],
  police: ['The police station', 'By the time they let you ring the hall, the caretaker has locked up.', 'police'],
  knees: ['You can’t stand up', 'You’re in a bed with a rail on it, and both your knees are strapped. The man in the alley knows which ward you’re on.', 'hospital'],
  funeral: ['You carry him', 'There are six of you, and you’re the tallest, so you get the weight. The other five worked with him. They all talk about a crane.', 'town']
};
export const missedLabel = (S, k) => {
  const x = visitor(S, 'you'), away = S.people.you.away === 'funeral';
  return { who: [`${N(x)}’s here`, away ? `${cap(WHO[x].he)} drove all night. Find out what you’ve missed` : 'Find out what you’ve missed'], ring: ['Ring the booker', 'He’ll think more of you for it'], rest: [away ? 'Stay a bit longer' : 'Go back to sleep', 'Good for your body, and your burnout'] }[k];
};
export function missedSays(S, s) {
  const t = s.k === 'who' && rumourText(S, s.who, s.rumour);
  if (s.k === 'who') return [t ? fill('“You haven’t missed much,” says {X}. “Well. ', { X: s.who }) + t + '.”' : `${N(s.who)} sits with you, and doesn’t say very much. It helps.`];
  if (s.k === 'ring') return [turn(['“You’re paying for this call, are you?” says the booker. He stays on for ten minutes.', 'The booker reads you the whole card. He asks what you’d have done. Nobody’s ever asked you that.'], s.r)];
  return [s.away === 'funeral' ? 'Everybody goes. You stay until the man with the spade has finished, and you help him with the boards.' : 'You sleep, and nobody hits you.'];
}
// Where it shows, on an ordinary night.
export const bedside = (S) => (has(S, 'you', 'family') ? 'You ring home before you turn in. Nell wants to know who won.' : lost(S, 'you', 'family') ? 'You’ve still got the coins for the phone in your coat.' : has(S, 'you', 'drink') ? 'You’ll wake up with a clear head.' : lost(S, 'you', 'drink') ? 'You’re drinking again. You’ll feel it in the morning.' : '');
export const outside = (S) => (has(S, 'you', 'parents') ? 'People wait by your car, to ask after your dad.' : '');
export const GONE = {
  family: ['There are somebody else’s curtains up at the house. You drive past twice. The second time, you don’t slow down.', 'Nell has sent you a card with a horse on it. The address is in Frankie’s writing. There isn’t a telephone number.'],
  parents: ['You go to the ward anyway, to thank them. There’s a man in the bed by the window. He asks if you’re the wrestler.', 'There’s a stone now. It’s got his name on it, and two dates, and “Docker”.'],
  ex: ['Half of what you’ve earned has gone to the solicitor. He’s sent you a calendar.', 'It’s half of every wage until New Year. You’ve worked out what that is in headlocks.'],
  drink: ['You’ve got a room over the bar. You can hear them putting the glasses away. You listen until they’ve finished.', 'You sit in the car outside a church hall. They’re putting the chairs out. You watch until the door shuts.'],
  business: ['There’s a new photograph on the wall at the school. It’s somebody who pays.', 'The girl who used to train under your photograph has written to you. She’d like to know what you did.']
};
export const goneFrom = (k) => ({ home: 'There’s nobody there', school: 'They won’t have you back' }[k]);
