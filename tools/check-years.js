import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { BURNOUT, burnout, CAR_HELP, CHASE, JULY, WILD, WORK } from '../rules/table.js';
import { helpOn, helpWords, homeWords } from '../story/car-help.js';
import { qualifierWin } from '../story/july.js';
import { cageNotice, cageRoad } from '../story/cage.js';
import { visitor } from '../story/kinds.js';
import { outcome } from '../story/talk.js';
import { wildOutcomeText, wildView } from '../story/wild.js';
import { askWords, workBeat } from '../story/work.js';
import { layBeat } from '../story/lay.js';
import { act, newGame } from '../rules/flow.js';
import { play } from './bots.js';

const runs = 1200;
const first = 57101;
const july = [13, 14, 15, 16, 17, 18];
const styles = [['climber', 'never'], ['climber', 'loyal'], ['casual', 'never'], ['idle', 'never']];
const replayStyles = ['climber', 'random', 'casual', 'idle'];
const counter = () => Object.fromEntries(july.map(show => [show, 0]));
const percent = (n, total = runs) => +(n * 100 / total).toFixed(2);

function tally(run, kind, partner, seed, legacy = false) {
  const title = counter(), open = new Set(), wear = { frayed: 0, careless: 0, noise: 0, risk: 0, mic: 0 };
  const S = run(seed, kind, { shows: 24, partner, each(q) {
    if (q.stage !== 'match' || open.has(q.show)) return;
    open.add(q.show);
    const n = q.people.you.burn;
    const step = legacy ? n >= BURNOUT.oldAt ? BURNOUT.careless : BURNOUT.steady : burnout(n);
    if (step.key !== 'steady') wear[step.key]++;
    wear.noise += step.noise;
    wear.risk += step.risk - 1;
    wear.mic += step.mic;
  } });
  for (const day of july) title[day] = Number(S.results.some(r => r.show === day && r.title && [r.a, r.b, r.third].includes('you')));
  const help = S.log.filter(e => e.k === 'carHelp');
  const qualifier = S.results.find(r => r.qualifier);
  const mine = qualifier && [qualifier.a, qualifier.b].includes('you');
  const apollo = S.results.find(r => r.show === JULY.last && [r.a, r.b].includes('apollo'));
  return { title, help, qualifier, mine, wear, apollo: apollo?.winner || '',
    won: Number(S.year.winner === 'you'), betrayed: Number(S.trips?.some(t => t.by === t.x) ?? false) };
}
function compare(oldPlay, kind, partner, legacy) {
  let wonBefore = 0, wonAfter = 0, betrayedBefore = 0, betrayedAfter = 0, discordant = 0;
  let qualifiers = 0, inQualifier = 0, apolloWon = 0, apolloMissed = 0, oldApolloWon = 0, oldApolloMissed = 0;
  const qualifiersBy = {};
  const oldTitle = counter(), nowTitle = counter(), help = { cash: 0, body: 0, office: 0 };
  const oldWear = { frayed: 0, careless: 0, noise: 0, risk: 0, mic: 0 }, nowWear = { ...oldWear };
  for (let seed = first; seed < first + runs; seed++) {
    const before = tally(oldPlay, kind, partner, seed, legacy), after = tally(play, kind, partner, seed);
    for (const key of Object.keys(oldWear)) { oldWear[key] += before.wear[key]; nowWear[key] += after.wear[key]; }
    oldApolloWon += Number(before.apollo === 'apollo');
    oldApolloMissed += Number(!before.apollo);
    if (after.qualifier) {
      qualifiers++;
      inQualifier += Number(after.mine);
      for (const id of [after.qualifier.a, after.qualifier.b]) qualifiersBy[id] = (qualifiersBy[id] || 0) + 1;
    }
    apolloWon += Number(after.apollo === 'apollo');
    apolloMissed += Number(!after.apollo);
    for (const e of after.help) help[e.kind]++;
    wonBefore += before.won;
    wonAfter += after.won;
    betrayedBefore += before.betrayed;
    betrayedAfter += after.betrayed;
    discordant += Number(before.betrayed !== after.betrayed);
    for (const show of july) {
      oldTitle[show] += before.title[show];
      nowTitle[show] += after.title[show];
    }
  }
  console.log(`${kind}/${partner}: wins ${percent(wonBefore)}% → ${percent(wonAfter)}%, July title ${Object.values(oldTitle).map(n => percent(n)).join('/')}% → ${Object.values(nowTitle).map(n => percent(n)).join('/')}%`);
  console.log(`Fallow Cross qualifiers ${qualifiers}; entrants ${Object.entries(qualifiersBy).sort().map(([id, n]) => `${id} ${n}`).join(', ')}. At Halloway Apollo won ${oldApolloWon} → ${apolloWon} and missed ${oldApolloMissed} → ${apolloMissed}.`);
  console.log(`Burnout: ${nowWear.frayed} frayed and ${nowWear.careless} careless match openings (${oldWear.careless} above 65 before). Annual loss: ${(oldWear.noise / runs).toFixed(2)} → ${(nowWear.noise / runs).toFixed(2)} noise, ${(oldWear.risk / runs).toFixed(2)} → ${(nowWear.risk / runs).toFixed(2)} summed move-risk multipliers, ${(oldWear.mic / runs).toFixed(2)} → ${(nowWear.mic / runs).toFixed(2)} summed microphone penalties.`);
  if (kind === 'climber' && partner === 'never') {
    const together = nowTitle[JULY.qualifier] + inQualifier;
    console.log(`Climber at Fallow Cross: ${percent(together)}% in the title match or qualifier. Halloway: ${percent(nowTitle[JULY.last])}% in the title match.`);
    assert.ok(together >= runs * 0.4, 'Fallow Cross fell below 40%');
    assert.ok(nowTitle[JULY.last] >= runs * 0.25, 'Halloway fell below 25%');
  }
  if (partner === 'loyal') {
    console.log(`partner help: ${help.cash} bills, ${help.body} receipts, ${help.office} words in the office`);
    assert.ok(Object.values(help).every(Boolean), 'A kind of help never happened');
    console.log(`loyal betrayals: ${betrayedBefore} → ${betrayedAfter} of ${runs}`);
    assert.ok(Math.abs(betrayedBefore - betrayedAfter) <= 1 + 1.96 * Math.sqrt(discordant), 'Partner betrayal moved beyond paired sampling variation');
  }
  assert.ok(Math.abs(wonBefore - wonAfter) <= runs * 0.04, `${kind}/${partner} moved more than four percentage points`);
}

