// Where you were, for when you've been away and you've forgotten.
import { T } from '../rules/table.js';
import { town, the } from './calendar.js';
import { vow } from './deals.js';
import { aimName, progress } from './goals.js';
import { owing, tonight } from './hub.js';
import { N, cap, obj } from './people.js';
import { foeOf } from '../rules/state.js';
import { contradictions } from './wall.js';

function owed(pg) {
  const done = pg.nights.at(-1)?.day || 0; // a night that fell through leaves its posters up
  const up = pg.board.filter((r) => r.from && r.state === 'up' && r.day > done);
  return [
    ...up.filter((r) => r.a === 'you').map((r) => N(r.b) + ' owes you one on ' + the(r.day) + '.'),
    ...up.filter((r) => r.b === 'you').map((r) => 'You owe ' + obj(r.a) + ' one on ' + the(r.day) + '.')
  ];
}
// Only what's still to be done today.
const shook = (pg) =>
  pg.deals.filter((d) => d.day === pg.day).flatMap((d) => [[d.a, d.b, d.give], [d.b, d.a, d.want]].flatMap(([a, b, terms]) => terms.filter((k) => d.fate[a + k] === 'pending').map((k) => vow(a, b, k, foeOf(pg.tonight, a)))));
export function recap(pg) {
  const over = pg.nights.at(-1)?.day === pg.day,
    fell = pg.fell.length;
  const parts = [
    [over ? 'After the show' : 'Tonight', [over ? 'The show’s over, and everybody’s been paid.' : tonight(pg)]],
    ['The big nights', [fell ? cap(['', 'one has', 'two have', 'three have'][fell]) + ' fallen through. ' + (fell === T.fold - 1 ? 'One more, and there isn’t a company.' : 'Three, and there isn’t a company.') : 'Nothing has fallen through yet.']],
    ['Money', [owing(pg).text + '. You’ve got $' + pg.me.cash + '.']],
    [aimName(pg.me), [progress(pg)]],
    ['Who owes whom', [...shook(pg), ...owed(pg)].slice(0, 4)],
    ['Two stories', contradictions(pg).slice(0, 3)]
  ];
  return { sub: 'Show ' + pg.day + ' of ' + T.last + ' · ' + town(pg.day), parts: parts.filter(([, lines]) => lines.length) };
}
