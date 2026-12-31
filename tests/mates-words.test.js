import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { envelopeAsksFor, validateSheet } from '../mates/choices.js';
import { localTour, TOUR_KEY } from '../mates/save.js';
import { hexRoll } from '../mates/table.js';
import { begin } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { MOVES } from '../rules/moves.js';
import { resultPage } from '../story/mates/finish.js';
import { courtCharge, envelopeLine, envelopeSub, replyLine } from '../story/mates/info.js';
import { replayPages, statsView } from '../story/mates/replay.js';
import { titlePage } from '../story/mates/title.js';
import { proseIndex, reckoning, visitProse } from '../story/mates/words.js';

const seed = hexRoll('six words');
const setup = { seed, players: [{ name: 'Red', face: 'you1' }, { name: 'Dora Flint', face: 'you4' }, { bot: true }] };
const result = {
  a: 'vic', b: 'silk', winner: 'vic', loser: 'silk', title: true, stars: 3,
  how: 'booked', events: [], injuries: [], moves: ['wristlock', 'german']
};
const cases = [
  ['stay', null, /stay down/], ['lie', null, /lie down/], ['kick', null, /kick out/],
  ['shot', null, /next shot/], ['lend', 10, /lend .*\$10/], ['lend', 20, /lend .*\$20/],
  ['lend', 30, /lend .*\$30/], ['vote', 'guilty', /vote guilty/], ['vote', 'not', /vote not guilty/],
  ['repay', null, /paying back the loan/], ['ride', null, /share a car/],
  ['work', 'easy', /take it easy/], ['favour', 'vote:not', /calling in a favour.*vote not guilty/]
];

function titleView() {
  const v = view(begin(setup), 'p1');
  v.last = { show: 1, town: v.card.town, champAfter: 'vic' };
  return v;
}

test('title match phrases work with every draw, in either slot and all three star bands', () => {
  const v = titleView();
  for (const [key, move] of Object.entries(MOVES)) {
    if (!['work', 'spot'].includes(move.slot)) continue;
    for (const stars of [2, 3, 4]) {
      for (let show = 1; show <= 6; show++) {
        v.last.show = show;
        for (const moves of [[key, 'wristlock'], ['wristlock', key]]) {
          const text = titlePage(v, { ...result, moves, stars }, 'title').lines.join(' ');
          assert.doesNotMatch(text, /\b(?:a|the|clean|sharp|crisp) (?:the|a)\b|the (?:ask the crowd|both boots up|into the rail|trade punches)/i);
        }
      }
    }
  }
});

test('title playback does not credit a move to somebody off the card', () => {
  const text = titlePage(titleView(), result, 'title').lines.join(' ');
  assert.match(text, /german suplex/i);
  assert.doesNotMatch(text, /Birdie/);
});

test('belt and court sentences use lowercase you inside sentences', () => {
  const v = titleView();
  v.last.champAfter = 'p1';
  for (let show = 1; show <= 6; show++) {
    v.last.show = show;
    const own = { ...result, a: 'p1', winner: 'p1' };
    for (const outcome of [{ beltChanged: true }, { beltChanged: false }, { how: 'chairDQ' }]) {
      for (const line of resultPage(v, { ...own, ...outcome }).lines) {
        assert.doesNotMatch(line.slice(1), /[^.!?] You\b/);
        assert.doesNotMatch(line, /[.!?] you\b/, 'and a new sentence starts with a capital');
      }
    }
  }
  assert.match(courtCharge(v, { who: 'p1', by: 'vic', k: 'plan' }).body, /and you did another/);
  assert.match(courtCharge(v, { who: 'vic', by: 'p1', k: 'word' }).body, /promised you something/);
});

