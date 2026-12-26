// node tools/saves.js path-to-summer
// Use the old rules and their own players to make saves. No year on anybody’s phone is read.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { G, load } from '../solo/game.js';
import { play } from './bots.js';

const old = file => import(pathToFileURL(resolve(process.argv[2], file)));
const { play: summer } = await old('tools/bots.js');
const { leave } = await old('rules/apollo.js');
const seen = new Set();
let raw, total = 0, vacant = 0;
globalThis.localStorage = { getItem(key) { assert.equal(key, 'receipts-belt-1'); return raw; } };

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
  const S = play(seed, kind, { resume, shows: 24 });
  assert.deepEqual(S.results.slice(0, results.length), results);
  assert.equal(S.stage, 'end');
  assert.equal(S.show, 24);
  assert.ok(S.year.winner);
  total++;
}
// A promised fall is rare. Take one from each tour before trying the rest.
for (const [seed, show] of [[2, 6], [4, 12], [7, 14]]) {
  let gift;
  summer(seed, 'casual', { shows: 18, each(S) {
    if (S.show === show && S.stage === 'match' && S.match.phase === 'gift') gift = JSON.stringify(S);
  } });
  assert.ok(gift);
  finish(gift, seed, 'casual');
}
for (let seed = 1; seed <= 14; seed++) {
  const kind = seed % 3 ? 'random' : 'climber';
  const saves = [];
  let last;
  const end = summer(seed, kind, { shows: 18, each(S) {
    const key = [S.show, S.stage, S.said?.kind, S.match?.phase, S.night?.step, S.court?.step, S.royal?.step].join();
    if (!seen.has(key)) {
      seen.add(key);
      saves.push(JSON.stringify(S));
    }
    if (S.show === 18 && S.stage === 'after') last = structuredClone(S);
  } });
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
console.log(total, 'saves and', vacant, 'handbacks finished');
