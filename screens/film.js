// Play a silent overlay after the still. A failed clip leaves the still in place.
import { $ } from './ui.js';
const files = {};
const clips = { 'phonebox-rain': 'phone', 'garage-leaving': 'garageCar' };
let request;
export function stopFilm() {
  request = null;
  $('.film')?.remove();
}
export async function film(k, loop = false) {
  const here = clips[k];
  if (!Object.hasOwn(clips, k) || here !== document.body.dataset.place ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  stopFilm();
  const current = request = {};
  const src = await (files[k] ??= fetch('art/clips/' + k + '.mp4')
    .then((r) => r.ok ? r.blob() : null)
    .then((b) => b && URL.createObjectURL(b))
    .catch(() => null));
  if (!src || request !== current) return;
  const v = document.createElement('video');
  Object.assign(v, { className: 'film', muted: true, playsInline: true, loop, src });
  v.hidden = true;
  v.setAttribute('aria-hidden', 'true');
  v.onplaying = () => { v.hidden = false; };
  v.onended = v.onerror = () => v.remove();
  $('#plate').append(v);
  try {
    await v.play();
  } catch {
    v.remove();
  }
}
