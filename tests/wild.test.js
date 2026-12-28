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

import { papers } from '../rules/dirt.js';
import { callHome } from '../rules/requests.js';
import { requestText } from '../story/requests.js';
import { words as carWords } from '../story/car.js';
import { wildChoiceText, wildOutcomeText, wildView } from '../story/wild.js';
import { favour } from '../rules/state.js';

test('corridor room steps escalate burnout payback and wake risk, skip wake on show 23, and use Colt if Chip unavailable', () => {
  const S = newGame({ seed: 17, burden: 'pills' });
  S.show = 2;
  S.people.you.burn = 60;
  S.night = { id: 'you', where: 'motel', bar: [], motel: [], car: [], step: 'ride' };
  const ctx1 = PAGES.room1.setup(S, 'you');
  assert.equal(ctx1.who, 'silk');
  assert.equal(ctx1.weight, 2);
  assert.equal(ctx1.pillsLine, true);
  S.night.wild = { k: 'room1', when: 'late', step: 'ask', ...ctx1 };
  S.stage = 'wild';
  assert.ok(wildView(S, S.night.wild).lines.some(l => l.includes('meetings on it')));
  const c1 = wildChoices(S, 'you').find(c => c.k === 'in');
  assert.equal(c1.cost.burn, -25);
  assert.equal(c1.cost.body, -6);
  assert.equal(c1.missShow, 0);
  act(S, { do: 'wild', k: 'in' });
  assert.deepEqual(S.wild.owe, [5, 5]);
  assert.equal(S.wild.rooms, 1);

  // Third time on show 23 must NOT roll or show wake risk.
  S.wild.rooms = 2;
  S.show = YEAR - 1;
  S.champ = 'chip';
  const ctx4 = PAGES.room4.setup(S, 'you');
  assert.equal(ctx4.who, 'colt', 'Colt replaces champion Chip in autumn');
  S.night.wild = { k: 'room4', when: 'late', step: 'ask', ...ctx4 };
  S.stage = 'wild';
  const c4 = wildChoices(S, 'you').find(c => c.k === 'in');
  assert.equal(c4.missShow, 0);
  assert.ok(!wildChoiceText(S, S.night.wild, c4)[1].includes('wake up'));

  // On show 20, third time quotes 15% and real next town.
  S.show = 20;
  const c4Early = wildChoices(S, 'you').find(c => c.k === 'in');
  assert.equal(c4Early.missShow, 0.15);
  assert.match(wildChoiceText(S, S.night.wild, c4Early)[1], /15%.*Port Calder/);

  // Sitting with him earns a favour and Burnout +6, Word +4.
  const b0 = S.people.you.burn, w0 = S.people.you.word;
  act(S, { do: 'wild', k: 'sit' });
  assert.equal(S.people.you.burn, b0 + 6);
  assert.ok(S.people.you.word > w0);
  assert.ok(favour(S, 'colt', 'you'));
  assert.equal(S.wild.satWith, 'colt');

  // Drink burden turns one drink into lemonade.
  const D = newGame({ seed: 5, burden: 'drink' });
  D.show = 8;
  D.night = { id: 'you', where: 'motel', bar: [], motel: [], car: [], step: 'ride' };
  D.night.wild = { k: 'room2', when: 'late', step: 'ask', ...PAGES.room2.setup(D, 'you') };
  D.stage = 'wild';
  const one = wildChoices(D, 'you').find(c => c.k === 'one');
  assert.equal(wildChoiceText(D, D.night.wild, one)[0], 'A lemonade, and go');
  act(D, { do: 'wild', k: 'one' });
  assert.match(wildOutcomeText(D, D.night.wild)[0], /lemonade/);
});

