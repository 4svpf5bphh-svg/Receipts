import { T } from '../rules/table.js';
import { N, date } from './start.js';
import { WHO, cap } from './people.js';
import { obj, names } from './plain.js';
import { notice, sandwich } from './match.js';

const charges = {
  boots: 'winning in boots on a floor the caretaker had just done',
  canvas: 'lying on the canvas during business hours',
  stolen: 'winning a match expressly booked for somebody else',
  gold: 'taking the belt away before everybody had tried it on',
  late: 'bringing the truck in after its bedtime',
  truck: 'driving company property without first marrying the company',
  tin: 'holding the tin by the handle, which is meant to discourage that',
  shirt: 'counting to three without a licence from the education authority',
  ride: 'travelling two to a car. One of them could have walked',
  bank: 'sending the tin to the bank. It has never been away from home',
  hat: 'winning. Rev passes the hat. Another hat comes back in it',
  sandwich: 'being booked to lose. The winner gets ' + sandwich
};
export function silly(e) {
  if (!e.who) return notice(e.day);

  return 'The boys against ' + obj(e.who) + ', for ' + charges[e.kind] + '.';
}
export const punish = {
  bags: 'carry the bags',
  announce: 'do the ring announcing',
  robe: 'wear Silk’s robe',
  sweep: 'sweep the hall wearing a towel',
  bath: 'sleep in the bath'
};
export const sentence = (e) => N(e.who) + (e.who === 'you' ? ' have' : ' has') + ' to ' + punish[e.task] + '.';
export function defence(e) {
  const intro = e.who === 'presidente' ? 'Let the record show I’m the president. ' : '';
  const x = e.redirect;
  return (
    '“' +
    intro +
    (x
      ? (x.who === 'you' ? 'You there. Tell them about ' : 'Ask ' + N(x.who) + ' about ') + date(x.when) + '.'
      : e.answer === 'silent'
        ? 'I’ve got nothing to say.'
        : e.who === 'silk'
          ? 'Open it, then. Mind the lacquer.'
          : 'Open it, then.') +
    '”'
  );
}
export function witness(e, who = e.who) {
  const x = WHO[who],
    they = x.he,
    y = e.against;
  const line = {
    case: 'I looked. ' + (y ? 'Packed.' : 'It wasn’t packed.'),
    heard: N(e.source) + ' told me the case ' + (y ? 'was' : 'wasn’t') + ' packed.',
    sight: 'I saw signs of packing.',
    promise: cap(they) + (y ? ' broke' : ' kept') + ' a promise to me.',
    catch: cap(they) + (y ? ' dropped me.' : ' looked after me.'),
    tin: 'Money went missing. ' + cap(they) + ' rode with the tin.',
    shirt: 'Bad count. ' + cap(they) + ' had the shirt.',
    road: 'A bill for the company. ' + cap(they) + ' was in the car.',
    truck: 'Truck late. ' + cap(they) + ' had the keys.',
    drop: 'A bad landing. ' + cap(they) + ' had the catch.'
  };
  return e.kind === 'sight' && !y
    ? 'I had a good look at ' + x.him + ' on ' + date(e.when).split(' ')[0] + '. Nothing.'
    : date(e.when) + '. ' + line[e.kind];
}
const contents = {
  vic: ['A spare wedding ring.', 'A pen from a building society.', 'Another spare wedding ring.', 'A timetable for the bus home.'],
  silk: ['Hair lacquer.', 'More hair lacquer.', 'A birthday card to his mother, already stamped.', 'The other stamp.'],
  colt: [
    'An unopened letter.',
    'One clean shirt.',
    'The instructions for folding it.',
    'A photograph of his first crowd. Both of them.'
  ],
  birdie: ['A spanner.', 'A box of safety pins.', 'A map with every bad bridge marked.', 'A bigger spanner.'],
  ox: ['A tin mug.', 'A newspaper folded to the crossword.', 'A pencil sharpened at both ends.', 'Tuesday’s answers. Untouched.'],
  presidente: [
    'A spare mask.',
    'A smaller mask, for the gear lever.',
    'The minutes of a cabinet meeting.',
    'A vote of confidence. Unanimous.'
  ],
  you: [
    'Your first programme.',
    'An envelope with the sum still on it.',
    'Your good shirt.',
    'The little bar of soap. You meant to take it home.'
  ]
};
export function unpack(who, packed) {
  const xs = contents[who].slice();
  if (packed) xs[xs.length - 1] = 'An envelope with the National’s crest, folded very small.';
  return xs;
}
export function hands(e) {
  const shut = Object.keys(WHO).filter((x) => x !== e.who && !e.hands.includes(x));
  return [
    'To open it · ' + (e.hands.length ? names(e.hands) : 'nobody'),
    'To leave it shut · ' + (shut.length ? names(shut) : 'nobody')
  ];
}
export const verdict = (e) =>
  !e.opened
    ? 'Rev folds the towel. The case stays shut.'
    : e.packed
      ? N(e.who) + (e.who === 'you' ? ' are' : ' is') + ' caught. All Word gone. Each hand up gains 1 Word.'
      : 'Not packed. Just a bag. Nobody knows where to look. ' +
        N(e.who) +
        (e.who === 'you' ? ' gain' : ' gains') +
        ' 1 Word. Each hand up loses 1.';
export function records(secret) {
  return secret
    .filter((e) => e.k === 'slips')
    .map((e) => {
      const day = e.day + 1;
      const t = secret.find((x) => x.k === 'trial' && x.day === day);
      const lines = [
        Object.entries(e.names)
          .map(([x, id]) => N(x) + ' wrote ' + (id ? obj(id) : 'no name'))
          .join('. ') + '.'
      ];
      if (!t) lines.push(e.who ? 'Already caught. No trial.' : 'No name twice. No trial.');
      else {
        lines.push(
          ...hands(t),
          (t.who === 'you' ? 'Your case' : N(t.who) + '’s case') +
            (t.opened ? '' : ' stayed shut') + (t.packed ? '. Packed' : '. Not packed') +
            ' · ' +
            unpack(t.who, t.packed).join(' ')
        );
        const lies = secret.filter((x) => x.day === day && x.k === 'testimony' && x.lie);
        const swings = lies.map(({ said }) => {
          const changed = secret.filter((x) => x.day === day && x.k === 'influence' && x.by === said.by).map((x) => x.voter);
          const alt = t.hands.length + changed.reduce((n, id) => n + (t.hands.includes(id) ? -1 : 1), 0);
          return { changed, by: said.by, decisive: alt >= T.hands !== t.opened };
        });
        const swing = swings.find((x) => x.decisive) || swings.find((x) => x.changed.length);
        const lie = lies.find((x) => x.said.by === swing?.by) || lies[0];
        if (lie)
          lines.push(
            N(lie.said.by) +
              ' lied. “' +
              witness(lie.said) +
              '”' +
              (swing
                ? ' Without that, ' +
                  names(swing.changed) +
                  ' would have voted the other way.' +
                  (swing.decisive ? ' That changed the verdict.' : '')
                : '')
          );
      }
      return { title: 'Court · ' + date(day), lines };
    });
}
