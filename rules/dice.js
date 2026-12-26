// Every bit of chance comes from one number in the save, so a saved year always carries on the same way.
export function roll(S) {
  S.rng = (S.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const chance = (S, p) => roll(S) < p;
export const between = (S, a, b) => a + Math.floor(roll(S) * (b - a + 1));
export const pick = (S, list) => list[Math.floor(roll(S) * list.length)];
export function shuffle(S, list) {
  const l = list.slice();
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(roll(S) * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}
export function weighted(S, pairs) {
  const all = pairs.reduce((t, [, w]) => t + Math.max(0, w), 0);
  let n = roll(S) * all;
  for (const [k, w] of pairs) if ((n -= Math.max(0, w)) < 0) return k;
  return pairs[0][0];
}
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
