// The five posters, and what's written on the back of them.
import { BIG, SHOWS, T } from '../rules/table.js';
import { causeOf, topMen } from '../rules/record.js';
import { date, the, town } from './calendar.js';
import { nights, trouble } from './memory.js';
import { N, and, cap, he, his, names, num, obj, v } from './people.js';

export function poster(pg, day) {
  const x = pg.board.find((r) => r.day === day && r.top) || pg.board.find((r) => r.day === day),
    f = pg.fell.find((e) => e.day === day),
    done = day < pg.day || pg.nights.some((n) => n.day === day);
  return { day, date: date(day), town: town(day), pair: x ? [x.a, x.b] : null, x, stamp: f ? 'Fell through' : done ? 'Came off' : '', bad: !!f };
}
export const posters = (pg) => BIG.map((d) => poster(pg, d));
const why = {
  late: (f) => names(f.who) + (f.who.length > 1 || f.who[0] === 'you' ? ' weren’t there.' : ' wasn’t there.'), hurt: (f) => names(f.who) + ' couldn’t get up, and there wasn’t a finish.', stopped: (f) => N(f.who[0]) + ' stopped it.', ring: () => 'There wasn’t a ring, and there wasn’t the money for one.',
  off: (f) => names(f.who) + ' couldn’t go on.', door: (f) => names(f.who) + ' couldn’t pay the man in the door.', home: (f) => names(f.who) + (f.who.length > 1 || f.who[0] === 'you' ? ' were' : ' was') + ' at home.', gone: (f) => names(f.who) + ' had gone to the National.'
};
// Everything that you know about one night, in sentences.
export function back(pg, day) {
  const { x, stamp, bad } = poster(pg, day),
    out = [],
    f = pg.fell.find((e) => e.day === day);
  if (!x) return ['Somebody who’s owed a win will pick it.'];
  const under = pg.board.find((r) => r.day === day && r !== x);
  if (!stamp) out.push(names([x.a, x.b]) + ' are on top.' + (under ? ' ' + N(under.a) + ' v ' + obj(under.b) + ' is underneath.' : ''));
  if (!x.from) out.push('The owner put this one on. Nobody owes anybody.');
  else if (x.state === 'up' || !stamp) out.push(N(x.b) + ' beat ' + obj(x.a) + ' in the first week, so ' + obj(x.a) + ' ' + v(x.a, 'is', 'are') + ' down to win this one.');
  if (x.state === 'kept') out.push(N(x.b) + ' kept ' + his(x.b) + ' word.');
  if (x.state === 'broken') out.push(N(x.b) + ' didn’t keep ' + his(x.b) + ' word.');
  if (bad) {
    out.push(why[f.why](f));
    const e = causeOf(pg, f);
    if (e) out.push(trouble(e));
  }
  const said = nights(pg).find((n) => n.day === day).said;
  if (pg.me.asked && (pg.me.first || pg.me.night) === day) out.push('It’s the one that the booker asked you about.');
  for (const s of said) out.push(N(s.id) + ' told ' + and(s.to.map(obj)) + ' that ' + he(s.id) + ' was asked about this one.');
  if (!said.length && pg.day >= 3 && !(pg.me.asked && (pg.me.first || pg.me.night) === day)) out.push('Nobody has said that they were asked about this one. He asked somebody.');
  return out;
}
// What's on the back of it, in the handwriting of whoever wrote it.
export const promise = (x) => x?.from && { by: x.b, text: (x.a === 'you' ? '' : N(x.a) + ', ') + 'I owe you one. I’ll stay down on ' + the(x.day) + '.' };
export const tally = (pg) => {
  const n = pg.fell.length,
    left = BIG.filter((d) => d >= pg.day && !pg.fell.some((f) => f.day === d) && !pg.nights.some((x) => x.day === d)).length;
  return (n ? cap(num(n)) + (n > 1 ? ' have' : ' has') + ' fallen through. ' : 'None have fallen through. ') + (n >= T.fold ? 'That’s the end of the company.' : cap(num(T.fold - n)) + (n ? ' more' : '') + ', and there’s no company. ' + (left ? cap(num(left)) + ' to go.' : ''));
};
export const onTop = (pg, day) => (SHOWS[day]?.big ? topMen(pg, day) : []);
