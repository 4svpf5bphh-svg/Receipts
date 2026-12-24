import { N } from './start.js';
import { foeOf } from '../rules/state.js';
import { T } from '../rules/table.js';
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
  'The National wants $' +
  T.ask(T.phone) +
  ' on nights 3 and 4, then $' +
  T.ask(T.lastCall) +
  '. He doesn’t believe the company is finished yet.';
export const lesson =
  'One call. The National, the bank or the office. ' +
  price +
  ' Pack the night before. Ring first with enough aboard and the job is yours. You take the car and leave your passenger at the garage. Or stay and win on New Year’s Night.';
export const help = {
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
  const enough = value >= T.ask(pg.day),
    open = pg.day >= T.phone && pg.day <= T.lastCall;
  const line = !y
    ? 'Nobody can go alone.'
    : !open
      ? 'The phone only works on nights 3 to 9.'
      : !enough
        ? 'The National wants $' + T.ask(pg.day) + ', so nobody can go in it tonight.'
        : mine
          ? 'That’s enough. Whoever rings first leaves the other at the garage.'
          : 'That’s enough. If either packed earlier and can still ring, they could leave the other at the garage.';
  return lead + (enough && open ? 'The National wants $' + T.ask(pg.day) + '. ' : '') + line + (mine ? ' ' + packed : '');
}
