// The pieces that every screen is made of.
import { stopFilm } from './film.js';
import * as snd from './sound.js';
import { WHO } from '../story/people.js';
import { inSeason, isSpring } from '../story/calendar.js';
export const $ = (q) => document.querySelector(q);
const pane = $('#pane'),
  PLACE = {
    cupboard: 'cupboard',
    barn: 'barn',
    court: 'court',
    drive: 'drive',
    arena: 'curtain',
    locker: 'locker',
    car: 'driveday',
    ring: 'ring',
    count: 'count',
    tin: 'tin',
    motel: 'motel',
    room: 'motelroom',
    carnight: 'carnight',
    office: 'office',
    bar: 'bar',
    phone: 'phonebox',
    garage: 'garage',
    garageCar: 'garage-car',
    town: 'town',
    mirror: 'mirror',
    mattress: 'mattress',
    alley: 'alley',
    cage: 'cage',
    collar: 'collar',
    votes: 'votes',
    boiler: 'boiler',
    collector: 'collector',
    beltUp: 'belt-up',
    board: 'board',
    fire: 'firealarm',
    ward: 'hospital'
  };
const SOUND = {
  cupboard: 'locker',
  barn: 'ring',
  court: 'locker',
  drive: 'car',
  carnight: 'car',
  room: 'motel',
  phone: 'motel',
  garage: 'motel',
  garageCar: 'motel',
  bar: 'locker',
  tin: 'locker',
  count: 'locker',
  office: 'locker',
  town: 'motel',
  mirror: 'car',
  mattress: 'locker',
  alley: 'arena',
  cage: 'ring',
  collar: 'ring',
  votes: 'locker',
  boiler: 'locker',
  collector: 'locker',
  beltUp: 'ring',
  board: 'locker',
  fire: 'motel',
  ward: 'motel'
};
const PEOPLE = Object.keys(WHO).filter((k) => WHO[k].full && k !== 'you'),
  ITEMS = ['receipt', 'refshirt', 'tin-open', 'bumpcard'];
let shown = null,
  requested = null,
  looks = {};
/* how the six are looking at you today: friendly, guarded, or neither */
export const setLooks = (l) => {
  looks = l;
};
/* the people you have seen packing. The case is on their face wherever they turn up */
let packing = [];
export const setPacking = (ids) => {
  packing = ids;
};
const src = (k) => `art/places/${PLACE[k]}.jpg`,
  ready = {};
const fetchPic = (k) =>
  (ready[k] ??= new Promise((r) => {
    const i = new Image();
    i.onload = i.onerror = r;
    i.src = src(k);
  }));
export const warm = async () => {
  for (const k in PLACE) await fetchPic(k);
  for (const f of [...PEOPLE.flatMap((p) => [p, p + '-friendly', p + '-guarded']), 'office'])
    new Image().src = `art/faces/${f}.jpg`;
  for (const f of ITEMS) new Image().src = `art/items/${f}.jpg`;
};
export async function place(k) {
  // The town is under snow in its picture. In the spring it rains instead.
  if (k === 'town' && isSpring()) k = 'motel';
  if (requested !== k) stopFilm();
  requested = k;
  document.body.dataset.place = k;
  if (shown === k) return;
  await fetchPic(k);
  if (requested !== k) return;
  shown = k;
  document.body.dataset.s = SOUND[k] || k;
  const [a, b] = [$('#plate .on'), $('#plate .art:not(.on)')];
  b.style.backgroundImage = `url(${src(k)})`;
  b.classList.add('on');
  a?.classList.remove('on');
  $('#back').style.backgroundImage = `url(${src(k)})`;
  snd.amb(SOUND[k] || k);
}
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const ps = (l) =>
  l
    .filter(Boolean)
    .map((t) => `<p>${t}</p>`)
    .join('');
