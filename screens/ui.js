// The pieces that every screen is made of.
import { cancelFilm, film, loopFor, stopFilm } from './film.js';
import * as snd from './sound.js';
import { WHO } from '../story/people.js';
import { faceArt, itemArt, placeArt } from './art.js';

export const $ = (q) => document.querySelector(q);
export { snd };
const pane = $('#pane');
const HUM = { threecount: 'ring', chair: 'ring', lights: 'ring', tagmatch: 'ring', jacks: 'ring', bullrope: 'ring', iquit: 'ring', royal: 'ring', market: 'ring', ring: 'ring', 'ring-blood': 'ring', cage: 'ring', collar: 'ring', 'belt-up': 'ring', curtain: 'arena', drive: 'car', driveday: 'car', carnight: 'car', mirror: 'car', motel: 'motel', motelroom: 'motel', phonebox: 'motel', town: 'motel', hospital: 'motel', alley: 'arena', microphone: 'arena', balcony: 'arena', stagedoor: 'motel', truck: 'motel', corridor: 'motel', diner: 'motel', breakdown: 'motel', roadblock: 'car', 'hall-gym': 'motel', 'hall-harbour': 'motel', 'hall-ballroom': 'motel', 'hall-barn': 'motel', 'hall-armoury': 'motel', 'hall-big': 'motel' };
let shown = null, wanted = null;
const ready = {};
const fetchPic = (src) => (ready[src] ??= new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = src; }));
export async function place(k, keepSound = false) {
  const { src, base, again, cut } = placeArt(k);
  if (wanted !== src) cancelFilm();
  wanted = src;
  document.body.dataset.place = base;
  if (shown === src) return;
  await fetchPic(src);
  if (wanted !== src) return;
  const snap = cut || shown?.endsWith('/drive-summer.jpg');
  stopFilm(snap);
  shown = src;
  document.body.classList.toggle('still-cut', !!snap);
  const on = $('#plate .on'), off = $('#plate .art:not(.on)');
  off.style.backgroundImage = `url(${src})`;
  off.classList.add('on');
  on?.classList.remove('on');
  $('#back').style.backgroundImage = `url(${src})`;
  document.body.dataset.s = HUM[base] || 'locker';
  if (!keepSound) snd.amb(HUM[base] || 'locker');
  const clip = !cut && loopFor(base, again);
  if (clip) film(clip, true);
}
export const soon = (srcs) => { srcs.forEach(fetchPic); };
export const warm = (list) => list.forEach((k) => fetchPic(placeArt(k).src));

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const ps = (l, c = '') => l.filter(Boolean).map((t) => `<p${c && ` class="${c}"`}>${t}</p>`).join('');
// Whoever's got the belt has it written on them, wherever they turn up. go() keeps this right.
let champ = null;
export const crown = (id) => { champ = id; };
const belt = (id) => (id && id === champ ? '<u class="belt">Champion</u>' : '');
export const mug = (id, c = '', look) => id === 'you' && !faceArt(id)
  ? `<i class="mug me ${c}">You${belt(id)}</i>`
  : `<i class="mug ${c}" style="background-image:url(${faceArt(id, look)})">${belt(id)}</i>`;
export const face = (id, html, look) => id === 'you' && !faceArt(id) ? `<div class="who">${mug(id)}<div>${html}</div></div>` : `<div class="who"><div class="face" role="img" aria-label="${WHO[id]?.full || (id === 'connie' ? 'Connie' : '')}"><i style="background-image:url(${faceArt(id, look)})"></i>${belt(id)}</div><div>${html}</div></div>`;
export const item = (k) => `<i class="item" style="background-image:url(${itemArt(k)})"></i>`;
export const btn = (a, t, sub = '', c = '', v = '', off = false) => `<button class="tk ${c}" data-a="${a}" data-v="${esc(v)}"${off ? ' disabled' : ''}>${t}${sub ? `<small>${sub}</small>` : ''}</button>`;
export const row = (a, t, sub = '', v = '', { off, hot, end = '', pic = '' } = {}) => `<button class="row${hot ? ' hot' : ''}${pic ? ' pic' : ''}" data-a="${a}" data-v="${esc(v)}"${off ? ' disabled' : ''}>${pic}<b>${t}</b>${sub ? `<span>${sub}</span>` : ''}${end ? `<em>${end}</em>` : ''}</button>`;
export const back = (t = 'Back', a = 'back') => `<button class="link" data-a="${a}">‹ ${t}</button>`;
export const head = (l, r = '') => `<div class="head"><b>${l}</b><span>${r}</span></div>`;

let acts = {}, busy = false;
const curl = (s) => s.replace(/(\w)'(\w)/g, '$1’$2');
export function draw(html, on = {}, cls = '', quiet = false) {
  const scroll = pane.scrollTop;
  acts = on;
  pane.className = cls + (quiet ? ' quiet' : '');
  pane.innerHTML = curl(html);
  if (!quiet) {
    pane.style.animation = 'none';
    void pane.offsetWidth;
    pane.style.animation = '';
  }
  pane.scrollTop = quiet ? scroll : 0;
  moreNow();
  more();
}
export const always = {};
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled || busy) return;
  busy = true;
  snd.wake();
  try {
    await (acts[b.dataset.a] || always[b.dataset.a])?.(b.dataset.v, b);
  } finally {
    busy = false;
  }
});
const moreNow = () => {
  const left = pane.scrollHeight - pane.clientHeight - pane.scrollTop;
  $('#more').hidden = left < 30;
  pane.classList.toggle('more', left >= 30);
  pane.classList.toggle('scrolls', left > 2);
};
const more = () => requestAnimationFrame(moreNow);
pane.addEventListener('scroll', more, { passive: true });
addEventListener('resize', more);

export function call(t = '', hit) {
  const c = $('#call');
  c.textContent = t;
  if (!t) return;
  c.classList.remove('go');
  void c.offsetWidth;
  c.classList.add('go');
  if (hit) {
    snd.hit(hit);
    if (['big', 'roar', 'bad', 'boo'].includes(hit)) {
      const f = $('#flash');
      f.classList.remove('go');
      void f.offsetWidth;
      f.classList.add('go');
    }
  }
}
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
