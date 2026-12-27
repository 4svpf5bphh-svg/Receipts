// A face is only a picture. It never changes what happens.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { act, newGame } from '../rules/flow.js';
import { FACES, isFace } from '../rules/table.js';
import { FACE, PICK } from '../story/faces.js';
import { play } from '../tools/bots.js';

const copy = (S) => JSON.parse(JSON.stringify(S));
const bare = (S) => { const c = copy(S); delete c.people.you.face; c.delta = null; return c; };

test('Every face has a picture, a line of its own, and the right word for them', () => {
  const ids = Object.keys(FACE);
  assert.deepEqual(ids, Array.from({ length: FACES }, (_, i) => 'you' + (i + 1)));
  ids.forEach((k, i) => {
    assert.ok(existsSync(`art/faces/${k}.jpg`), k);
    assert.ok(isFace(k));
    assert.equal(FACE[k].he, i % 2 ? 'she' : 'he');
  });
  for (const what of ['line', 'looks']) assert.equal(new Set(ids.map((k) => FACE[k][what])).size, FACES);
  assert.equal(new Set(Object.values(PICK).map(([, t]) => t)).size, 3);
});
test('Nothing else counts as a face', () => {
  for (const k of ['you0', 'you' + (FACES + 1), 'you01', 'you', 'vic', 'you1.jpg', '../you1', undefined, null, 3]) assert.ok(!isFace(k), String(k));
  const S = newGame({ seed: 4, face: 'vic' });
  assert.equal(S.people.you.face, undefined);
  assert.equal(act(copy(S), { do: 'face', k: 'vic' }).people.you.face, undefined);
});
test('The same start is the same year, whichever face you pick', () => {
  for (const face of ['you4', 'you13']) assert.deepEqual(bare(newGame({ seed: 9, face })), bare(newGame({ seed: 9 })));
  assert.equal(newGame({ seed: 9, face: 'you4' }).people.you.face, 'you4');
});
test('You can pick one on any page of the year, and nothing else moves', () => {
  const pages = new Set();
  play(3, 'climber', { shows: 24, each(S) {
    const at = S.stage + (S.said ? ' said' : '');
    if (pages.has(at)) return;
    pages.add(at);
    for (const k of ['you2', '']) {
      const next = act(copy(S), { do: 'face', k });
      assert.equal(next.people.you.face, k);
      assert.deepEqual(bare(next), bare(S), at);
    }
  } });
  assert.ok(pages.size > 15, [...pages].join());
});
