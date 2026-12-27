import { play } from './bots.js';
import { fightOdds } from '../rules/endings.js';

const n = Number(process.argv[2] || 400);
for (const [style, chair] of [['company', false], ['climber', false], ['company', true], ['climber', true]]) {
  let won = 0, fine = 0, times = 0, empty = 0, chairs = 0;
  if (process.argv[3] && style !== process.argv[3]) continue;
  const odds = [];
  for (let seed = 1; seed <= n; seed++) {
    const S = play(seed, style, { shows: 24, chair, each(q) {
      if (q.stage === 'match' && q.match.enforcer === q.match.x && q.match.phase === 'under') odds.push(fightOdds(q));
      if (q.stage === 'after' && q.pay.fine) {
        times++;
        fine -= q.pay.fine;
        empty += !q.pay.total;
      }
    } });
    won += S.year.winner === 'you';
    chairs += S.results.filter(r => r.chair && r.shooter === 'you').length;
  }
  odds.sort((a,b) => a - b);
  console.log({ style, chair, n, won, chairs, fine, times, empty, sent: odds.length,
    median: odds[Math.floor(odds.length / 2)], inRange: odds.filter(x => x >= .3 && x <= .55).length });
}
