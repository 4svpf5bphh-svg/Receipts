// Compare the same starts, with one purchase left out at a time.
import { play } from './bots.js';
import { LOTS } from '../rules/shop.js';

const runs = +(process.argv[2] || 200);
for (const omit of ['none', 'all', ...Object.keys(LOTS), 'keen']) {
  let nights = 0, summer = 0, paid = 0, bids = 0, won = 0, named = 0;
  for (let seed = 1; seed <= runs; seed++) {
    const S = play(seed, 'climber', { shows: 24, not: [omit], skint: omit === 'all', keen: omit === 'keen' ? 2 : 1, each(q) {
      if (q.stage !== 'after') return;
      if (q.show === 18) summer += q.people.you.cash;
      const l = q.sold;
      if (l?.who) named++;
      if (l?.bids.some(([x]) => x === 'you')) bids++;
      if (l?.to === 'you') { won++; paid += l.bids[0][1]; }
    } });
    nights += S.people.you.nights;
  }
  console.log({ omit, runs, nights: nights / runs, summer: summer / runs, paid: paid / runs, bids, won, named });
}
