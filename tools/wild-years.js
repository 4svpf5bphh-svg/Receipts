// node tools/wild-years.js [runs] [first seed] [style] [--old-rules]
import assert from 'node:assert/strict';
import { play } from './bots.js';
import { tourOf, WILD } from '../rules/table.js';

const args = process.argv.slice(2);
const [runs = 1200, first = 97001, only] = args.filter(arg => arg !== '--old-rules');
if (args.includes('--old-rules')) WILD.on = false;
const add = (table, key) => { table[key] = (table[key] || 0) + 1; };
for (const kind of only ? [only] : ['clean', 'climber', 'casual', 'wild']) {
  const counts = {}, missed = {}, choices = {};
  let wins = 0, pages = 0;
  for (let seed = +first; seed < +first + +runs; seed++) {
    const seen = new Set(), tours = new Set();
    const rooms = new Map();
    const S = play(seed, kind, { shows: 24, partner: 'loyal', each(q) {
      if (q.stage === 'wild') {
        const w = q.night.wild;
        if (w.step === 'ask') {
          assert.ok(!seen.has(w.k), `${seed} repeats ${w.k}`);
          if (w.k.startsWith('room')) {
            const tour = tourOf(q.show);
            assert.ok(!tours.has(tour), `${seed} has two rooms in tour ${tour}`);
            tours.add(tour);
            rooms.set(q.show, w.k);
          }
          seen.add(w.k);
          if (w.k !== 'connie3') pages++;
        }
        if (w.k === 'cells' && w.answer === 'sleep' && !w.out.champ) add(missed, 'cells');
        if (w.k === 'room4' && w.out?.hospital) add(missed, 'room4Host');
      }
      if (q.stage === 'car' && q.car === 'police' && q.stopped.kind === 'wild') seen.add('packet');
      if (q.stage === 'notice' && q.request.photo) seen.add('photoCall');
    } });
    assert.ok(!(seen.has('gunBonnet') && seen.has('gunTakings')), `${seed} has two guns`);
    if (S.moments?.includes('ringMan')) seen.add('ringMan');
    for (const e of S.log) {
      if (e.k === 'wild') add(choices, [e.page, e.choice, e.lucky].join('/'));
      if (e.k === 'slept' && e.from === 'room') add(missed, rooms.get(e.show));
      if (e.k === 'stopped' && e.kind === 'wild' && e.misses) add(missed, 'packet');
    }
    for (const k of seen) add(counts, k);
    wins += S.year.winner === 'you';
  }
  console.log(JSON.stringify({ kind, runs: +runs, first: +first, wins, pages, counts, missed, choices }));
}
