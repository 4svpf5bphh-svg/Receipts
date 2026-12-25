// What a crook really looks like from the other side of the room. Plays seasons, and works out what each clue was worth.
// node tools/learn.js 200, then copy what it prints into SIGNS in seats/temper.js.
import { Table } from '../table/table.js';
import { brain } from '../seats/brain.js';
import { standin } from '../seats/standin.js';
import { clues } from '../seats/read.js';
import { SIGNS } from '../seats/temper.js';

const N = +process.argv[2] || 100,
  salt = process.argv[3] || 'learn',
  rows = [],
  keys = Object.keys(SIGNS).filter((k) => !['prior', 'early'].includes(k));
for (let i = 0; i < N; i++) {
  const seen = [];
  const watch = (pg, q) => {
    if (q.ask === 'cars' && pg.day >= 4) {
      const c = clues(pg);
      for (const id in c) if (id !== pg.gone) seen.push([pg.day, id, c[id]]);
    }
    return brain(pg, q);
  };
  const { S } = new Table({ seed: salt + i, brain: watch, standin });
  for (const [day, id, c] of seen) {
    const p = S.seats.find((x) => x.id === id);
    rows.push({ x: keys.map((k) => Math.min(3, c[k] || 0)), y: p.signed && p.signed <= day ? 1 : 0 });
  }
}
// Plain logistic regression. Clues that hardly ever turn up are pulled back towards nothing.
const w = keys.map(() => 0);
let b = -1.5;
for (let step = 0; step < 400; step++) {
  const g = keys.map(() => 0);
  let gb = 0;
  for (const { x, y } of rows) {
    let z = b;
    for (let k = 0; k < w.length; k++) if (x[k]) z += w[k] * x[k];
    const d = 1 / (1 + Math.exp(-z)) - y;
    gb += d;
    for (let k = 0; k < w.length; k++) if (x[k]) g[k] += d * x[k];
  }
  const rate = 2;
  b -= (rate * gb) / rows.length;
  for (let k = 0; k < w.length; k++) w[k] -= rate * (g[k] / rows.length + 0.0008 * w[k]) * 3;
}
const n = keys.map((_, k) => rows.filter((r) => r.x[k]).length);
const rate = keys.map((_, k) => rows.filter((r) => r.x[k]).reduce((a, r) => a + r.y, 0) / (n[k] || 1));
console.log(rows.length + ' looks, ' + (rows.filter((r) => r.y).length / rows.length).toFixed(3) + ' had signed. prior ' + b.toFixed(2));
for (const [k, key] of keys.entries()) console.log(key.padEnd(12), w[k].toFixed(2).padStart(6), ' seen ' + String(n[k]).padStart(6) + ', signed ' + rate[k].toFixed(2));
const fresh = Object.fromEntries(keys.map((key, k) => [key, +(n[k] >= 60 ? w[k] : SIGNS[key]).toFixed(2)]));
console.log(JSON.stringify({ prior: +b.toFixed(2), early: SIGNS.early, ...fresh }).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': '));
