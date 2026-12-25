// The picture behind everything, the words in front of it, and the buttons.
import { stopFilm } from './film.js';
import * as snd from './sound.js';
import { WHO } from '../story/people.js';
import { inSeason, isSpring } from '../story/calendar.js';

export const $ = (q) => document.querySelector(q);
const pane = $('#pane');
// What each place is called in the art folder, and what it sounds like.
const PLACE = {
  arena: ['curtain', 'arena'], barn: ['barn', 'ring'], ring: ['ring', 'ring'], cage: ['cage', 'ring'], collar: ['collar', 'ring'], count: ['count', 'locker'], beltUp: ['belt-up', 'ring'],
  locker: ['locker', 'locker'], office: ['office', 'locker'], board: ['board', 'locker'], cupboard: ['cupboard', 'locker'], tin: ['tin', 'locker'], votes: ['votes', 'locker'], court: ['court', 'locker'],
  boiler: ['boiler', 'locker'], collector: ['collector', 'locker'], mattress: ['mattress', 'locker'], bar: ['bar', 'locker'], alley: ['alley', 'arena'], drive: ['drive', 'car'], car: ['driveday', 'car'],
  carnight: ['carnight', 'car'], mirror: ['mirror', 'car'], garage: ['garage', 'motel'], garageCar: ['garage-car', 'motel'], phone: ['phonebox', 'motel'], motel: ['motel', 'motel'], room: ['motelroom', 'motel'],
  town: ['town', 'motel'], ward: ['hospital', 'motel'], fire: ['firealarm', 'motel']
};
const PEOPLE = Object.keys(WHO).filter((k) => k !== 'you');
let shown = null,
  asked = null,
  looks = {},
  packing = [];
// Whoever you've seen packing has it on their picture wherever they turn up, until you see that they've unpacked.
export const setFaces = (l, p) => {
  looks = l;
  packing = p;
};
const src = (k) => 'art/places/' + PLACE[k][0] + '.jpg',
  ready = {};
const load = (url) =>
  (ready[url] ??= new Promise((done) => {
    const i = new Image();
    i.onload = i.onerror = done;
    i.src = url;
  }));
export async function warm() {
  for (const k of ['locker', 'board', 'office', 'arena', 'ring', 'count']) await load(src(k));
  for (const p of PEOPLE) await load('art/faces/' + p + '.jpg');
  for (const k in PLACE) await load(src(k));
}
export async function place(k) {
  // The town is under snow in its picture. In the spring it rains instead.
  if (k === 'town' && isSpring()) k = 'motel';
  if (asked !== k) stopFilm();
  asked = k;
  document.body.dataset.place = k;
  if (shown === k) return;
  await load(src(k));
  if (asked !== k) return;
  shown = k;
  document.body.dataset.s = PLACE[k][1];
  const [a, b] = [$('#plate .on'), $('#plate .art:not(.on)')];
  b.style.backgroundImage = 'url(' + src(k) + ')';
  b.classList.add('on');
  a?.classList.remove('on');
  $('#back').style.backgroundImage = 'url(' + src(k) + ')';
  snd.amb(PLACE[k][1]);
}
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const ps = (l, c = '') => l.filter(Boolean).map((t) => '<p' + (c ? ' class="' + c + '"' : '') + '>' + t + '</p>').join('');
const art = (id) => 'art/faces/' + id + (looks[id] ? '-' + looks[id] : '') + '.jpg';
const named = (id) => (id === 'office' ? 'The booker' : WHO[id].full);
// A big face with something beside it, and a small one.
export const face = (id, h, big = '') => '<div class="who"><div class="face ' + big + '" role="img" aria-label="' + named(id) + '"><i style="background-image:url(' + art(id) + ')"></i></div><div>' + h + '</div></div>';
export const mug = (id, tag = '') =>
  (id === 'you' ? '<i class="mug me">YOU' : '<i class="mug" style="background-image:url(' + art(id) + ')">' + (packing.includes(id) ? '<u>Packed</u>' : '')) + (tag ? '<span class="tag">' + tag + '</span>' : '') + '</i>';
export const item = (k, c = '') => '<i class="item ' + c + '" style="background-image:url(art/items/' + k + '.jpg)"></i>';
export const btn = (a, t, sub = '', c = '', v = '') => '<button class="tk ' + c + '" data-a="' + a + '" data-v="' + esc(v) + '">' + t + (sub ? '<small>' + sub + '</small>' : '') + '</button>';
export const link = (a, t, v = '') => '<button class="link" data-a="' + a + '" data-v="' + esc(v) + '">' + t + '</button>';
export const mem = (l, h = 'You remember…') => (l.length ? '<div class="rem"><b>' + h + '</b>' + ps(l) + '</div>' : '');

// What the buttons on this screen do. Each screen brings its own.
let acts = {},
  busy = false;
export const always = {};
const words = (html) => (pane.innerHTML = inSeason(html));
export function draw(html, on = {}, cls = '') {
  acts = on;
  pane.className = cls;
  pane.style.animation = 'none';
  void pane.offsetWidth;
  pane.style.animation = '';
  words(html);
  pane.scrollTop = 0;
  pane.focus({ preventScroll: true });
  more();
}
export const patch = (html) => {
  const t = pane.scrollTop;
  words(html);
  pane.style.animation = 'none';
  pane.scrollTop = t;
  more();
};
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]');
  if (b?.disabled || busy) return;
  const act = b ? acts[b.dataset.a] || always[b.dataset.a] : acts.tap;
  if (!act) return;
  busy = true;
  snd.wake();
  try {
    await act(b?.dataset.v);
  } finally {
    busy = false;
  }
});
const more = () => requestAnimationFrame(() => ($('#more').hidden = pane.scrollHeight - pane.clientHeight - pane.scrollTop < 24));
pane.addEventListener('scroll', more, { passive: true });
addEventListener('resize', more);

// Big letters across the picture.
export function call(t, hit) {
  const c = $('#call');
  c.textContent = t ? inSeason(t) : '';
  c.classList.toggle('long', (t || '').length > 14);
  if (!t) return;
  c.classList.remove('go');
  void c.offsetWidth;
  c.classList.add('go');
  if (hit) flash();
}
export function flash() {
  snd.hit('big');
  const f = $('#flash');
  f.classList.remove('go');
  void f.offsetWidth;
  f.classList.add('go');
}
export { snd };