test('motel papers never log player photo under WILD.on, coat packet uses police copy, and photo triggers one home call', () => {
  const S = newGame({ seed: 9, burden: 'family' });
  S.night = { id: 'you', where: 'motel', bar: [], motel: ['vic'], car: [] };
  for (let i = 0; i < 40; i++) papers(S);
  assert.ok(!S.log.some(e => e.k === 'photo' && e.who === 'you'));

  S.car = 'police';
  S.stopped = { owner: 'you', show: 4, x: 'dutch', kind: 'wild' };
  assert.match(carWords(S)[1][0], /two fingers in your top pocket/);

  S.wild.photoOut = true;
  S.show = 7;
  const burn0 = S.people.you.burn;
  callHome(S);
  assert.equal(S.people.you.burn, burn0 + 6);
  assert.ok(requestText(S).some(l => l.includes('Nell got to the post first')));
  // Only once a year.
  S.show = 13;
  const burn1 = S.people.you.burn;
  callHome(S);
  assert.equal(S.people.you.burn, burn1);
  assert.ok(!requestText(S).some(l => l.includes('Nell got to the post first')));
});

import { MOMENTS } from '../rules/moments.js';
import { beat } from '../story/match.js';
import { billPaid, billText, billWho } from '../story/after.js';
import { billPlace } from '../story/debts.js';

test('heel heat pages: carMan tough vs non-tough partner, carCrowd glass bill, and ringMan Drink variant', () => {
  const S = newGame({ seed: 13, side: 'heel' });
  S.show = 3; // The Lakes
  S.people.you.over = 60;
  S.pairs = [['you', 'ox']];
  S.night = { id: 'you', where: 'motel', bar: [], motel: [], car: [], step: 'where' };
  const ctx = PAGES.carMan.setup(S, 'you');
  assert.equal(ctx.who, 'ox');
  S.night.wild = { k: 'carMan', when: 'yard', step: 'ask', ...ctx };
  S.stage = 'wild';
  const mateOpt = wildChoices(S, 'you').find(c => c.k === 'mate');
  assert.equal(mateOpt.tough, true);
  assert.match(wildChoiceText(S, S.night.wild, mateOpt)[1], /You owe Ox one/);
  act(S, { do: 'wild', k: 'mate' });
  assert.ok(favour(S, 'you', 'ox'));

  // Non-tough partner loses 10 Body.
  S.pairs = [['you', 'colt']];
  S.night.wild = { k: 'carMan', when: 'yard', step: 'ask', ...PAGES.carMan.setup(S, 'you') };
  S.stage = 'wild';
  const bodyBefore = S.people.colt.body;
  const coltOpt = wildChoices(S, 'you').find(c => c.k === 'mate');
  assert.equal(coltOpt.tough, false);
  assert.match(wildChoiceText(S, S.night.wild, coltOpt)[1], /Body down 10.*50%/);
  act(S, { do: 'wild', k: 'mate' });
  assert.equal(S.people.colt.body, bodyBefore - 10);

  // carCrowd only fits heel at the Lakes or Kettle Point, and glass bill has words/name/place.
  assert.ok(PAGES.carCrowd.setup(S, 'you'));
  S.show = 2; // Port Calder
  assert.equal(PAGES.carCrowd.setup(S, 'you'), null);
  assert.equal(billWho(S, { who: 'glass' }), 'The garage');
  assert.ok(billText(S, { who: 'glass' })[0].includes('window'));
  assert.ok(billPaid(S, { who: 'glass' })[1].includes('brick'));
  assert.equal(billPlace(S, 'glass'), 'carnight');

  // ringMan fits heel anywhere, babyface only at Port Calder / Dry Fork, and Drink burden pours it out.
  const F = newGame({ seed: 14, side: 'face', burden: 'drink' });
  F.show = 1; // Fallow Cross
  assert.equal(MOMENTS.ringMan.when(F), false);
  F.show = 2; // Port Calder
  assert.equal(MOMENTS.ringMan.when(F), true);
  F.match = { x: 'vic', log: [{ k: 'answer', id: 'ringMan', i: 2, good: true }] };
  assert.match(beat(F, F.match.log[0]), /pour it out slowly/);
});
