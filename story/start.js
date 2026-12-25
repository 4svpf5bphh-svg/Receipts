// The six reasons to need the money, the towns, and what you came for.
import { N, obj } from './people.js';
import { BIG } from './company.js';

export const TOWNS = {
  fallow: { n: 'Fallow Cross', hall: 'The school gym', art: 'hall-gym', line: ['The ring only fits if you leave the wall bars open. Somebody’s nan has the front row.', 'There’s a sign up asking you to take your boots off for the gym floor.'] },
  calder: { n: 'Port Calder', hall: 'The fish market', art: 'hall-harbour', line: ['They’ve hosed the floor down twice. You’ll smell of it until Friday.', 'The dockers come straight from work. They bring the hooks in with them.'] },
  lakes: { n: 'The Lakes', hall: 'The old ballroom', art: 'hall-ballroom', line: ['It stands on wooden legs, over the ice. When the crowd stamps, the ice answers.', 'There’s still a mirror ball. Nobody has the key to get it down.'] },
  fork: { n: 'Dry Fork', hall: 'Pruitt’s barn', art: 'hall-barn', line: ['The cows have been moved out for the evening. They’re watching through the door.', 'Mrs Pruitt’s selling soup. The changing room’s a horse’s, and he’s still in it.'] },
  kettle: { n: 'Kettle Point', hall: 'The armoury', art: 'hall-armoury', line: ['Everybody has to sign in. Under Occupation, Colt has put “Yes”.', 'The echo comes back a second late. It sounds like a bigger crowd than it is.'] },
  halloway: { n: 'Halloway', hall: 'The Auditorium', art: 'hall-big', line: ['Two thousand seats, and somebody in all of them. The cage came on its own lorry.', 'Your name’s outside, in lights. One of the bulbs has gone, so it’s nearly your name.'] }
};
export const STYLE = {
  ground: { likes: 'They like proper wrestling here', word: 'Proper wrestling' },
  dirty: { likes: 'They like it dirty here', word: 'Dirty' },
  air: { likes: 'They like flyers here', word: 'High flying' },
  power: { likes: 'They like it big and heavy here', word: 'Power' },
  none: { likes: '', word: '' }
};
export const BURDENS = {
  family: ['Family', 'The bank wants the house', 'Frankie and Nell are at home. The bank letters are in the drawer with the string. Nell’s nine, and thinks that you win.', 'The man from the bank'],
  parents: ['Sick parents', 'The ward costs money', 'Your dad was a docker. He’s on a ward now, by the window. He asks if you won.', 'The ward sister'],
  ex: ['The ex', 'The solicitor wants his cut', 'There’s a court date, and two deputies who know what car you drive.', 'The two deputies'],
  pills: ['Pills', 'He keeps a book', 'Your shoulder’s been bad since August. There’s a man who helped you with it, and he wrote down how much.', 'The man in the alley'],
  drink: ['Drink', 'What you signed at the time', 'You don’t remember signing it. It’s your signature. You haven’t had one for eleven weeks.', 'The man from the finance company'],
  business: ['In love with the business', 'The ring school wants paying', 'You’d do it for nothing, and for two years you did. The school still wants its fees.', 'The man from the ring school']
};
export const aim = (a) => {
  const x = a.who && obj(a.who);
  return {
    hold: ['The Old Champion', 'Hold the belt for four nights this tour.'],
    belt: ['The Strap', 'Be champion for at least one night.'],
    draw: ['The Draw', 'Be in the main event three times this tour.'],
    stars: ['The Showman', 'Have two matches worth four stars or more.'],
    steal: ['The Outlaw', 'Win a match that you were booked to lose.'],
    receipt: ['The Receipt', a.who ? `Beat ${x}. It goes back a long way.` : 'Beat somebody who has it coming.'],
    maker: ['The Kingmaker', `See ${x} win the belt before the tour’s out.`],
    shepherd: ['The Shepherd', `Get ${x} to the end of the tour in one piece.`],
    stop: ['The Wall', `${N(a.who || 'chip')} must never be champion. Not for one night.`],
    company: ['The Company Man', 'Never go against the booker, and finish with 60 Office.'],
    money: ['The Way Out', 'Finish with $100, and owe nobody anything.'],
    scout: ['The Hopeful', `Have a match worth three and a half stars in front of ${BIG.short}’s scout.`]
  }[a.k];
};
// What that looks like from outside, when somebody else has noticed it.
export const aimSeen = (who, a) => {
  const x = N(who), y = a.who && obj(a.who);
  return {
    hold: `${x} means to keep that belt until spring`, belt: `${x} wants the belt, and would lie to get it`, draw: `${x} only cares about being on last`,
    stars: `${x} just wants the crowd on its feet`, steal: `${x} means to win one that’s been booked the other way`, receipt: `${x} is after ${y}. It goes back a long way`,
    maker: `${x} wants to see ${y} with the belt`, shepherd: `${x} is looking after ${y}, and thinks nobody has noticed`, stop: `${x} would do anything to keep the belt off ${y}`,
    company: `${x} does whatever the booker says`, money: `${x} is saving up to get out`, scout: `${x} is trying to get noticed by ${BIG.short}`
  }[a.k];
};
export const STATS = {
  over: ['Over', 'How much the crowd wants to see you. It gets you up the line, and better pay.'],
  office: ['Office', 'What the booker thinks of you. He chooses who gets a shot, and who’s meant to win.'],
  word: ['Word', 'What the boys think of you. It decides court, and who’ll do you a favour.'],
  body: ['Body', `What’s left of you. Under 22, nobody will let you in the ring, and a champion who misses a show loses the belt.`],
  burn: ['Burnout', 'How tired of all this you are. Over 65, you get careless and people get hurt.'],
  cash: ['Money', 'Boots, beds, and the people you owe.']
};
