// How often each aim comes off, in each half of the year, for somebody who's trying for it.   node tools/aims.js 200 1
// Then how often the others get theirs.
import { play } from './bots.js';
import { got } from '../rules/agendas.js';
import { npcs } from '../rules/table.js';

const n = Number(process.argv[2]) || 200, first = Number(process.argv[3]) || 1;
const pc = (a, b) => (b ? Math.round((100 * a) / b) + '%' : '–').padStart(5);
const theirs = {};
for (const aim of ['stars', 'draw', 'steal', 'receipt', 'company', 'scout', 'stop', 'maker', 'money']) {
  const row = [];
  for (const kind of ['climber', 'casual']) {
    const half = [0, 0];
    let belt = 0;
    for (let seed = first; seed < first + n; seed++) {
      const S = play(seed, kind, { shows: 24, aim, each(q) {
        if (q.stage !== 'end' || q.show !== 12) return;
        half[0] += got(q, 'you');
      } });
      half[1] += S.goals[3].got;
      belt += S.year.winner === 'you';
      if (aim === 'stars') for (const x of npcs(S)) {
        const t = (theirs[S.people[x].agenda.k] ??= [0, 0]);
        t[0] += got(S, x);
        t[1]++;
      }
    }
    row.push(kind, pc(half[0], n), pc(half[1], n), ' wins the year', pc(belt, n));
  }
  console.log(aim.padEnd(8), ...row);
}
console.log('The others, July to New Year:', Object.entries(theirs).map(([k, [a, b]]) => k + pc(a, b)).join(', '));
