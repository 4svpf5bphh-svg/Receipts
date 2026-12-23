// Dice that can be thrown again and land the same way. Each throw has its own label, so one seat's choices never move another seat's luck.
export function hash(text) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
export const throwFor = (S, label) => hash(`${S.seed}|${S.day}|${label}`);
export const pick = (list, n) => list[Math.floor(n * list.length)];
export const shuffle = (list, key) => list.map((x, i) => [hash(`${key}|${i}`), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
