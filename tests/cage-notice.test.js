import assert from 'node:assert/strict';
import test from 'node:test';
import { newGame } from '../rules/flow.js';
import { CAGE } from '../rules/table.js';
import { cageNotice, cagePreview, cageRoad } from '../story/cage.js';
import { obj } from '../story/people.js';
import { posterNotes } from '../story/poster.js';
import { play } from '../tools/bots.js';

test('the cage announcement is posted on show four', () => {
  const S = newGame({ seed: 7 });
  S.show = CAGE.posted;
  const words = cageNotice(S);
  assert.match(words, /promised shot comes first/);
  assert.ok(posterNotes(S).tags.some(([text]) => text.includes(words)));
  S.show++;
  assert.equal(cageNotice(S), '');
});

test('forecasts follow the booked pair, even with a vacancy or a challenger outside first place', () => {
  let vacancies = 0, exceptions = 0;
  for (let seed = 1; seed <= 60; seed++) play(seed, 'climber', { shows: 6, each(S) {
    if (S.stage !== 'eve') return;
    const b = S.card.bouts.at(-1);
    if (S.show === CAGE.posted + 1) {
      assert.ok(cagePreview(S).includes(`${obj(b.a)} and ${obj(b.b)}`));
      assert.ok(cageRoad(S).includes(`${obj(b.a)} and ${obj(b.b)}`));
    }
    if (S.show === CAGE.last) {
      assert.equal(cagePreview(S), '');
      assert.equal(cageRoad(S), `At Halloway, the cage is booked for ${obj(b.a)} and ${obj(b.b)}.`);
      if (b.vacant) vacancies++;
      else if (b.b !== S.line[0].id) exceptions++;
    }
  } });
  assert.ok(vacancies && exceptions);
});
