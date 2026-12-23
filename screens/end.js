import { face, place, btn, draw, ps, esc, $ } from './ui.js';
import { summary, results, ending, reveal, asText } from '../story/lastpage.js';
import { date, town } from '../story/start.js';
import { toCode } from '../solo/game.js';

function pages(lines) {
  const pages = [''];
  for (const text of lines) {
    if (pages.at(-1) && (pages.at(-1) + ' ' + text).trim().split(/\s+/).length > 80) pages.push('');
    pages[pages.length - 1] += text + '\n';
  }
  return pages.map((x) => x.trim().split('\n'));
}
export function end({ g, v, view, again }) {
  const S = g.S,
    p = S.seats[0];
  place(S.gone === 'you' ? 'office' : S.left === 'you' ? 'phone' : S.gone ? 'locker' : 'ring');
  const sections = summary(S, g.trail),
    firstNight = sections.length;
  S.nights.forEach((_, i) =>
    pages(reveal(S, i + 1)).forEach((lines) => sections.push({ title: date(i + 1) + ' · ' + town(i + 1), lines }))
  );
  const i = v.i ?? -1,
    s = sections[i],
    next = sections[i + 1];
  const copy = async () => {
    const text = asText(S, 'You', g.trail, await toCode(g.save));
    try {
      await navigator.clipboard.writeText(text);
      $('[data-a=copy]').textContent = 'Copied';
    } catch {
      draw('<textarea readonly aria-label="Your season">' + esc(text) + '</textarea>' + btn('back', 'Back'), {
        back: () => view(v)
      });
      $('textarea').select();
    }
  };
  const front =
    '<p class="lab">' + date(S.day) + ' · ' + town(S.day) + '</p><h2>' + results[p.end] + '</h2><p class="say">' + ending(S) + '</p>';
  const body = s
    ? btn('back', '‹ Previous', '', 'alt') +
      (s.id ? face(s.id, '<h2>' + s.title + '</h2>') : '<h2>' + s.title + '</h2>') +
      '<div class="paper">' +
      ps(s.lines) +
      '</div>'
    : front;
  draw(
    body +
      (next ? btn('next', i + 1 === firstNight ? 'Every night, one by one' : next.title) : '') +
      btn('copy', 'Copy the season', '', 'alt') +
      (i + 1 >= firstNight ? btn('again', 'Go again') : ''),
    { copy, again, next: () => view({ i: i + 1 }), back: () => view({ i: i - 1 }) },
    'low'
  );
}
