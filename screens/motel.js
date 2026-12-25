// Last thing at night. A bed, a case, and a telephone in the corridor.
import { T } from '../rules/table.js';
import { beds } from '../story/road.js';
import { holidayName } from '../story/calendar.js';
import { ring } from '../story/office.js';
import { excuse, packedSeen } from '../rules/record.js';
import { parts } from '../story/claims.js';
import { and, cap, num, obj } from '../story/people.js';
import { done, page } from './app.js';
import { ask, people, row } from './steps.js';
import { btn, call, draw, link, place, ps } from './ui.js';

export function motel(q) {
  const pg = page(),
    p = pg.me,
    a = { bed: null, pack: null, call: null, home: false };
  const sore = Object.keys(p.body).filter((k) => p.body[k]);
  const text = { bed: beds.bed(q.rested), half: beds.half(q.mate), car: beds.car() };
  const bed = () =>
    ask({
      place: 'motel', h: 'Where do you sleep?', lines: ['You’ve got $' + p.cash + '. ' + (sore.length ? cap(and(sore.map((k) => 'your ' + parts[k]))) + (sore.length > 1 || sore[0] === 'hands' ? ' hurt.' : ' hurts.') : 'Nothing hurts.')],
      options: ['bed', 'half', 'car'].map((k) => ({ v: k, t: text[k][0], hint: text[k][1], end: T.bed[k] ? '$' + T.bed[k] : 'Free', off: !q.beds.includes(k) })),
      done: (k) => ((a.bed = k), (q.home ? home : room)())
    });
  // There are two seats on the bus, whoever asks.
  const home = () => ask({ place: 'town', h: 'Home for ' + holidayName() + '?', lines: ['There are ' + num(T.home.most) + ' seats on the bus, and somebody else might want them. It would mend everything. You’d miss tomorrow’s show, and it’s a big one.' + (pg.next.matches.some((m) => m.top && [m.w, m.l].includes('you')) ? ' You’re on top of it.' : '')], back: bed, options: [{ v: false, t: 'Stay with the company' }, { v: true, t: 'Ask for a seat' }], done: (v) => ((a.home = v), room()) });
  const back = () => (q.home ? home() : bed());
  const packed = () => (a.pack === null ? !!p.packed : a.pack);
  function room() {
    place('room');
    call('');
    const why = p.locks ? 'She’s changed the locks. Everything that you own is in there, and so is her solicitor’s letter' : packed() ? 'Anybody you share a room with will see. Somebody might notice in the morning' : pg.me.signed && !pg.me.owned ? 'You can’t go anywhere until it’s been packed for ' + num(T.packed) + ' nights' : 'Only somebody who’s going somewhere needs it packed';
    draw(
      link('back', '‹ Back') + '<h2>Before you turn the light out</h2>' + ps([a.call ? 'You’re going to ring the owner about ' + obj(a.call) + '.' : ''], 'say') +
        '<div class="list">' + row('pack', packed() ? 'Your case is packed' : 'Your case isn’t packed', why, p.locks ? '' : packed() ? 'Unpack' : 'Pack', '', { off: p.locks, thing: packed() ? 'packed' : 'case' }) + (q.call.length && !a.call ? row('call', 'Ring the owner', 'You’ve got one call all season. It’s this, or the National') : a.call ? row('call', 'Don’t ring her after all') : '') + '</div>' + btn('on', 'Turn the light out'),
      { back, pack: () => ((a.pack = !packed()), room()), call: () => (a.call ? ((a.call = null), room()) : owner()), on: () => done(0, a) },
      'steps'
    );
  }
  const about = (id) => {
    const seen = packedSeen(pg, id),
      { said, letter } = excuse(pg, id);
    return letter === id ? 'it’s the locks. You’ve seen the letter' : [seen && (seen.packed ? 'you’ve seen it packed' : 'you’ve seen it open'), said === 'locks' && 'says it’s the locks'].filter(Boolean).join(', ');
  };
  const owner = () => people({ place: 'phone', h: 'Whose case is packed?', lines: ring, back: room, ids: q.call, line: (id) => about(id), done: (id) => ((a.call = id), room()) });
  bed();
}
