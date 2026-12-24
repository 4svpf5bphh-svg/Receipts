import { cap } from '../story/people.js';
import { sideName } from '../story/office.js';
import { SEATS } from '../rules/table.js';
import { profile } from '../story/profile.js';
import { lockerWords } from '../story/talk-words.js';
import { keepsakeNames } from '../story/keepsakes.js';
import { N } from '../story/start.js';
import { worn } from '../story/cupboard.js';
import { seatOf } from '../rules/state.js';
import { draw, face, esc, ps, btn, place, item } from './ui.js';
import { back, row, crew, portrait, pages, read } from './steps.js';

const people = SEATS.slice(1);
export function programme(pg, close, id, fromTalk = false) {
  place('locker');
  const list = () => programme(pg, close);
  const label = (x) => seatOf(pg, x).over + ' Over, ' + seatOf(pg, x).word + ' Word';
  const rows = pg.log.filter((e) => e.k === 'row' && ![e.a, e.b].includes('you'));
  const current = rows.reverse().find((e) => pg.rows.some((r) => r.a === e.a && r.b === e.b));
  const line = current ? lockerWords[(rows.length - 1 - rows.indexOf(current)) % lockerWords.length]
    .replace('{A}', N(current.a)).replace('{B}', N(current.b)) : '';
  if (!id)
    return draw(
      back('Room', 'close') + '<h2>Locker room</h2>' +
        crew(people, (x) => portrait(x, 'profile', label(x))) +
        (line ? '<p class="say">' + line + '</p>' : '') +
        row('profile', 'Your page', '', '›', 'you'),
      { close, profile: (x) => programme(pg, list, x) }, 'steps'
    );
  const { print: p, sections } = profile(pg, id);
  const who = seatOf(pg, id);
  const open = () => programme(pg, close, id, fromTalk);
  const next = people[(people.indexOf(id) + 1) % people.length];
  const topics = (i = 0) => pages(
    back('Programme', 'close') + '<h2>What you know</h2>',
    Object.keys(sections),
    (k) => row('section', esc(k), '', '›', k),
    { close: open, section: (k) => read(esc(k), sections[k], () => topics(Object.keys(sections).indexOf(k))) },
    4, 'options', i
  );
  const kit = ['boots', 'robe', 'tape', 'padlock'].flatMap((item) => {
    const event = pg.log.findLast((e) => e.who === id && e.item === item && ['gear', 'gearLost'].includes(e.k));
    return event?.k === 'gear' ? [worn(event)] : [];
  });
  const jobs = Object.entries({ 'Has the tin': pg.tonight.tin, 'Has the shirt': pg.tonight.ref,
    'Has the keys': pg.tonight.keys, 'Holds the belt': pg.belt }).filter(([, x]) => x === id).map(([k]) => k + '.');
  const stats = [[who.over, 'Over'], [who.word, 'Word'], ...(who.alignment ? [[cap(sideName[who.alignment]), 'to the crowd']] : [])];
  draw(
    back(fromTalk ? 'Talk' : 'Locker room', 'close') +
      (id === 'you' ? '<h2>' + esc(p.name) + '</h2><p>' + esc(p.fin) + '</p>' :
        face(id, '<h2>' + esc(p.name) + '</h2><p>Finisher · ' + esc(p.fin) + '</p>')) +
      '<div class="profile-numbers">' + stats.map(([n, k]) => '<span><b>' + n + '</b>' + k + '</span>').join('') + '</div>' +
      ps([kit.concat(jobs).join(' '), 'From ' + p.home.replace(/^The /, 'the ') + ' · ' + p.years + (Number(p.years) ? ' years' : ''), p.style].map(esc)) +
      (id === 'you' ? Object.entries(pg.me.keepsakes).map(([from, gift]) =>
        '<p class="keepsake">' + item(gift) + ' <span>' + keepsakeNames[gift] + ' · ' + N(from) + '</span></p>'
      ).join('') : '') +
      row('know', 'What you know') + btn('next', 'Next · ' + N(next)),
    { close, know: () => topics(), next: () => programme(pg, close, next, fromTalk) }, 'steps person-page'
  );
}
