import { SEATS } from '../rules/table.js';
import { profile } from '../story/profile.js';
import { role } from '../story/plain.js';
import { draw, small, esc, ps } from './ui.js';
import { back, row, crew, portrait, pages, read } from './steps.js';

export function programme(pg, close, id) {
  const list = () => programme(pg, close);
  if (!id)
    return draw(
      back('Back', 'close') +
        '<h2>Who’s who</h2>' +
        crew(SEATS.slice(1), (x) => portrait(x, 'profile', role(pg.tonight, x))) +
        row('profile', 'Your page', '', '›', 'you'),
      { close, profile: (x) => programme(pg, list, x) },
      'steps'
    );
  const { print: p, sections } = profile(pg, id);
  const open = () => programme(pg, close, id);
  const topics = (i = 0) =>
    pages(
      back('Programme', 'close') + '<h2>What you know</h2>',
      Object.keys(sections),
      (k) => row('section', esc(k), '', '›', k),
      { close: open, section: (k) => read(esc(k), sections[k], () => topics(Object.keys(sections).indexOf(k))) },
      4,
      'options',
      i
    );
  draw(
    back('Back', 'close') +
      '<div class="paper programme"><div class="got">' +
      small(id) +
      '<h2>' +
      esc(p.name) +
      '</h2></div>' +
      '<p>From ' +
      esc(p.home) +
      ' · ' +
      esc(p.years) +
      (Number(p.years) ? ' years' : '') +
      '</p>' +
      ps([p.gimmick, p.style, p.copy].map(esc)) +
      '<h2>' +
      esc(p.fin) +
      '</h2>' +
      (p.fin !== p.detail ? ps([esc(p.detail)]) : '') +
      '</div>' +
      row('know', 'What you know'),
    { close, know: () => topics() },
    'steps'
  );
}
