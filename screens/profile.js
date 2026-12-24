import { SEATS } from '../rules/table.js';
import { profile } from '../story/profile.js';
import { N } from '../story/start.js';
import { worn } from '../story/cupboard.js';
import { seatOf } from '../rules/state.js';
import { draw, face, esc, ps, btn, place } from './ui.js';
import { back, row, crew, portrait, pages, read } from './steps.js';

const people = SEATS.slice(1);
export function programme(pg, close, id, fromTalk = false) {
  place('locker');
  const list = () => programme(pg, close);
  const label = (x) => seatOf(pg, x).over + ' Over, ' + seatOf(pg, x).word + ' Word';
  if (!id)
    return draw(
      back('Room', 'close') + '<h2>Locker room</h2>' +
        crew(people, (x) => portrait(x, 'profile', label(x))) +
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
  const stats = [[who.over, 'Over'], [who.word, 'Word'], ...(who.alignment ? [[who.alignment === 'good' ? 'Good guy' : 'Bad guy', 'to the crowd']] : [])];
  draw(
    back(fromTalk ? 'Talk' : 'Locker room', 'close') +
      (id === 'you' ? '<h2>' + esc(p.name) + '</h2><p>' + esc(p.fin) + '</p>' :
        face(id, '<h2>' + esc(p.name) + '</h2><p>Finisher · ' + esc(p.fin) + '</p>')) +
      '<div class="profile-numbers">' + stats.map(([n, k]) => '<span><b>' + n + '</b>' + k + '</span>').join('') + '</div>' +
      ps([kit.concat(jobs).join(' '), 'From ' + p.home.replace(/^The /, 'the ') + ' · ' + p.years + (Number(p.years) ? ' years' : ''), p.style].map(esc)) +
      row('know', 'What you know') + btn('next', 'Next · ' + N(next)),
    { close, know: () => topics(), next: () => programme(pg, close, next, fromTalk) }, 'steps person-page'
  );
}
