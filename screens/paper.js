import { esc, draw, btn, place } from './ui.js';
import { T } from '../rules/table.js';
import { date, town } from '../story/start.js';
import { lesson } from '../story/plain.js';
import { notice, paperLines } from '../story/match.js';
import { morningNotes } from '../story/morning.js';

export function paper({ pg, go, v, view }) {
  if (v.lesson) {
    document.body.dataset.screen = 'lesson';
    place('phone');
    return draw('<h2>One job at the National</h2><p>' + lesson + '</p>' + btn('room', 'Into the room'), {
      room: () => go({ wait: true })
    });
  }
  place('motel');
  const news = paperLines(pg),
    notes = morningNotes(pg);
  const scores = Math.max(1, pg.nights.at(-1).results.length);
  const section = (x) => '<div class="sec"><p>' + esc(x) + '</p></div>';
  draw(
    `<div class="paper"><h2>The Courier</h2><p>${date(pg.day)} · ${town(pg.day)}</p>
    ${news.slice(0, scores).map(section).join('')}</div>
    ${btn('room', pg.day === T.cars ? 'What’s the call?' : 'Into the room')}
    <div class="paper">${news.slice(scores).map(section).join('')}
    <p>Small court notices</p><p>${notice(pg.day)}</p></div><div class="rem">${notes.map((x) => '<p>' + esc(x) + '</p>').join('')}</div>`,
    { room: () => (pg.day === T.cars ? view({ lesson: true }) : go({ wait: true })) }
  );
}
