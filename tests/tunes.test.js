import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { SHOWS } from '../rules/table.js';
import { list } from '../screens/tunes.js';

const at = (show, stage, more) => list({ show, stage, card: { bouts: [] }, ...more });
const cage = SHOWS.findIndex((s) => s.cage) + 1, plain = SHOWS.findIndex((s) => !s.big) + 1;

test('every track in a list is there, and doesn’t name who made it', async () => {
  const lists = readFileSync('screens/music.js', 'utf8').match(/LISTS = \{([\s\S]*?)\n\};/)[1];
  const tracks = [...lists.matchAll(/'([\w-]+)'/g)].map((m) => m[1]);
  assert.ok(tracks.length >= 9);
  for (const k of tracks) {
    assert.ok(existsSync(`art/music/${k}.mp3`), k);
    assert.doesNotMatch(readFileSync(`art/music/${k}.mp3`).subarray(0, 4096).toString('latin1'), /TPE1|TPE2|TCOM|COMM|TXXX.{0,12}artist/s, k);
  }
});
test('the big matches have their own music, and New Year’s Eve still has its own', () => {
  assert.equal(at(cage, 'match', { match: { title: true } }), 'belt');
  assert.equal(at(cage, 'match', { match: { title: false } }), 'ring');
  assert.equal(at(plain, 'match', { match: { title: true } }), 'ring');
  for (const match of [{ kind: 'quit' }, { kind: 'triple', title: true }, { enforcer: 'ox', title: true }]) assert.equal(at(plain, 'match', { match }), 'grudge');
  assert.equal(at(SHOWS.length, 'match', { match: { title: true } }), 'finale');
});
test('it broods on the way to a title match, and in court unless it’s silly', () => {
  const bouts = [{ a: 'you', b: 'silk', title: true }];
  assert.equal(at(cage, 'eve', { card: { bouts } }), 'brood');
  assert.equal(at(plain, 'eve', { card: { bouts } }), 'road');
  assert.equal(at(cage, 'eve', { card: { bouts: [{ ...bouts[0], title: false }] } }), 'road');
  assert.equal(at(plain, 'court', { court: { who: 'you' } }), 'brood');
  assert.equal(at(plain, 'court', { court: { who: 'silk' } }), 'locker');
  assert.equal(at(plain, 'court', { court: { who: 'you', silly: true } }), 'locker');
});
