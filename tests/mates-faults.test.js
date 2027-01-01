import assert from 'node:assert/strict';
import test from 'node:test';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { SCORES } from '../mates/changes.js';
import { validateSheet } from '../mates/choices.js';
import { refDraft } from '../mates/referee.js';
import { hexRoll } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { sumChanges } from '../story/mates/changes.js';

test('the change account follows every actual point and is private to the seat', () => {
  const referees = new Set();
  for (let trial = 0; trial < 24; trial++) {
    const players = Array.from({ length: 2 + trial % 3 }, () => ({ bot: true }));
    const seed = hexRoll('accounts', trial);
    let tour = begin({ seed, players, rules: 2 });
    while (!tour.done) {
      const fill = tour.visit === 1 ? fillVisit1 : fillVisit2;
      const sheets = Object.fromEntries(tour.humans.map(seat => [seat, fill(view(tour, seat), 'honest')]));
      if (Object.values(sheets).some(sheet => sheet.things?.some(action => action.do === 'ref'))) referees.add(tour.card.ref);
      const next = close(tour, sheets, hexRoll(seed, tour.turn));
      for (const seat of tour.humans) {
        const visible = view(next, seat);
        const totals = sumChanges(visible.changes);
        for (const stat of SCORES) assert.equal(totals[stat] || 0, next.people[seat][stat] - tour.people[seat][stat]);
        if (tour.visit === 2) assert.deepEqual(visible.last.changes, visible.changes);
        const other = tour.humans.find(id => id !== seat);
        const changed = structuredClone(next);
        changed.changes[other].push({ stat: 'cash', reason: 'ref', amount: 38 });
        assert.deepEqual(view(changed, seat), visible);
      }
      tour = next;
    }
  }
  assert.deepEqual([...referees].sort(), ['dot', 'norris', 'teddy']);
});

test('the referee can be visited without a match and takes one thing', () => {
  const players = [{}, {}];
  const tour = begin({ seed: hexRoll('ref'), players, rules: 2 });
  const seat = tour.humans[0];
  tour.card.bouts = tour.card.bouts.filter(b => b.a !== seat && b.b !== seat);
  tour.people[seat].cash = 0;
  const visit = { visit: 1, things: [{ do: 'ref' }] };
  for (const ref of ['teddy', 'dot', 'norris']) {
    tour.card.ref = ref;
    assert.doesNotThrow(() => validateSheet(tour, seat, visit));
    assert.throws(() => validateSheet(tour, seat, { ...visit, things: [...visit.things, ...visit.things] }), /Bad ref action/);
    const preview = refDraft(view(tour, seat), visit);
    const next = close(tour, { [seat]: visit }, hexRoll(ref));
    for (const stat of ['body', 'burn', 'cash', 'word']) assert.equal(preview[stat], next.people[seat][stat], ref);
  }
});
