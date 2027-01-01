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

test('section 5: Connie arc (ice machine, film burn/photo, autumn diner/Courier and loan repayment)', () => {
  const S = newGame({ seed: 61, side: 'face' });
  S.show = 3;
  atWild(S, 'connie1', {});
  const w0 = S.people.you.word;
  act(S, { do: 'wild', k: 'in' });
  assert.equal(S.wild.connie, 'helped');
  assert.equal(S.wild.connieAt, 3);
  assert.equal(S.people.you.word, w0 + 2);

  // connie2 requires >= 4 shows gap and an unsold photo
  S.show = 6;
  S.log.push({ show: 4, k: 'photo', who: 'you' });
  assert.equal(ALL_PAGES.connie2.setup(S, 'you'), null);
  S.show = 8;
  const ctx = ALL_PAGES.connie2.setup(S, 'you');
  assert.equal(ctx.mine, true);
  S.people.you.cash = 40;
  atWild(S, 'connie2', ctx);
  act(S, { do: 'wild', k: 'pay' });
  assert.equal(S.people.you.cash, 15);
  assert.equal(S.wild.connieLoan, true);
  assert.equal(ALL_PAGES.connie2.setup(S, 'you'), null, 'burnt photo is no longer unsold');

  // Autumn diner pays back $25, restores Body/Burnout, teaches one true thing via learn()
  S.show = 19;
  S.people.you.body = 60;
  S.people.you.burn = 40;
  const c3 = ALL_PAGES.connie3.setup(S, 'you');
  assert.equal(c3.helped, true);
  assert.equal(c3.loan, true);
  atWild(S, 'connie3', c3);
  assert.equal(wildChoices(S).length, 1);
  assert.match(wildView(S, S.night.wild).lines.join(' '), /envelope under the plate/);
  act(S, { do: 'wild', k: 'ok' });
  assert.equal(S.stage, 'night');
  assert.equal(S.people.you.body, 68);
  assert.equal(S.people.you.burn, 30);
  assert.equal(S.people.you.cash, 40);
  if (c3.tip) assert.ok(S.known.some(q => q.from === 'connie' && q.fact === true));

  // Refused path: Courier piece in autumn
  const R = newGame({ seed: 62, side: 'face' });
  R.show = 4;
  atWild(R, 'connie1', {});
  act(R, { do: 'wild', k: 'desk' });
  assert.equal(R.wild.connie, 'refused');
  R.show = 19;
  const o0 = R.people.you.over, wd0 = R.people.you.word;
  atWild(R, 'connie3', ALL_PAGES.connie3.setup(R, 'you'));
  assert.match(wildView(R, R.night.wild).lines[0], /Courier/);
  act(R, { do: 'wild', k: 'ok' });
  assert.equal(R.people.you.over, o0 - 4);
  assert.equal(R.people.you.word, wd0 - 2);
});

test('section 6: gunBonnet and gunTakings rules, pay cap, receipt settlement, and once-per-year limit', () => {
  const S = newGame({ seed: 71, side: 'heel' });
  S.show = 10;
  S.pay = { total: 30 };
  S.people.you.cash = 18; // heldPay is 18
  S.like.vic.you = -4;
  S.receipts.push({ by: 'vic', on: 'you', why: 'money', show: 3 });
  const ctx = ALL_PAGES.gunBonnet.setup(S, 'you');
  assert.equal(ctx.who, 'vic');
  assert.equal(ctx.town, 'lakes');
  assert.equal(ctx.moneyWhy, true);
  atWild(S, 'gunBonnet', ctx);
  assert.match(wildView(S, S.night.wild).lines[0], /“The Lakes,” he says\. “You said that you’d see me right\.” He’s waited a long time to say it, and he says it very quietly\.$/);
  const shortCtx = ALL_PAGES.gunBonnet.setup({ ...S, receipts: [{ by: 'vic', on: 'you', why: 'shoot', show: 8 }] }, 'you');
  assert.equal(shortCtx.age, 2);
  assert.doesNotMatch(wildView(S, { k: 'gunBonnet', ...shortCtx }).lines[0], /waited a long time/);
  const threeCtx = ALL_PAGES.gunBonnet.setup({ ...S, receipts: [{ by: 'vic', on: 'you', why: 'shoot', show: 7 }] }, 'you');
  assert.equal(threeCtx.age, 3);
  assert.doesNotMatch(wildView(S, { k: 'gunBonnet', ...threeCtx }).lines[0], /waited a long time/);
  const cs = wildChoices(S);
  assert.equal(cs[0].cost.cash, -18);
  assert.equal(cs[2].lose.body, -8, 'cash < 20 uses Body down 8');
  act(S, { do: 'wild', k: 'pay' });
  assert.equal(S.people.you.cash, 0);
  assert.equal(receipt(S, 'vic', 'you'), undefined);

  // Once a year: gun flag blocks second gun
  S.wild.gun = true;
  assert.equal(ALL_PAGES.gunBonnet.setup(S, 'you'), null);
  assert.equal(ALL_PAGES.gunTakings.setup(S, 'you'), null);

  // gunTakings talk win sets talkedGun
  let sawWin = false;
  for (let seed = 1; seed <= 30; seed++) {
    const T = newGame({ seed, side: 'face' });
    T.show = 12;
    T.pay = { total: 25 };
    T.people.you.cash = 40;
    atWild(T, 'gunTakings', {});
    act(T, { do: 'wild', k: 'talk' });
    if (T.night.wild.lucky) {
      sawWin = true;
      assert.equal(T.wild.talkedGun, true);
    } else {
      assert.equal(T.people.you.cash, 15);
    }
  }
  assert.ok(sawWin);
});

test('section 7: coach forced on show 20, Dutch/Chip fallback, and coach court charge', () => {
  const S = newGame({ seed: 81, side: 'face' });
  S.show = 20;
  S.wild.last = 19; // spacing bypassed by forced coach
  S.people.silk.out = 1;
  S.people.colt.hurt = { knee: 2 };
  const ctx = ALL_PAGES.coach.setup(S, 'you');
  assert.equal(ctx.who, 'dutch');
  assert.equal(ctx.other, 'chip');
  const co0 = S.people.chip.over;
  atWild(S, 'coach', ctx);
  act(S, { do: 'wild', k: 'front' });
  assert.equal(S.people.chip.over, co0 - 4);
  assert.ok(receipt(S, 'chip', 'dutch'));

  let sawCourt = false;
  for (let seed = 1; seed <= 30; seed++) {
    const T = newGame({ seed, side: 'heel' });
    T.show = 20;
    atWild(T, 'coach', { who: 'silk', other: 'colt' });
    act(T, { do: 'wild', k: 'back' });
    assert.ok(receipt(T, 'colt', 'you'));
    if (T.charges.some(c => c.k === 'coach')) sawCourt = true;
  }
  assert.ok(sawCourt);
  assert.match(charge(S, { k: 'coach', who: 'you', by: 'colt' }).t, /Colt went to sleep on a coach\. You held the torch\./);

  const U = newGame({ seed: 82, side: 'face' });
  U.show = 20;
  const coU = U.people.colt.over, lc0 = U.like.colt.you, ls0 = U.like.silk.you;
  atWild(U, 'coach', { who: 'silk', other: 'colt' });
  act(U, { do: 'wild', k: 'scissors' });
  assert.equal(U.people.colt.over, coU);
  assert.ok(U.like.colt.you > lc0 && U.like.silk.you < ls0);
});