export function face(id, h, big = '', action) {
  const tag = action ? 'button' : 'div';
  const attrs = action ? 'data-a="' + action + '"' : 'role="img"';
  const label = (WHO[id]?.full || ({ rev: 'Rev', dutch: 'Dutch' }[id] || 'The man from the office')) + (action ? ' · View programme' : '');
  const src = id + (looks[id] ? '-' + looks[id] : '');
  return `<div class="who"><${tag} ${attrs} class="face ${big}" aria-label="${label}">
    <i style="background-image:url(art/faces/${src}.jpg)"></i></${tag}><div>${h}</div></div>`;
}
export const item = (k, c = '') => `<i class="item ${c}" style="background-image:url(art/items/${k}.jpg)"></i>`;
export const cargoIcon = (k) => item(k === 'tin' ? 'tin-open' : k, 'cargo-icon');
/* a heading with a thing beside it */
export const held = (k, h) => `<div class="who"><div>${h}</div>${item(k, 'big')}</div>`;
export const small = (id) =>
  id === 'you' ? '<i class="mug me">YOU</i>' : `<i class="mug" style="background-image:url(art/faces/${id}.jpg)">${packing.includes(id) ? '<span class="seen">Packing</span>' : ''}</i>`;
export const btn = (a, t, sub = '', c = '', v = '') =>
  `<button class="tk ${c}" data-a="${a}" data-v="${esc(v)}">${t}${sub ? `<small>${sub}</small>` : ''}</button>`;
export const ln = (a, t, sub = '', v = '', off = false) =>
  `<button class="ln" data-a="${a}" data-v="${esc(v)}" ${off ? 'disabled' : ''}>${t}${sub ? `<span>${sub}</span>` : ''}</button>`;
export const mem = (l) => (l.length ? `<div class="rem"><b>You remember...</b>${ps(l)}</div>` : '');

/* what the buttons on this screen do. Each screen brings its own */
let acts = {},
  busy = false;
function contents(html) {
  pane.innerHTML = inSeason(html);
  const nodes = document.createTreeWalker(pane, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode())
    nodes.currentNode.data = nodes.currentNode.data.replace(/"([^"]*)"/g, '“$1”').replace(/(\w)'(\w)/g, '$1’$2');
}
export function draw(html, on = {}, cls = '') {
  acts = on;
  pane.className = cls;
  pane.style.animation = 'none';
  void pane.offsetWidth;
  pane.style.animation = '';
  contents(html);
  pane.scrollTop = 0;
  pane.tabIndex = -1;
  pane.focus({ preventScroll: true });
  more();
}
export const patch = (html) => {
  const t = pane.scrollTop;
  contents(html);
  pane.style.animation = 'none';
  pane.scrollTop = t;
  more();
};
export const always = {};
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled || busy) return;
  busy = true;
  snd.wake();
  try {
    await (acts[b.dataset.a] || always[b.dataset.a])?.(b.dataset.v);
  } finally {
    busy = false;
  }
});
const more = () =>
  requestAnimationFrame(() => {
    $('#more').hidden = pane.scrollHeight - pane.clientHeight - pane.scrollTop < 24;
  });
pane.addEventListener('scroll', more, { passive: true });
addEventListener('resize', more);

export function call(t, hit) {
  const c = $('#call');
  c.textContent = t || '';
  if (!t) return;
  c.classList.remove('go');
  void c.offsetWidth;
  c.classList.add('go');
  if (hit) {
    snd.hit('big');
    const f = $('#flash');
    f.classList.remove('go');
    void f.offsetWidth;
    f.classList.add('go');
  }
}
/* one scene after another, and then whatever comes next */
export async function scenes(list, then) {
  if (!list.length) return then();
  const [s, ...rest] = list;
  await place(s.place);
  call(s.call, s.hit);
  draw(
    (s.top || '') +
      (s.h ? `<h2>${s.h}</h2>` : '') +
      (s.who ? face(s.who, ps(s.t)) : ps(s.t)) +
      (s.after || '') +
      btn('on', s.go || 'Go on'),
    {
      on: () => {
        call('');
        return scenes(rest, then);
      }
    },
    s.cls || ''
  );
}
export { snd };
