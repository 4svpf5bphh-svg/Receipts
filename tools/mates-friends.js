// Paired tours for the rules-three race and choice checks.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { choose } from './mates-friends-play.js';
import { FRIENDS_RULES } from '../mates/plus.js';
import { boutSeats, hexRoll } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { sumChanges } from '../story/mates/changes.js';

const [size = '2000', group = 'all', only = ''] = isMainThread ? process.argv.slice(2) : [workerData.count];
const count = Number(size);
const baseBots = !isMainThread && workerData.baseDir
  ? await import(pathToFileURL(join(workerData.baseDir, 'mates', 'bots.js'))) : null;
const showStyles = ['mate', 'straight', 'dealer', 'snake'];
const names = ['vic', 'silk', 'ox', 'dutch', 'presidente', 'birdie'];
const aims = ['loudest', 'money', 'clean', 'silver', 'friends', 'receipt', 'house', 'unseen'];
const stakeReasons = new Set(['cards', 'bagHold', 'beltTheft']);
const percent = (n, d = count) => +(100 * n / Math.max(1, d)).toFixed(2);

function sample(strategy, size, rules, trying = true, base = false) {
  let wins = 0, settled = 0, first = 0, all = 0, early = 0, leads = 0, leadWins = 0,
    shots = 0, none = 0, changes = 0, cash = 0, attained = 0, money = 0, trials = 0;
  const firstWin = [0, 0, 0, 0, 0, 0, 0];
  const counts = Object.fromEntries(aims.map(aim => [aim, { attempts: 0, made: 0 }]));
  let made = 0, nobody = 0;
  while (trials < count) {
    const seed = hexRoll('friends checks', size, first++);
    const players = Array.from({ length: size }, (_, seat) => ({
      sort: showStyles[1 + (seat + first) % 3], side: (seat + first) % 2 ? 'heel' : 'face', bot: true
    }));
    let S = begin({ seed, players, rules });
    const target = S.humans[trials % size];
    if (strategy.startsWith('aim:') && !view(S, target).aimOptions.some(aim => aim.key === strategy.slice(4))) continue;
    trials++;
    const firstTitle = {};
    let leader, switched = false;
    let views = S.humans.map(seat => view(S, seat));
    while (!S.done) {
      if (S.visit === 2) {
        for (const id of boutSeats(S.card.bouts.find(b => b.title))) firstTitle[id] ??= S.show;
      }
      const sheets = Object.fromEntries(views.map(v => [v.seat, choose(S, v, strategy, target, trying, base ? baseBots : null)]));
      const next = close(S, sheets, hexRoll(seed, S.turn));
      views = S.humans.map(seat => view(next, seat));
      for (const { seat, changes } of views) {
        const delta = sumChanges(changes);
        for (const stat of ['over', 'office', 'word', 'body', 'burn', 'cash']) {
          const error = (delta[stat] || 0) - (next.people[seat][stat] - S.people[seat][stat]);
          assert.ok(Math.abs(error) < 1e-8, `${seed} show ${S.show} visit ${S.visit}, ${seat}: ${stat}`);
        }
      }
      cash += next.changes[target].filter(item => item.stat === 'cash' && stakeReasons.has(item.reason))
        .reduce((n, item) => n + item.amount, 0);
      switched ||= next.friendChanges?.some(change => change.was && change.with) || false;
      if (S.visit === 2) {
        const order = S.humans.slice().sort((a, b) => next.people[b].nights - next.people[a].nights);
        const margin = next.people[order[0]].nights - next.people[order[1]].nights;
        if (S.show === 3 && margin > 0) leader = order[0];
        if (S.show === 5 && margin > 1) settled++;
      }
      S = next;
    }
    const winner = S.end.winner;
    wins += winner === target;
    if (leader) { leads++; leadWins += winner === leader; }
    firstWin[firstTitle[winner] || 0]++;
    early += S.humans.filter(id => firstTitle[id] && firstTitle[id] <= 4).length;
    all += S.humans.every(id => firstTitle[id] && firstTitle[id] <= 4);
    none += S.humans.filter(id => !firstTitle[id]).length;
    shots += S.humans.reduce((n, id) => n + S.people[id].shots, 0);
    changes += switched;
    money += S.people[target].cash;
    attained += S.end.aims?.[target]?.done || false;
    if (strategy === 'mates') {
      const mates = S.humans.filter(id => id !== target).map(id => S.end.aims[id]);
      for (const aim of mates) {
        counts[aim.key].attempts++;
        counts[aim.key].made += aim.done;
      }
      made += mates.filter(aim => aim.done).length;
      nobody += mates.every(aim => !aim.done);
    }
  }
  const mateRates = strategy === 'mates' ? {
    mates: percent(made, count * (size - 1)),
    nobody: percent(nobody),
    byAim: Object.fromEntries(aims.map(aim => [aim, percent(counts[aim].made, counts[aim].attempts)])),
    attempts: Object.fromEntries(aims.map(aim => [aim, counts[aim].attempts]))
  } : {};
  return { ...mateRates, win: percent(wins), early: percent(early, count * size), all: percent(all),
    first2: percent(firstWin[2]), first3: percent(firstWin[3]), first4: percent(firstWin[4]),
    shots: +(shots / (count * size)).toFixed(2), settled: percent(settled), lead: percent(leadWins, leads),
    none: percent(none, count * size), switches: percent(changes), cash: +(cash / count).toFixed(2),
    wallet: +(money / count).toFixed(2), aim: percent(attained) };
}

