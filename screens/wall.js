// Everybody's face down the side, the big nights along the top, and a ring for every night that they've said.
import { recap } from '../story/recap.js';
import { columns, wall } from '../story/wall.js';
import { dossier } from '../story/memory.js';
import { N } from '../story/people.js';
import { page } from './app.js';
import { read } from './steps.js';
import { btn, call, draw, link, mug, place, ps } from './ui.js';

const ring = (r, day, says) => (r.said[day] ? '<i class="ring ' + r.said[day] + '" role="img" aria-label="' + says + '"></i>' : '');
export function whoSaid(back) {
  const pg = page(),
    cols = columns(pg);
  const head = '<p class="top"><span></span>' + cols.map((c) => '<b class="' + c.state + '">' + c.label + '</b>').join('') + '<b>None</b></p>';
  const row = (r) =>
    '<button class="line' + (r.two && r.id !== 'you' ? ' two' : '') + '" data-a="who" data-v="' + r.id + '"' + (r.id === 'you' ? ' disabled' : '') + '>' + mug(r.id) +
    cols.map((c) => '<span class="' + c.state + '">' + ring(r, c.day, N(r.id) + ' said ' + c.label) + '</span>').join('') + '<span>' + ring(r, 0, N(r.id) + ' said none') + '</span>' +
    (r.notes.length ? '<em>' + r.notes.join('. ') + '</em>' : '') + '</button>';
  place('board');
  call('');
  draw(
    link('back', '‹ Back') + '<h2>Who said what</h2><div class="wall">' + head + wall(pg).map(row).join('') + '</div>' +
      '<p class="hint">A ring is the night they say he asked about. Dotted, and they said it to somebody else. Red, and it’s two stories.</p>',
    { back, who: (id) => read({ h: N(id), who: id, back: () => whoSaid(back), lines: dossier(pg, id) }) },
    'steps notebook'
  );
}
// The way in from anywhere that you've got to decide about somebody.
export const look = (again) => ({ foot: link('faces', 'Who said what ›'), acts: { faces: () => whoSaid(again) } });

// What you see first when you've been away.
export function where(then) {
  const { sub, parts } = recap(page());
  place('locker');
  call('');
  draw('<p class="sub">' + sub + '</p><h2>Where you were</h2>' + parts.map(([h, lines]) => '<div class="part"><b>' + h + '</b>' + ps(lines) + '</div>').join('') + btn('on', 'Carry on'), { on: then }, 'steps');
}
