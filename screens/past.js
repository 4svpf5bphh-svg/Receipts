import { past } from '../solo/past.js';
import { results } from '../story/levels.js';
import { aimNames } from '../story/start.js';
import { AIMS } from '../rules/table.js';
import { back, pages, row } from './steps.js';
import { btn, draw, esc, place, $ } from './ui.js';

export async function copyText(text, close) {
  try {
    await navigator.clipboard.writeText(text);
    $('[data-a=copy]').textContent = 'Copied';
  } catch {
    draw('<textarea readonly aria-label="Your season">' + esc(text) + '</textarea>' + btn('back', 'Back'), { back: close });
    $('textarea').select();
  }
}
// Every season that has been finished here, and which of the eight reasons still need a major victory.
export function pastSeasons(close) {
  const { seasons, best } = past();
  place('board');
  const list = () =>
    pages(
      back('Back', 'reasons') + '<h2>Past seasons</h2>',
      seasons.map((s, i) => ({ ...s, i })),
      (s) => row('open', results[s.level], aimNames[s.aim] + ' · ' + esc(s.line), '›', s.i),
      { reasons, open: (i) => season(seasons[i]) },
      4,
      'options'
    );
  const season = (s) => {
    const lines = s.text.split('\n').filter(Boolean).slice(2);
    draw(
      back('Seasons') + '<h2>' + results[s.level] + '</h2><button class="link" data-a="copy">Copy the season</button>' +
        '<div class="paper season">' + lines.map((x) => '<p>' + esc(x) + '</p>').join('') + '</div>',
      { back: list, copy: () => copyText(s.text, () => season(s)) },
      'scroll'
    );
  };
  const reasons = () => {
    const line = (k) => '<p>' + aimNames[k] + '<span>' + (best[k] ? results[best[k]] : 'Not yet') + '</span></p>';
    draw(
      back('Back', 'close') + '<h2>Why you came</h2><p>The best you’ve done with each reason.</p>' +
        '<div class="rows">' + AIMS.map(line).join('') + '</div>' + btn('list', 'Read a past season'),
      { close, list },
      'steps'
    );
  };
  reasons();
}
