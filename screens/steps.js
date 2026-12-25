// One decision to a screen. These are the ways of asking for one.
import { btn, call, draw, esc, face, item, link, mug, place, ps } from './ui.js';
import { N } from '../story/people.js';

const LONG = 6; // more than this, and it turns over
export const row = (a, title, hint = '', end = '›', v = '', { on = false, off = false, thing = '' } = {}) =>
  '<button class="choice' + (thing ? ' thing' : '') + '" data-a="' + a + '" data-v="' + esc(v) + '"' + (off ? ' disabled' : '') + (on ? ' aria-pressed="true"' : '') + '>' + (thing ? item(thing) : '') + '<b>' + title + '</b>' + (hint ? '<small>' + hint + '</small>' : '') + '<i>' + end + '</i></button>';
const head = ({ back, label = 'Back', sub, h, who, lines = [], more = '' }) => {
  const words = (h ? '<h2>' + h + '</h2>' : '') + ps(lines, 'say');
  return (back ? link('back', '‹ ' + label) : '') + (sub ? '<p class="sub">' + sub + '</p>' : '') + (who ? face(who, words) : words) + more;
};
// A list of things to choose from. Each one is {v, t, hint, end, off, thing}.
export function ask(s) {
  const { options, done, at = 0, foot = '', acts = {} } = s;
  if (s.place) place(s.place);
  if (!s.keep) call('');
  const size = options.length > LONG ? LONG - 1 : LONG,
    part = options.slice(at, at + size);
  const turn = (n) => () => ask({ ...s, at: n });
  draw(
    head(s) + '<div class="list">' + part.map((o, i) => row('pick', o.t, o.hint, o.end, at + i, o)).join('') + '</div>' +
      (options.length > size ? '<div class="pager">' + (at ? link('prev', '‹ Previous') : '<span></span>') + (at + size < options.length ? link('more', 'More ›') : '') + '</div>' : '') + foot,
    { pick: (i) => done(options[+i].v, options[+i]), prev: turn(at - size), more: turn(at + size), ...(s.back ? { back: s.back } : {}), ...acts },
    'steps ' + (s.cls || '')
  );
}
// Everybody's face, three to a line.
export const crew = (ids, { act = 'who', line = () => '', tag = () => '', dot = () => false, on = () => '', off = () => false } = {}) =>
  '<div class="crew n' + ids.length + '">' +
  ids.map((id) => '<button data-a="' + act + '" data-v="' + id + '"' + (off(id) ? ' disabled' : '') + (on(id) ? ' aria-pressed="true"' : '') + '>' + mug(id, tag(id)) + (on(id) ? '<em>' + on(id) + '</em>' : '') + '<b' + (dot(id) ? ' class="dot"' : '') + '>' + N(id) + '</b>' + (line(id) ? '<small>' + line(id) + '</small>' : '') + '</button>').join('') +
  '</div>';
export function people(s) {
  if (s.place) place(s.place);
  call('');
  draw(head(s) + crew(s.ids, s) + (s.foot || ''), { who: s.done, ...(s.back ? { back: s.back } : {}), ...(s.acts || {}) }, 'steps ' + (s.cls || ''));
}
// Something to read, a page at a time.
export function read({ lines, limit = 5, back, h, sub, who, label, at = 0, empty = 'Nothing yet.', foot = '', acts = {} }) {
  const list = lines.length ? lines : [empty],
    turn = (n) => () => read({ lines, limit, back, h, sub, who, label, at: n, empty, foot, acts });
  draw(
    head({ back, h, sub, who, label }) + '<div class="read">' + list.slice(at, at + limit).map((x) => (Array.isArray(x) ? '<p><small>' + x[0] + '</small>' + x[1] + '</p>' : '<p>' + x + '</p>')).join('') + '</div>' +
      (list.length > limit ? '<div class="pager">' + (at ? link('prev', '‹ Previous') : '<span></span>') + (at + limit < list.length ? link('more', 'More ›') : '') + '</div>' : '') + foot,
    { back, prev: turn(at - limit), more: turn(at + limit), ...acts },
    'steps'
  );
}
// One thing to say, and one way on.
export function tell({ place: p, then, go = 'Go on', cls = 'low', ...s }) {
  if (p) place(p);
  draw(head(s) + btn('on', go), { on: then }, cls);
}
export { head };