export const passes = {
  async replay(importOld) {
    const { play: oldPlay } = await importOld('tools/bots.js');
    const oldTable = await importOld('rules/table.js');
    return otherOldRules(() => replay(oldPlay), oldTable);
  },
  async balance(importOld, group) {
    const { play: oldPlay } = await importOld('tools/bots.js');
    const oldTable = await importOld('rules/table.js');
    const failures = [];
    for (const [kind, partner] of styles.filter((_, i) => i % 2 === group)) {
      try { compare(oldPlay, kind, partner, !oldTable.BURNOUT); }
      catch (error) { failures.push(error.message); }
      await new Promise(resolve => setImmediate(resolve));
    }
    assert.deepEqual(failures, []);
    return `${runs} years per style on starts ${first}–${first + runs - 1}`;
  },
  async favour(importOld) {
    const { play: oldPlay } = await importOld('tools/bots.js');
    const oldTable = await importOld('rules/table.js');
    return otherOldRules(() => measureFavour(oldPlay), oldTable);
  },
  repeats() {
    let pages = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const seen = new Set();
      const styles = ['climber', 'wild', 'clean', 'casual', 'random', 'favours'];
      play(seed, styles[seed % styles.length], { shows: 24, partner: 'loyal', each(S) {
        pages++;
        for (const line of newLines(S).filter(Boolean)) {
          assert.ok(!seen.has(line), `Seed ${seed} repeats ${line}`);
          seen.add(line);
        }
      } });
    }
    return `${pages} page states across 200 years`;
  }
};

function otherOldRules(run, oldTable = {}) {
  const favour = CHASE.favour, help = CAR_HELP.chance, july = JULY.enabled, rest = BURNOUT.rest;
  const frayed = BURNOUT.frayed.at, careless = BURNOUT.careless.at, wild = WILD.on, work = WORK.on;
  if (!oldTable.WILD) WILD.on = false;
  if (!oldTable.WORK) WORK.on = false;
  if (!oldTable.CAR_HELP) {
    CHASE.favour = 0;
    CAR_HELP.chance = BURNOUT.rest = 0;
    JULY.enabled = false;
    BURNOUT.frayed.at = Infinity;
    BURNOUT.careless.at = BURNOUT.oldAt;
  }
  try { return run(); }
  finally {
    CHASE.favour = favour;
    CAR_HELP.chance = help;
    JULY.enabled = july;
    BURNOUT.rest = rest;
    BURNOUT.frayed.at = frayed;
    BURNOUT.careless.at = careless;
    WILD.on = wild;
    WORK.on = work;
  }
}

