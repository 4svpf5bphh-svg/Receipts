import { names } from './plain.js';
import { N } from './start.js';

const opening = [
  'The bell goes. Somebody shuts the fire door.',
  'The boy takes your coat. He puts it on.',
  'Both of you wipe your boots. The bell goes.',
  'Somebody shouts your name. It sounds different out here.',
  'There is a dog under the timekeeper’s table.',
  'The front row moves its chairs back a foot.'
];
const falls = {
  small: [
    'You keep both feet low. X takes your weight.',
    'A short fall. X has a hand under your head.',
    'X lets you down like something borrowed.',
    'You go over. A hand takes the weight.',
    '“Breathe,” says X. You can.',
    'A tidy fall. Somebody opens a flask.'
  ],
  big: [
    'X catches you. It sounds like a piano being delivered.',
    'The roof, the lights, then X. They stand.',
    'X takes your whole weight. The front row jumps.',
    'You go high enough to see the exit. X catches you.',
    'Up over the ropes. X takes you on one shoulder.',
    'The chairs scrape back. X brings you down safely.'
  ],
  wrong: [
    'X dropped you. You don’t know if it was meant.',
    'The big one goes wrong. You can’t tell why.',
    'X drops you. Accident or not, you can’t tell.',
    'Your neck hits first. You don’t know if X meant it.',
    'X drops you from there. You’ll never know why.',
    'You land alone. You can’t tell if X meant it.'
  ],
  dropped: [
    'A short fall. X lets go. Everybody sees it.',
    'X drops you on the easy one. A man whistles.',
    'It’s a little one. X steps away in plain sight.',
    'X drops you. Even the boy on the bell knows.',
    'Nothing big. X lets you hit the boards anyway.',
    'X leaves you there. They can see it from outside.'
  ],
  hurt: [
    'X hurts you. It was meant.',
    'X puts it in for real.',
    'X means it. Your teeth meet.',
    'X hurts you. There’s no question about that one.',
    'X does it on purpose. You hear it first.',
    'That was deliberate. X knows you know.'
  ],
  bigHurt: [
    'X drops you from the top on purpose.',
    'The big one. X means to hurt you.',
    'From up there. X does it deliberately.',
    'X puts you down hard, on purpose.',
    'You take the big one. X makes it hurt.',
    'X hurts you deliberately. It’s a long way down.'
  ]
};
const other = {
  small: [
    'You ease X down.',
    'X keeps it small. You take the weight.',
    'You put X down quietly.',
    'A little one. You give X a hand.',
    'X rolls over your arm. Both feet touch first.',
    'You lower X onto the boards.'
  ],
  big: [
    'You catch X. Your shoulder has something to say.',
    'X comes down like a wardrobe. You catch it.',
    'You get under X. The hall comes up.',
    'X hangs there. Your shoulder takes the lot.',
    'You catch X just above the wood.',
    'X lands safely. You feel it through your boots.'
  ],
  wrong: [
    'X falls hard. Nobody can tell why.',
    'X comes down badly. The hall goes quiet.',
    'You hear X hit the boards. Then nothing.',
    'X lands on the neck. They stop eating.',
    'The boards jump. X doesn’t.',
    'X comes down wrong. A chair falls over.'
  ],
  dropped: [
    'You drop X. They see it.',
    'X goes down alone. Everybody sees.',
    'You stand aside. X lands hard.',
    'You drop X on the easy one.',
    'You drop X. They can tell.',
    'The front row watches you let go.'
  ],
  hurt: [
    'You hurt X.',
    'You put it in. X knows.',
    'You give X the real thing.',
    'You leave it in. X feels it.',
    'You hurt X on purpose.',
    'You do it to X for real.'
  ]
};
const cycle = (list, i) => list[i % list.length];
const won = (r) => (r.win === 'you' ? 'You win.' : N(r.win) + ' wins.');
const result = (r) =>
  won(r) +
  (r.title ? ' The belt.' : '') +
  (r.lean
    ? ' The count went wrong for ' + N(r.lean) + '.'
    : r.robbed
      ? ' Stolen.'
      : r.hold
        ? ' Nobody claps.'
        : r.bonus
          ? ' Both kept faith.'
          : ' As booked.');
export function beats(pg) {
  const n = pg.nights.at(-1),
    bout = n.results.find((r) => r.necks.you),
    list = [];
  if (bout) {
    const x = bout.w === 'you' ? bout.l : bout.w;
    const previous = pg.nights
      .slice(0, -1)
      .flatMap((n) => n.results)
      .filter((r) => r.necks.you);
    const fall = (mine, k) => {
      const times = previous.filter((r) => r.necks[mine ? 'you' : r.w === 'you' ? r.l : r.w] === k).length;
      return cycle((mine ? falls : other)[k] || other.hurt, times).replace('X', N(x));
    };
    list.push(
      { text: cycle(opening, previous.length) },
      { text: fall(true, bout.necks.you) },
      { text: fall(false, bout.necks[x]) },
      { text: 'One.', count: true },
      { text: 'Two.', count: true },
      { text: 'Three. ' + result(bout), count: true, delay: true }
    );
    if (bout.hold && bout.w === 'you' && !bout.robbed) list.push({ text: 'You don’t know if they would have stayed there.' });
  }
  for (const r of n.results)
    if (r !== bout) {
      const dropped = Object.keys(r.necks).filter((x) => !['small', 'big'].includes(r.necks[x]));
      list.push({
        text: N(r.w) + ' v ' + N(r.l),
        second: result(r) + (dropped.length ? ' ' + names(dropped) + (dropped.length === 1 ? ' was' : ' were') + ' dropped.' : '')
      });
    }
  return list;
}
const notices = [
  'Room 6 against Room 7, in the matter of a wall.',
  'The boys against the city over eleven car radios.',
  'The night porter against persons unknown over a mirror.',
  'The motel against a person unknown over eleven fish.',
  'The Anchor against everybody over a bill.',
  'The motel against the night porter over a toasted sandwich.',
  'Colt against himself over a name.',
  'The motel against a guest over the snoring.',
  'The boys against a motor car that does not exist.'
];
export function paperLines(pg) {
  const n = pg.nights.at(-1),
    caught = pg.log.find((e) => e.day === pg.day - 1 && e.k === 'engaged');
  const dropped = n.results.flatMap((r) => Object.keys(r.necks).filter((x) => !['small', 'big'].includes(r.necks[x])));
  const plural = (xs) => (xs.length > 1 || xs.includes('you') ? ' were ' : ' was ');
  return [
    n.results.length ? names(n.results.map((r) => r.win)) + ' won last night.' : 'No matches last night.',
    dropped.length ? names(dropped) + plural(dropped) + 'dropped last night.' : 'Nobody was dropped.',
    'There is $' +
      n.total +
      ' in the tin. ' +
      (n.belt ? N(n.belt) + (n.belt === 'you' ? ' have' : ' has') + ' the belt.' : 'The belt is vacant.'),
    ...(caught ? [names(caught.rang) + plural(caught.rang) + 'caught ringing.'] : [])
  ];
}
export const notice = (d) => notices[d - 2];
