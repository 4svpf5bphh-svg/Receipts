// The music. Each part of the game has a list, and goes round it. A track that's in two lists carries on from one part to the next.
// To add one, put it in art/music and write its name in a list. Leave out anything that isn't there.
// They play through an ordinary audio element, and that's what lets an iPhone play any sound at all while it's switched to silent.
// An iPhone also ignores the volume that a page asks for, so how loud each one is has been set in the file.
export const LISTS = {
  title: ['ring-warriors'],
  locker: ['late-night-locker', 'backstage-blues'],
  ring: ['road-to-glory'],
  road: ['desert-highway', 'road-to-glory'],
  belt: ['iron-dominion'],
  grudge: ['bloodline'],
  brood: ['ominous-depths'],
  finale: ['last-night']
};
// These build up, so they start from the top every time.
const TOP = ['iron-dominion', 'bloodline'];
// Where each track had got to, and which one each list is on.
const files = {}, left = {}, turn = {};
let el, want = null, on = true, held = false, playing = null, fading;
const track = (l) => LISTS[l].includes(playing) ? playing : LISTS[l][(turn[l] || 0) % LISTS[l].length];
const load = (k) => (files[k] ??= fetch('art/music/' + k + '.mp3')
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
const wanted = () => (on && !held && !document.hidden ? want && track(want) : null);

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
    if (playing && !el.ended) left[playing] = el.currentTime;
    playing = k;
    el.src = src;
    el.loop = LISTS[want].length < 2;
    el.volume = 1;
    const from = TOP.includes(k) ? 0 : left[k];
    // One at a time, so that a track that never got going can't move the next one.
    el.onloadedmetadata = () => { if (from) el.currentTime = from; };
    start();
    // So that there's no gap when this one finishes.
    const l = LISTS[want];
    load(l[(l.indexOf(k) + 1) % l.length]);
  };
  if (!playing || el.paused) return next();
  fading = setInterval(() => {
    const v = el.volume;
    el.volume = Math.max(0, v - 0.1);
    if (el.volume === v || el.volume < 0.05) next();
  }, 60);
}
// One's finished, so it's the next one's turn.
function after() {
  const l = LISTS[want];
  left[playing] = 0;
  turn[want] = (l.indexOf(playing) + 1) % l.length;
  playing = null;
  change();
}
// Called on every tap. A phone won't let a page make a noise until it's been touched.
export function touch() {
  if (!el) {
    el = new Audio(nothing());
    el.loop = true;
    el.addEventListener('ended', after);
    start();
  }
  change();
}
export function tune(k) {
  if (want === k) return;
  want = k;
  // It may be carrying on into a list that's a different length.
  if (el && LISTS[k].includes(playing)) el.loop = LISTS[k].length < 2;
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
load(LISTS.title[0]).then(() => load(LISTS.locker[0]));
