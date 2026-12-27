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
const { SHOWS } = await old('rules/table.js');
const full = SHOWS.length === 24;
const seen = new Set();
let raw, history, barn = 0, total = 0, vacant = 0;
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
// A promised fall is rare. Take one from each tour before trying the rest.
for (const [seed, show] of [[2, 6], [4, 12], [7, 14], ...(full ? [[1, 19]] : [])]) {
  let gift;
  oldPlay(seed, 'casual', { shows: SHOWS.length, each(S) {
    if (S.show === show && S.stage === 'match' && S.match.phase === 'gift') gift = JSON.stringify(S);
  } });
  assert.ok(gift);
  finish(gift, seed, 'casual');
}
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
  assert.ok(barn);
  const { act } = await old('rules/flow.js');
  oldPlay(2, 'casual', { shows: 24, each(S) {
    if (S.stage === 'offer' && S.year.offer === 'you') {
      for (const answer of ['stay', 'sign']) finish(JSON.stringify(act(structuredClone(S), { do: answer })), 2, 'casual');
    }
  } });
}
console.log(total, 'saves including', barn, 'in the yard,', vacant, 'handbacks and', years().length, 'old records checked');
