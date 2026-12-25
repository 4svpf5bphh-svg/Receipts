// What everybody came for, who is waiting for the money, and how you're doing.
import { NAMED, T } from '../rules/table.js';
import { champion, crowned, topBilling } from '../rules/endings.js';
import { isSpring, the } from './calendar.js';
import { springBurdens } from './spring.js';
import { N, cap, he, him, his, num } from './people.js';

export const aimNames = { climber: 'The Belt', outlaw: 'The Outlaw', receipt: 'The Receipt', kingmaker: 'The Kingmaker', shepherd: 'The Shepherd', lastrun: 'The Last Run', draw: 'The Draw', company: 'The Company Man' };
export const aimName = (p) => aimNames[p.aim] + (p.pick ? ' (' + N(p.pick) + ')' : '');
// What it says on the letter, before you've picked it.
export const aimPitch = (a) =>
  ({
    climber: 'You want the belt. You’ve wanted it since you were nine.',
    outlaw: 'You’re tired of losing when you’re told to.',
    receipt: N(a.pick) + ' did something to you in October. You’ve kept the receipt.',
    kingmaker: N(a.pick) + ' ought to be the champion. Nobody else can see it.',
    shepherd: N(a.pick) + ' isn’t going to get through this winter without some help.',
    lastrun: 'You’ve got one good match left in you. You’d like to have it.',
    draw: 'You want to be the name that people come to see.',
    company: 'You learned to do this here. You’d like there to be a here.'
  })[a.aim];
const targets = {
  climber: () => 'Win a match with the belt on it, from ' + the(T.climb) + ' on. Or drive off with it in the car.',
  outlaw: () => 'Win ' + num(T.outlaw) + ' matches that you were booked to lose.',
  receipt: (x) => 'Any one of these. Take ' + him(x) + ' to court and have ' + him(x) + ' found guilty. Have the owner catch ' + him(x) + ' with ' + his(x) + ' case packed. Leave ' + him(x) + ' at a garage. Or see ' + him(x) + ' lose Loser Leaves Town, with your vote.',
  kingmaker: (x) => cap(he(x)) + ' has to win a match with the belt on it, from ' + the(T.crown) + ' on, and you need a hand in it. Lose to ' + him(x) + ', count it, or do a deal with ' + him(x) + ' that day.',
  shepherd: (x) => 'Give ' + him(x) + ' $' + T.fund + ' before the end, and see that ' + he(x) + '’s still in work on New Year’s Night, and owes nobody anything.',
  lastrun: () => 'Be on top of a big night. Both of you go big, both of you land it, and it ends as booked with nobody leaning on anybody.',
  draw: () => 'Finish with ' + T.draw + ' Over or more, and no more than one person ahead of you.',
  company: () => 'Look after the tin or the truck ' + num(T.loyal) + ' times and hand it back as you found it. Don’t sign. Don’t leave. The company has to live.'
};
export const target = (p) => targets[p.aim](p.pick);
export function progress(pg) {
  const p = pg.me,
    x = N(p.pick),
    S = { nights: pg.nights, seats: pg.seats };
  const over = pg.seats.find((q) => q.id === 'you').over;
  return {
    climber: champion(S, p) ? 'Done. You were the champion when it mattered.' : pg.belt === 'you' ? 'You’ve got it. Now win with it on, from ' + the(T.climb) + ' on.' : pg.belt ? N(pg.belt) + ' has got it.' : 'Nobody has got it.',
    outlaw: p.robs >= T.outlaw ? 'Done. You’ve stolen ' + num(p.robs) + '.' : p.robs ? cap(num(p.robs)) + ' stolen. ' + cap(num(T.outlaw - p.robs)) + ' to go.' : 'None stolen yet.',
    receipt: p.caughtFor.includes(p.pick) ? 'Done. ' + x + ' was caught.' : 'Not yet.',
    kingmaker: crowned(S, p) ? 'Done. ' + x + ' had the belt, and you helped.' : pg.belt === p.pick ? x + ' has got it now. It has to be won in a match, with your help.' : 'Not yet.',
    shepherd: p.gave >= T.fund ? 'You’ve given ' + x + ' enough. Now see that ' + he(p.pick) + '’s still in work, and owes nobody.' : 'You’ve given ' + x + ' $' + p.gave + ' so far.',
    lastrun: p.great ? 'Done. You had it.' : 'Not yet.',
    draw: 'You’re on ' + over + '. ' + (topBilling({ seats: pg.seats, gone: pg.gone }, { over }) ? 'That’s enough, if it lasts.' : 'You need ' + T.draw + '.'),
    company: num(p.clean)[0].toUpperCase() + num(p.clean).slice(1) + ' of ' + num(T.loyal) + ' so far.' + (p.signed ? ' But you’ve signed.' : '')
  }[p.aim];
}
export const named = (aim) => NAMED.includes(aim);

