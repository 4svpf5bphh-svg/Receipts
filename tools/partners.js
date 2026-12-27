import assert from 'node:assert/strict';
import { tourOf } from '../rules/table.js';
import { play } from './bots.js';
const [n=400,one]=process.argv.slice(2);
for (const partner of one?[one]:['never','loyal','turn','neglect']) {
  const offers = [0,0,0,0];
  let won=0, cars=0, betrayed=0, sold=0, friday=0, last=0, asked=0, visits=0;
  for(let seed=1; seed<=n; seed++) {
    const clues = new Map();
    const S=play(seed,'climber',{shows:24,partner,each(q) {
      if (q.stage === 'car' && q.car === 'clue') clues.set(q.trips.at(-1).x,q.show);
      const t = q.trips?.at(-1);
      if (t?.by && t.by === t.x) assert.ok(clues.get(t.x) < t.end, 'No earlier clue on seed ' + seed);
    }});
    const seen = new Set();
    for (const e of S.log.filter(e => e.k === 'carOffer')) {
      const tour = tourOf(e.show);
      assert.ok(!seen.has(tour), 'Two offers in tour ' + tour + ', seed ' + seed);
      seen.add(tour);
      offers[tour-1]++;
      if (e.who !== 'you') asked++;
    }
    won+=S.year.winner==='you';
    const t=S.trips?.[0];
    if(!t) continue;
    cars++;
    if(t.by==='you') sold++;
    else if(t.by) betrayed++;
    if(t.asked) visits++;
    if(t.finish) friday++;
    if(!t.end) last++;
  }
  console.log({partner,n,won,cars,betrayed,sold,friday,last,asked,visits,offers});
}
