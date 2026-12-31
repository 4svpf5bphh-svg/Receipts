import { checkSealedVariants } from './mates-privacy.js';
// Checks 4 to 8 for six shows with your mates.
// Run: node tools/mates.js [N]  (default N = 2000 tours per line)
// The BASE runner can execute the two sets in parallel with --legacy-only.
import assert from 'node:assert/strict';
import os from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { shuffle } from '../rules/dice.js';
import { begin, close } from '../mates/tour.js';
import { createPost, postOffice, sheetsFromClosed } from '../mates/post.js';
import { view } from '../mates/view.js';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { kickOdds } from '../mates/match.js';
import { doctorThreshold, hexRoll, rngOf, SHEET_MAX_BYTES, SORTS } from '../mates/table.js';

function runCheck4And5() {
  // Check 4: 500 tours, mutate hidden state of one seat every turn -> other views & kickOdds unchanged.
  for (let i = 0; i < 500; i++) {
    const seed = hexRoll('c4', i);
    checkSealedVariants(seed);
    const players = [0, 1, 2].map(s => ({ name: `P${s + 1}`, side: (i + s) % 2 ? 'heel' : 'face', bot: true }));
    let T = begin({ seed, players });
    const post = postOffice(createPost({ seed, players }));
    while (!T.done) {
      const target = T.humans[i % 3];
      const others = T.humans.filter(id => id !== target);
      const before = others.map(o => view(T, o));
      const M = structuredClone(T);
      M.people[target].cash = 999; M.people[target].office = 95; M.people[target].word = 5;
      M.people[target].body = 25; M.people[target].burn = 90; M.people[target].pilled = 1;
      M.people[target].burden = 'pills'; M.people[target].items.lesson = 1; M.bids[target] = 80;
      const after = others.map(o => view(M, o));
      assert.deepEqual(after, before);
      for (const o of others) {
        const b = T.card.bouts.find(x => x.a === o || x.b === o);
        if (b && b.lose === o) assert.equal(kickOdds(M, o, b, 0), kickOdds(T, o, b, 0));
      }
      const turn = T.turn;
      for (const seat of T.humans) {
        const v = view(T, seat);
        const sh = T.visit === 1 ? fillVisit1(v, 'mate', { sort: T.people[seat].sort }) : fillVisit2(v, 'mate', { sort: T.people[seat].sort });
        assert.ok(Buffer.byteLength(JSON.stringify(sh), 'utf8') <= SHEET_MAX_BYTES);
        post.send(turn, seat, sh);
      }
      const ct = post.closed(turn - 1).turns.at(-1);
      T = close(T, sheetsFromClosed(ct), ct.roll);
    }
  }
  // Check 5: 3 copies in shuffled sheet order match identically + impossible sheet refused cleanly.
  for (let i = 0; i < 20; i++) {
    const seed = hexRoll('c5', i);
    const players = [0, 1, 2].map(s => ({ name: `P${s + 1}`, side: s % 2 ? 'heel' : 'face', bot: true }));
    const setup = { seed, players };
    let T = begin(setup);
    const post = postOffice(createPost(setup));
    while (!T.done) {
      const turn = T.turn;
      for (const seat of T.humans) {
        const v = view(T, seat);
        post.send(turn, seat, T.visit === 1 ? fillVisit1(v, 'mate', { sort: T.people[seat].sort }) : fillVisit2(v, 'mate', { sort: T.people[seat].sort }));
      }
      const ct = post.closed(turn - 1).turns.at(-1);
      T = close(T, sheetsFromClosed(ct), ct.roll);
    }
    const copies = [begin(setup), begin(setup), begin(setup)];
    for (const ct of post.closed(0).turns) {
      const sheets = sheetsFromClosed(ct);
      const keys = Object.keys(sheets);
      const orders = [keys, keys.slice().reverse(), keys.slice(1).concat(keys[0])];
      for (let c = 0; c < 3; c++) {
        const shuf = Object.fromEntries(orders[c].map(k => [k, structuredClone(sheets[k])]));
        copies[c] = close(copies[c], shuf, ct.roll);
      }
      assert.deepEqual(copies[0], copies[1]);
      assert.deepEqual(copies[1], copies[2]);
    }
    assert.deepEqual(copies[0], T);
  }
  const S = begin({ seed: '0123456789abcdef', players: [{ name: 'A' }, { name: 'B' }, { name: 'C' }] });
  const snap = structuredClone(S);
  assert.throws(() => close(S, { p1: { visit: 1, things: [], bid: 9999 }, p2: null, p3: null }, 'fedcba9876543210'));
  assert.deepEqual(S, snap);
  return { ok: true };
}