const three = (strategy, trying) => [strategy, 3, FRIENDS_RULES, trying];
const pairs = (list, ...at) => list.map(name => three(name, ...at));
const groups = {
  race: [2, 3, 4].flatMap(n => [2, FRIENDS_RULES].map(rules => ['ordinary', n, rules])).concat([['idle', 3, 2], three('idle')]),
  friends: [...pairs(['friend-best', 'friend-no-ask', 'plain']), ...names.map(id => [`friend-one:${id}`, id === 'birdie' ? 2 : 3, FRIENDS_RULES])],
  choices: pairs(['cheat', 'call', 'attack', 'bed', 'hold', 'take']),
  aims: aims.flatMap(aim => [three(`aim:${aim}`, true), three(`aim:${aim}`, false)])
};

if (!isMainThread) {
  parentPort.on('message', job => parentPort.postMessage(sample(...job)));
} else if (group === 'mates') {
  assert.ok(only, 'Usage: node tools/mates-friends.js 2000 mates BASE');
  const dir = mkdtempSync(join(process.cwd(), '.check-'));
  try {
    const archive = execFileSync('git', ['archive', only, 'package.json', 'mates', 'rules', 'story', 'seats'], { maxBuffer: 16 * 1024 * 1024 });
    assert.equal(spawnSync('tar', ['-x', '-C', dir], { input: archive }).status, 0);
    const jobs = [2, 3, 4].flatMap(n => [true, false].map(base => ['mates', n, FRIENDS_RULES, true, base]));
    const got = await run(jobs, dir);
    const after = got('mates', 3, FRIENDS_RULES, true, false);
    const failed = [];
    if (after.mates < 35 || after.mates > 50 || after.nobody > 45) failed.push('Three-player aim rates');
    for (const [aim, rate] of Object.entries(after.byAim)) {
      if (rate < 25 || rate > 65) failed.push(`${aim} comes off ${rate}%`);
    }
    for (const n of [2, 3, 4]) {
      const base = got('mates', n, FRIENDS_RULES, true, true);
      const now = got('mates', n, FRIENDS_RULES, true, false);
      if (Math.abs(base.win - now.win) > 4) failed.push(`${n} players: win rate ${base.win}% then ${now.win}%`);
    }
    report(failed);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
} else {
  const jobs = (group === 'all' ? Object.values(groups).flat() : groups[group]).filter(([name]) => name.includes(only));
  report(judge(await run(jobs), group, only));
}

async function run(jobs, baseDir) {
  const found = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, () => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { count, baseDir } });
    let at;
    const give = () => {
      if (next >= jobs.length) { worker.terminate(); return done(); }
      at = next++;
      worker.postMessage(jobs[at]);
    };
    worker.on('message', result => {
      found[at] = result;
      const [name, n, rules, trying, base] = jobs[at];
      console.log(`${name}${trying === false ? ', not trying' : ''} · ${n} people · rules ${rules}${base ? ' · BASE' : ''}`, JSON.stringify(result));
      give();
    });
    worker.on('error', fail);
    give();
  })));
  return (...job) => found[jobs.findIndex(j => job.every((x, i) => x === undefined || j[i] === x))];
}

function report(failed) {
  if (failed.length) {
    console.error(failed.join('\n'));
    process.exitCode = 1;
  }
}

function judge(got, which, part) {
  const failed = [];
  const need = (ok, name) => { if (!ok) failed.push(name); };
  const has = key => !part && (which === 'all' || which === key);
  if (has('race')) {
    for (const n of [2, 3, 4]) {
      const before = got('ordinary', n, 2), after = got('ordinary', n, FRIENDS_RULES);
      for (const key of n === 3 ? ['early', 'first2', 'first3', 'first4', 'settled', 'lead'] : n === 4 ? ['settled', 'none'] : ['settled']) {
        need(Math.abs(before[key] - after[key]) <= 3, `${n} people: ${key}, ${before[key]} then ${after[key]}`);
      }
      if (n === 3) need(Math.abs(before.shots - after.shots) <= 0.18, 'Title matches each');
    }
    need(got('idle', 3, FRIENDS_RULES).win <= got('idle', 3, 2).win + 3, 'Doing nothing');
  }
  if (has('friends')) {
    const best = got('friend-best'), noAsk = got('friend-no-ask');
    need(best.win >= 30 && best.win <= 38, `Best friend strategy wins ${best.win}`);
    need(best.win - noAsk.win >= 2, `Asking is worth ${(best.win - noAsk.win).toFixed(1)}`);
    need(best.switches >= 100 / 3, `Somebody changes sides in ${best.switches}`);
    for (const id of names.filter(id => id !== 'birdie')) need(got(`friend-one:${id}`).win <= 40, `Only ${id}`);
    // With two of you, half is an even share.
    need(got('friend-one:birdie').win <= 57, 'Only birdie');
  }
  if (has('choices')) {
    for (const [name] of groups.choices) need(got(name).win <= 38, `${name} wins ${got(name).win}`);
    for (const name of ['cheat', 'call']) need(got(name).cash <= 25, `${name} makes $${got(name).cash}`);
  }
  if (has('aims')) {
    for (const aim of aims) {
      const trying = got(`aim:${aim}`, 3, FRIENDS_RULES, true), ignored = got(`aim:${aim}`, 3, FRIENDS_RULES, false);
      need(trying.win <= 38, `${aim} wins ${trying.win}`);
      need(trying.aim >= 35 && trying.aim <= 70, `${aim} comes off ${trying.aim}, trying`);
      // Mates who came for five-star matches make yours louder as well: see spec/30.
      need(ignored.aim <= (aim === 'loudest' ? 22 : 20), `${aim} comes off ${ignored.aim}, not trying`);
      need(trying.win - ignored.win >= -12 && trying.win - ignored.win <= 2, `${aim} moves the wins by ${(trying.win - ignored.win).toFixed(1)}`);
    }
  }
  return failed;
}
