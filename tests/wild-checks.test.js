import test from 'node:test';
import assert from 'node:assert/strict';
import { act, newGame } from '../rules/flow.js';
import { roll } from '../rules/dice.js';
import { mend } from '../rules/mend.js';
import { WILD } from '../rules/table.js';
import { ALL_PAGES, ensureWild, wildChoices } from '../rules/wild.js';
import { wildChoiceText, wildMemory, wildOutcomeText, wildView } from '../story/wild.js';
import { memories } from '../story/memories.js';

function makeWildState(k, { champ = false, cash = 100, show = 10 } = {}) {
  const S = newGame({ seed: 99, side: 'heel' });
  S.show = show;
  S.champ = champ ? 'you' : 'vic';
  S.pay = { total: 35 };
  S.people.you.cash = cash;
  S.people.you.body = 80;
  S.people.you.burn = 55;
  ensureWild(S);
  S.wild.rooms = 2; // tests wake-up risk line on rooms
  S.night = {
    id: 'you', step: 'ride', where: ALL_PAGES[k].where?.[0] || 'motel',
    bar: ['ox', 'dutch', 'silk', 'vic', 'presidente'],
    motel: ['vic', 'silk', 'dutch', 'colt', 'birdie', 'chip', 'matron', 'presidente'],
    car: []
  };
  const ctxByKey = {
    room1: { who: 'silk', tour: 1 },
    room2: { who: 'dutch', tour: 2 },
    room3: { who: null, tour: 3 },
    room4: { who: 'chip', tour: 4 },
    carMan: { who: 'colt' },
    carCrowd: {},
    fake: { who: 'ox' },
    hotelBill: { who: 'silk' },
    wrongDoor: { who: 'vic', other: 'colt' },
    snake: { who: 'dutch' },
    cells: { who: champ ? 'vic' : 'silk' },
    connie1: {},
    connie2: { who: 'you', mine: true },
    connie3: { helped: true, loan: true, tip: { k: 'dig', who: 'silk', on: 'colt', kind: 'dig' }, who: 'silk', other: 'colt' },
    gunBonnet: { who: 'vic', town: 'lakes', moneyWhy: true },
    gunTakings: {},
    coach: { who: 'silk', other: 'colt' }
  };
  S.night.wild = { k, when: ALL_PAGES[k].when, step: 'ask', ...ctxByKey[k] };
  S.stage = 'wild';
  return S;
}

test('section 8: wildMemory picks first matching line and appears in memories(S)', () => {
  const S = newGame({ seed: 101 });
  ensureWild(S);
  assert.equal(wildMemory(S), null);
  S.wild.doors = 2; S.wild.shut = 2; S.wild.rooms = 0;
  assert.match(wildMemory(S).text, /Every time the door was open, you shut it/);
  S.wild.rooms = 2;
  assert.match(wildMemory(S).text, /photograph of you laughing/);
  S.wild.rooms = 4;
  assert.match(wildMemory(S).text, /every door that was open/);
  S.wild.satWith = 'colt';
  assert.match(wildMemory(S).text, /Somebody sat up with Colt/);
  S.wild.connie = 'helped';
  assert.match(wildMemory(S).text, /stool at Connie’s/);
  S.wild.talkedGun = true;
  assert.match(wildMemory(S).text, /asked a boy his name/);
  assert.ok(memories(S).some(m => m.text === wildMemory(S).text));
});

test('check 8: button cost, odds and miss-show text match real effects on every wild page, champion and not', () => {
  const labels = { over: 'Over', office: 'Office', word: 'Word', body: 'Body', burn: 'Burnout' };
  for (const k of Object.keys(ALL_PAGES)) {
    for (const champ of [false, true]) {
      const S = makeWildState(k, { champ, cash: 100, show: k === 'coach' ? 20 : 14 });
      if (k === 'cells' && champ) S.champ = 'vic'; // test champion-in-cells button
      const w = S.night.wild;
      const opts = wildChoices(S, 'you');
      assert.ok(opts.length >= 1, `${k} has choices`);
      for (const c of opts) {
        const [label, sub] = wildChoiceText(S, w, c);
        assert.ok(label && !/\{|\}|undefined|NaN/.test(label + sub), `${k}.${c.k} clean text: ${label} / ${sub}`);
        if (c.odds !== undefined) {
          assert.ok(sub.includes(`${Math.round(c.odds * 100)}%`), `${k}.${c.k} shows odds`);
        }
        if (c.missShow) {
          assert.ok(sub.includes(`${Math.round(c.missShow * 100)}%`), `${k}.${c.k} shows wake-up risk`);
          if (champ) assert.match(sub, /lose the belt/, `${k}.${c.k} warns champion`);
          else assert.doesNotMatch(sub, /lose the belt/);
        }
        if (c.cost && !c.off) {
          if (c.cost.cash < 0) assert.ok(sub.includes(`$${-c.cost.cash}`), `${k}.${c.k} shows cash cost`);
          if (c.cost.cash > 0) assert.ok(sub.includes(`+$${c.cost.cash}`), `${k}.${c.k} shows cash gain`);
          for (const [stat, name] of Object.entries(labels)) {
            if (c.cost[stat] > 0) assert.ok(sub.includes(`${name} up ${c.cost[stat]}`), `${k}.${c.k} shows ${stat} up`);
            if (c.cost[stat] < 0) assert.ok(sub.includes(`${name} down ${-c.cost[stat]}`), `${k}.${c.k} shows ${stat} down`);
          }
        }
        // Verify deterministic choice actually applies exact cost
        if (!c.off && c.odds === undefined && !c.photoOdds && !c.courtOdds && !c.hospitalOdds && !c.receiptOdds) {
          const Q = JSON.parse(JSON.stringify(S));
          const before = { ...Q.people.you };
          act(Q, { do: 'wild', k: c.k });
          for (const stat of ['cash', 'over', 'office', 'word', 'body', 'burn']) {
            if (c.cost?.[stat]) {
              const exp = stat === 'cash' ? Math.max(0, before.cash + c.cost.cash) : Math.max(0, Math.min(100, before[stat] + c.cost[stat]));
              assert.equal(Q.people.you[stat], exp, `${k}.${c.k} real ${stat} matches button`);
            }
          }
        }
      }
    }
  }
});