// Who is waiting, what they said when you left, and what they say on the three nights when they want paying.
export const burdens = {
  family: ['Family', 'The bank', 'Frankie and Nell. The bank letters are in your bag.', '“Two men here,” says Frankie. “One has a new lock with him. It’s still in the box.”', 'Nell’s allowed to stay up until nine. You hear her being told that it’s nine.', '“I heard your car,” says Frankie. “I keep doing that.”'],
  parents: ['Sick parents', 'The ward', 'Your dad was a docker. He still asks if you won.', '“The van’s here,” says the ward sister. “He has got his coat on already.”', 'Your dad says that he’s getting up tomorrow. The ward sister takes the phone back.', 'The ward sister puts the receiver on the pillow. You tell him the whole match.'],
  ex: ['The ex', 'The solicitor', 'A court date in December. She’s changed the locks. Everything you own is in your case.', 'Two deputies are standing between you and the ring. Your old name’s on the paper. You’d forgotten how it looked.', 'The tall deputy takes his hat off to talk to you. The folded paper’s inside it.', '“I can come back at midnight.” He gets his flask out, and sits down.'],
  pills: ['Pills', 'The man in the alley', 'Your shoulder has been bad since August. He keeps a book.', 'He has got his good coat on. His friend has brought a hammer.', 'He asks after the shoulder. You tell him about the money.', 'He has written the date at the top of a clean page. The rest is for you.'],
  drink: ['Drink', 'The man you borrowed from', 'You arrived sober. He lent you the money to get here.', 'He’s waiting by the fire door. You can see your signature through the paper.', '“Come in here,” he says. He shuts the door. You stand by it.', 'He says that you can ring somebody, if you like. He gives you the coins.'],
  business: ['The business', 'The ring school', 'You’d do this for nothing. Everybody knows that you would.', 'The man from the school unfolds his table. “I hear that you’re going to be on the television.” He hasn’t looked up yet.', 'There’s a photograph of you in the hall at the school. You’re still paying for that year.', 'The man from the school has got two lists. You’re on both.']
};
export const owedTo = (burden) => burdens[burden][1];
export function dueLine(day, burden) {
  const i = Object.keys(T.due).indexOf(String(day)) + 1;
  return isSpring() ? springBurdens[burden][i] : burdens[burden][i + 2];
}
export const nextDue = (pg) => {
  const day = Object.keys(T.due).map(Number).find((d) => d > pg.day || (d === pg.day && !pg.log.some((e) => e.day === d && ['paid', 'door'].includes(e.k))));
  return day ? { day, n: T.due[day] + pg.me.arrears } : pg.me.arrears ? { day: null, n: pg.me.arrears } : null;
};
export const results = { major: 'Major victory', victory: 'Victory', minor: 'Minor victory', defeat: 'Defeat' };
export const levels = {
  major: 'You’re still standing, you owe nobody, and you got what you came for.',
  victory: 'You’re still standing, and you owe nobody. You didn’t get what you came for.',
  minor: 'You got what you wanted. It cost you the rest.',
  defeat: 'None of it.'
};
