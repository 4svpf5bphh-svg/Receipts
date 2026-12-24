import { draw, btn, esc } from './ui.js';
import { back } from './steps.js';
import { writing, effect } from '../story/notes.js';
import { N } from '../story/start.js';
const sizes = { vic: 20, silk: 18, colt: 23, birdie: 23, ox: 28, presidente: 18, you: 29 };
export function slip(r, i = 0, preview = false) {
  const tag = i ? 'button' : 'div';
  return (
    '<' +
    tag +
    ' class="note ' +
    (preview ? 'preview' : '') +
    '" ' +
    (i ? 'data-a="swap" data-v="' + i + '"' : '') +
    ' style="font-family:hand-' +
    r.by +
    ';font-size:' +
    sizes[r.by] +
    'px"><span>' +
    esc(writing(r)) +
    '</span><span class="sig">' +
    N(r.by) +
    '</span></' +
    tag +
    '>'
  );
}
export const pinned = (pg) => pg.log.filter((e) => e.k === 'wall').reverse();
export function notices(pg, close, fresh = false) {
  const all = pinned(pg);
  const show = (start, notes = all.slice(start, start + 3)) => {
    const current = notes[0];
    const isNew = fresh && current?.day === pg.day - 1;
    draw(
      '<div class="head">The notice board <span>' +
        (start + 3 < all.length ? '<button data-a="older">Older notes ›</button>' : all.length + ' pinned') +
        '</span></div>' +
        '<div class="pins">' +
        (notes.map((r, i) => slip(r, i)).join('') || '<p>No notes yet.</p>') +
        '</div>' +
        (isNew ? '<p>' + effect(current) + '</p>' : '') +
        (start ? back('Newer notes', 'newer') : btn('close', fresh ? 'Go in' : 'Back to the room')),
      {
        close,
        older: () => show(start + 3),
        newer: () => show(start - 3),
        swap: (i) => {
          const copy = notes.slice();
          [copy[0], copy[i]] = [copy[i], copy[0]];
          show(start, copy);
        }
      },
      'cork'
    );
  };
  show(0);
}
