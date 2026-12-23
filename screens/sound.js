// All the sound, made in the browser. No files.
let A, out, bedF, bg, low, lg, noise; export const state = { on: true };
export function wake() {
  if (A) return A.resume?.();
  try {
    A = new (window.AudioContext || webkitAudioContext); out = A.createGain(); out.gain.value = .7; out.connect(A.destination);
    noise = A.createBuffer(1, A.sampleRate * 4, A.sampleRate); const d = noise.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) d[i] = l = l * .9 + (Math.random() * 2 - 1) * .32;
    const s = A.createBufferSource(); s.buffer = noise; s.loop = true; bedF = A.createBiquadFilter(); bg = A.createGain(); bg.gain.value = 0; s.connect(bedF).connect(bg).connect(out); s.start();
    low = A.createOscillator(); low.type = 'sawtooth'; const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 130; lg = A.createGain(); lg.gain.value = 0; low.connect(f).connect(lg).connect(out); low.start(); amb(document.body.dataset.s || 'arena');
  } catch { A = null; }
}
export function amb(k, n = .2) {
  if (!A) return; const [t, f, g, lf, lv] = { motel: ['highpass', 1500, .16, 60, .015], car: ['lowpass', 420, .2, 46, .16], ring: ['bandpass', 520 + n * 700, .05 + n * n * .75, 40, 0], locker: ['lowpass', 200, .04, 100, .035], arena: ['bandpass', 420, .09, 40, 0] }[k];
  bedF.type = t; const c = A.currentTime; bedF.frequency.setTargetAtTime(f, c, .5); bg.gain.setTargetAtTime(g, c, .7); low.frequency.setTargetAtTime(lf, c, .1); lg.gain.setTargetAtTime(lv, c, .6);
}
export function hit(k, n = .5) {
  if (!A || !state.on) return; const c = A.currentTime;
  const tone = (f, v, d, to) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.setValueAtTime(f, c); if (to) o.frequency.exponentialRampToValueAtTime(to, c + d); g.gain.setValueAtTime(v, c); g.gain.exponentialRampToValueAtTime(.0001, c + d); o.connect(g).connect(out); o.start(); o.stop(c + d); };
  const burst = (f, v, a, d) => { const s = A.createBufferSource(), l = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = .5; g.gain.setValueAtTime(.0001, c); g.gain.exponentialRampToValueAtTime(v, c + a); g.gain.exponentialRampToValueAtTime(.0001, c + a + d); s.connect(l).connect(g).connect(out); s.start(c, Math.random() * 2); s.stop(c + a + d + .1); };
  if (k === 'count') { tone(82, .9, .4, 30); burst(300, .8, .004, .2); } if (k === 'big') { tone(82, .9, .4, 30); burst(1000, .75, .15, 2.2); }
}
export function toggle() { state.on = !state.on; wake(); if (out) out.gain.setTargetAtTime(state.on ? .7 : 0, A.currentTime, .05); }
