import { posterNotes } from '../story/poster.js';
// The same years for every run. Pass a number of years and optionally one style.
import { play } from './bots.js';
import { clinched, notes } from '../rules/year.js';

const [runs = 200, one] = process.argv.slice(2);
for (const kind of one ? [one] : ['climber', 'casual', 'idle']) {
  let posters = 0, words = 0, longest = 0;
  let titles = 0, early = 0, late = 0;
  let nights = 0, wins = 0, offers = 0, level = 0, singles = 0;
  const cases = {}, marks = [0, 0, 0, 0];
  for (let seed = 1; seed <= runs; seed++) {
    const S = play(seed, kind, { shows: 24, each(q) {
      if (q.stage === 'town') {
        const { tags } = posterNotes(q);
        words += tags.map(([line]) => line).join(' ').trim().split(/\s+/).length;
        posters++;
        longest = Math.max(longest, tags.length);
      }
      if (q.stage === 'after') {
        if (q.show === 18 && clinched(q, 6)) early++;
        if (q.show === 23 && clinched(q, 1)) late++;
      }
      const c = q.court;
      if (q.stage !== 'court' || c.step !== 'done' || c.silly) return;
      const tally = cases[c.who] ??= [0, 0];
      tally[0] += +c.guilty;
      tally[1]++;
    } });
    titles += S.results.filter(r => r.show >= 19 && r.show <= 23 && r.title && [r.a, r.b, r.third].includes('you')).length;
    nights += S.people.you.nights;
    wins += S.year.winner === 'you';
    offers += S.year.offer === 'you';
    const card = notes(S, 'you');
    if (card.count === 3) level++;
    if (card.count === 4) singles++;
    card.tests.forEach((v, i) => { marks[i] += v; });
  }
  console.log(JSON.stringify({ kind, runs: +runs, titles, early, late, posters, longest, meanWords: words / posters,
    percent: { title: titles * 20 / runs, before19: early * 100 / runs, before24: late * 100 / runs, won: wins * 100 / runs }, nights: nights / runs, wins, offers, marks, three: level, four: singles, cases }));
}
