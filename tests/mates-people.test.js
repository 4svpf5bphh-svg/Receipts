import assert from 'node:assert/strict';
import test from 'node:test';
import { localTour } from '../mates/save.js';
import { hexRoll } from '../mates/table.js';
import { ASKS, YES } from '../story/mates/offer-lines.js';
import { greeting, nextGreeting, VOICES } from '../story/mates/people.js';

test('everybody has an answer for everything, and no line is used twice', () => {
  const shape = o => Object.entries(o).map(([k, list]) => `${k}${list.length}`).sort().join();
  const all = [...Object.values(VOICES), ...Object.values(ASKS)];
  assert.equal(new Set(Object.values(VOICES).map(shape)).size, 1);
  assert.equal(new Set(Object.values(ASKS).map(shape)).size, 1);
  assert.deepEqual(Object.keys(ASKS.vic).sort(), Object.keys(YES.no).sort());
  const lines = all.flatMap(voice => Object.values(voice).flat());
  assert.equal(new Set(lines).size, lines.length);
  for (const line of lines) assert.doesNotMatch(line, /[{}—–]|undefined/);
});

test('a wrestler says the same thing all visit, and something new the next time', () => {
  const kept = {};
  const storage = { getItem: k => kept[k] ?? null, setItem: (k, value) => { kept[k] = value; } };
  const game = localTour(storage, () => hexRoll('hello'));
  game.start({ seed: hexRoll('hello tour'), rules: 2, length: 6, players: [{ name: 'A', side: 'face', burden: 'family', face: 'you1' }, { bot: true }, { bot: true }] });
  const { view } = game.current;
  const open = (from, id) => from.hello(id, heard => nextGreeting(view, id, heard));
  const first = open(game, 'ox');
  assert.ok(greeting(first));
  assert.equal(open(game, 'ox'), first);
  assert.equal(open(localTour(storage), 'ox'), first, 'and after closing the game');
  assert.notEqual(nextGreeting(view, 'ox', [first]), first);
  game.start({ seed: hexRoll('second tour'), rules: 2, length: 6, players: [{ name: 'A', side: 'face', burden: 'family', face: 'you1' }, { bot: true }, { bot: true }] });
  const next = nextGreeting(game.current.view, 'ox', []);
  assert.notEqual(next, first, 'a second tour starts on the other set of lines');
});
