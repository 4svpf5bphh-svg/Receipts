import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { CAR_HELP, CHASE, JULY } from '../rules/table.js';
import { helpOn, helpWords, homeWords } from '../story/car-help.js';
import { qualifierWin } from '../story/july.js';
import { cageNotice, cageRoad } from '../story/cage.js';
import { visitor } from '../story/kinds.js';
import { outcome } from '../story/talk.js';
import { act, newGame } from '../rules/flow.js';
import { play } from './bots.js';

const runs = 1200;
const first = 57101;
const july = [13, 14, 15, 16, 17, 18];
const styles = [['climber', 'never'], ['climber', 'loyal'], ['casual', 'never'], ['idle', 'never']];
const replayStyles = ['climber', 'random', 'casual', 'idle'];
const counter = () => Object.fromEntries(july.map(show => [show, 0]));
const percent = (n, total = runs) => +(n * 100 / total).toFixed(2);

function tally(run, kind, partner, seed) {
  const title = counter();
  const S = run(seed, kind, { shows: 24, partner });
  for (const day of july) title[day] = Number(S.results.some(r => r.show === day && r.title && [r.a, r.b, r.third].includes('you')));
  const help = S.log.filter(e => e.k === 'carHelp');
  const qualifier = S.results.find(r => r.qualifier);
  const mine = qualifier && [qualifier.a, qualifier.b].includes('you');
  const apollo = S.results.find(r => r.show === JULY.last && [r.a, r.b].includes('apollo'));
  return { title, help, qualifier, mine, apollo: apollo?.winner || '',
    won: Number(S.year.winner === 'you'), betrayed: Number(S.trips?.some(t => t.by === t.x) ?? false) };
}
function compare(oldPlay, kind, partner) {
  let wonBefore = 0, wonAfter = 0, betrayedBefore = 0, betrayedAfter = 0, discordant = 0;
  let qualifiers = 0, inQualifier = 0, apolloWon = 0, apolloMissed = 0;
  const qualifiersBy = {};
  const oldTitle = counter(), nowTitle = counter(), help = { cash: 0, body: 0, office: 0 };
  for (let seed = first; seed < first + runs; seed++) {
    const before = tally(oldPlay, kind, partner, seed), after = tally(play, kind, partner, seed);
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
  console.log(`Fallow Cross qualifiers ${qualifiers}; entrants ${Object.entries(qualifiersBy).sort().map(([id, n]) => `${id} ${n}`).join(', ')}. At Halloway Apollo won ${apolloWon} and missed ${apolloMissed}.`);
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
    const favour = CHASE.favour;
    const help = CAR_HELP.chance, july = JULY.enabled;
    CHASE.favour = CAR_HELP.chance = 0;
    JULY.enabled = false;
    try { return replay(oldPlay); }
    finally { CHASE.favour = favour; CAR_HELP.chance = help; JULY.enabled = july; }
  },
  async balance(importOld) {
    const { play: oldPlay } = await importOld('tools/bots.js');
    const failures = [];
    for (const [kind, partner] of styles) {
      try { compare(oldPlay, kind, partner); }
      catch (error) { failures.push(error.message); }
    }
    assert.deepEqual(failures, []);
    return `${runs} years per style on starts ${first}–${first + runs - 1}`;
  },
  async favour(importOld) {
    const { play: oldPlay } = await importOld('tools/bots.js');
    const help = CAR_HELP.chance, july = JULY.enabled;
    CAR_HELP.chance = 0;
    JULY.enabled = false;
    try { return measureFavour(oldPlay); }
    finally { CAR_HELP.chance = help; JULY.enabled = july; }
  },
  repeats() {
    let pages = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const seen = new Set();
      play(seed, seed % 4 ? replayStyles[seed % replayStyles.length] : 'favours', { shows: 24, partner: 'loyal', each(S) {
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

function newLines(S) {
  if (S.said) return S.said.lead ? outcome(S, S.said).slice(0, -1) : [];
  if (S.stage === 'after') return [helpWords(helpOn(S, 'body')), ...(S.paid || []).map(b => helpWords(b.helped)),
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
