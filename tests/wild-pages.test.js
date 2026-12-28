import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, act } from '../rules/flow.js';
import { debt, receipt } from '../rules/state.js';
import { file } from '../rules/dirt.js';
import { WILD } from '../rules/table.js';
import { ALL_PAGES, ensureWild, wildChoices } from '../rules/wild.js';
import { wildChoiceText, wildOutcomeText, wildView } from '../story/wild.js';
import { charge } from '../story/court.js';

function atWild(S, k, ctx = {}) {
  ensureWild(S);
  const page = ALL_PAGES[k];
  S.night = { id: 'you', step: 'ride', where: page.where?.[0] || 'motel', bar: ['ox', 'dutch', 'silk', 'presidente'], motel: ['vic', 'silk', 'dutch', 'colt', 'birdie', 'chip', 'matron'], car: [] };
  S.night.wild = { k, when: page.when, step: 'ask', ...ctx };
  S.stage = 'wild';
  return S;
}

test('section 4: fake bar brawl, tough helper, and laughed court charge', () => {
  const S = newGame({ seed: 11, side: 'heel' });
  S.show = 4;
  S.people.you.cash = 3; // less than $6: drink costs nothing
  atWild(S, 'fake', { who: 'ox' });
  const cs = wildChoices(S);
  assert.deepEqual(cs.map(c => c.k), ['hold', 'tough', 'drink']);
  assert.equal(cs[2].cost.cash, undefined);
  assert.match(wildChoiceText(S, S.night.wild, cs[0])[1], /worst thing/);
  act(S, { do: 'wild', k: 'tough' });
  assert.ok(S.favours.some(f => f.from === 'you' && f.to === 'ox'));

  let sawCourt = false, sawLoss = false;
  for (let seed = 1; seed <= 40; seed++) {
    const G = newGame({ seed, side: 'face' });
    G.show = 4;
    G.people.you.cash = 20;
    atWild(G, 'fake', { who: null });
    act(G, { do: 'wild', k: 'drink' });
    assert.equal(G.people.you.cash, 14);
    if (G.charges.some(c => c.k === 'laughed')) sawCourt = true;

    const H = newGame({ seed, side: 'face' });
    H.show = 4;
    const before = { ...H.people.you };
    atWild(H, 'fake', { who: null });
    act(H, { do: 'wild', k: 'hold' });
    if (H.night.wild.lucky === false) {
      sawLoss = true;
      assert.equal(H.people.you.over, before.over + WILD.fake.lose.over);
      assert.equal(H.people.you.office, before.office + WILD.fake.lose.office);
      assert.equal(H.people.you.word, before.word + WILD.fake.lose.word);
      assert.equal(H.people.you.body, before.body + WILD.fake.lose.body);
    }
  }
  assert.ok(sawCourt && sawLoss);
  assert.match(charge(S, { k: 'laughed', who: 'you', by: 'silk' }).h, /letting it go/);
});

test('section 4: hotelBill debt, receipt, and window exit', () => {
  const S = newGame({ seed: 21, side: 'face' });
  S.show = 5;
  S.people.you.cash = 80;
  atWild(S, 'hotelBill', { who: 'silk' });
  const w0 = S.people.you.word;
  act(S, { do: 'wild', k: 'pay' });
  assert.equal(S.people.you.cash, 20);
  assert.equal(S.people.you.word, w0 + 6);
  assert.equal(debt(S, 'silk', 'you'), 60);

  const T = newGame({ seed: 22, side: 'face' });
  T.show = 5;
  atWild(T, 'hotelBill', { who: 'dutch' });
  act(T, { do: 'wild', k: 'tell' });
  assert.ok(receipt(T, 'dutch', 'you'));
});

test('section 4: wrongDoor picks highest in line, buys film, or tells breakfast', () => {
  const S = newGame({ seed: 31, side: 'face' });
  S.show = 5;
  S.champ = 'birdie';
  S.night = { id: 'you', step: 'ride', where: 'motel', bar: [], motel: ['chip', 'birdie', 'silk'], car: [] };
  const ctx = ALL_PAGES.wrongDoor.setup(S, 'you');
  assert.equal(ctx.who, 'birdie');

  S.people.you.cash = 30;
  atWild(S, 'wrongDoor', ctx);
  act(S, { do: 'wild', k: 'film' });
  assert.equal(S.people.you.cash, 15);
  assert.ok(file(S, 'you', 'birdie', 'photo'));

  const T = newGame({ seed: 32, side: 'face' });
  T.show = 5;
  atWild(T, 'wrongDoor', { who: 'silk', other: 'colt' });
  act(T, { do: 'wild', k: 'tell' });
  assert.ok(receipt(T, 'silk', 'you'));
  assert.ok(T.log.some(e => e.k === 'photo' && e.who === 'silk'));
});

test('section 4: snake only in July and uses motel fallback when Dutch is away', () => {
  const S = newGame({ seed: 41, side: 'face' });
  S.show = 6;
  S.night = { id: 'you', step: 'ride', where: 'motel', bar: [], motel: ['dutch', 'silk'], car: [] };
  assert.equal(ALL_PAGES.snake.setup(S, 'you'), null);
  S.show = 14;
  assert.equal(ALL_PAGES.snake.setup(S, 'you').who, 'dutch');
  S.night.motel = ['silk'];
  assert.equal(ALL_PAGES.snake.setup(S, 'you').who, 'silk');
});

test('section 4: cells handles regular wrestler, champion fetch, and El Presidente copy', () => {
  const S = newGame({ seed: 51, side: 'face' });
  S.show = 7;
  S.champ = 'vic';
  atWild(S, 'cells', { who: 'silk' });
  act(S, { do: 'wild', k: 'sleep' });
  assert.equal(S.people.silk.out, 2);
  assert.equal(receipt(S, 'silk', 'you').weight, WILD.cells.weight);

  const C = newGame({ seed: 52, side: 'face' });
  C.show = 7;
  C.champ = 'vic';
  const b0 = C.people.vic.body, o0 = C.people.vic.office;
  atWild(C, 'cells', { who: 'vic' });
  assert.match(wildChoiceText(C, C.night.wild, wildChoices(C)[2])[1], /belt/);
  act(C, { do: 'wild', k: 'sleep' });
  assert.equal(C.people.vic.out, 0);
  assert.equal(C.people.vic.body, b0 - 15);
  assert.equal(C.people.vic.office, o0 - 8);
  assert.match(wildOutcomeText(C, C.night.wild)[0], /fetch his belt/);

  const P = newGame({ seed: 53, side: 'face' });
  P.show = 7;
  atWild(P, 'cells', { who: 'presidente' });
  assert.match(wildView(P, P.night.wild).lines[0], /mask/);
  act(P, { do: 'wild', k: 'pay' });
  assert.match(wildOutcomeText(P, P.night.wild)[0], /El Presidente/);
});
