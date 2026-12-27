// The two pieces of music: the theme, up to the first show, and the road after that.
// They play through an ordinary audio element, and that's what lets an iPhone play any sound at all while it's switched to silent.
// An iPhone also ignores the volume that a page asks for, so how loud each one is has been set in the file.
const TUNES = { theme: 'ring-warriors', road: 'road-to-glory' };
const files = {};
let el, want = null, on = true, held = false, playing = null, fading;
const load = (k) => (files[k] ??= fetch('art/music/' + TUNES[k] + '.mp3')
  .then((r) => (r.ok ? r.blob() : null))
  .then((b) => b && URL.createObjectURL(b))
  .catch(() => null));

// A moment of nothing. The first tap has to start something, and the music may still be on its way.
function nothing() {
  const b = new Uint8Array(844), v = new DataView(b.buffer), put = (at, s) => [...s].forEach((c, i) => { b[at + i] = c.charCodeAt(0); });
  put(0, 'RIFF'); v.setUint32(4, 836, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); put(36, 'data'); v.setUint32(40, 800, true);
  b.fill(128, 44);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
const start = () => el.play().catch(() => {});
const wanted = () => (on && !held && !document.hidden ? want : null);

async function change() {
  const k = wanted();
  if (!el || !k) return el?.pause();
  if (playing === k) {
    // It may have been on its way out.
    clearInterval(fading);
    el.volume = 1;
    return el.paused && start();
  }
  const src = await load(k);
  if (!src || wanted() !== k || playing === k) return;
  clearInterval(fading);
  const next = () => {
    clearInterval(fading);
    if (wanted() !== k) return change();
    playing = k;
    el.src = src;
    el.volume = 1;
    start();
  };
  if (!playing || el.paused) return next();
  fading = setInterval(() => {
    const v = el.volume;
    el.volume = Math.max(0, v - 0.1);
    if (el.volume === v || el.volume < 0.05) next();
  }, 60);
}
// Called on every tap. A phone won't let a page make a noise until it's been touched.
export function touch() {
  if (!el) {
    el = new Audio(nothing());
    el.loop = true;
    start();
  }
  change();
}
export function tune(k) {
  if (want === k) return;
  want = k;
  change();
}
// Stops it for a moment, wherever it's got to.
export function hold(yes) {
  if (held === yes) return;
  held = yes;
  change();
}
export function music(yes) {
  on = yes;
  change();
}
load('theme').then(() => load('road'));