function newLines(S) {
  if (S.stage === 'wild' && S.night?.wild) {
    const w = S.night.wild;
    return w.step === 'done' ? wildOutcomeText(S, w) : wildView(S, w).lines;
  }
  if (S.stage === 'match' && S.match) {
    const m = S.match, last = m.log.at(-1);
    if (m.phase === 'plan') return [askWords(S)];
    if (m.phase === 'one' && last?.k === 'workNo') return [workBeat(S, last)];
    if (m.phase === 'due' && last?.k === 'workDue') return [workBeat(S, last)];
    if (m.phase === 'two' || (m.phase === 'over' && m.log.at(-2)?.k === 'stopped')) {
      const w = m.log.find(e => ['workKept', 'workYouBroke', 'workTheyBroke', 'workBothBroke'].includes(e.k));
      if (w) return [workBeat(S, w)];
    }
    if (m.phase === 'over' && m.res?.laid) return m.log.filter(e => e.k.startsWith('lay') || e.k === 'npcLayDown').map(e => layBeat(S, e));
  }
  if (S.said) return S.said.lead ? outcome(S, S.said).slice(0, -1) : [];
  if (S.stage === 'after') return [helpWords(helpOn(S, 'body'), S), ...(S.paid || []).map(b => helpWords(b.helped, S)),
    ...S.results.filter(r => r.show === S.show && r.qualifier).map(qualifierWin)];
  if (['town', 'missed'].includes(S.stage)) {
    const announcement = cageNotice(S) || (S.show === JULY.announce && visitor(S));
    if (announcement) return [announcement];
  }
  if (S.stage === 'eve' && cageRoad(S)) return [cageRoad(S)];
  if (S.stage === 'car' && S.car === 'box') return [homeWords(S, S.trips.at(-1))];
  const office = helpOn(S, 'office');
  if (office && (office.road ? S.stage === 'eve' : ['town', 'missed'].includes(S.stage))) return [helpWords(office)];
  return [];
}

function measureFavour(oldPlay) {
  const kinds = ['climber', 'favours', 'oldClimber', 'casual', 'oldCasual'];
  const wins = Object.fromEntries(kinds.map(kind => [kind, 0]));
  const start = 44001;
  for (const kind of kinds) {
    const run = kind.startsWith('old') ? oldPlay : play;
    const style = kind.startsWith('old') ? kind.slice(3).toLowerCase() : kind;
    for (let seed = start; seed < start + runs; seed++) wins[kind] += run(seed, style, { shows: 24, partner: 'never' }).year.winner === 'you';
    console.log(`${kind}: ${percent(wins[kind])}% on starts ${start}–${start + runs - 1}`);
  }
  for (const kind of ['climber', 'favours']) assert.ok(wins[kind] - wins.oldClimber <= runs * 0.03, `${kind} gained more than three percentage points`);
  return `${runs} years with each approach`;
}

function replay(oldPlay) {
  let actions = 0;
  for (let seed = 1; seed <= 200; seed++) {
    let current, i = 0;
    const past = oldPlay(seed, replayStyles[seed % replayStyles.length], { shows: 24, partner: seed % 2 ? 'loyal' : 'never', each(S) {
      if (i++ === 0) current = newGame({ seed: S.first, burden: S.burden, side: S.people.you.side, agenda: structuredClone(S.people.you.agenda), face: S.people.you.face });
    } });
    const { trail, ...expected } = past;
    for (const [i, action] of trail.entries()) {
      try { act(current, action); }
      catch (error) { throw new Error(`Seed ${seed}, action ${i + 1} (${JSON.stringify(action)}): ${error.message}`); }
    }
    if (!isDeepStrictEqual(current, expected)) {
      const keys = new Set([...Object.keys(current), ...Object.keys(expected)]);
      throw new Error(`Seed ${seed} ended differently in ${[...keys].filter(k => !isDeepStrictEqual(current[k], expected[k])).join(', ')}`);
    }
    actions += trail.length;
  }
  return `200 years, ${actions} identical choices and end states`;
}

if (!isMainThread && workerData?.source) {
  const importOld = file => import(pathToFileURL(join(workerData.source, file)));
  try { parentPort.postMessage({ summary: await passes.balance(importOld, workerData.group) }); }
  catch (error) { parentPort.postMessage({ error: error.message }); }
}
