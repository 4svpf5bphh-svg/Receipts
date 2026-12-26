// Take the same years to Dry Fork. Go straight in, or use everything in reach.
import { play } from './bots.js';

const runs = Number(process.argv[2] || 200);
for (const barn of ['in', 'out']) {
  const groups = {};
  for (let seed = 1; seed <= runs; seed++) {
    let before;
    play(seed, 'climber', { shows: 24, kinds: { barn }, each(S) {
      if (S.show !== 20 || S.match?.kind !== 'barn') return;
      if (S.stage === 'match' && S.match.phase === 'yard') before ??= S.people.you.body;
      if (S.stage !== 'after' || before == null) return;
      const { winner, stars } = S.match.res;
      for (const key of ['all', before < 85 ? 'under85' : 'rest']) {
        const g = groups[key] ??= { n: 0, wins: 0, body: 0, stars: 0, under22: 0 };
        g.n++;
        g.wins += winner === 'you';
        g.body += S.people.you.body;
        g.stars += stars;
        g.under22 += S.people.you.body < 22;
      }
      before = null;
    } });
  }
  console.log(barn, groups);
}
