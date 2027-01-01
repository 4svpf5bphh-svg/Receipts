// Every noise except the music, which is in music.js. A recording is used where there is one (samples.js), and the rest are made in the browser.
import { hold, music, touch, tune } from './music.js';
import { cut, load, sample, some } from './samples.js';

export { hold, tune };
let bed = ['arena'];
let A, out, bedF, bg, low, lg, noise;
const KEY = 'receipts-sound', MODES = ['on', 'no music', 'off'];
export const state = { mode: 'on', on: true };
// Without this, an iPhone that's switched to silent plays nothing that's made in the browser.
function session() {
  try {
    navigator.audioSession.type = state.on ? 'playback' : 'ambient';
  } catch {
    // Only Apple's browsers have it, and only they need it.
  }
}
function set(mode) {
  Object.assign(state, { mode, on: mode !== 'off' });
  session();
  music(mode === 'on');
  if (out) out.gain.setTargetAtTime(state.on ? 0.7 : 0, A.currentTime, 0.05);
  amb(...bed);
}
export function wake() {
  touch();
  if (A) return A.resume().catch(() => {});
  try {
    A = new (window.AudioContext || webkitAudioContext)();
    out = A.createGain();
    out.gain.value = state.on ? 0.7 : 0;
    out.connect(A.destination);
    noise = A.createBuffer(1, A.sampleRate * 4, A.sampleRate);
    const d = noise.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) d[i] = l = l * 0.9 + (Math.random() * 2 - 1) * 0.32;
    const s = A.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    bedF = A.createBiquadFilter();
    bg = A.createGain();
    bg.gain.value = 0;
    s.connect(bedF).connect(bg).connect(out);
    s.start();
    low = A.createOscillator();
    low.type = 'sawtooth';
    const f = A.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 130;
    lg = A.createGain();
    lg.gain.value = 0;
    low.connect(f).connect(lg).connect(out);
    low.start();
    amb(document.body.dataset.s || 'arena');
    load(A);
  } catch {
    A = null;
  }
}
// What a place sounds like. Under music it's only hiss, so the crowd at ringside is the one that's kept.
export function amb(k, n = 0.2) {
  bed = [k, n];
  if (!A) return;
  const [t, f, g, lf, lv] = {
    motel: ['lowpass', 200, 0, 60, 0.015],
    car: ['lowpass', 420, 0.2, 46, 0.16],
    ring: ['bandpass', 520 + n * 700, 0.05 + n * n * 0.75, 40, 0],
    locker: ['lowpass', 200, 0.04, 100, 0.035],
    arena: ['bandpass', 420, 0.09, 40, 0]
  }[k];
  const loud = state.mode !== 'on' || k === 'ring' ? 1 : 0;
  bedF.type = t;
  const c = A.currentTime;
  bedF.frequency.setTargetAtTime(f, c, 0.5);
  bg.gain.setTargetAtTime(g * loud, c, 0.7);
  low.frequency.setTargetAtTime(lf, c, 0.1);
  lg.gain.setTargetAtTime(lv * loud, c, 0.6);
}
export function hit(k, n = 0.5) {
  if (!A || !state.on) return;
  const c = A.currentTime;
  const tone = (f, v, d, to) => {
    const o = A.createOscillator(),
      g = A.createGain();
    o.frequency.setValueAtTime(f, c);
    if (to) o.frequency.exponentialRampToValueAtTime(to, c + d);
    g.gain.setValueAtTime(v, c);
    g.gain.exponentialRampToValueAtTime(0.0001, c + d);
    o.connect(g).connect(out);
    o.start();
    o.stop(c + d);
  };
  const burst = (f, v, a, d) => {
    const s = A.createBufferSource(),
      l = A.createBiquadFilter(),
      g = A.createGain();
    s.buffer = noise;
    l.type = 'bandpass';
    l.frequency.value = f;
    l.Q.value = 0.5;
    g.gain.setValueAtTime(0.0001, c);
    g.gain.exponentialRampToValueAtTime(v, c + a);
    g.gain.exponentialRampToValueAtTime(0.0001, c + a + d);
    s.connect(l).connect(g).connect(out);
    s.start(c, Math.random() * 2);
    s.stop(c + a + d + 0.1);
  };
  if (k === 'count' && !sample(A, out, 'count')) {
    tone(82, 0.9, 0.4, 30);
    burst(300, 0.8, 0.004, 0.2);
  }
  if (k === 'bell' && !sample(A, out, 'bell')) {
    tone(820, 0.75, 0.25);
    tone(1280, 0.45, 0.12);
  }
  // big and bad are the last slap and the crowd. roar and boo are only the crowd.
  if ((k === 'big' || k === 'bad') && !sample(A, out, 'count')) tone(82, 0.9, 0.4, 30);
  if ((k === 'bad' || k === 'boo') && sample(A, out, 'boo')) return;
  if (['big', 'roar', 'bad', 'boo'].includes(k)) {
    if (!sample(A, out, 'roar')) burst(1000, 0.75, 0.15, 2.2);
  }
}
// Everything that lands, as its line comes up on the page. Each is { kind, at, loud }, where loud is what the crowd does about it. at is in thousandths of a second.
let falling = [];
export function land(list) {
  falling.forEach(clearTimeout);
  falling = list.map(({ kind, at, loud }) => setTimeout(() => {
    if (!A || !state.on) return;
    if (kind && !some(A, out, kind)) hit('count');
    if (loud) hit(loud);
  }, at));
}
// Three on the bell, and it's over.
export function bells() {
  for (const ms of [0, 450, 900]) setTimeout(() => hit('bell'), ms);
}
// The wait after two. Everything stops but the last slap, and it all comes back the same way whatever's next.
export function hush(yes) {
  hold(yes);
  if (yes) {
    land([]);
    cut('roar');
    cut('boo');
    silence();
  } else amb('ring', 0.5);
}
export function toggle() {
  set(MODES[(MODES.indexOf(state.mode) + 1) % MODES.length]);
  try {
    localStorage.setItem(KEY, state.mode);
  } catch {
    // It'll be back on next time.
  }
}
// Nothing plays once you've put the phone away.
document.addEventListener('visibilitychange', () => {
  music(state.mode === 'on');
  if (document.hidden) A?.suspend();
  else A?.resume().catch(() => {});
});
try {
  const mode = localStorage.getItem(KEY);
  set(MODES.includes(mode) ? mode : 'on');
} catch {
  set('on');
}

