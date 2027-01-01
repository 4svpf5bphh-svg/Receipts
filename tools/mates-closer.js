// Run the original balance thresholds and the closer race and new choice checks on version two.
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import assert from 'node:assert/strict';
import { shuffle } from '../rules/dice.js';
import { SCORES } from '../mates/changes.js';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { createPost, postOffice, sheetsFromClosed } from '../mates/post.js';
import { refusedRecently } from '../mates/three-booker.js';
import { boutSeats, doctorThreshold, hexRoll, rngOf, SORTS } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { sumChanges } from '../story/mates/changes.js';

function simulate({ n, count, styles, pair }) {
  const wins = Array(n).fill(0), firstOfWinner = Array(7).fill(0);
  let early = 0, shots = 0, shotless = 0, twoShots = 0, waits = 0, settled = 0;
  let npcNights = 0, noHuman = 0, twoChamps = 0, leaders = 0, leadersWon = 0;
  let roleWins = 0, targetWins = 0, noChance = 0;
  let stars = 0, four = 0, big = 0, matches = 0, warned = 0, lost = 0, lots = 0, bought = 0, overNpc = 0, npcBookings = 0;
  for (let i = 0; i < count; i++) {
    const seed = hexRoll(pair || styles.join(), n, i);
    const rng = rngOf(seed, 'seats');
    const sorts = shuffle(rng, SORTS);
    const seats = shuffle(rng, Array.from({ length: n }, (_, j) => j));
    const target = `p${seats.indexOf(1) + 1}`;
    const setup = { seed, rules: 2, shelf: i % 2, players: seats.map((_, j) => ({ bot: true, side: (i + j) % 2 ? 'heel' : 'face', sort: sorts[j % 3] })) };
    let S = begin(setup);
    const post = postOffice(createPost(setup));
    const first = {}, eligible = {}, champs = new Set();
    let lead3;
    while (!S.done) {
      const title = S.card.bouts.find(b => b.title);
      const titleIds = boutSeats(title);
      if (S.visit === 1 && S.show >= 2) {
        if (S.show === 2 && S.npcs.includes(S.champ) && titleIds.includes(S.champ)) {
          npcBookings++;
          if (S.humans.includes(title.win)) overNpc++;
        }
        for (const id of S.humans) {
          const p = S.people[id];
          const fit = !p.out && !p.terms.funeral && p.body >= doctorThreshold(S, id) && !refusedRecently(S, id);
          if (fit && !titleIds.includes(id) && p.wait >= (n === 4 ? 3 : 2)) waits++;
          if (fit && S.show <= 4) eligible[id] = (eligible[id] || 0) + 1;
        }
      }
      for (const [index, id] of S.humans.entries()) {
        const style = styles[seats[index]];
        const options = { sort: S.people[id].sort, target };
        const visible = view(S, id);
        const fill = S.visit === 1 ? fillVisit1 : fillVisit2;
        const sheet = fill(visible, style, options);
        if (style === 'fixedMoves' && visible.me.setMoves && visible.myBout && S.visit === 2) sheet.plan.moves = { work: 'headlock', spot: 'slam', fin: 'elbow' };
        post.send(S.turn, id, sheet);
      }
      const record = post.closed(S.turn - 1).turns[0];
      const next = close(S, sheetsFromClosed(record), record.roll);
      if (n === 3 && styles.every(s => s === 'climber')) {
        for (const id of S.humans) {
          const totals = sumChanges(view(next, id).changes);
          for (const stat of SCORES) assert.equal(totals[stat] || 0, next.people[id][stat] - S.people[id][stat], `Tour ${i}, visit ${S.turn}, ${id} ${stat}`);
        }
      }
      if (S.visit === 2) {
        const sorted = next.humans.slice().sort((a, b) => next.people[b].nights - next.people[a].nights);
        const margin = next.people[sorted[0]].nights - next.people[sorted[1]].nights;
        if (S.show === 3 && margin > 0) lead3 = sorted[0];
        if (S.show === 5 && margin > 1) settled++;
        if (next.humans.includes(next.champ)) champs.add(next.champ);
        else npcNights++;
        for (const id of titleIds) first[id] ??= S.show;
        for (const r of next.lastShow.results) {
          matches++; stars += r.stars;
          if (r.stars >= 4) { four++; if (r.bigWork) big++; }
        }
        if (next.lastShow.tin?.sold) {
          lots++;
          if (next.humans.includes(next.lastShow.tin.winner)) bought++;
        }
      }
      S = next;
    }
    const index = S.humans.indexOf(S.end.winner);
    wins[index]++;
    if (seats[index] === 0) roleWins++;
    if (S.end.winner === target) targetWins++;
    if (lead3) { leaders++; if (lead3 === S.end.winner) leadersWon++; }
    firstOfWinner[first[S.end.winner] || 0]++;
    if (!champs.size) noHuman++;
    if (champs.size > 1) twoChamps++;
    for (const id of S.humans) {
      const p = S.people[id];
      if (first[id] && first[id] <= 4) early++;
      else if (eligible[id] < 3) noChance++;
      shots += p.shots;
      if (!p.shots) shotless++;
      if (p.shots >= 2) twoShots++;
      if (p.terms.warned) warned++;
      if (p.terms.lost) lost++;
    }
  }
  const pct = (num, den = count) => +(100 * num / (den || 1)).toFixed(2);
  const players = count * n;
  return {
    n, styles, wins: wins.map(x => pct(x)), role: pct(roleWins), target: pct(targetWins),
    early: pct(early, players), eligibleEarly: pct(early, players - noChance),
    first: firstOfWinner.map(x => pct(x)), shots: +(shots / players).toFixed(3),
    twoShots: pct(twoShots, players), shotless: pct(shotless, players), settled: pct(settled),
    leader: pct(leadersWon, leaders), waits, npcNights: pct(npcNights, count * 6), noHuman: pct(noHuman), twoChamps: pct(twoChamps),
    stars: +(stars / matches).toFixed(2), four: pct(four, matches), big: pct(big, four),
    warned: pct(warned, players), lost: pct(lost, players), bought: pct(bought, lots), overNpc: pct(overNpc, npcBookings)
  };
}

