import { isFace } from '../../rules/table.js';
import { esc, $, call, draw, place, btn, head as sharedHead } from '../ui.js';
import { ownArt, faceArt } from '../art.js';
import { name } from '../../story/mates/words.js';
import { letterLines } from '../../story/mates/look.js';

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
// The way back always sits above the heading, as it does in the solo game.
const BACK = /^<button class="link six-back".*?<\/button>/;
export function page(kind, title, content, actions, art = 'locker', { quiet = false, keep = false } = {}) {
  place(art);
  const lead = title && content.match(BACK)?.[0] || '';
  draw(`<div class="six" data-six="${kind}">${lead}${title ? `<h2>${text(title)}</h2>` : ''}${content.slice(lead.length)}</div>`, actions,
    'full six-pane' + (keep ? ' keep-action' : ''), quiet);
}

function faceURL(v, id) {
  const person = v.roster[id];
  if (!person) return '';
  const limit = v.rules >= 2 ? 1 : 2;
  const feeling = person.likeMe >= limit ? 'friendly' : person.likeMe <= -limit ? 'guarded' : undefined;
  return person.human ? ownArt(isFace(person.face) ? person.face : 'you1') : faceArt(person.face, feeling);
}
// Drawn, because a phone turns the character for an envelope into a cartoon.
const ENVELOPE = '<svg class="env" viewBox="0 0 36 25" role="img" aria-label="Envelope"><path fill="#efe4c8" stroke="#6b5a41" d="M.5.5h35v24H.5z"/><path fill="none" stroke="#6b5a41" stroke-width="1.5" d="M1 1l17 13L35 1"/><circle cx="18" cy="14" r="4" fill="#b32b20"/></svg>';
const belt = (v, id) => id === v.champ ? '<u class="belt">Champion</u>' : '';
export function portrait(v, id, sub = '', showName = true) {
  const art = faceURL(v, id);
  if (!art) return '';
  return `<div class="who six-who"><div class="face" role="img" aria-label="${text(name(v, id))}"><i style="background-image:url(${text(art)})"></i>${belt(v, id)}</div><div>${showName ? `<h3>${text(name(v, id))}</h3>` : ''}${p(sub)}</div></div>`;
}
export function mug(v, id, cls = '', sealed = false, champion = false) {
  const envelope = sealed ? ENVELOPE : '';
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
  `<div class="pick">${p(title)}<div>${entries.map(([key, label, off, pic]) => `<button data-a="${action}" data-v="${text(key)}" aria-pressed="${String(chosen) === String(key)}"${off ? ' disabled' : ''}>${pic || ''}${text(label)}</button>`).join('')}</div>${p(hint, 'hint')}</div>`;
// The same sheet of paper for the ones that you write and the ones that you're sent.
export const letter = (v, e) => `<div class="note">${e.from === v.seat ? p(`${name(v, e.to)},`) : ''}${letterLines(v, e).map(line => p(line)).join('')}${p(e.from === v.seat ? 'You' : name(v, e.from), 'by')}</div>`;
