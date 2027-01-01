import test from 'node:test';
import assert from 'node:assert/strict';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { localTour, TOUR_KEY } from '../mates/save.js';
import { hexRoll } from '../mates/table.js';

test('a local tour resumes each draft and closed turn without touching the solo save', () => {
  const entries = new Map([['receipts-belt-1', '{"v":1,"keep":"solo"}']]);
  const storage = { getItem: k => entries.get(k), setItem: (k, value) => entries.set(k, value) };
  let rolls = 0;
  const open = () => localTour(storage, () => hexRoll('save', ++rolls));
  let game = open();
  const setup = { seed: hexRoll('setup'), players: [{ name: 'Plain' }, { bot: true }, { bot: true }] };
  game.start(setup);
  assert.equal(rolls, 0);
  let closed = 0;
  while (!game.current.view.done) {
    const { view: v } = game.current;
    const draft = v.visit === 1 ? fillVisit1(v, 'climber') : fillVisit2(v, 'climber');
    game.update({ page: 'draft', step: v.turn }, draft);
    game = open();
    assert.deepEqual(game.current.draft, draft);
    assert.deepEqual(game.current.screen, { page: 'draft', step: v.turn });
    game.seal(draft);
    closed++;
    assert.equal(JSON.parse(entries.get(TOUR_KEY)).closed.length, closed);
    const saved = game.current;
    game = open();
    assert.deepEqual(game.current, saved);
    assert.equal(entries.get('receipts-belt-1'), '{"v":1,"keep":"solo"}');
  }
  assert.equal(rolls, 12);
  assert.ok(game.current.view.end.winner);
});

test('new local tours store their rules, length and alternating word shelf', () => {
  const entries = new Map();
  const storage = { getItem: k => entries.get(k), setItem: (k, value) => entries.set(k, value) };
  const game = localTour(storage);
  const setup = { rules: 2, length: 6, seed: hexRoll('shelves'), players: [{}, { bot: true }] };
  for (const shelf of [0, 1, 0]) {
    game.start(setup);
    assert.equal(game.current.view.rules, 2);
    assert.equal(game.current.view.length, 6);
    assert.equal(game.current.view.shelf, shelf);
    assert.equal(localTour(storage).current.view.shelf, shelf);
    assert.deepEqual(JSON.parse(entries.get(TOUR_KEY)).setup, { ...setup, shelf });
  }
});
