import { isFace } from '../../rules/table.js';
import { esc, $, call, draw, place, btn, head as sharedHead } from '../ui.js';
import { ownArt, faceArt } from '../art.js';
import { name } from '../../story/mates/words.js';

export { $, btn, call, place };
export const text = value => esc(value).replaceAll("'", '&#39;');
export const p = (value, cls = '') => value ? `<p class="${cls}">${text(value)}</p>` : '';
export const labels = lines => `<div class="six-lines">${lines.map(line => p(line)).join('')}</div>`;
export const head = (label, right = '') => sharedHead(text(label), text(right));
export const control = (action, label, sub, value = '', off = false, { end, pic, pressed, hot } = {}) =>
  `<button class="row${pic ? ' pic' : ''}${hot ? ' hot' : ''}" data-a="${action}" data-v="${text(value)}"${off ? ' disabled' : ''}${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}>${pic || ''}<b>${text(label)}</b>${sub ? `<span>${text(sub)}</span>` : ''}${end ? `<em>${text(end)}</em>` : ''}</button>`;
export const goButton = (label = 'On', action = 'next', sub = '', alt = false, off = false, pic = '') =>
  btn(action, pic + text(label), sub ? text(sub) : '', alt ? 'alt' : '', '', off);
export const backButton = (label = 'Back', action = 'back') => `<button class="link six-back" data-a="${action}">‹ ${text(label)}</button>`;
export function page(kind, title, content, actions, art = 'locker', { quiet = false, keep = false } = {}) {
  place(art);
  draw(`<div class="six" data-six="${kind}">${title ? `<h2>${text(title)}</h2>` : ''}${content}</div>`, actions,
    'full six-pane' + (keep ? ' keep-action' : ''), quiet);
}

function faceURL(v, id) {
  const person = v.roster[id];
  if (!person) return '';
  const feeling = person.likeMe > 1 ? 'friendly' : person.likeMe < -1 ? 'guarded' : undefined;
  return person.human ? ownArt(isFace(person.face) ? person.face : 'you1') : faceArt(person.face, feeling);
}
const belt = (v, id) => id === v.champ ? '<u class="belt">Champion</u>' : '';
export function portrait(v, id, sub = '', showName = true) {
  const art = faceURL(v, id);
  if (!art) return '';
  return `<div class="who six-who"><div class="face" role="img" aria-label="${text(name(v, id))}"><i style="background-image:url(${text(art)})"></i>${belt(v, id)}</div><div>${showName ? `<h3>${text(name(v, id))}</h3>` : ''}${p(sub)}</div></div>`;
}
export function mug(v, id, cls = '', sealed = false, champion = false) {
  const envelope = sealed ? '<span class="env" aria-label="Envelope">✉</span>' : '';
  return `<i class="mug ${cls}" role="img" aria-label="${text(name(v, id))}" style="background-image:url(${text(faceURL(v, id))})">${champion ? belt(v, id) : ''}${envelope}</i>`;
}
export function mentionedFace(v, words) {
  const id = [...v.humans, ...v.npcs].find(id => id !== v.seat && words.includes(name(v, id)));
  return id ? mug(v, id, 'tiny') : '';
}
export function faceButton(v, id, action, sub, { hot = false, sealed = false, off = false, champion = false, label = name(v, id), value = id, pressed } = {}) {
  return `<button data-a="${action}" data-v="${text(value)}" class="${hot ? 'hot' : ''}"${off ? ' disabled' : ''}${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}>${mug(v, id, '', sealed, champion)}<b>${text(label)}</b>${sub ? `<span>${text(sub)}</span>` : ''}</button>`;
}
export const faces = (v, ids, action, details = () => ({})) => ids.map(id => {
  const { sub, ...flags } = details(id);
  return faceButton(v, id, action, sub, flags);
}).join('');
export const spots = entries => `<div class="spots" style="--spots:${entries.length}">${entries.map(([key, label, off, state = '']) =>
  `<button data-a="${key}" class="${state}"${off ? ' disabled' : ''}>${text(label)}</button>`).join('')}</div>`;
export const pickBar = (action, title, entries, chosen, hint) =>
  `<div class="pick">${p(title)}<div>${entries.map(([key, label, off]) => `<button data-a="${action}" data-v="${text(key)}" aria-pressed="${String(chosen) === String(key)}"${off ? ' disabled' : ''}>${text(label)}</button>`).join('')}</div>${p(hint, 'hint')}</div>`;
