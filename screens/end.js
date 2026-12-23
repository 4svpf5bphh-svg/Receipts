import { place, btn, draw, ps, esc, $ } from './ui.js';
import { standings, results, ending, reveal, nearly, asText } from '../story/lastpage.js';
import { date, town, aimName } from '../story/start.js';
import { toCode } from '../solo/game.js';


function pages(lines) {
  const pages = [''];
  for (const text of lines) {
    if ((pages.at(-1) + ' ' + text).trim().split(/\s+/).length > 80) pages.push('');
    pages[pages.length - 1] += text + '\n';
  }
  return pages.map((x) => x.trim().split('\n'));
}
export function end({ g, v, view, again }) {
  const S = g.S,
    p = S.seats[0];
  place(S.gone === 'you' ? 'office' : S.left === 'you' ? 'car' : S.gone ? 'locker' : 'ring');
  const sections = [{ title: 'The six', lines: standings(S) }];
  S.nights.forEach((_, i) =>
    pages(reveal(S, i + 1)).forEach((lines) => sections.push({ title: date(i + 1) + ' · ' + town(i + 1), lines }))
  );
  const calls = S.nights.flatMap((_, i) => nearly(S, i + 1));
  for (const lines of pages(calls.length ? calls : ['Nobody passed up a call.'])) sections.push({ title: 'Not tonight', lines });
  const i = v.i ?? -1,
    s = sections[i];
  const next = sections[i + 1];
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
  const front = `<p class="lab">Receipts · ${date(S.day)}</p><h2>${results[p.end]}</h2>
    <p class="say">${ending(S)}</p><p>${aimName(p)} · ${town(S.day)}</p>`;
  draw(
    (s ? btn('back', '‹ Previous', '', 'alt') + '<div class="paper"><h3>' + s.title + '</h3>' + ps(s.lines) + '</div>' : front) +
      (next ? btn('next', i < 0 ? 'What they came for' : next.title) : '') +
      btn('copy', 'Copy the season', '', 'alt') +
      (!next ? btn('again', 'Go again') : ''),
    { copy, again, next: () => view({ i: i + 1 }), back: () => view({ i: i - 1 }) },
    'low'
  );
}