export function silence() {
  if (!A) return;
  for (const gain of [bg, lg]) {
    gain.gain.cancelScheduledValues(A.currentTime);
    gain.gain.setValueAtTime(0, A.currentTime);
  }
}
export function signal(kind) {
  if (!A || !state.on) return;
  const tone = (frequency, offset, length, end, volume = 0.12) => {
    const osc = A.createOscillator(),
      level = A.createGain(),
      start = A.currentTime + offset;
    osc.connect(level).connect(out);
    osc.frequency.setValueAtTime(frequency, start);
    if (end) osc.frequency.exponentialRampToValueAtTime(end, start + length);
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(volume, start + 0.01);
    level.gain.linearRampToValueAtTime(volume, start + length - 0.01);
    level.gain.linearRampToValueAtTime(0, start + length);
    osc.start(start);
    osc.stop(start + length);
  };
  if (kind === 'coin') {
    tone(1930, 0, 0.06);
    tone(1440, 0.07, 0.08);
  }
  if (kind === 'dial') for (const f of [350, 440]) tone(f, 0.16, 0.5);
  if (kind === 'ring' && !sample(A, out, 'phone'))
    for (const f of [400, 450]) {
      tone(f, 0, 0.28);
      tone(f, 0.41, 0.28);
    }
  if (kind === 'engaged') for (let i = 0; i < 4; i++) tone(400, i * 0.5, 0.375);
  if (kind === 'leave') for (const f of [55, 110, 165]) tone(f, 0, 1.9, f * 2.4, 0.09);
}