function runBatch({ tag, count, nPlayers, styles, isKingmaker }) {
  const wins = Object.fromEntries(Array.from({ length: nPlayers }, (_, i) => [`p${i + 1}`, 0]));
  let totalHumanEntries = 0, twoPlusShots = 0, waitViolations = 0;
  let totalNights = 0, npcNights = 0, noHumanNights = 0, twoPlusChamps = 0;
  let leadShow3Count = 0, leadShow3Won = 0;
  let style0Wins = 0, targetWins = 0, otherWins = 0;
  let matches = 0, stars = 0, highStars = 0, highWork = 0, warned = 0, lost = 0;
  let bookedOverNpc = 0, bookedShows = 0, lots = 0, personLots = 0;

  for (let i = 0; i < count; i++) {
    const rng = rngOf(isKingmaker ? 'kingmaker' : tag, i);
    const seed = hexRoll(isKingmaker ? 'kingmaker' : tag, i);
    const sorts = shuffle(rng, SORTS);
    const perm = shuffle(rng, Array.from({ length: nPlayers }, (_, k) => k));
    const seatStyles = {};
    const players = [];
    for (let s = 0; s < nPlayers; s++) {
      seatStyles[`p${s + 1}`] = styles[perm[s]];
      players.push({ name: `Seat ${s + 1}`, side: (i + s) % 2 ? 'heel' : 'face', bot: true, sort: sorts[s % sorts.length] });
    }
    const r0 = `p${perm.indexOf(0) + 1}`;
    const r1 = `p${perm.indexOf(1) + 1}`;
    const setup = { seed, players };
    let T = begin(setup);
    const post = postOffice(createPost(setup));
    let leadAt3 = null;
    const heldHumans = new Set();

    while (!T.done) {
      if (T.visit === 1 && T.show >= 2) {
        const maxW = nPlayers >= 4 ? 3 : 2;
        const tb = T.card.bouts.find(b => b.title);
        if (T.show === 2 && tb && T.npcs.includes(T.champ) && [tb.a, tb.b].includes(T.champ)) {
          bookedShows++;
          if (T.humans.includes(tb.win)) bookedOverNpc++;
        }
        for (const id of T.humans) {
          const p = T.people[id];
          const inTitle = tb && (tb.a === id || tb.b === id);
          const exc = p.out || p.body < doctorThreshold(T, id) || (p.refusedAt && T.show - p.refusedAt <= 2);
          if (!inTitle && !exc && p.wait >= maxW) waitViolations++;
        }
      }
      const turn = T.turn;
      for (const seat of T.humans) {
        const v = view(T, seat);
        const o = { sort: T.people[seat].sort, ...(isKingmaker && seat === r0 ? { target: r1 } : {}) };
        post.send(turn, seat, T.visit === 1 ? fillVisit1(v, seatStyles[seat], o) : fillVisit2(v, seatStyles[seat], o));
      }
      const ct = post.closed(turn - 1).turns.at(-1);
      T = close(T, sheetsFromClosed(ct), ct.roll);

      if (T.visit === 1 || T.done) {
        for (const r of T.lastShow.results) {
          matches++;
          stars += r.stars;
          if (r.stars >= 4) { highStars++; if (r.bigWork) highWork++; }
        }
        if (T.lastShow.tin?.sold) {
          lots++;
          if (T.humans.includes(T.lastShow.tin.winner)) personLots++;
        }
        const c = T.lastShow?.champAfter;
        totalNights++;
        if (c && T.humans.includes(c)) heldHumans.add(c);
        else npcNights++;
        if (T.lastShow?.show === 3) {
          const maxN = Math.max(...T.humans.map(id => T.people[id].nights));
          if (maxN > 0) {
            const top = T.humans.filter(id => T.people[id].nights === maxN);
            if (top.length === 1) leadAt3 = top[0];
          }
        }
      }
    }

    wins[T.end.winner]++;
    if (T.end.winner === r0) style0Wins++;
    else if (T.end.winner === r1) targetWins++;
    else otherWins++;
    if (heldHumans.size === 0) noHumanNights++;
    if (heldHumans.size >= 2) twoPlusChamps++;
    if (leadAt3) { leadShow3Count++; if (T.end.winner === leadAt3) leadShow3Won++; }
    for (const id of T.humans) {
      const player = T.people[id];
      totalHumanEntries++;
      if (player.shots >= 2) twoPlusShots++;
      if (player.terms.warned) warned++;
      if (player.terms.lost) lost++;
    }
  }

  return {
    tag,
    stars: +(stars / matches).toFixed(2),
    highStars: +(100 * highStars / matches).toFixed(1),
    highWork: +(100 * highWork / (highStars || 1)).toFixed(1),
    warned: +(100 * warned / totalHumanEntries).toFixed(1),
    lost: +(100 * lost / totalHumanEntries).toFixed(1),
    bookedOverNpc: +(100 * bookedOverNpc / (bookedShows || 1)).toFixed(1),
    personLots: +(100 * personLots / lots).toFixed(1),
    winsPct: Object.fromEntries(Object.entries(wins).map(([k, v]) => [k, +(v * 100 / count).toFixed(1)])),
    style0Pct: +(style0Wins * 100 / count).toFixed(1),
    targetPct: +(targetWins * 100 / count).toFixed(1),
    otherPct: +(otherWins * 100 / count).toFixed(1),
    twoPlusShotsPct: +(twoPlusShots * 100 / totalHumanEntries).toFixed(1),
    waitViolations,
    npcNightsPct: +(npcNights * 100 / totalNights).toFixed(1),
    noHumanNightsPct: +(noHumanNights * 100 / count).toFixed(1),
    twoPlusChampsPct: +(twoPlusChamps * 100 / count).toFixed(1),
    lead3WinPct: leadShow3Count ? +(leadShow3Won * 100 / leadShow3Count).toFixed(1) : 0
  };
}

