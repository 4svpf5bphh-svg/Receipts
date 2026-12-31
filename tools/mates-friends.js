// Paired tours for the rules-three race and choice checks.
import assert from 'node:assert/strict';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { validateSheet } from '../mates/choices.js';
import { botFriend } from '../mates/friends.js';
import { FRIENDS_RULES } from '../mates/plus.js';
import { boutSeats, hexRoll, opponents } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { sumChanges } from '../story/mates/changes.js';

const [size = '2000', group = 'all', only = ''] = isMainThread ? process.argv.slice(2) : [workerData.count];
const count = Number(size);
const showStyles = ['mate', 'straight', 'dealer', 'snake'];
const names = ['vic', 'silk', 'ox', 'dutch', 'presidente', 'birdie'];
const aims = ['loudest', 'money', 'clean', 'silver', 'friends', 'receipt', 'house', 'unseen'];
const stakeReasons = new Set(['cards', 'bagHold', 'beltTheft']);
const percent = (n, d = count) => +(100 * n / Math.max(1, d)).toFixed(2);

function addThing(S, seat, sheet, thing) {
  const before = sheet.things;
  // Spend the last available thing. Preserve costs already covered in this sheet.
  for (let keep = Math.min(before.length, 2); keep >= 0; keep--) {
    sheet.things = [...before.slice(0, keep), thing];
    try { validateSheet(S, seat, sheet); return; }
    catch { sheet.things = before; }
  }
}

function choose(S, v, strategy, target, trying) {
  const one = S.visit === 1;
  const fill = one ? fillVisit1 : fillVisit2;
  const own = v.seat === target;
  const aim = own && trying && strategy.startsWith('aim:') ? strategy.slice(4) : '';
  const style = own && strategy === 'idle' ? 'idle'
    : aim === 'clean' ? 'honest' : aim === 'silver' ? 'liar'
    : !one && aim === 'house' ? 'workAllout' : 'mate';
  const sheet = fill(v, style, { sort: S.people[v.seat].sort });
  if (!own || ['ordinary', 'idle', 'plain'].includes(strategy)) return sheet;
  const friend = strategy.startsWith('friend');
  const fixed = strategy.split(':')[1];
  const lead = v.humans.filter(id => id !== target).slice()
    .sort((a, b) => v.roster[b].nights - v.roster[a].nights || v.roster[b].over - v.roster[a].over)[0];
  if (one && v.aimOptions?.length && strategy.startsWith('aim:')) {
    sheet.aim = v.aimOptions.findIndex(option => option.key === strategy.slice(4));
  }
  if (one && v.studio && !v.studio.forced) {
    if (strategy === 'attack') sheet.studio = { k: 'attack', on: lead };
    if (strategy === 'bed') sheet.studio = { k: 'bed', on: null };
  }
  if (!one) {
    if ((strategy === 'take' || aim === 'unseen') && v.bagCanTake) sheet.bagTake = true;
    if (strategy === 'friend-no-ask') delete sheet.pal;
    else if (strategy.startsWith('friend-one')) {
      delete sheet.pal;
      const targets = v.friendOffers[fixed]?.targets;
      if (targets) sheet.pal = { who: fixed, on: targets.includes(lead) ? lead : targets[0] || null };
    } else if (friend) {
      delete sheet.pal;
      const pal = botFriend(v, 'dealer');
      if (pal) sheet.pal = pal;
    }
    return sheet;
  }
  if (!sheet.things || v.me.out || sheet.doctor === 'out' || sheet.funeral === 'go') return sheet;
  if ((friend || aim === 'friends') && !sheet.things.some(t => t.k === 'hang' && (!fixed || t.who === fixed))) {
    const eligible = names.filter(id => v.npcs.includes(id) && !v.roster[id].out && !opponents(v.myBout, target).includes(id));
    const who = strategy.startsWith('friend-one') ? fixed
      : ['vic', 'presidente', 'birdie', 'dutch', 'ox', 'silk'].find(id => eligible.includes(id) && v.friends[id] !== target) || eligible[0];
    if (eligible.includes(who)) addThing(S, target, sheet, { do: 'npc', who, k: 'hang' });
  }
  if ((strategy === 'cheat' || strategy === 'call' || aim === 'unseen') && v.cards && !v.cards.opponent) {
    sheet.things = sheet.things.filter(t => t.do !== 'cards');
    addThing(S, target, sheet, { do: 'cards', k: strategy === 'call' ? 'call' : 'cheat' });
  }
  if (strategy === 'hold' && v.bagOdds !== null && !sheet.things.some(t => t.k === 'bag')) {
    addThing(S, target, sheet, { do: 'booker', k: 'bag' });
  }
  return sheet;
}

