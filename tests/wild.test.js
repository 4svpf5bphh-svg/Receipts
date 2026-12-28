import assert from 'node:assert/strict';
import test from 'node:test';
import { act, newGame } from '../rules/flow.js';
import { fits } from '../rules/later.js';
import { mend } from '../rules/mend.js';
import { morning, openNight, sleep } from '../rules/night.js';
import { WILD, YEAR } from '../rules/table.js';
import { ensureWild, openLate, openYard, wildChoices } from '../rules/wild.js';
import { PAGES } from '../rules/wild-pages.js';
import { missLine } from '../story/wild.js';

test('WILD.on removes real and punch from road scenes; turning it off restores them', () => {
  const S = newGame({ seed: 7, side: 'heel' });
  const n = { where: 'bar', mate: null };
  assert.equal(fits(S, n, 'real'), false);
  assert.equal(fits(S, n, 'punch'), false);
  WILD.on = false;
  try {
    assert.equal(fits(S, n, 'real'), true);
    assert.equal(fits(S, n, 'punch'), true);
    const old = newGame({ seed: 7, side: 'heel' });
    assert.equal(old.wild, undefined);
  } finally {
    WILD.on = true;
  }
});

test('mend adds S.wild to old saves and maps real and punch to seen wild pages', () => {
  WILD.on = false;
  let S;
  try { S = newGame({ seed: 11 }); }
  finally { WILD.on = true; }
  assert.equal(S.wild, undefined);
  S.seen.push('real', 'punch');
  mend(S);
  assert.ok(S.wild);
  assert.ok(S.wild.seen.includes('fake'));
  assert.ok(S.wild.seen.includes('carMan'));
  assert.deepEqual(S.wild.owe, []);
  assert.equal(S.wild.rooms, 0);
});

test('wild engine enforces show 1, spacing, one per night, reload survival and independent rng', () => {
  const S = newGame({ seed: 19 });
  S.show = 1;
  const rngBefore = S.rng;
  PAGES._t1 = {
    when: 'yard',
    setup: () => ({ weight: 100 }),
    choices: () => [{ k: 'a', safe: true }],
    resolve: (q) => ({ note: q.show })
  };
  PAGES._t2 = {
    when: 'late',
    where: ['motel'],
    setup: () => ({ weight: 100 }),
    choices: () => [{ k: 'b', safe: true }],
    resolve: () => ({})
  };
  const origYard = WILD.yard, origLate = WILD.late.motel;
  WILD.yard = 1;
  WILD.late.motel = 1;
  try {
    openNight(S);
    assert.equal(S.stage, 'town', 'none on show 1');
    S.show = 2;
    S.night = { bar: [], motel: [], car: [], id: 'you', step: 'where' };
    const rngAtYard = S.rng;
    openYard(S);
    assert.equal(S.stage, 'wild');
    assert.equal(S.night.wild.k, '_t1');
    assert.equal(S.rng, rngAtYard, 'wild rolls do not touch S.rng');
    // Survives save/reload before pressing and after pressing.
    const reloaded = JSON.parse(JSON.stringify(S));
    assert.deepEqual(wildChoices(reloaded).map(c => c.k), ['a']);
    act(reloaded, { do: 'wild', k: 'a' });
    assert.equal(reloaded.stage, 'wild');
    assert.equal(reloaded.night.wild.step, 'done');
    const afterPress = JSON.parse(JSON.stringify(reloaded));
    act(afterPress, { do: 'ok' });
    assert.equal(afterPress.stage, 'night');
    assert.equal(afterPress.night.step, 'where');
    // Never both yard and late on the same night.
    sleep(afterPress, 'motel');
    assert.equal(afterPress.stage, 'night');
    assert.equal(afterPress.night.step, 'ride');
    // At least one show between two pages.
    afterPress.show = 3;
    afterPress.night = { bar: [], motel: [], car: [], id: 'you', step: 'ride', where: 'motel' };
    assert.equal(openLate(afterPress), false);
    afterPress.show = 4;
    assert.equal(openLate(afterPress), true);
    assert.equal(afterPress.night.wild.k, '_t2');
  } finally {
    delete PAGES._t1;
    delete PAGES._t2;
    WILD.yard = origYard;
    WILD.late.motel = origLate;
  }
});

test('morning applies queued burnout payback and wake-up check skips night before New Year’s Eve', () => {
  const S = newGame({ seed: 23 });
  S.show = 2;
  S.night = { id: 'you', where: 'motel', bar: [], motel: [], car: [] };
  ensureWild(S);
  S.wild.owe = [5, 7];
  const before = S.people.you.burn;
  morning(S);
  assert.equal(S.people.you.burn, before + 5);
  assert.deepEqual(S.wild.owe, [7]);

  S.show = YEAR - 1;
  S.wild.wake = 1;
  morning(S);
  assert.equal(S.people.you.out, 0);
  assert.equal(S.people.you.slept || 0, 0);
});

test('missLine quotes real next town and belt warning when champion', () => {
  const S = newGame({ seed: 3 });
  S.show = 2; // next is show 3: the Lakes
  S.champ = 'vic';
  assert.equal(missLine(S, 0.15), '15% that you don’t wake up, and you’d miss the Lakes.');
  S.champ = 'you';
  assert.equal(missLine(S, 0.3), '30% that you don’t wake up, and you’d miss the Lakes, and lose the belt.');
});
