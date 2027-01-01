// The game’s own pieces, cut down for the mock-up. Nothing in the game uses this folder.
export const $ = q => document.querySelector(q);
const pane = $('#pane');
let shown = '', acts = {};
export function place(k) {
  const src = `../../art/places/${k === 'lamb' ? 'lambs-table' : k}.jpg`;
  if (shown === src) return;
  shown = src;
  const on = $('#plate .on'), off = $('#plate .art:not(.on)');
  off.style.backgroundImage = $('#back').style.backgroundImage = `url(${src})`;
  off.classList.add('on'); on.classList.remove('on');
}
const more = () => {
  const left = pane.scrollHeight - pane.clientHeight - pane.scrollTop;
  $('#more').hidden = left < 30;
};
export function draw(html, on = {}, cls = 'full', quiet) {
  const at = pane.scrollTop;
  acts = on; pane.className = cls + (quiet ? ' quiet' : ''); pane.innerHTML = html;
  if (!quiet) { pane.style.animation = 'none'; void pane.offsetWidth; pane.style.animation = ''; }
  pane.scrollTop = quiet ? at : 0;
  requestAnimationFrame(more);
}
pane.addEventListener('scroll', more, { passive: true });
addEventListener('resize', more);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b && !b.disabled) acts[b.dataset.a]?.(b.dataset.v);
});
export const ps = (l, c = '') => l.filter(Boolean).map(t => `<p class="${c}">${t}</p>`).join('');
export const mug = (id, c = '', extra = '') => `<i class="mug ${c}" style="background-image:url(../../art/faces/${id}.jpg)">${extra}</i>`;
export const face = (id, html) => `<div class="who"><div class="face"><i style="background-image:url(../../art/faces/${id}.jpg)"></i></div><div>${html}</div></div>`;
export const btn = (a, t, sub = '', c = '') => `<button class="tk ${c}" data-a="${a}">${t}${sub ? `<small>${sub}</small>` : ''}</button>`;
export const row = (a, t, sub = '', v = '', { off, hot, end = '', pic = '', on } = {}) => `<button class="row${hot ? ' hot' : ''}${pic ? ' pic' : ''}" data-a="${a}" data-v="${v}"${on === undefined ? '' : ` aria-pressed="${on}"`}${off ? ' disabled' : ''}>${pic}<b>${t}</b>${sub ? `<span>${sub}</span>` : ''}${end ? `<em>${end}</em>` : ''}</button>`;
export const back = (t, a = 'back') => `<button class="link" data-a="${a}">‹ ${t}</button>`;
export const head = (l, r = '') => `<div class="head"><b>${l}</b><span>${r}</span></div>`;
export const ENV = '<svg class="env" viewBox="0 0 36 25" aria-label="An envelope"><path fill="#efe4c8" stroke="#6b5a41" d="M.5.5h35v24H.5z"/><path fill="none" stroke="#6b5a41" stroke-width="1.5" d="M1 1l17 13L35 1"/><circle cx="18" cy="14" r="4" fill="#b32b20"/></svg>';
export function call(t) { const c = $('#call'); c.textContent = t; c.classList.remove('go'); void c.offsetWidth; if (t) c.classList.add('go'); }