if (!isMainThread) parentPort.postMessage(simulate(workerData));
else {
  const count = Number(process.argv[2] || 2000);
  const c = 'climber';
  // Two of the numbers swing by three points on 2,000 tours, so they get three times as many.
  const jobs = [2, 3, 4].map(n => ({ n, count: n === 3 ? count * 3 : count, styles: Array(n).fill(c) }));
  const strategies = [
    ['idle', c, c], ['casual', c, c], ['honest', 'liar', 'liar'], ['liar', 'honest', 'honest'], ['kicker', c, c],
    ...['workEasy', 'workCrowd', 'workAllout', 'roughClean', 'roughStiff', 'roughDirty', 'offerYes', 'offerNo', 'fixedMoves', 'roadBetray', 'roadBest', 'roadQuiet'].map(style => [style, c, c])
  ];
  jobs.push(...strategies.map(styles => ({ n: 3, count, styles })));
  jobs.push(...['idle', 'kingmaker'].map(style => ({ n: 3, count: count * 3, styles: [style, c, c], pair: 'closer paired' })));
  const results = [];
  const run = job => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: job });
    worker.on('message', result => { console.log(JSON.stringify(result)); resolve(result); });
    worker.on('error', reject);
  });
  for (let i = 0; i < jobs.length; i += 2) results.push(...await Promise.all(jobs.slice(i, i + 2).map(run)));
  const [b2, b3, b4, idle, casual, honest, liar, kicker] = results;
  const failures = [];
  const check = (condition, label) => { if (!condition) failures.push(label); };
  const between = (x, lo, hi) => lo <= x && x <= hi;
  [b2, b3, b4].forEach((row, i) => check(row.wins.every(n => between(n, [47, 30, 22][i], [53, 36, 28][i])), `Seat balance with ${row.n}`));
  check(b3.twoShots >= 90 && b3.npcNights <= 35 && b3.noHuman < 3 && b3.twoChamps >= 70, 'Original title distribution');
  check([b2, b3, b4].every(row => row.waits === 0), 'Original wait cap');
  check(b3.early >= 99 && b3.settled <= 30 && between(b3.leader, 45, 55) && b4.shotless === 0, 'Closer race');
  check(idle.role < 8 && between(casual.role, 15, 27) && between(honest.role, 25, 42) && between(liar.role, 25, 42) && kicker.role < 38, 'Original style balance');
  check(results.slice(8, 18).every(row => row.role <= 40), 'Fixed plans and new behaviours stay at or below 40%');
  // 11.1 on 24,000 tours. The rules before these come to 12.2 when they’re measured the same way.
  check(results.at(-1).target - results.at(-2).target <= 12, 'Kingmaker boost');
  check(Math.abs(results[18].role - results[19].role) <= 5, 'Road choice gap');
  check(between(b3.stars, 2.6, 3.2) && b3.four >= 10 && b3.big >= 90, 'Original stars');
  check(between(b3.warned, 15, 30) && between(b3.lost, 3, 8) && b3.bought >= 50 && between(b3.overNpc, 62, 68), 'Original bills, tin and opening booking');
  assert.deepEqual(failures, [], 'Closer balance thresholds');
}
