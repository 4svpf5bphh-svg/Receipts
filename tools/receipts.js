import { play } from './bots.js';
const n = Number(process.argv[2]) || 400;
const counts = { ring: 0, back: 0, chip: 0, finish: 0 };
for (let seed = 1; seed <= n; seed++) {
  const seen = new Set();
  const S = play(seed, 'climber', { shows: 24, each(q) {
    if (q.stage !== 'receipt') return;
    if (seen.has(q.show)) throw new Error('Twice in one night');
    seen.add(q.show);
    counts[q.returning.where]++;
  } });
  counts.finish += S.log.filter(e => e.k === 'caller' && !e.help).length;
}
console.log(n, counts);
