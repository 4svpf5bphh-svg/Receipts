// Plays thousands of tours by itself.   node tools/seasons.js [tours] [names of players, with commas] [first tour]
import { fork } from 'node:child_process';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { play } from '../solo/drive.js';
import { beliefs, careful, habit } from './bots.js';
import { matchOf } from '../rules/state.js';
import { AIMS } from '../rules/table.js';

const both = (w, l) => pg => { const m = matchOf(pg.tonight, 'you'); return m && { finish: m.w === 'you' ? w : l }; };
export const PLAYERS = {
  'right about them': s => careful(beliefs('right', s)),
  'wrong about them': s => careful(beliefs('wrong', s)),
  'thinks they are alike': s => careful(beliefs('same', s)),
  'trusts everybody': () => habit({ card: both('light', 'stay') }),
  'always holds': () => habit({ card: both('hold', 'stay') }),
  'always gets up': () => habit({ card: both('light', 'up') }),
  'robs and holds': () => habit({ card: both('hold', 'up') }),
  'talks to nobody': () => habit({ alone: true }),
  'potatoes everybody': () => habit({ card: () => ({ treat: 'potato' }) }),
  'takes from the tin': () => habit({ card: pg => pg.tonight.tin === 'you' ? { take: 40 } : null })
};
export function tally(name, from, to) {
  const r = { n: 0, wins: 0, clean: 0, saved: 0, got: 0, paid: 0, aim: Object.fromEntries(AIMS.map(a => [a, [0, 0, 0]])) };
  for (let s = from; s < to; s++) {
    const aim = AIMS[s % AIMS.length], others = ['vic', 'silk', 'colt', 'birdie', 'ox'], S = play(s, { you: { aim, pick: others[Math.floor(s / 5) % 5] } }, { you: PLAYERS[name](s) }), o = S.over, y = o.seats.you;
    r.n++; r.wins += y.wins; r.clean += y.clean; r.saved += o.saved; r.got += !!y.got; r.paid += y.paid; r.aim[aim][0]++; r.aim[aim][1] += !!y.got; r.aim[aim][2] += y.wins;
  }
  return r;
}
const file = fileURLToPath(import.meta.url);
if (process.send && process.argv[2] === 'worker') process.on('message', m => m ? process.send(tally(...m)) : process.exit());
else if (process.argv[1] === file) {
  const n = +process.argv[2] || 2000, names = process.argv[3] ? process.argv[3].split(',') : Object.keys(PLAYERS), first = +process.argv[4] || 0, pc = x => (100 * x).toFixed(0).padStart(3) + '%', done = {};
  const jobs = names.flatMap(k => Array.from({ length: Math.ceil(n / 500) }, (_, i) => [k, first + i * 500, first + Math.min(n, (i + 1) * 500)]));
  const add = (a, b) => { for (const k in b) if (k === 'aim') for (const x in b.aim) b.aim[x].forEach((v, i) => a.aim[x][i] += v); else a[k] += b[k]; return a; };
  await Promise.all(cpus().map(() => new Promise(end => {
    const w = fork(file, ['worker']); let job; const next = () => { job = jobs.shift(); if (job) w.send(job); else { w.kill(); end(); } };
    w.on('message', r => { done[job[0]] = done[job[0]] ? add(done[job[0]], r) : r; next(); }); next();
  })));
  for (const k of names) { const r = done[k]; console.log(`${k.padEnd(22)} wins ${pc(r.wins / r.n)}  clean ${pc(r.clean / r.n)} | company ${pc(r.saved / r.n)}  aim ${pc(r.got / r.n)}  paid ${pc(r.paid / r.n)} | ${AIMS.map(a => `${a} ${pc(r.aim[a][1] / r.aim[a][0])}`).join('  ')}`); }
}
