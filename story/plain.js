import { N } from './start.js';
import { foeOf, partnerOf } from '../rules/state.js';
import { tagCard } from './season.js';
import { lastNight } from './calendar.js';
import { T } from '../rules/table.js';
import { levels, results } from './levels.js';
export const obj = (x) => (x === 'you' ? 'you' : N(x));
export const names = (xs) =>
  new Intl.ListFormat('en-GB').format(
    xs
      .slice()
      .sort((a, b) => Number(b === 'you') - Number(a === 'you'))
      .map(N)
  );
export const role = (t, x) => {
  const foe = foeOf(t, x);
  if (x === t.ref) return foeOf(t, 'you') ? 'counts your match' : 'counts both matches';
  if (x === t.keys) return 'drives the truck';
  if (x === t.tin) return 'has the tin';
  if (foe === 'you') return 'your match';
  if (partnerOf(t, 'you') === x) return 'your partner';
  return foe ? 'wrestles ' + N(foe) : 'off tonight';
};
export function referee(t) {
  return t.ref === 'you'
    ? 'You have the shirt and count both matches.'
    : t.ref
      ? N(t.ref) + ' has the shirt and counts.'
      : 'Rev counts.';
}
export function fixture(t, m, second = false) {
  const mine = [m.w, m.l].includes('you');
  if (m.kind === 'barn') return N(m.w) + ' faces ' + N(m.l) + ' in the barn. Nobody is booked.';
  if (m.kind === 'loser') return 'Loser Leaves Town. ' + N(m.w) + ' and ' + obj(m.l) + ' each write a name.' + (m.title ? ' The belt’s in it as well.' : '');
  if (m.kind === 'tag') return second ? 'In the same match, ' + N(m.w) + (m.w === 'you' ? ' have ' : ' has ') + obj(m.l) + '.' : 'Tag match. ' + tagCard(t) + '. ' + referee(t);
  if (m.kind === 'cage') return 'The cage. ' + N(m.w) + ' is booked to beat ' + N(m.l) + '. The shirt stays outside.';
  if (m.kind === 'collar') return 'The dog collar. ' + N(m.w) + ' is booked to beat ' + N(m.l) + '.';
  return (
    (m.title ? 'Title match. ' : '') +
    (mine
      ? 'You wrestle ' + N(foeOf(t, 'you')) + ' and are booked to ' + (m.w === 'you' ? 'win' : 'lose') + '.'
      : N(m.w) + ' is booked to beat ' + N(m.l) + '.') +
    ' ' +
    (second ? (t.ref === 'you' ? 'You count this one too.' : N(t.ref || 'rev') + ' counts.') : referee(t))
  );
}
export const price =
  'The National wants $' + T.wants[0] + ' on nights 3 and 4, then $' + T.wants[1] + '. Take off $' + T.star +
  ' for each point of Over. He’d rather have a name.';
export const lesson =
  'One call. The National, the bank or the office. ' +
  price +
  ' Pack the night before. Ring first with enough aboard and the job is yours. You take the car and leave your passenger at the garage. Or stay and win on New Year’s Night.';
export const help = {
  Winning: Object.entries(levels).map(([k, text]) => results[k] + '. ' + text).join(' '),
  Over: 'How much the crowd wants to see you. Each point is $' + T.payOver + ' in every envelope and $' + T.star +
    ' off what the National wants. The biggest names get the title matches, and pictures sell by it.',
  'Tag night': 'On night ' + T.tag + ' you have a partner. When they reach for you, take the tag. Let them reach, and they’re dropped twice, and you go up ' + T.hotTag + ' Over. A hand can also slip.',
  'Loser Leaves Town': 'After show ' + (T.last - 1) + ' everybody writes a name. The two with the most meet on the last night. Whoever loses can’t win the season. If neither will lose, whoever has more boxes left does the winning.',
  'The holiday': 'On night ' + T.christmas + ' two of you can stay at home. It mends ' + T.home.mend + ' boxes, and costs you the biggest envelope of the season.',
  'Big or small': 'Something big is up 1 Over if they catch you, and down ' + T.fell + ' if they drop you. Get them to promise to look after you first. Play it safe ' +
    'two matches running and you go down 1.',
  'The call': price + ' Ring with a passenger on nights 3 to 9. If two ring, both are caught.',
  'The bank': 'Spend your call to bank the tin at the garage. The money counts towards the mark and covers losses.',
  'Court': 'Fold a name on nights five and eight. Two slips bring a charge. Three hands open a case after the show. Each raised hand gains 1 Word for a packed case, or loses 1 for an empty one.',
  'The bench': 'Spend a receipt to show it in court. It costs nobody Word. Pin it at night instead to cost them Word.',
  'The office': 'From night two, spend your call to have a case opened after packing. An empty case costs you two Word.',
  'The car': 'Sit with the car once to stop a passenger leaving. Guess wrong and lose two Word and your bed.',
  Packing: 'Pack before the night you ring. Someone sharing your room can look inside.',
  'The tin': 'Write a name for tomorrow’s tin each night. Word breaks a tie and the pair carrying it sleep free.',
  'The keys':
    'The man from the office gives them to whoever he likes best, if he didn’t have them last night. You get $10 for petrol and 1 Office on time. The truck is worth $100.',
  'The belt': 'Win a title match to take the belt. It travels with the champion and counts for $200.',
  'The shirt': 'The wrestler in the shirt counts both matches. A bad count costs $10, even if it was a mistake.',
  'The wall':
    'Pin a receipt to make it public and cost somebody two Word. Proof of a packed case gets them caught and stops them ringing.'
};
export function carStory(pg, x, y, value) {
  const mine = x === 'you' || y === 'you',
    mate = x === 'you' ? y : x;
  const lead =
    (mine
      ? 'Your car holds $' + value + (y ? ' with ' + N(mate) : ' without a passenger')
      : 'There is $' + value + ' in ' + N(x) + ' and ' + N(y) + '’s car') + '. ';
  const packed =
    (pg.me.packed ? 'Your case is packed.' : 'Your case is open.') +
    (pg.me.called
      ? ' Your call is spent.'
      : pg.me.aim === 'company'
        ? ' You can call the bank or office.'
        : pg.me.caught
          ? ' You were caught.'
          : '');
  const over = (id) => pg.seats.find((p) => p.id === id).over;
  const wants = Object.fromEntries([x, y].filter(Boolean).map((id) => [id, T.ask(pg.day, over(id))]));
  const able = Object.keys(wants).filter((id) => value >= wants[id]);
  const enough = able.length > 0,
    open = pg.day >= T.phone && pg.day <= T.lastCall;
  const line = !y
    ? 'Nobody can go alone.'
    : !open
      ? 'The phone only works on nights 3 to 9.'
      : !enough
        ? 'The National wants $' + Math.min(...Object.values(wants)) + ', so nobody can go in it tonight.'
        : mine
          ? able.length > 1
            ? 'That’s enough for either of you. Whoever rings leaves the other at the garage.'
            : 'That’s enough for ' + obj(able[0]) + ', and not for ' + obj(able[0] === 'you' ? mate : 'you') + '.'
          : 'That’s enough for ' + new Intl.ListFormat('en-GB').format(able.map(obj)) + ', with a packed case and a call left.';
  return lead + line + (mine ? ' ' + packed : '');
}
