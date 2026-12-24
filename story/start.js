import { wonBelt, topBilling } from '../rules/endings.js';
import { T, SHOWS } from '../rules/table.js';
import { WHO, cap } from './people.js';
import { date, isSpring } from './calendar.js';
import { springBurdens } from './spring.js';
export { date };
export const N = (id) => (id ? cap(WHO[id]?.n || id) : 'Nobody');
const towns = { orrin: 'St Orrin', lakes: 'The Lakes', calder: 'Port Calder', halloway: 'Halloway', fork: 'Dry Fork' };
export const town = (d) => towns[SHOWS[d].town];
export const burdens = {
  family: [
    'Family',
    'The bank',
    'Frankie and Nell. The bank letters are in your bag.',
    '“Two men here,” says Frankie. “One has a new lock with him. Still in the box.”',
    'Nell is allowed to stay up until nine. You hear her being told it is nine.',
    '“I heard your car,” says Frankie. “I keep doing that.”'
  ],
  parents: [
    'Sick parents',
    'The ward',
    'Your dad was a docker. He still asks if you won.',
    '“The van is here,” says the ward sister. “He has his coat on already.”',
    'Your dad says he is getting up tomorrow. The ward sister takes the phone back.',
    'The ward sister puts the receiver on the pillow. You tell him the whole match.'
  ],
  ex: [
    'The ex',
    'The solicitor',
    'A court date in December. You know the number by heart.',
    'Two deputies stand between you and the ring. On the paper, your old name. You had forgotten how it looked.',
    'The tall deputy takes his hat off to talk to you. Inside it is the folded paper.',
    '“I can come back at midnight.” He gets his flask out and sits down.'
  ],
  pills: [
    'Pills',
    'The man in the alley',
    'Your shoulder has been bad since August. He kept a book.',
    'He has his good coat on. His friend has brought a hammer, the long kind they use for the ring posts.',
    'He asks after the shoulder. You tell him about the money.',
    'He has written the date at the top of a clean page. The rest is for you.'
  ],
  drink: [
    'Drink',
    'The man from the office',
    'You arrived sober. He lent you the money to get here.',
    'He waits by the fire door. You can see your signature through the paper.',
    '“Come in here,” he says. He shuts the door. You stand by it.',
    'He says you can ring somebody if you like. He gives you the coins.'
  ],
  business: [
    'The business',
    'The ring school',
    'You would do this for nothing. The office knows.',
    'The commission doctor unfolds his table. “I hear you are going to be on the television.” He has not looked up yet.',
    'There is a photograph of you in the hall at the school. You are still paying for that year.',
    'The man from the school has two lists. You are on both.'
  ]
};
export const dueLine = (day, key) => {
  const i = Object.keys(T.due).indexOf(String(day)) + 1;
  return (i && (isSpring() ? springBurdens[key][i] : burdens[key][i + T.pair])) || 'He has come back for the rest.';
};
export const aimNames = {
  climber: 'The Belt',
  outlaw: 'The Outlaw',
  receipt: 'The Receipt',
  kingmaker: 'The Kingmaker',
  shepherd: 'The Shepherd',
  lastrun: 'The Last Run',
  draw: 'The Draw',
  company: 'The Company Man'
};
export const aimName = (p) => aimNames[p.aim] + (p.pick ? ' (' + N(p.pick) + ')' : '');
const count = ['no', 'one', 'two', 'three', 'four'];
export function target(p) {
  const x = N(p.pick);
  return {
    climber: 'Leave with the belt in the car or hold it at midnight on the last night.',
    outlaw: 'Win ' + count[T.outlaw] + ' matches you were booked to lose.',
    receipt: 'Drive off and leave ' + x + ' at the garage, get them caught, or see them lose Loser Leaves Town.',
    kingmaker: 'Get ' + x + ' the belt. Once is enough. Don’t leave them behind.',
    shepherd: 'Give ' + x + ' $' + T.fund + '. Keep them paid up and don’t leave them behind.',
    lastrun: 'From show ' + T.great + ', both go big. Both land safely. Finish as booked.',
    draw: 'Reach ' + T.draw + ' Over. At most one person can be higher.',
    company: 'Reach ' + T.loyal + ' Office. Leave the tin alone. You never pack.'
  }[p.aim];
}
export function progress(pg) {
  const p = pg.me,
    x = N(p.pick),
    ready = 'Keep it that way.';
  return {
    climber: pg.belt === 'you' ? 'Keep the belt or go with it.' : 'Win it or ride with the champion.',
    outlaw: p.robs >= T.outlaw ? 'You have your ' + count[T.outlaw] + ' stolen wins.' : T.outlaw - p.robs + ' more to steal.',
    receipt: p.caughtFor.includes(p.pick) ? 'You got ' + x + ' caught. Stay and pay up.' : pg.tonight.cars.you === p.pick ? 'Leave ' + x + ' at the garage.' : 'Get ' + x + ' into your car.',
    kingmaker: wonBelt(pg, p.pick) ? x + ' won the belt. Don’t leave them behind.' : x + ' needs the belt.',
    shepherd: p.gave < T.fund ? 'Give ' + x + ' $' + (T.fund - p.gave) + ' more.' : 'Keep ' + x + ' paid up.',
    lastrun: p.great ? 'You had that match.' : 'Both big, both safe, as booked from night ' + T.great + '.',
    draw: topBilling(pg, p) ? ready : 'You have ' + p.over + ' so far.',
    company: p.skim ? 'You dipped into the tin.' : p.office < T.loyal ? 'You have ' + p.office + ' so far.' : ready
  }[p.aim];
}
