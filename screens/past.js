// Every season that has been finished on this phone.
import { AIMS } from '../rules/table.js';
import { aimNames, results } from '../story/goals.js';
import { past } from '../solo/past.js';
import { ask, read } from './steps.js';
import { $, btn, draw, esc, link, place } from './ui.js';

export async function copy(text, close) {
  try {
    await navigator.clipboard.writeText(text);
    const b = $('[data-a=copy]');
    if (b) b.textContent = 'Copied';
  } catch {
    draw('<h2>Your season</h2><p class="say">Your phone won’t let the game copy it. Hold your finger on the words, select all, and copy.</p><textarea readonly aria-label="Your season">' + esc(text) + '</textarea>' + btn('back', 'Back'), { back: close });
    $('textarea').select();
  }
}
export function pastSeasons(close) {
  const { seasons, best } = past(),
    list = () => pastSeasons(close);
  place('board');
  const one = (s) => read({ h: results[s.level], sub: aimNames[s.aim], back: list, lines: s.text.split('\n').filter(Boolean).slice(1).map(esc), limit: 7, foot: link('copy', 'Copy the season'), acts: { copy: () => copy(s.text, () => one(s)) } });
  ask({
    place: 'board', h: 'Past seasons', back: close, options: [{ v: 'best', t: 'The best you’ve done', hint: Object.keys(best).length + ' of ' + AIMS.length + ' reasons tried' }, ...seasons.map((s, i) => ({ v: i, t: results[s.level], hint: aimNames[s.aim] + '. ' + esc(s.line) }))],
    done: (i) => (i === 'best' ? read({ h: 'The best you’ve done', back: list, limit: 8, lines: AIMS.map((k) => [aimNames[k], best[k] ? results[best[k]] : 'Not yet']) }) : one(seasons[i]))
  });
}
