import { N, aimName } from './start.js';
import { slip } from './said.js';

const beds = [
  'You put a chair against the door. In the morning you find the door opens the other way.',
  'You have a bath. The water is brown, then hot, then neither.',
  'Somebody has done the crossword in the back of the Bible. You get two more clues.',
  'There is a hollow in the bed where somebody bigger used to sleep. You climb in after them.',
  'You lie there waiting for something to happen until nearly two. In the morning there’s a towel on your face.',
  'You wake in the middle of the night. The radiator has decided to come on. You applaud.'
];
const cold = [
  'It’s four below. You wear everything you own, in order. Then you put your boots on your hands.',
  'The windows have frozen on the inside. You’ve written your name in it. You don’t remember that.',
  'A cat gets in at about one, goes round twice and chooses you.',
  'The gear stick finds a rib and stays with it all night.',
  'You hear a lorry changing down the hill. There are a great many gears.',
  'You roll the window down to let the cold out. It doesn’t go.'
];
const shared = [
  'Two beds. One electric blanket. The cord reaches neither of them.',
  'The man at the desk gives you a little bar of soap each. One says Merry and the other says Christmas.',
  'The wall between the beds is a curtain. It has a picture of a wall on it.',
  'You hang your things on opposite ends of the radiator. They meet in the middle by morning.',
  'Both of you wake up when the phone rings. It’s in the next room.',
  'In the morning there are four boots under the chair, in order of size.'
];
export function proof(r) {
  if (r.why === 'case') return 'A packed case.';
  if (r.why === 'tin') return 'Rev’s stubs. $' + r.proof.n + ' short.';
  if (r.why === 'hurt') return 'Hurt on purpose. No proof.';
  const d = r.proof;
  return N(d.a) + ' · ' + slip(d.give, d.b) + ' / ' + N(d.b) + ' · ' + slip(d.want, d.a);
}
export function morningNotes(pg) {
  const yesterday = pg.log.filter((e) => e.day === pg.day - 1),
    rows = [];
  for (const e of yesterday) {
    if (e.k === 'slept') {
      const list = e.bed === 'half' ? shared : e.bed === 'bed' ? beds : cold;
      const index = pg.log.filter((x) => x.k === 'slept' && x.bed === e.bed).length - 1;
      rows.push(list[index % list.length]);
    }
    if (e.k === 'case') rows.push(N(e.who) + ' · ' + (e.packed ? 'Packed' : 'Unpacked') + ' · ' + aimName(e));
    if (e.k === 'moved') rows.push('Your case has been moved.');
    if (e.k === 'wall') rows.push('On the wall · ' + N(e.by) + ' pinned this on ' + N(e.on) + '. ' + proof(e));
  }
  for (const e of pg.log) if (e.k === 'receipt' && e.day === pg.day && e.why === 'tin') rows.push(N(e.on) + ' · ' + proof(e));
  return rows;
}