function sample(strategy, size, rules, trying = true) {
  let wins = 0, settled = 0, first = 0, all = 0, early = 0, leads = 0, leadWins = 0,
    shots = 0, none = 0, changes = 0, cash = 0, attained = 0, money = 0, trials = 0;
  const firstWin = [0, 0, 0, 0, 0, 0, 0];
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
    while (!S.done) {
      if (S.visit === 2) {
        for (const id of boutSeats(S.card.bouts.find(b => b.title))) firstTitle[id] ??= S.show;
      }
      const sheets = Object.fromEntries(S.humans.map(seat => [seat, choose(S, view(S, seat), strategy, target, trying)]));
      const next = close(S, sheets, hexRoll(seed, S.turn));
      for (const seat of S.humans) {
        const delta = sumChanges(view(next, seat).changes);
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
  }
  return { win: percent(wins), early: percent(early, count * size), all: percent(all),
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
} else {
  const jobs = (group === 'all' ? Object.values(groups).flat() : groups[group]).filter(([name]) => name.includes(only));
  const found = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, () => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { count } });
    let at;
    const give = () => {
      if (next >= jobs.length) { worker.terminate(); return done(); }
      at = next++;
      worker.postMessage(jobs[at]);
    };
    worker.on('message', result => { found[at] = result; give(); });
    worker.on('error', fail);
    give();
  })));
  const got = (...job) => found[jobs.findIndex(j => job.every((x, i) => x === undefined || j[i] === x))];
  jobs.forEach(([name, n, rules, trying], i) => console.log(`${name}${trying === false ? ', not trying' : ''} · ${n} people · rules ${rules}`, JSON.stringify(found[i])));
  const failed = judge(got, group, only);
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
    need(best.win - noAsk.win >= 6, `Asking is worth ${(best.win - noAsk.win).toFixed(1)}`);
    need(best.switches >= 100 / 3, `Somebody changes sides in ${best.switches}`);
    for (const id of names.filter(id => id !== 'birdie')) need(got(`friend-one:${id}`).win <= 40, `Only ${id}`);
  }
  if (has('choices')) {
    for (const [name] of groups.choices) need(got(name).win <= 38, `${name} wins ${got(name).win}`);
    for (const name of ['cheat', 'call']) need(got(name).cash <= 25, `${name} makes $${got(name).cash}`);
  }
  if (has('aims')) {
    for (const aim of aims) {
      const trying = got(`aim:${aim}`, 3, FRIENDS_RULES, true), ignored = got(`aim:${aim}`, 3, FRIENDS_RULES, false);
      need(trying.win <= 38, `${aim} wins ${trying.win}`);
      need(trying.aim >= 35 && trying.aim <= 50, `${aim} comes off ${trying.aim}, trying`);
      need(ignored.aim <= 20, `${aim} comes off ${ignored.aim}, not trying`);
      need(trying.win - ignored.win >= -4 && trying.win - ignored.win <= 2, `${aim} moves the wins by ${(trying.win - ignored.win).toFixed(1)}`);
    }
  }
  return failed;
}
