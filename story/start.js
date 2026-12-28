// The six reasons to need the money, the towns, and what you came for.
import { cap, N, num, obj } from './people.js';
import { BIG } from './company.js';
import { burnout, HALF, SHOWS } from '../rules/table.js';
import { COUNT, got, refusals } from '../rules/agendas.js';

export const TOWNS = {
  fallow: { n: 'Fallow Cross', hall: 'The school gym', art: 'hall-gym', line: ['The ring only fits if you leave the wall bars open. Somebody’s nan has the front row.', 'There’s a sign up asking you to take your boots off for the gym floor.'], spring: ['Everything’s wet, and the gym smells of boots. It always did.', 'There’s a daffodil in a milk bottle on the timekeeper’s table. Nobody has said who it’s for.'] },
  calder: { n: 'Port Calder', hall: 'The fish market', art: 'hall-harbour', line: ['They’ve hosed the floor down twice. You’ll smell of it until Friday.', 'The dockers come straight from work. They bring the hooks in with them.'], spring: ['The boats are back out. The floor’s been hosed down three times, and it hasn’t helped.', 'It’s light until six now. The dockers look surprised to see each other.'] },
  lakes: { n: 'The Lakes', hall: 'The old ballroom', art: 'hall-ballroom', line: ['It stands on wooden legs, over the ice. When the crowd stamps, the ice answers.', 'There’s still a mirror ball. Nobody has the key to get it down.'], spring: ['The lake’s gone down, and left the ballroom standing in the mud. When the crowd stamps, something underneath says “glup”.', 'The ice took some of the steps with it when it went. Mind the third one. There isn’t a third one.'] },
  fork: { n: 'Dry Fork', hall: 'Pruitt’s barn', art: 'hall-barn', line: ['The cows have been moved out for the evening. They’re watching through the door.', 'Mrs Pruitt’s selling soup. The changing room’s a horse’s, and he’s still in it.'], spring: ['It’s lambing. If anybody comes through the curtain with a bucket, let them past.', 'The road in is mud. Mrs Pruitt’s put down a door for people to walk on.'] },
  kettle: { n: 'Kettle Point', hall: 'The armoury', art: 'hall-armoury', line: ['Everybody has to sign in. Under Occupation, Colt has put “Yes”.', 'The echo comes back a second late. It sounds like a bigger crowd than it is.'], spring: ['The heating’s been turned off for spring. It isn’t spring in here.', 'They’ve painted the armoury. They’ve painted the windows as well.'] },
  halloway: { n: 'Halloway', hall: 'The Auditorium', art: 'hall-big', line: ['Two thousand seats, and somebody in all of them. The cage came on its own lorry.', 'Your name’s outside, in lights. One of the bulbs has gone, so it’s nearly your name.'], spring: ['Two thousand seats. There are two dog collars on a hook by the curtain, and eight feet of chain.', 'Your name’s outside, in lights. They’ve mended the bulb.'] }
};
const JULY = {
  kettle: ['All the windows are open. The queue goes round the armoury twice.', 'They’ve taken the doors off to let the air in.'],
  fork: ['The ring’s in the shade. The cheap seats are in the sun.', 'They’ve brought the seats over from the fair. Half of them still go round.'],
  calder: ['Ice melts under the fish stalls. Watch your feet.', 'They’ve cleared a space for the ring. The scales are still up.'],
  lakes: ['A boat ties up under the dance floor. Six more for the front.', 'There’s sand on the boards and a queue in bathing suits.'],
  fallow: ['School’s out. The caretaker’s selling ice poles through the hatch.', 'The gym smells of hot varnish. The benches stick.'],
  halloway: ['They sold the last seat on Tuesday. Today they sold it again.', 'The fans in the ceiling turn very slowly. The ones downstairs are stamping.']
};
const AUTUMN = {
  lakes: ['The dance floor has a list to port. The band have put books under the piano.', 'The windows have steamed up. Someone’s written the prices backwards.'],
  fork: ['They’ve put boards over the trough. The press sit there.', 'Mrs Pruitt has sold the loft as a balcony.'],
  calder: ['The boats are in early. There’s a queue in oilskins.', 'They’ve hung the coats where the nets go.'],
  fallow: ['The caretaker has put the clock back in its wire cage.', 'The school has lent the booker a whistle. He likes it.'],
  kettle: ['There’s salt on the steps and a drift against the fire door.', 'The sentry has changed twice since the queue started.'],
  halloway: ['The band have got till midnight to learn one tune.', 'The clock over the exit is five minutes fast. The booker knows.']
};
export const lines = (town, tour) => tour === 4 ? AUTUMN[town] : tour === 3 ? JULY[town] : (tour === 2 ? TOWNS[town].spring : TOWNS[town].line);
// What they remember about the last time that you were here.
export function remembers({ r, n, thrown }) {
  const when = 'in ' + SHOWS[r.show - 1].date.split(' ').at(-1), x = obj(r.a === 'you' ? r.b : r.a);
  if (r.where) return `They still point out the spot where you and ${x} finished ${when}. They’ll start ${n > 0 ? 'loud' : 'quiet'}.`;
  if (r.pins) return `They remember every fall against ${x} ${when}. They’ll start ${n > 0 ? 'loud' : 'quiet'}.`;
  if (thrown) return n > 0 ? `They threw you out of here ${when}, and they’ve been looking forward to booing you. It’ll be loud.` : `They saw you thrown out ${when}, and they haven’t forgiven you. It’ll start quietly.`;
  if (n >= 3) return `They’re still talking about you and ${x} ${when}. It’ll be loud before you start.`;
  return n > 0 ? `They remember you and ${x} ${when}. It’ll help a bit.` : `They remember you and ${x} ${when}. Somebody’s brought a book. It’ll start quietly.`;
}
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
  const x = a.who && obj(a.who), end = a.from < HALF ? 'June' : 'the year', by = !a.from ? 'this tour' : `by the end of ${end}`;
  return {
    hold: ['The Old Champion', `Hold the belt for ${num(a.n || 4)} nights ${by}.`],
    belt: ['The Strap', 'Be champion for at least one night.'],
    draw: ['The Draw', `Be in the main event ${num(a.n || 3)} times ${by}.`],
    stars: ['The Showman', `Have ${num(a.n || 2)} matches worth four stars or more${a.from ? ' ' + by : ''}.`],
    steal: ['The Outlaw', 'Win a match that you were booked to lose.'],
    receipt: ['The Receipt', a.who ? `Beat ${x}. It goes back a long way.` : 'Beat somebody who has it coming.'],
    maker: ['The Kingmaker', `See ${x} win the belt ${a.from ? by : 'before the tour’s out'}.`],
    shepherd: ['The Shepherd', `Get ${x} to the end of ${a.from ? end : 'the tour'} in one piece.`],
    stop: ['The Wall', `${N(a.who || 'chip')} must never be champion${a.from ? (a.from < HALF ? ' before July' : ' after June') : ''}. Not for one night.`],
    company: ['The Company Man', `${a.once ? 'Go against the booker once at most' : 'Never go against the booker'}, and finish ${a.from ? end : ''} with 60 Office.`.replace('  ', ' ')],
    money: ['The Way Out', `Finish ${a.from ? end : 'the tour'} with $${a.n || 100}, and owe nobody anything.`],
    scout: ['The Hopeful', `Have ${a.times > 1 ? num(a.times) + ' matches' : 'a match'} worth ${a.n === 4 ? 'four' : 'three and a half'} stars in front of ${BIG.short}’s scout.`]
  }[a.k];
};
// How it's going, halfway through.
export function soFar(S) {
  const a = S.people.you.agenda, done = got(S, 'you');
  if (COUNT[a.k]) {
    const [n, all] = COUNT[a.k](S, 'you');
    return done ? 'You’ve done that.' : `${n ? cap(num(n)) : 'None'} of the ${num(all)} so far.`;
  }
  if (a.k === 'stop') return done ? `${N(a.who || 'chip')} hasn’t been, so far.` : 'It’s happened. That’s gone.';
  if (a.k === 'money') return `$${S.people.you.cash} so far.`;
  if (a.k === 'company') {
    const n = refusals(S, 'you'), left = (a.once || 0) - n;
    return `${left < 0 ? 'You’ve gone against him too often. That’s gone.' : n ? 'You’ve had your once.' : 'You haven’t gone against him.'}${left < 0 ? '' : ` Your Office is ${S.people.you.office}.`}`;
  }
  return done ? 'You’ve done that.' : 'Not yet.';
}
// What that looks like from outside, when somebody else has noticed it.
export const aimSeen = (who, a) => {
  const x = N(who), y = a.who && obj(a.who);
  return {
    hold: `${x} means to keep that belt all the way through`, belt: `${x} wants the belt, and would lie to get it`, draw: `${x} only cares about being on last`,
    stars: `${x} just wants the crowd on its feet`, steal: `${x} means to win one that’s been booked the other way`, receipt: `${x} is after ${y}. It goes back a long way`,
    maker: `${x} wants to see ${y} with the belt`, shepherd: `${x} is looking after ${y}, and thinks nobody has noticed`, stop: `${x} would do anything to keep the belt off ${y}`,
    company: `${x} does whatever the booker says`, money: `${x} is saving up to get out`, scout: `${x} is trying to get noticed by ${BIG.short}`
  }[a.k];
};
export const BURNOUT_NAME = { frayed: 'Frayed', careless: 'Careless' };
export function sleepBurnout(before, after) {
  const was = burnout(before).key, now = burnout(after).key;
  if (was === now) return '';
  return now === 'steady' ? 'You’d wake up below the frayed line.' : `You’d wake up ${BURNOUT_NAME[now].toLowerCase()}.`;
}
export const BURNOUT_WORDS = 'At 50 you’re frayed. The hall starts two quieter, moves are 10% riskier and the microphone is five points less sure. At 70 you’re careless. It’s five quieter, 40% riskier and 20 points less sure.';
export const STATS = {
  over: ['Over', 'How much the crowd wants to see you. It gets you up the line, and better pay.'],
  office: ['Office', 'What the booker thinks of you. He chooses who gets a shot, and who’s meant to win.'],
  word: ['Word', 'What the boys think of you. It decides court, and who’ll do you a favour.'],
  body: ['Body', `What’s left of you. Under 22, nobody will let you in the ring, and a champion who misses a show loses the belt.`],
  burn: ['Burnout', BURNOUT_WORDS],
  cash: ['Money', 'Boots, beds, and the people you owe.']
};
