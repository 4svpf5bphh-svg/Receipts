import { face, place, btn, draw, ps, esc } from './ui.js';
import { summary, results, ticks, ending, reveal, asText } from '../story/lastpage.js';
import { date, town, N } from '../story/start.js';
import { letter } from '../story/keepsakes.js';
import { toCode } from '../solo/game.js';
import { addSeason } from '../solo/past.js';
import { carry } from '../rules/season.js';
import { rooms } from '../story/burdens.js';
import { isSpring } from '../story/calendar.js';
import { copyText } from './past.js';

export function end({ g, v, view, again }) {
  const S = g.S,
    p = S.seats[0];
  const text = async () => asText(S, 'You', g.trail, await toCode(g.save));
  // Kept as soon as it is over, so that nothing on this page can lose it.
  g.kept ??= text().then((words) =>
    addSeason({ seed: g.save.seed, aim: p.aim, level: p.marks.level, line: date(S.day) + ', ' + town(S.day), text: words }));
  const sent = letter(S);
  if (sent && !v.letterRead) {
    place('board');
    return draw('<div class="head">A letter for ' + (sent.to === 'you' ? 'you' : N(sent.to)) + '</div>' +
      '<article class="departure-letter" style="--hand:hand-' + sent.hand + '"><p>' +
      esc(sent.prose) + '</p><p>' + esc(sent.signed) + '</p></article>' + btn('next', 'How it ended'),
      { next: () => view({ letterRead: true }) }, 'cork letter');
  }
  place(v.i === 0 ? rooms[p.burden] : S.gone === 'you' ? 'office' : S.left === 'you' ? 'garage' : S.gone ? 'locker' : 'ring');
  const sections = summary(S, g.trail).flatMap((s) => {
      const chunks = [[]];
      for (const line of s.lines) {
        if (chunks.at(-1).length && chunks.at(-1).join(' ').length + line.length > 295) chunks.push([]);
        chunks.at(-1).push(line);
      }
      return chunks.map((lines, i) => ({ ...s, lines, title: s.title + (i ? ' · continued' : '') }));
    }),
    firstNight = sections.length;
  sections.push({ title: 'Every night, one by one', lines: [] });
  S.nights.forEach((_, i) => sections.push({ title: date(i + 1) + ' · ' + town(i + 1), lines: reveal(S, i + 1, g.trail) }));
  const i = v.i ?? -1,
    s = sections[i],
    next = sections[i + 1];
  const leave = () =>
    draw(
      '<h2>Go again?</h2><p>This season is kept under Past seasons, on the first page.</p>' +
        (isSpring() ? '' : btn('spring', 'Carry on in the spring', 'They remember what you did. Your debt comes too')) +
        btn('again', 'Start a new season', 'Everybody forgets', isSpring() ? '' : 'alt') + '<button class="link" data-a="back">Stay on this page</button>',
      { back: () => view(v), again: () => g.kept.then(() => again()), spring: () => g.kept.then(() => again(carry(S))) },
      'steps'
    );
  const tick = (x) =>
    '<p class="' + (x.yes ? 'yes' : 'no') + '"><b>' + (x.yes ? '✓' : '✗') + '</b><span><strong>' + x.title + '</strong>' + x.text + '</span></p>';
  const front =
    '<p class="lab">' + date(S.day) + ' · ' + town(S.day) + '</p><h2 class="level">' + results[p.marks.level] + '</h2>' +
    '<div class="ticks">' + ticks(S, p).map(tick).join('') + '</div><p>' + ending(S) + '</p>';
  const body = s
    ? '<button class="link" data-a="back">‹ Previous</button>' +
      (s.id ? face(s.id, '<h2>' + s.title + '</h2>') : '<h2>' + s.title + '</h2>') +
      '<div class="paper summary">' +
      (i === firstNight
        ? sections
            .slice(i + 1)
            .map((n, j) => btn(j ? 'night' : 'next', n.title, '', 'alt', i + j + 1))
            .join('')
        : ps(s.lines)) +
      '</div>'
    : front;
  draw(
    body +
      (next && i !== firstNight ? btn('next', i + 1 === firstNight ? 'Every night, one by one' : next.title) : '') +
      (i < firstNight || !next ? '<button class="link" data-a="copy">Copy the season</button>' : '') +
      (i + 1 === firstNight || !next ? btn('leave', 'Go again') : ''),
    { copy: () => text().then((words) => copyText(words, () => view(v))), leave, night: (x) => view({ ...v, i: Number(x) }), next: () => view({ ...v, i: i + 1 }), back: () => view({ ...v, i: i - 1 }) },
    i === firstNight ? 'scroll' : 'low'
  );
}
