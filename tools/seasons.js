import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { play } from '../solo/drive.js';
import { habits, player } from './bots.js';
import { AIMS } from '../rules/table.js';
import { truthOf } from '../rules/talk.js';

export function tally(kind, n) {
  const counts = { win: 0, away: 0, standing: 0, left: 0, lost: 0, gone: 0, engaged: 0, late: 0, lie: 0 };
  const aims = Object.fromEntries(AIMS.map((k) => [k, [0, 0]]));
  let days = 0;
  const sample = [];
  for (let i = 0; i < n; i++) {
    const aim = AIMS[i % AIMS.length],
      packed = {},
      changes = new Set(),
      bot = player(kind, packed, changes);
    let first;
    const S = play(i + 1, { you: { aim } }, { you: bot }, (q, a, s) => {
      // A controlled perception experiment only. Never pass the world into a seat.
      if (q.ask === 'approach' && q.seat === 'you') for (const p of s.seats) packed[p.id] = !!p.packed;
      if (q.ask === 'ring' && q.seat === 'you' && !first) first = [i + 1, s.day, q.mate, q.value, q.clear, q.good];
    });
    if (first && sample.length < 20) sample.push(first);
    const me = S.seats[0];
    counts[me.end]++;
    days += S.day;
    aims[aim][0]++;
    aims[aim][1] += me.end === 'win';
    counts.gone += !!S.gone;
    counts.late += me.late;
    counts.engaged += S.log.some((e) => e.event.k === 'engaged');
    counts.lie += S.secret.some((x) => x.k === 'said' && changes.has(x.said) && !truthOf(S, x).true);
  }
  const pct = (x) => ((100 * x) / n).toFixed(2) + '%';
  return {
    kind,
    row: [kind, ...Object.values(counts).map(pct), (days / n).toFixed(2)].join(' | '),
    aims: AIMS.map((x) => ((100 * aims[x][1]) / aims[x][0]).toFixed(1) + '%'),
    sample
  };
}
if (!isMainThread) parentPort.postMessage(tally(...workerData));
else if (process.argv[1]?.endsWith('seasons.js')) {
  const n = Number(process.argv[2]) || 4000;
  console.log(
    n,
    'per player. Win | away | standing | left | lost | gone | engaged | late | consequential lie | mean night'
  );
  const jobs = habits.slice();
  async function run() {
    while (jobs.length) {
      const worker = new Worker(new URL(import.meta.url), { workerData: [jobs.shift(), n] });
      const result = await new Promise((resolve, reject) => worker.on('message', resolve).on('error', reject));
      console.log(result.row);
      if (result.kind === habits[2])
        console.log(AIMS.join(' | '), '\n', result.aims.join(' | '), '\nFirst decisions', JSON.stringify(result.sample));
    }
  }
  await Promise.all(Array.from({ length: 3 }, run));
}
