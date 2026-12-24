import { pictureText } from './cupboard.js';
import { N, date, aimName } from './start.js';

import { hear, beds, cold } from './ordinary.js';
import { verb } from './said.js';
import { obj } from './plain.js';
import { barFact, heft, nightsOut, ribVictim } from './life.js';
import { nameTonight } from './season.js';
import { T } from '../rules/table.js';
const shared = [
  'Two beds. One electric blanket. The cord reaches neither of them.',
  'The man at the desk gives you a little bar of soap each. One says Merry and the other says Christmas.',
  'The wall between the beds is a curtain. It has a picture of a wall on it.',
  'You hang your things on opposite ends of the radiator. They meet in the middle by morning.',
  'Both of you wake up when the phone rings. It’s in the next room.',
  'In the morning there are four boots under the chair, in order of size.'
];
const gave = {
  robe: '{X} has left a robe on your peg.',
  tape: '{X} has bought you a tape, and played it to everybody.',
  boots: 'New boots. {X} guessed the size.',
  pictures: '{X} has bought you pictures to sign.',
  padlock: '{X} has bought you a padlock. Very kind.'
};
export function proof(r) {
  const x = N(r.on),
    y = obj(r.by),
    k = r.proof?.term;
  if (r.why === 'robe') return x + ' ruined ' + (r.by === 'you' ? 'your' : N(r.by) + '’s') + ' robe.';
  if (r.why === 'left') return x + ' left ' + y + ' at Fallow Cross in December.';
  if (r.why === 'photo') return pictureText(r.proof);
  if (r.why === 'case') return x + ' packed a case.';
  if (r.why === 'attempt') return x + ' tried to leave ' + y + ' at the garage.';
  if (r.why === 'named') return x + ' named ' + y + ' to the office. The case was empty.';
  if (r.why === 'hurt') return x + ' hurt ' + y + ' on purpose.';
  if (r.why === 'caseClaim') return x + ' said something different about ' + N(r.proof.who) + '’s case.';
  const act = k === 'putInWord' ? 'didn’t' : k === 'name' ? 'wrote another name' : k === 'tag' ? 'let them reach' : ['open', 'shut'].includes(k)
    ? 'voted the other way'
    : k === 'care'
      ? 'failed to protect ' + y
      : k === 'stay'
        ? 'got up'
        : k === 'light'
          ? 'held ' + y + ' down'
          : k === 'quiet'
            ? 'pinned the note up'
            : k === 'straight'
              ? 'bent the count'
              : k === 'bend'
                ? 'didn’t bend it that way'
                : 'didn’t pay';
  return x + ' promised to ' + verb(k, r.by) + ' on ' + date(r.proof.day || r.earned || r.day) + ' and ' + act + '.';
}
export function wall(pg, e) {
  return (
    N(e.by) +
    (e.by === 'you' ? ' have' : ' has') +
    ' pinned a note for everybody to read. ' +
    proof(e) +
    ' ' +
    N(e.on) +
    (e.why === 'case'
      ? (e.on === 'you' ? ' are' : ' is') + ' caught and ' + (e.on === 'you' ? 'lose' : 'loses') + ' all Word.'
      : (e.on === 'you' ? ' lose ' : ' loses ') + T.pinned + ' Word.') +
    (pg.log.find((x) => x.k === 'wall') === e ? ' Word is how far the boys believe somebody. It decides who gets the tin.' : '')
  );
}
export function morningNotes(pg) {
  const yesterday = pg.log.filter((e) => e.day === pg.day - 1),
    rows = [];
  for (const e of yesterday) {
    if (e.unpacked) continue;
    if (e.k === 'slept' && e.bed !== 'home') {
      const list = { half: shared, bed: beds, out: nightsOut }[e.bed] || cold;
      const index = pg.log.filter((x) => x.k === 'slept' && x.bed === e.bed).length - 1;
      const detail = list[index % list.length];
      const rib = yesterday.find((x) => x.k === 'trouble' && x.job === 'rib' && x.victim === 'you');
      if (rib) rows.push(ribVictim[rib.kind]);
      else if (e.mate && !pg.met?.includes(e.mate) && !pg.log.some((x) => x.k === 'slept' && x.mate === e.mate && x.day < e.day)) rows.push(hear[e.mate]);
      else rows.push(detail);
    }
    if (e.k === 'heft' && e.how === 'bar') rows.push(heft(e));
    if (e.k === 'bar' && e.by === 'you') rows.push('You told ' + obj(e.to) + ' why you came.');
    if (e.k === 'case' && !e.boot)
      rows.push(N(e.who) + ' had ' + (e.packed ? 'packed' : 'left the case open') + '.' + (e.aim ? ' The envelope said “' + aimName(e) + '”.' : ''));
    if (e.k === 'gift' && e.who === 'you') rows.push(gave[e.item].replace('{X}', N(e.by)));
    if (e.k === 'moved') rows.push('Your case has been moved.');
  }
  if (pg.me.changes.some((e) => e.day === pg.day - 1 && e.why === 'bar' && e.k === 'over')) rows.push('You turned a man’s neck until it stopped. “There’s another inch,” you told him.');
  if (pg.day === T.last - 1) rows.push(nameTonight);
  return rows;
}
