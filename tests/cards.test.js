import assert from 'node:assert/strict';
import test from 'node:test';
import { act, newGame } from '../rules/flow.js';
import { cardChoices, cardKnow, cardOffer, prepareCards } from '../rules/cards.js';
import { debt, receipt } from '../rules/state.js';
import { mend } from '../rules/mend.js';
import { cardHand, cardResult, cardTable } from '../story/cards.js';

function atTable() {
  const S = newGame({ seed: 10 });
  S.card.bouts = [{ a: 'you', b: 'rev', win: 'rev', lose: 'you' }];
  S.people.you.cash = 100;
  for (const show of [2, 3]) {
    S.show = show;
    S.stage = 'town';
    prepareCards(S, 'you');
    if (cardOffer(S, 'you')) break;
  }
  S.stage = 'back';
  return act(S, { do: 'cards' });
}
const pick = (S, k) => act(S, { do: 'plus', k });

test('card night reloads, walking past is free, and sitting in costs only the stake even with no time left', () => {
  const S = atTable(), q = S.plus.page, rng = S.rng, before = [S.people.you.cash, S.time];
  const old = mend(JSON.parse(JSON.stringify(S)));
  assert.deepEqual(old.plus.page, q);
  pick(S, 'past');
  assert.deepEqual([S.people.you.cash, S.time], before);
  assert.equal(S.stage, 'back');
  assert.equal(S.rng, rng);
  S.time = 0;
  assert.ok(cardOffer(S, 'you'));
  act(S, { do: 'cards' });
  pick(S, 'sit');
  assert.deepEqual([S.people.you.cash, S.time], [before[0] - q.stake, 0]);
  assert.ok(!cardOffer(S, 'you'));
  pick(old, 'sit');
  assert.deepEqual([old.people.you.cash, old.time], [before[0] - q.stake, before[1]]);
  assert.ok(!cardOffer(old, 'you'));
});

test('flipping hidden card truth leaves the table and hand unchanged', () => {
  const S = atTable(), q = S.plus.page;
  assert.deepEqual(cardTable(S, 'you', q), cardTable(S, 'you', { ...q, cheat: !q.cheat }));
  pick(S, 'sit');
  assert.deepEqual(cardHand(q), cardHand({ ...q, cheat: !q.cheat, win: 1 - q.win }));
});

test('win, lose, call, raise and fold settle at the quoted stake', () => {
  const start = pick(atTable(), 'sit'), stake = start.plus.page.stake;
  for (const [k, cheat, win, fold, n, owed] of [
    ['straight', false, 0, 1, 3, 0], ['straight', true, 1, 1, 0, 0],
    ['call', true, 0, 1, 2, 0], ['call', false, 1, 1, 0, 0],
    ['credit', true, 1, 0, 3, 0], ['credit', false, 0, 1, 4, 0],
    ['credit', true, 1, 1, 0, 2], ['listen', true, 1, 1, 0, 0]
  ]) {
    const S = structuredClone(start), q = S.plus.page;
    Object.assign(q, { cheat, win, fold, x: 'dutch', players: ['dutch', 'ox', 'silk'] });
    S.people.you.word = 100;
    const rng = S.rng;
    pick(S, k);
    assert.equal(S.people.you.cash, 100 + (n - 1) * stake);
    assert.equal(S.rng, rng);
    assert.equal(q.creditor ? debt(S, 'you', q.creditor) : 0, owed * stake);
    if (owed) assert.ok(!cardChoices(S, 'you', q).includes('credit'));
    if (k === 'call' && !cheat) {
      assert.equal(S.people.you.word, 98);
      assert.ok(receipt(S, q.x, 'you'));
    }
    if (k === 'call' || k === 'listen') assert.notEqual(cardKnow(S, 'you', 'dutch'), null);
  }
});

test('card habits have four distinct lines each and outcomes have eight without tails or dates', () => {
  for (const x of ['silk', 'dutch', 'birdie', 'chip', 'matron', 'vic', 'colt', 'ox', 'presidente']) {
    for (const habit of [0, 1]) {
      const seen = new Set(Array.from({ length: 4 }, (_, version) => cardHand({ x, habit, version, rank: 0, index: 0 })[1]));
      assert.equal(seen.size, 4, `${x} habit ${habit}`);
      for (const line of seen) assert.doesNotMatch(line, /as the money goes in|before the dealer looks up/);
    }
  }
  const S = atTable();
  const losses = new Set(Array.from({ length: 8 }, (_, repeat) =>
    cardResult(S, { answer: 'lost', repeat, winner: 'vic', x: 'vic', players: ['vic', 'colt', 'ox'], take: 0 })[0]));
  assert.equal(losses.size, 8);
  for (const line of losses) assert.doesNotMatch(line, /January|March|July|November|December/);
  for (const x of ['silk', 'dutch', 'birdie', 'chip', 'matron', 'vic']) {
    for (const habit of [0, 1]) {
      for (let listenN = 0; listenN < 8; listenN++) {
        const lines = cardResult(S, { answer: 'listen', cheat: true, x, habit, listenN, repeat: listenN, players: [x, 'colt', 'ox'], take: 0 }).slice(0, 2);
        const text = lines.join(' ');
        assert.doesNotMatch(text, /(?:boots|sleeves|questions|knuckles|cuts) (?:is|stands)\b/);
        assert.doesNotMatch(text, /—/);
      }
    }
  }
  for (let repeat = 0; repeat < 8; repeat++) {
    const [debtLine] = cardResult(S, { answer: 'debt', repeat, creditor: 'vic', x: 'vic', players: ['vic', 'colt', 'ox'], take: 0 });
    assert.doesNotMatch(debtLine, /\bbluff\b|—/i);
    const [honestLine] = cardResult(S, { answer: 'listen', cheat: false, x: 'colt', habit: 0, listenN: repeat, repeat, players: ['colt', 'ox', 'vic'], take: 0 }).slice(1, 2);
    assert.doesNotMatch(honestLine, /—/);
  }
});
