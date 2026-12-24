// The nights that come once in a season: the holiday, the names, and the first morning of the spring.
import { draw, place, btn, face, ps } from './ui.js';
import { crew, portrait, row } from './steps.js';
import { N, burdens } from '../story/start.js';
import { others } from '../rules/state.js';
import { T } from '../rules/table.js';
import { holidayName, lastNight } from '../story/calendar.js';
import { homeDay, rooms } from '../story/burdens.js';
import { asks, before as words, boxes, going, tallied } from '../story/season.js';

export function home({ pg, q, v, view, go }) {
  const p = pg.me;
  if (q.there) {
    place(rooms[p.burden]);
    const pay = pg.log.findLast((e) => e.k === 'payment' && e.day === pg.day),
      who = burdens[p.burden][1];
    if (!v.seen)
      return draw('<h2>' + holidayName() + ' at home</h2><p class="say">' + homeDay(p.burden) + '</p>' + btn('on', 'Go on'), { on: () => view({ seen: true }) }, 'steps');
    return draw(
      '<h2>' + (pay?.paid ? 'You paid from home' : who + ' rings the house') + '</h2>' +
        ps([pay?.paid ? who + ' · $' + pay.n + ' paid. You have $' + p.cash + ' left.' : 'You couldn’t pay. It’s $' + p.arrears + ' now. You have $' + p.cash + '.', 'You’ve slept. Up to ' + T.home.mend + ' boxes came back.']) +
        btn('on', 'Go back to work'),
      { on: () => go(null) },
      'steps'
    );
  }
  place('office');
  if (q.home) return draw(face('office', '<p class="say">' + going(q) + '</p>') + btn('on', 'Go to bed'), { on: () => go(null) }, 'steps');
  draw(
    face('office', '<h2>Are you working ' + holidayName() + '?</h2><p>Two of you can go home. If more ask, he lets the ones he likes go.</p>') +
      row('say', 'Work', asks.work(), '$' + T.double * (T.pay + T.payOver * p.over), '') +
      row('say', 'Go home', asks.home(p, q.due), '›', 'yes'),
    { say: (x) => go(!!x) },
    'steps'
  );
}
export function names({ pg, q, go }) {
  place('board');
  if (q.names)
    return draw(
      '<h2>Write one name</h2><p>Everybody writes one. The two with the most are in Loser Leaves Town on ' + lastNight() + '. The one who loses it can’t win the season.</p>' +
        crew(others('you'), (id) => portrait(id, 'who', pg.seats.find((x) => x.id === id).over + ' Over')),
      { who: (who) => go({ who }) },
      'steps'
    );
  const [a, b] = q.pair,
    mine = q.pair.includes('you'),
    foe = a === 'you' ? b : a;
  draw(
    face(mine ? foe : a, '<h2>' + (mine ? 'You and ' + N(foe) : N(a) + ' and ' + N(b)) + '</h2><p>' + tallied(q) + '</p>') +
      ps([
        'One of ' + (mine ? 'you' : 'them') + ' leaves town on ' + lastNight() + '.' + (q.pair.includes(pg.belt) ? ' The belt’s in it as well.' : ''),
        mine && 'If neither will lose, more boxes wins. You have ' + boxes(pg.me.body) + '.'
      ]) +
      btn('on', 'Go on'),
    { on: () => go(null) },
    'steps'
  );
}
export function before({ pg, v, view, go }) {
  place('town');
  const e = pg.log.find((x) => x.k === 'before'),
    { lines, who, say } = words(e, pg.me);
  if (who && !v.met)
    return draw('<h2>Spring 1985</h2><p>' + lines[0] + '</p>' + face(who, '<p class="say">' + say + '</p>') + btn('on', 'Go on'), { on: () => view({ met: true }) }, 'steps');
  const rest = who ? lines.slice(1) : lines;
  draw('<h2>' + (who ? 'What’s left of the winter' : 'Spring 1985') + '</h2>' + ps(rest.length ? rest : ['You don’t owe anybody anything. It won’t last.']) + btn('on', 'Go in'), { on: () => go(null) }, 'steps');
}