test('check 8: both rolls and the button agree after score limits', () => {
  const labels = { over: 'Over', office: 'Office', word: 'Word', body: 'Body', burn: 'Burnout' };
  for (const k of Object.keys(ALL_PAGES)) for (const champ of [false, true]) {
    const S = makeWildState(k, { champ, cash: 100, show: k === 'coach' ? 20 : 14 });
    if (k === 'cells' && champ) S.champ = S.night.wild.who;
    Object.assign(S.people.you, { over: 80, office: 80, word: 80, body: 95, burn: 97 });
    for (const c of wildChoices(S).filter(o => !o.off)) {
      for (const lucky of c.odds === undefined ? [null] : [true, false]) {
        const Q = structuredClone(S);
        if (lucky !== null) {
          let rng = 1;
          while ((roll({ rng }) < c.odds) !== lucky) rng++;
          Q.wild.rng = rng;
        }
        const [, sub] = wildChoiceText(Q, Q.night.wild, c);
        act(Q, { do: 'wild', k: c.k });
        if (lucky !== null) assert.equal(Q.night.wild.lucky, lucky);
        const fx = { ...c.cost, ...(lucky === null ? {} : lucky ? c.win : c.lose) };
        const text = lucky === null ? sub : lucky ? sub.split('Lose:')[0] : sub.split('Lose:').at(-1);
        for (const [stat, label] of Object.entries(labels)) {
          if (!fx[stat]) continue;
          const before = S.people.you[stat];
          const factor = before > 50 && fx[stat] > 0 && ['over', 'office', 'word'].includes(stat)
            ? Math.max(0, 1 - (before - 50) / 42) : 1;
          const expected = Math.max(0, Math.min(100, before + Math.round(fx[stat] * factor))) - before;
          assert.equal(Q.people.you[stat] - before, expected, `${k}.${c.k} ${stat}`);
          if (expected) assert.ok(text.includes(`${label} ${expected > 0 ? 'up' : 'down'} ${Math.abs(expected)}`), `${k}.${c.k} ${stat}: ${text}`);
        }
        if (fx.cash) {
          const paid = Q.people.you.cash - S.people.you.cash;
          assert.equal(paid, fx.cash);
          assert.ok(text.includes(`$${Math.abs(paid)}`), `${k}.${c.k} cash: ${text}`);
        }
      }
    }
  }
});

test('check 9: El Presidente can never be picked for any room, wrongDoor, gun, hotelBill or connie2', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const S = newGame({ seed, side: 'heel' });
    S.champ = 'presidente';
    S.line = [{ id: 'presidente', n: 99 }, ...S.line.filter(l => l.id !== 'presidente')];
    S.like.presidente.you = -5;
    S.receipts.push({ by: 'presidente', on: 'you', why: 'shoot', show: 2 });
    S.log.push({ show: 2, k: 'photo', who: 'presidente' });
    S.night = { id: 'you', step: 'ride', where: 'motel', bar: ['presidente'], motel: ['presidente'], car: [] };
    ensureWild(S);
    S.wild.connie = 'helped'; S.wild.connieAt = 2;
    // Out everybody else to force El Presidente if a page ever allowed him
    for (const x of Object.keys(S.people)) if (x !== 'you' && x !== 'presidente') S.people[x].out = 2;
    for (const [k, show] of [['room1', 3], ['room2', 8], ['room3', 14], ['room4', 20], ['wrongDoor', 8], ['hotelBill', 8], ['gunBonnet', 10], ['connie2', 8]]) {
      S.show = show;
      const ctx = ALL_PAGES[k].setup(S, 'you');
      if (ctx) assert.notEqual(ctx.who, 'presidente', `${k} must never pick El Presidente`);
    }
  }
});

test('check 7: every new wild page survives JSON save/reload in both ask and done steps', () => {
  for (const k of Object.keys(ALL_PAGES)) {
    const S = makeWildState(k, { show: k === 'coach' ? 20 : 10 });
    const reloaded = mend(JSON.parse(JSON.stringify(S)));
    assert.equal(reloaded.stage, 'wild');
    assert.ok(wildView(reloaded, reloaded.night.wild).lines.length > 0);
    const choice = wildChoices(reloaded, 'you').find(c => !c.off);
    act(reloaded, { do: 'wild', k: choice.k });
    if (choice.instant) {
      assert.equal(reloaded.stage, 'night');
      continue;
    }
    const afterPress = mend(JSON.parse(JSON.stringify(reloaded)));
    assert.equal(afterPress.stage, 'wild');
    assert.equal(afterPress.night.wild.step, 'done');
    assert.ok(wildOutcomeText(afterPress, afterPress.night.wild).length > 0);
    act(afterPress, { do: 'ok' });
    assert.equal(afterPress.stage, 'night');
  }
});
