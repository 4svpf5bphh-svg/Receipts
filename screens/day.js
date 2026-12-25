// The dressing room. Everything that you can do before the bell starts from here, and it always comes back here.
import { SHOWS, T } from '../rules/table.js';
import { packedSeen } from '../rules/record.js';
import { date, town } from '../story/calendar.js';
import { heading, owing, seen, status, tag, talkers, tonight, visits } from '../story/hub.js';
import { lookOf } from '../story/looks.js';
import { heardText } from '../story/news.js';
import { N, names } from '../story/people.js';
import { answer, app, page, save } from './app.js';
import { board } from './board.js';
import { card } from './card.js';
import { play } from './feed.js';
import { calledIn, favour, office } from './office.js';
import { you } from './notes.js';
import { cupboard, tin } from './things.js';
import { ask, crew, read, tell } from './steps.js';
import { talk, wants } from './talk.js';
import { btn, call, draw, link, place, setFaces } from './ui.js';

// The faces change with what's happened between you, and a case that you've seen packed stays on them.
export function faces(pg) {
  const six = pg.cast.filter((x) => x !== 'you');
  setFaces(Object.fromEntries(six.map((id) => [id, lookOf(pg, id)])), six.filter((id) => packedSeen(pg, id)?.packed && pg.gone !== id));
}
const key = (q) => page().day * 1000 + q.id;
export const later = (q) => {
  app.game.save.aside.push(key(q));
  return day();
};
export function day() {
  const g = app.game,
    scenes = g.news();
  g.saw();
  if (scenes.length) return play(scenes, day);
  save();
  const pg = g.page,
    all = g.questions,
    q = all.find((x) => x.ask === 'day');
  faces(pg);
  if (!q) return app.next();
  if (q.late) return tell({ place: 'town', sub: date(pg.day), h: 'You’re still on the road', lines: ['Somebody might stop for you. If they do, you’ll be going straight from the car to the curtain, so make up your mind now.'], go: 'Get changed', then: () => card(q) });
  const now = all.find((x) => ['office', 'favour'].includes(x.ask)) || all.find((x) => x.id && !g.save.aside.includes(key(x)));
  if (now?.ask === 'office') return calledIn(now);
  if (now?.ask === 'favour') return favour(now);
  if (now) return wants(now);
  hub(pg, all, q);
}
function hub(pg, all, q) {
  place('locker');
  call('');
  const six = pg.cast.filter((x) => x !== 'you'),
    waiting = (id) => all.find((x) => x.from === id),
    news = seen(pg),
    due = owing(pg),
    left = pg.today.left;
  const nav = [
    ['board', 'Board', pg.fell.length ? pg.fell.length + ' of ' + T.fold + ' down' : 'Big nights', pg.fell.length],
    ['tin', 'Tin', '$' + pg.lid, pg.has.tin === 'you'],
    ['office', 'Booker', pg.me.slate ? 'You owe $' + pg.me.slate : 'Office', pg.me.slate],
    ...(pg.shelf.length ? [['shop', 'Cupboard', 'Open', true]] : []),
    ['you', 'You', '$' + pg.me.cash, due.short]
  ];
  draw(
    '<div class="head"><b>Show ' + pg.day + ' of ' + T.last + '</b><span>' + date(pg.day) + ' · ' + town(pg.day) + '</span></div>' +
      '<button class="match" data-a="board"><b>' + heading(pg) + '</b>' + tonight(pg) + '</button>' +
      crew(six, { line: (id) => (waiting(id) ? 'wants a word' : status(pg, id)), tag: (id) => tag(pg, id), dot: waiting, off: (id) => pg.gone === id }) +
      (news.length ? '<button class="seen" data-a="seen"><span>' + news[0] + '</span>' + (news.length > 1 ? '<i>+' + (news.length - 1) + '</i>' : '') + '</button>' : '<p class="seen"></p>') +
      '<p class="owing' + (due.short ? ' short' : '') + '">' + due.text + '. You’ve got $' + pg.me.cash + '.</p>' +
      '<div class="nav n' + nav.length + '">' + nav.map(([a, t, hint, on]) => '<button data-a="' + a + '"' + (on ? ' class="on"' : '') + '>' + t + '<small>' + hint + '</small></button>').join('') + '</div>' +
      btn('card', 'Get changed', visits(left) + '.'),
    { who: (id) => (waiting(id) ? wants(waiting(id)) : talk(id)), board: () => board(day), tin: () => tin(day), office: () => office(day), shop: () => cupboard(day), you: () => you(day), seen: () => today(pg), card: () => ready(q, all, left) },
    'room'
  );
}
// Once you're changed there's no more talking. It says so once, if there's still somebody waiting.
function ready(q, all, left) {
  const waiting = all.filter((x) => x.id).map((x) => x.from);
  if (!waiting.length) return card(q);
  tell({ place: 'locker', h: names(waiting) + (waiting.length > 1 ? ' still want a word' : ' still wants a word'), lines: ['Once you’re changed, there’s no more talking.' + (left ? ' ' + visits(left) + '.' : '')], go: 'Get changed anyway', then: () => card(q), back: day });
}
function today(pg) {
  const pairs = talkers(pg),
    used = pg.log.some((e) => e.day === pg.day && ['heard', 'heardNothing'].includes(e.k)),
    heard = pg.log.filter((e) => e.day === pg.day && e.k === 'heard').map(heardText);
  read({
    h: 'What you’ve seen today', back: day, lines: [...heard, ...seen(pg)], limit: 6,
    foot: pairs.length && !used && pg.today.left ? btn('listen', 'Stand by the boiler', 'You’ll hear one thing that two people said today. It takes as long as going to see somebody') : '',
    acts: { listen: () => boiler(pairs) }
  });
}
function boiler(pairs) {
  ask({
    place: 'boiler', h: 'Who do you listen to?', lines: ['You can hear everything through the pipes. Once a day, before somebody comes to see what you’re doing.'], back: day,
    options: pairs.map((p) => ({ v: p, t: names(p) })),
    done(p) {
      answer(0, { listen: p });
      const [e] = app.game.take((x) => ['heard', 'heardNothing'].includes(x.k));
      save();
      tell({ place: 'boiler', h: e.k === 'heard' ? 'Through the pipes' : 'Nothing', lines: [e.k === 'heard' ? heardText(e) : names(p) + ' are talking about the weather. There’s a lot of it.'], then: day });
    }
  });
}
export { N, SHOWS, link };
