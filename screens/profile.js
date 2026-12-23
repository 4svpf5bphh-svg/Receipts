import { SEATS } from '../rules/table.js';
import { profile } from '../story/profile.js';
import { role } from '../story/plain.js';
import { N } from '../story/start.js';
import { draw, btn, small, esc, ps } from './ui.js';

// Transient navigation. Return to exactly the same unsubmitted offer or room.
export function programme(pg, back, id) {
  const open = (who) => programme(pg, back, who);
  const faces =
    '<div class="crew">' +
    SEATS.map(
      (x) =>
        '<button data-a="profile" data-v="' +
        x +
        '">' +
        small(x) +
        N(x) +
        (x === 'you' ? '' : '<span>' + role(pg.tonight, x) + '</span>') +
        '</button>'
    ).join('') +
    '</div>';
  let body = '<h2>Who’s who</h2>' + faces;
  if (id) {
    const { print: p, sections } = profile(pg, id);
    body =
      `<div class="paper programme"><div class="got">${small(id)}<h2>${esc(p.name)}</h2></div>
      <p>From ${esc(p.home)} · ${esc(p.years)}${Number(p.years) ? ' years' : ''}</p>
      ${ps([p.gimmick, p.style, p.copy].map(esc))}
      <h2>${esc(p.fin)}</h2>${p.fin !== p.detail ? ps([esc(p.detail)]) : ''}</div>
      <h2>What you know</h2>` +
      Object.entries(sections)
        .map(
          ([heading, lines]) =>
            '<div class="rem"><h3>' +
            esc(heading) +
            '</h3>' +
            (lines.length ? ps(lines.map(esc)) : '<p>Nothing yet.</p>') +
            '</div>'
        )
        .join('') +
      faces;
  }
  draw(btn('close', '‹ Back', '', 'alt') + '<p class="lab">Official programme · 50¢</p>' + body, { close: back, profile: open });
}