if (!isMainThread) {
  parentPort.postMessage(workerData.kind === 'c45' ? runCheck4And5() : runBatch(workerData));
} else {
  const N = Math.max(100, parseInt(process.argv[2] || '2000', 10));
  const jobs = [
    { kind: 'c45', tag: 'c45' },
    { tag: 'bal3', count: N, nPlayers: 3, styles: ['climber', 'climber', 'climber'] },
    { tag: 'bal2', count: N, nPlayers: 2, styles: ['climber', 'climber'] },
    { tag: 'bal4', count: N, nPlayers: 4, styles: ['climber', 'climber', 'climber', 'climber'] },
    { tag: 'casual', count: N, nPlayers: 3, styles: ['casual', 'climber', 'climber'] },
    { tag: 'idle', count: N, nPlayers: 3, styles: ['idle', 'climber', 'climber'] },
    { tag: 'honVsLiar', count: N, nPlayers: 3, styles: ['honest', 'liar', 'liar'] },
    { tag: 'liarVsHon', count: N, nPlayers: 3, styles: ['liar', 'honest', 'honest'] },
    { tag: 'kicker', count: N, nPlayers: 3, styles: ['kicker', 'climber', 'climber'] },
    { tag: 'workEasy', count: N, nPlayers: 3, styles: ['workEasy', 'climber', 'climber'] },
    { tag: 'workCrowd', count: N, nPlayers: 3, styles: ['workCrowd', 'climber', 'climber'] },
    { tag: 'workAllout', count: N, nPlayers: 3, styles: ['workAllout', 'climber', 'climber'] },
    { tag: 'roughClean', count: N, nPlayers: 3, styles: ['roughClean', 'climber', 'climber'] },
    { tag: 'roughStiff', count: N, nPlayers: 3, styles: ['roughStiff', 'climber', 'climber'] },
    { tag: 'roughDirty', count: N, nPlayers: 3, styles: ['roughDirty', 'climber', 'climber'] },
    { tag: 'kingmakerIdle', count: N, nPlayers: 3, styles: ['idle', 'climber', 'climber'], isKingmaker: true },
    { tag: 'kingmaker', count: N, nPlayers: 3, styles: ['kingmaker', 'climber', 'climber'], isKingmaker: true }
  ];

  console.log(`Running checks 4-8 (N = ${N} tours per balance line, ${Math.min(os.cpus().length, 4)} workers)...`);
  const results = {};
  const maxW = Math.min(os.cpus().length || 2, 4);
  let idx = 0;
  await new Promise((resolve, reject) => {
    let active = 0;
    function next() {
      if (idx >= jobs.length && active === 0) return resolve();
      while (active < maxW && idx < jobs.length) {
        const job = jobs[idx++];
        active++;
        const w = new Worker(new URL(import.meta.url), { workerData: job });
        w.on('message', msg => { results[job.tag] = msg; });
        w.on('error', reject);
        w.on('exit', code => {
          if (code !== 0) return reject(new Error(`Worker ${job.tag} exited ${code}`));
          active--;
          next();
        });
      }
    }
    next();
  });

  const failures = [];
  const check = (label, ok, detail) => {
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: ${detail}`);
    if (!ok) failures.push(`${label}: ${detail}`);
  };

  check('4-5 Nobody can peek (500 tours) & One result (20 tours)', !!results.c45?.ok, 'ok');
  const { bal3: b3, bal2: b2, bal4: b4 } = results;
  check('6a 3p seat balance (33±3%)', Object.values(b3.winsPct).every(p => p >= 30 && p <= 36), JSON.stringify(b3.winsPct));
  check('6b 2p seat balance (50±3%)', Object.values(b2.winsPct).every(p => p >= 47 && p <= 53), JSON.stringify(b2.winsPct));
  check('6c 4p seat balance (25±3%)', Object.values(b4.winsPct).every(p => p >= 22 && p <= 28), JSON.stringify(b4.winsPct));
  check('6d >=90% in >=2 title matches (3p)', b3.twoPlusShotsPct >= 90, `${b3.twoPlusShotsPct}%`);
  check('6e wait cap never violated (2/3/4p)', b3.waitViolations === 0 && b2.waitViolations === 0 && b4.waitViolations === 0, `3p=${b3.waitViolations} 2p=${b2.waitViolations} 4p=${b4.waitViolations}`);
  check('6f NPCs hold belt <=35% nights', b3.npcNightsPct <= 35, `${b3.npcNightsPct}%`);
  check('6g No person holds belt <3% tours', b3.noHumanNightsPct < 3, `${b3.noHumanNightsPct}%`);
  check('6h >=2 people hold belt >=70% tours', b3.twoPlusChampsPct >= 70, `${b3.twoPlusChampsPct}%`);
  check('6i Leader after show 3 wins <=65%', b3.lead3WinPct <= 65, `${b3.lead3WinPct}%`);

  check('7a casual wins 15-27%', results.casual.style0Pct >= 15 && results.casual.style0Pct <= 27, `${results.casual.style0Pct}%`);
  check('7b idle wins <8%', results.idle.style0Pct < 8, `${results.idle.style0Pct}%`);
  check('7c honest vs 2 liars 25-42%', results.honVsLiar.style0Pct >= 25 && results.honVsLiar.style0Pct <= 42, `${results.honVsLiar.style0Pct}%`);
  check('7d liar vs 2 honest 25-42%', results.liarVsHon.style0Pct >= 25 && results.liarVsHon.style0Pct <= 42, `${results.liarVsHon.style0Pct}%`);
  check('7e always kicking out <38%', results.kicker.style0Pct < 38, `${results.kicker.style0Pct}%`);

  const planResults = Object.fromEntries(['workEasy', 'workCrowd', 'workAllout', 'roughClean', 'roughStiff', 'roughDirty'].map(k => [k, results[k].style0Pct]));
  check('7f no single match plan wins >40%', Object.values(planResults).every(p => p <= 40), JSON.stringify(planResults));

  const km = results.kingmaker;
  const idleTarget = results.kingmakerIdle.targetPct;
  const boost = +(km.targetPct - idleTarget).toFixed(1);
  check('8 kingmaker boost <=10 pts', boost <= 10, `target=${km.targetPct}% vs paired idle target=${idleTarget}% (boost=${boost} pts)`);
  check('Review 4 stars', b3.stars >= 2.6 && b3.stars <= 3.2 && b3.highStars >= 10 && b3.highWork >= 90,
    `${b3.stars} mean, ${b3.highStars}% at four or higher, ${b3.highWork}% together or all out`);
  check('Review 4 bills', b3.warned >= 15 && b3.warned <= 30 && b3.lost >= 3 && b3.lost <= 8,
    `${b3.warned}% warned, ${b3.lost}% loss`);
  check('Review 4 booked over computer champion on show 2', Math.abs(b3.bookedOverNpc - 65) <= 3, `${b3.bookedOverNpc}%`);
  check('Review 2 people buy at least half the lots', b3.personLots >= 50, `${b3.personLots}%`);

  if (failures.length) { console.error(`\n${failures.length} check(s) failed.`); process.exit(1); }
  console.log('\nAll checks 4-8 passed!');
  if (!process.argv.includes('--legacy-only')) await import('./mates-closer.js');
}
