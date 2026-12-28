// node tools/saves.js path-to-autumn
// Use the old rules and their own players to make saves. No year on anybody’s phone is read.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { years } from '../solo/years.js';
import { G, load } from '../solo/game.js';
import { play } from './bots.js';

const old = file => import(pathToFileURL(resolve(process.argv[2], file)));
const { play: oldPlay } = await old('tools/bots.js');
const { leave } = await old('rules/apollo.js');
const { SHOWS, WILD, WORK } = await old('rules/table.js');
const full = SHOWS.length === 24;
const seen = new Set();
let raw, history, barn = 0, total = 0, vacant = 0;
const legacyScenes = new Map([['real', 'fake'], ['punch', 'carMan']]);
globalThis.localStorage = { setItem(key, value) { assert.equal(key, 'receipts-belt-years'); history = value; },
  getItem(key) { if (key === 'receipts-belt-years') return history ?? null;
    assert.equal(key, 'receipts-belt-1'); return raw; } };

function open(text) {
  raw = text;
  G.S = null;
  const S = load();
  assert.equal(S.v, 1);
  return S;
}
function finish(text, seed, kind) {
  const resume = open(text), { show, results } = JSON.parse(text);
  assert.equal(resume.show, show);
  if (resume.stage === 'match' && resume.match.kind === 'barn') {
    assert.equal(resume.card.mine, 'barn');
    barn++;
  }
  const S = play(seed, kind, { resume, shows: 24 });
  assert.deepEqual(S.results.slice(0, results.length), results);
  assert.equal(S.stage, 'end');
  assert.equal(S.show, 24);
  assert.ok(S.year.winner);
  total++;
}
// Find a promised fall in each tour with the source branch’s own booking rules.
const gifts = new Map();
for (let seed = 1; seed <= 200 && gifts.size < SHOWS.length / 6; seed++) {
  oldPlay(seed, 'casual', { shows: SHOWS.length, each(S) {
    const tour = Math.ceil(S.show / 6);
    if (!gifts.has(tour) && S.stage === 'match' && S.match.phase === 'gift')
      gifts.set(tour, { text: JSON.stringify(S), seed });
  } });
}
assert.equal(gifts.size, SHOWS.length / 6);
for (const {text, seed} of gifts.values()) finish(text, seed, 'casual');
for (let seed = 1; seed <= 14; seed++) {
  const kind = seed % 3 ? 'random' : 'climber';
  const saves = [];
  let last;
  const end = oldPlay(seed, kind, { shows: SHOWS.length, each(S) {
    const key = [S.show, S.stage, S.said?.kind, S.match?.phase, S.stage === 'match' && S.match.spent?.length, S.year?.page, S.year?.choice, S.night?.step, S.court?.step, S.royal?.step].join();
    if (!seen.has(key)) {
      seen.add(key);
      saves.push(JSON.stringify(S));
    }
    if (S.stage === 'night') for (const [oldScene, newPage] of legacyScenes) {
      if (!S.seen.includes(oldScene)) continue;
      const text = JSON.stringify(S);
      assert.ok(open(text).wild.seen.includes(newPage), `Old ${oldScene} maps to ${newPage}`);
      saves.push(text);
      legacyScenes.delete(oldScene);
    }
    if (S.show === 18 && S.stage === 'after') last = structuredClone(S);
  } });
  if (full) {
    const { record } = await old('solo/years.js');
    record(end);
    assert.deepEqual(years(), JSON.parse(history));
    assert.equal(years().length, seed);
  }
  delete end.trail;
  saves.push(JSON.stringify(end));
  for (const text of saves) finish(text, seed, kind);
  // Force a handback in the old game. The new one gets only the summer save.
  last.champ = 'apollo';
  leave(last);
  last.stage = 'end';
  const resume = open(JSON.stringify(last));
  assert.equal(resume.champ, null);
  assert.equal(resume.returned, 18);
  const finished = play(seed, kind, { resume, shows: 24 });
  assert.equal(finished.show, 24);
  assert.ok(finished.year.winner);
  vacant++;
}
if (full) {
  if (SHOWS[19].mine === 'barn') assert.ok(barn);
  const { act } = await old('rules/flow.js');
  let offered = false;
  for (let seed = 1; !offered && seed <= 100; seed++) oldPlay(seed, 'climber', { shows: 24, each(S) {
    if (S.stage === 'offer' && S.year.offer === 'you') {
      offered = true;
      for (const answer of ['stay', 'sign']) finish(JSON.stringify(act(structuredClone(S), { do: answer })), seed, 'climber');
    }
  } });
  assert.ok(offered);
  if (!((await old('rules/table.js')).WILD)) assert.equal(legacyScenes.size, 0, 'Older night saves cover real and punch');
}
if (full && WILD && !WORK) {
  const { act } = await old('rules/flow.js');
  const { boutOf, rival } = await old('rules/booker.js');
  const { promise } = await old('rules/state.js');
  let room;
  oldPlay(1, 'climber', { shows: 1, each(S) {
    if (!room && S.stage === 'back' && !S.said) room = structuredClone(S);
  } });
  assert.ok(room);
  promise(room, rival(boutOf(room, 'you'), 'you'), 'you', 'clean');
  const beforeBell = JSON.stringify(room);
  const wait = open(beforeBell);
  const { act: currentAct } = await import('../rules/flow.js');
  currentAct(wait, { do: 'bell' });
  assert.equal(wait.match.work?.plan, 'safe');
  assert.equal(wait.match.work?.pre, true);
  assert.equal(wait.match.phase, 'one');
  finish(beforeBell, 1, 'climber');

  act(room, { do: 'bell' });
  assert.equal(room.match.clean, true);
  act(room, { do: 'round', k: 'work' });
  assert.equal(room.stage, 'match');
  assert.equal(room.match.work, undefined);
  const halfway = JSON.stringify(room);
  const reloaded = open(halfway);
  assert.equal(reloaded.match.phase, room.match.phase);
  assert.equal(reloaded.match.clean, true);
  finish(halfway, 1, 'climber');
}
console.log(total, 'saves including', barn, 'in the yard,', vacant, 'handbacks and', years().length, 'old records checked');
