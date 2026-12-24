import { sideName } from '../story/office.js';
import { sentence } from '../story/court.js';
import { esc, draw, btn, place, item } from './ui.js';
import { T } from '../rules/table.js';
import { date, town, N } from '../story/start.js';
import { price } from '../story/plain.js';
import { morningNotes } from '../story/morning.js';
import { towns } from '../story/ordinary.js';
import { when } from '../story/calendar.js';
import { springTowns } from '../story/spring.js';
import { notices, pinned } from './notes.js';
import { ribHead } from '../story/life.js';
import { back } from './steps.js';
import { result } from '../story/match.js';

function headline(pg) {
  const events = pg.log.filter((e) => e.day === pg.day - 1);
  const served = pg.log.find((e) => e.k === 'served' && e.day === pg.day);
  if (served) return sentence(served);
  const news = pg.log.find((e) => e.k === 'turn' && e.day === pg.day);
  if (news) return N(news.who) + (news.who === 'you' ? ' turn ' : ' turns ') + sideName[news.alignment];
  const n = pg.nights.at(-1);
  const caught = events.find((e) => e.k === 'engaged' || (e.k === 'inspection' && e.packed));
  const hurt = events.find(
    (e) => e.k === 'trouble' && e.job === 'drop' && !events.some((w) => w.k === 'wall' && w.why === 'hurt' && w.by === e.victim)
  );
  const title = n.results.find((r) => r.title);
  if (caught) return N(caught.who || caught.rang[0]) + ' caught by the office';
  if (hurt) return N(hurt.victim) + (hurt.victim === 'you' ? ' were' : ' was') + ' hurt in ' + town(pg.day - 1);
  const rib = pg.log.find((e) => e.k === 'trouble' && e.job === 'rib' && e.day === (e.kind === 'letter' ? pg.day : pg.day - 1));
  if (rib) return ribHead(rib);
  if (title) return N(title.win) + (title.win === 'you' ? ' take' : ' takes') + ' the belt';
  if (n.late) return 'Truck late again. No stop for coffee.';
  return n.results.length ? result(pg, n.results[0]) : 'No matches last night';
}
export function paper({ pg, go, v, view }) {
  const d = pg.day,
    enter = () => go({ wait: true });
  const lesson = () => (d === T.cars ? view({ lesson: 1 }) : enter());
  if (v.lesson) {
    place('phone');
    document.body.dataset.screen = 'lesson';
    return v.lesson === 1
      ? draw(
          '<h2>One job at the National</h2><p class="say">Ring first and the job is yours. Take the car. Leave your passenger at the garage. Or stay and win on New Year’s Night.</p>' +
            btn('need', 'What do I need?'),
          { need: () => view({ lesson: 2 }) }
        )
      : draw(
          back() +
            '<h2>One call</h2><p>Pack the night before. Bring a passenger. ' +
            price +
            '</p><p>Use the bank or the office and your call is gone.</p>' +
            btn('room', 'Into the room'),
          { back: lesson, room: enter }
        );
  }
  if (v.board) return notices(pg, lesson, true);
  if (!v.paper) {
    const bed = pg.log.findLast((e) => e.k === 'slept');
    // A long night is read in two goes.
    const notes = [[]];
    for (const x of morningNotes(pg)) {
      if (notes.at(-1).length && notes.at(-1).concat(x).join(' ').length > 170) notes.push([]);
      notes.at(-1).push(x);
    }
    const more = (v.note || 0) < notes.length - 1;
    place({ car: 'carnight', out: 'town', home: 'car' }[bed?.bed] || 'room');
    return draw(
      (pg.log.some((e) => e.day === d - 1 && e.k === 'case' && !e.boot && e.packed) ? item('packed', 'big') : '') + '<h2>' +
        (bed?.mate ? 'You shared with ' + N(bed.mate) : ({ bed: 'A room of your own', out: 'You went out', home: 'You drove back overnight' }[bed?.bed] || 'You slept in the car')) +
        '</h2>' +
        notes[v.note || 0].map((x) => '<p class="say">' + esc(x) + '</p>').join('') +
        btn('wake', more ? 'Go on' : 'Get up'),
      { wake: () => view(more ? { note: (v.note || 0) + 1 } : { paper: true }) }
    );
  }
  place('town');
  const board = pinned(pg)[0]?.day === d - 1;
  const sales = pg.log.filter((e) => e.day === d - 1 && e.k === 'shelfGone')
    .map((e) => e.item === 'case' ? 'second case' : 'camera');
  const hat = pg.log.find((e) => e.k === 'hatTotal' && e.day === d);
  const news = (hat ? '<p>' + item('hat') + ' Rev counted $' + hat.total + ' in the hat.</p>' : '') + (sales.length ? '<p>The ' + sales.join(' and ') + ' ' + (sales.length === 1 ? 'has' : 'have') + ' gone from the cupboard.</p>' : '');
  draw(
    '<div class="paper"><p class="name">The Courier</p><div class="date">' +
      date(d) +
      '<span>' +
      town(d) +
      '</span></div><h3>' +
      esc(headline(pg)) +
      '</h3><p>' +
      when(towns, springTowns)[d - 1] +
      '</p>' + news + '</div>' +
      btn('room', board ? 'Read the board' : d === T.cars ? 'What’s the call?' : 'Go in'),
    { room: board ? () => view({ board: true }) : lesson },
    'courier'
  );
}
