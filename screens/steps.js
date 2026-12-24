import { draw, small, esc, ps } from './ui.js';
import { N } from '../story/start.js';

export const back = (label = 'Back', a = 'back') => '<button class="link" data-a="' + a + '">‹ ' + label + '</button>';
export function row(a, title, hint = '', price = '›', v = '', chosen = false, off = false) {
  return (
    '<button class="choice" data-a="' +
    a +
    '" data-v="' +
    esc(v) +
    '" ' +
    (off ? 'disabled' : '') +
    ' aria-pressed="' +
    chosen +
    '">' +
    title +
    (hint ? '<small>' + hint + '</small>' : '') +
    '<i>' +
    price +
    '</i></button>'
  );
}
export function portrait(id, a, line = '', selected = false, tags = '', mug = small(id), dot = false) {
  return (
    '<button class="' +
    (dot ? 'word' : '') +
    '" data-a="' +
    a +
    '" data-v="' +
    id +
    '" aria-pressed="' +
    selected +
    '">' +
    mug.replace('</i>', tags ? '<span class="tag">' + tags + '</span></i>' : '</i>') +
    '<b>' +
    N(id) +
    '</b>' +
    line +
    '</button>'
  );
}
export const crew = (xs, render) => '<div class="crew">' + xs.map(render).join('') + '</div>';
// Navigation is local to an unanswered question.
export function pages(title, xs, render, acts, limit = 4, cls = '', start = 0) {
  const show = (i) =>
    draw(
      title +
        '<div class="' +
        cls +
        '">' +
        xs
          .slice(i, i + limit)
          .map(render)
          .join('') +
        '</div>' +
        (xs.length > limit
          ? '<div class="pager">' +
            (i ? back('Previous', 'prev') : '') +
            (i + limit < xs.length ? '<button class="link" data-a="more">More ›</button>' : '') +
            '</div>'
          : ''),
      { ...acts, prev: () => show(i - limit), more: () => show(i + limit) },
      'steps'
    );
  show(Math.max(0, Math.floor(start / limit) * limit));
}
export function read(title, lines, close, limit = 3) {
  pages(
    back('Back', 'close') + '<h2>' + title + '</h2>',
    lines.length ? lines : ['Nothing yet.'],
    (x) => ps([esc(x)]),
    { close },
    limit,
    'entries'
  );
}
