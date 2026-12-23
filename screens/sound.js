// All the sound, made in the browser. No files.
let A, out, bedF, bg, low, lg, noise;
export const state = { on: true };
export function wake() {
  if (A) return A.resume?.();
  try {
    A = new (window.AudioContext || webkitAudioContext)();
    out = A.createGain();
    out.gain.value = 0.7;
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
  } catch {
    A = null;
  }
}
export function amb(k, n = 0.2) {
  if (!A) return;
  const [t, f, g, lf, lv] = {
    motel: ['highpass', 1500, 0.16, 60, 0.015],
    car: ['lowpass', 420, 0.2, 46, 0.16],
    ring: ['bandpass', 520 + n * 700, 0.05 + n * n * 0.75, 40, 0],
    locker: ['lowpass', 200, 0.04, 100, 0.035],
    arena: ['bandpass', 420, 0.09, 40, 0]
  }[k];
  bedF.type = t;
  const c = A.currentTime;
  bedF.frequency.setTargetAtTime(f, c, 0.5);
  bg.gain.setTargetAtTime(g, c, 0.7);
  low.frequency.setTargetAtTime(lf, c, 0.1);
  lg.gain.setTargetAtTime(lv, c, 0.6);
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
  if (k === 'count') {
    tone(82, 0.9, 0.4, 30);
    burst(300, 0.8, 0.004, 0.2);
  }
  if (k === 'big') {
    tone(82, 0.9, 0.4, 30);
    burst(1000, 0.75, 0.15, 2.2);
  }
}
export function toggle() {
  state.on = !state.on;
  wake();
  if (out) out.gain.setTargetAtTime(state.on ? 0.7 : 0, A.currentTime, 0.05);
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
  if (kind === 'ring')
    for (const f of [400, 450]) {
      tone(f, 0, 0.28);
      tone(f, 0.41, 0.28);
    }
  if (kind === 'engaged') for (let i = 0; i < 4; i++) tone(400, i * 0.5, 0.375);
  if (kind === 'leave') for (const f of [55, 110, 165]) tone(f, 0, 1.9, f * 2.4, 0.09);
}
