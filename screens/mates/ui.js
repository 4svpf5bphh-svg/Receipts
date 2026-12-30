import { isFace } from '../../rules/table.js';
import { esc, $, call, draw, place, btn } from '../ui.js';
import { ownArt, faceArt } from '../art.js';
import { name } from '../../story/mates/words.js';

export { $, btn, call, place };
export const text = value => esc(value).replaceAll("'", '&#39;');
export const p = value => value ? `<p>${text(value)}</p>` : '';
export const labels = lines => `<ul class="six-list">${lines.map(line => `<li>${text(line)}</li>`).join('')}</ul>`;
export const control = (action, label, sub, value = '', off = false) =>
  btn(action, text(label), sub ? text(sub) : '', '', value, off);
export const goButton = (label = 'On', action = 'next') => control(action, label);
export const backButton = (label = 'Back', action = 'back') => `<button class="link six-back" data-a="${action}">‹ ${text(label)}</button>`;
export function page(kind, title, content, actions, art = 'locker') {
  place(art);
  draw(`<div class="six" data-six="${kind}"><h2>${text(title)}</h2>${content}</div>`, actions, 'full');
}
export function portrait(v, id, sub = '', showName = true) {
  const person = v.roster[id];
  if (!person) return '';
  const feeling = person.likeMe > 1 ? 'friendly' : person.likeMe < -1 ? 'guarded' : undefined;
  const art = person.human ? ownArt(isFace(person.face) ? person.face : 'you1') : faceArt(person.face, feeling);
  return `<div class="who six-who"><div class="face" aria-hidden="true"><i style="background-image:url(${text(art)})"></i></div><div>${showName ? `<h3>${text(name(v, id))}</h3>` : ''}${p(sub)}</div></div>`;
}
