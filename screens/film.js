// Moving pictures. Each one is silent, starts on the still that it's laid over, and is no loss if it won't play.
import { summer } from './art.js';
import { $ } from './ui.js';

// The place that each clip belongs to. The loops play whenever you're there. The curtain opens once, and stays open.
const CLIPS = { 'phonebox-rain': 'phonebox', 'night-drive': 'drive', 'night-drive-spring': 'drive', 'night-drive-spring-storm': 'drive', 'curtain-opening': 'curtain' };
const LOOPS = { phonebox: 'phonebox-rain', drive: 'night-drive' }, SPRING = { drive: 'night-drive-spring' };
export const loopFor = (place, spring) => (spring ? SPRING : LOOPS)[place];
// Every third drive in spring, there’s one flash of lightning, and then it’s back to the rain.
const STORM = { 'night-drive-spring': 'night-drive-spring-storm' };
let drives = 0;
const files = {};
let request;
const load = (k) => (files[k] ??= fetch('art/clips/' + k + '.mp4')
  .then((r) => (r.ok ? r.blob() : null))
  .then((b) => b && URL.createObjectURL(b))
  .catch(() => null));
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ready = (k) => { if (!still()) load(k); };

// Nothing new starts, but whatever's on stays there until the next picture's ready.
export const cancelFilm = () => { request = null; };
export function stopFilm(immediate = false) {
  request = null;
  for (const v of document.querySelectorAll('.film')) {
    if (immediate) v.remove();
    else {
      v.classList.add('gone');
      setTimeout(() => v.remove(), 700);
    }
  }
}
export async function film(k, loop = false) {
  return play(loop && !summer() && STORM[k] && ++drives % 3 === 0 ? STORM[k] : k, loop);
}
async function play(k, loop) {
  if (CLIPS[k] !== document.body.dataset.place || still()) return;
  stopFilm();
  const current = request = {};
  const src = await load(k);
  if (!src || request !== current) return;
  // The storm plays once. Everything else that loops, loops.
  const after = Object.keys(STORM).find((x) => STORM[x] === k);
  const v = document.createElement('video');
  Object.assign(v, { className: 'film', muted: true, playsInline: true, loop: loop && !after, src });
  v.hidden = true;
  v.setAttribute('aria-hidden', 'true');
  v.onplaying = () => { v.hidden = false; };
  v.onerror = () => v.remove();
  if (after) v.onended = () => { if (request === current) play(after, true); };
  $('#plate').append(v);
  try {
    await v.play();
  } catch {
    v.remove();
  }
}
