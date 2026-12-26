// The same years for every run. Pass a number of years and optionally one style.
import { play } from './bots.js';
import { notes } from '../rules/year.js';

const [runs = 200, one] = process.argv.slice(2);
for (const kind of one ? [one] : ['climber', 'casual', 'idle']) {
  let nights = 0, wins = 0, offers = 0, level = 0, singles = 0;
  const cases = {}, marks = [0, 0, 0, 0];
  for (let seed = 1; seed <= runs; seed++) {
    const S = play(seed, kind, { shows: 24, each(q) {
      const c = q.court;
      if (q.stage !== 'court' || c.step !== 'done' || c.silly) return;
      const tally = cases[c.who] ??= [0, 0];
      tally[0] += +c.guilty;
      tally[1]++;
    } });
    nights += S.people.you.nights;
    wins += S.year.winner === 'you';
    offers += S.year.offer === 'you';
    const card = notes(S, 'you');
    if (card.count === 3) level++;
    if (card.count === 4) singles++;
    card.tests.forEach((v, i) => { marks[i] += v; });
  }
  console.log(JSON.stringify({ kind, runs: +runs, nights: nights / runs, wins, offers, marks, three: level, four: singles, cases }));
}