test('both stats screens use the saved walk-in stats through the count and skip to the new stats at pay', () => {
  const entries = new Map();
  const storage = { getItem: k => entries.get(k) ?? null, setItem: (k, v) => entries.set(k, v) };
  const beltSeed = hexRoll('six words', 6);
  const game = localTour(storage, () => beltSeed);
  game.start({ ...setup, seed: beltSeed });
  game.seal(fillVisit1(game.current.view, 'mate'));
  game.seal(fillVisit2(game.current.view, 'mate'));
  game.seal(fillVisit1(game.current.view, 'mate'));
  const before = game.current.view.me;
  game.seal(fillVisit2(game.current.view, 'mate'));
  const reopened = localTour(storage);
  const { view: after } = reopened.current;
  assert.notEqual(before.cash, after.me.cash);
  assert.equal(after.me.nights, before.nights + 1, 'the fixture wins the belt');
  const pages = replayPages(after);
  assert.ok(pages.some(p => p.kind === 'cover'));
  for (const [step, { kind }] of pages.entries()) {
    const screen = { page: 'replay', step };
    const expected = kind === 'pay' ? after.me : before;
    assert.deepEqual(statsView(after, screen).me, expected);
    assert.deepEqual(statsView(after, { page: 'you', prev: screen }).me, expected);
  }
  const legacy = JSON.parse(storage.getItem(TOUR_KEY));
  delete legacy.beforeMatch;
  storage.setItem(TOUR_KEY, JSON.stringify(legacy));
  const old = localTour(storage).current;
  assert.deepEqual(statsView(old.view, old.screen).me, before);
});

test('every envelope renders for both directions, including a loan with a numeric amount', () => {
  const S = begin(setup);
  S.court = { who: 'vic', by: 'silk', k: 'plan' };
  for (const [from, to] of [['p1', 'p2'], ['p2', 'p1']]) {
    const recipient = view(S, to), sender = view(S, from);
    for (const [ask, val, expected] of cases) {
      const env = { from, to, ask, val, give: { k: 'none' } };
      assert.match(envelopeLine(recipient, env), expected);
      assert.equal(typeof envelopeSub(recipient, env), 'string');
      assert.match(replyLine(sender, { ...env, answer: 'yes' }), /said yes to/);
    }
  }
});

test('only the sender sees the true-story marker', () => {
  const first = readFileSync('screens/mates/first.js', 'utf8');
  const second = readFileSync('screens/mates/second.js', 'utf8');
  assert.match(first, /st\.k === 'truth' \? 'True\. You found this out\.' : ''/);
  assert.doesNotMatch(second, /True\. You found this out/);
});

test('the last page reads each kind of promise with either seat as the speaker', () => {
  const v = titleView();
  for (const [by, to] of [['p1', 'p2'], ['p2', 'p1']]) {
    for (const [ask, val] of cases) {
      for (const cash of [0, 20]) {
        v.end = { lies: [{ show: 3, kind: 'env', by, to, ask, val, cash }], votes: [], bids: [], changes: [], stats: {}, sorts: {} };
        for (const pub of [false, true]) {
          const [line] = reckoning(v, pub).lies;
          assert.doesNotMatch(line, /undefined|promised .* for a shot/);
          if (ask === 'shot') {
            assert.match(line, cash ? /to give (her|him|you) a shot at the belt/ : /’d give (her|him|you) a shot at the belt/);
          }
        }
      }
    }
  }
});

test('the accused cannot ask for a guilty vote, including by calling in a favour', () => {
  const S = begin(setup);
  S.court = { who: 'p1', by: 'vic', k: 'plan' };
  S.favours.push({ from: 'p2', to: 'p1' });
  const asks = envelopeAsksFor(S, 'p1', 'p2');
  assert.deepEqual(asks.find(a => a.ask === 'vote').vals, ['not']);
  assert.ok(!asks.find(a => a.ask === 'favour').vals.includes('vote:guilty'));
  for (const [ask, val] of [['vote', 'guilty'], ['favour', 'vote:guilty']]) {
    const sheet = { visit: 1, things: [{ do: 'env', to: 'p2', ask, val, give: { k: 'none' } }] };
    assert.throws(() => validateSheet(S, 'p1', sheet), /Bad envelope value/);
  }
});

test('starting another six moves the words by six slots and reload keeps that tour number', () => {
  const entries = new Map();
  const storage = { getItem: k => entries.get(k) ?? null, setItem: (k, v) => entries.set(k, v) };
  const game = localTour(storage);
  game.start(setup);
  const first = game.current.view;
  assert.equal(first.tourNumber, 1);
  game.start(setup);
  const second = localTour(storage).current.view;
  assert.equal(second.tourNumber, 2);
  assert.notEqual(visitProse(first), visitProse(second));
  assert.equal(proseIndex(second, 1), proseIndex(first, 1) + 6);
  assert.deepEqual(second.card, first.card);
});
