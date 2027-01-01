import test from 'node:test';
import assert from 'node:assert/strict';
import { boardRows, cardBouts, tagPick } from '../story/board.js';
import { tagLineup } from '../rules/tag.js';
import { play } from '../tools/bots.js';
import { billed, tagRoad, trouble, waitingThere } from '../story/eve.js';
import { news } from '../story/after.js';
import { coming, cameText, mischief } from '../story/stir.js';
import { rumourText } from '../story/talk.js';
import { act, offers } from '../rules/flow.js';
import { tellings } from '../rules/stir.js';
import { slot } from '../story/match.js';
import { N } from '../story/people.js';

function card() {
  const a = { a: 'rev', b: 'ox', win: 'rev', pos: 0 };
  const b = { a: 'you', b: 'colt', win: 'colt', pos: 1 };
  const c = { a: 'silk', b: 'chip', win: 'silk', pos: 2 };
  const d = { a: 'vic', b: 'dutch', win: 'vic', pos: 4, title: false };
  return { show: 10, card: { mine: 'tag', bouts: [a, b, c, d] }, champ: 'vic',
    eve: {}, like: { silk: { you: -2 }, chip: { you: 0 } }, money: [], receipts: [], results: [], log: [], bills: [], people: { you: { cash: 40, marks: {} } }, favours: [] };
}
test('one tag row stands in for both bouts, and numbering follows the visible card', () => {
  const S = card(), original = structuredClone(S.card);
  const tag = tagLineup(S, 'you'), rows = boardRows(S);
  assert.deepEqual(tag.partners, ['silk', 'chip']);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows.map(r => r.number), [3, 2, 1]);
  assert.equal(rows[1].title, 'You and a partner against Colt and a partner');
  assert.equal(rows[1].note, 'Silk or Chip with you, and the other with Colt. You pick. Colt’s side is booked to win. Tag match');
  assert.equal(tagPick(tag), 'Silk or Chip. You pick first.');
  assert.deepEqual(S.card, original);
  tag.bout.win = 'you';
  assert.match(boardRows(S)[1].note, /Your side is booked to win/);
  assert.equal(slot(S, tag.bout), 'Second match');
  Object.assign(tag.bout, { title: true, vacant: true });
  assert.equal(tagLineup(S, 'you'), null);
  assert.deepEqual(boardRows(S).map(r => r.number), [4, 3, '★', 1]);
  tag.bout.a = 'birdie';
  assert.equal(tagLineup(S, 'you'), null);
  assert.equal(boardRows(S).length, 4);
  assert.match(billed(S), /You won’t be there/);
});

test('every tag card draws four distinct wrestlers in the advertised bout', () => {
  let checked = 0;
  for (let seed = 1; seed <= 25; seed++) play(seed, 'random', { shows: 10, each(S) {
    if (S.show !== 10 || S.stage !== 'town' || S.said) return;
    const tag = tagLineup(S, 'you');
    if (!tag) {
      assert.equal(boardRows(S).length, S.card.bouts.length);
      return;
    }
    const card = cardBouts(S, tag);
    const ids = card.flatMap(b => [b.a, b.b, ...(b === tag.bout ? tag.partners : [])]);
    assert.equal(new Set(ids).size, ids.length);
    const rows = boardRows(S), tagRow = rows.find(row => row.mine);
    assert.match(tagRow.note, /You pick/);
    for (const x of tag.partners) assert.ok(rows.filter(row => !row.mine).every(row => !row.title.includes(N(x))));
    assert.ok(S.card.bouts.includes(tag.other));
    checked++;
  } });
  assert.ok(checked > 10);
});

test('the road gives the same four with nobody in the car, the opponent, or either partner', () => {
  const S = card();
  assert.deepEqual(tagRoad(S), ['It’s a tag match on Friday.', 'You and a partner against Colt and a partner. Your side’s booked to lose.', 'Silk and Chip are the other two. You pick first.']);
  S.eve.mate = 'colt';
  assert.match(billed(S), /^“It’s you and me on Friday,” says Colt\. A tag match\. Your side’s booked to lose\./);
  for (const mate of ['silk', 'chip']) {
    S.eve.mate = mate;
    assert.match(billed(S), new RegExp(`^“I’m in the tag match on Friday,” says ${N(mate)}\. You and a partner against Colt and a partner\.`));
  }
  S.eve.mate = 'silk';
  assert.equal(trouble(S), 'He can’t stand you. It’s been a quiet drive.');
  S.card.bouts[1].win = 'you';
  assert.match(billed(S), /Your side’s booked to win/);
  S.wound = 'silk';
  S.tip = { who: 'chip', by: 'rev', shoot: true };
  assert.deepEqual(news(S), ['The booker’s got a new watch.']);
  assert.deepEqual(waitingThere(S), []);
  assert.equal(rumourText(S, 'rev', { who: 'chip', on: 'silk', k: 'straight' }), null);
  S.sets = [{ a: 'silk', b: 'chip', by: 'you', show: 10 }];
  assert.match(coming(S), /They’re both in your tag match/);
  S.results.push({ show: 10, a: 'silk', b: 'chip', winner: 'silk', tagged: 1 });
  S.log.push({ k: 'set', by: 'you', who: 'silk', on: 'chip', said: 'truth', how: 'ring', show: 9, met: 10, won: 'silk' });
  assert.match(cameText(S).t, /They ended up in your tag match/);
  assert.match(mischief(S, 9)[0][1], /They were both in your tag match/);
});
test('only the swallowed match’s real-fight tip disappears as a Stir It Up option', () => {
  let S;
  play(1, 'climber', { shows: 10, each(state) {
    if (!S && state.show === 10 && state.stage === 'back' && tagLineup(state, 'you')) S = structuredClone(state);
  } });
  assert.ok(S);
  S.said = null;
  S.did.told = false;
  S.did.collect = null;
  const tag = tagLineup(S, 'you'), [a, b] = tag.partners;
  const q = { to: 'you', who: a, by: a, on: b, k: 'shoot', fact: true, show: 10 };
  S.known = [q];
  assert.deepEqual(tellings(S, 'you', b).map(o => o.k), ['tale']);
  assert.throws(() => act(structuredClone(S), { do: 'talk', who: b, k: 'truth' }), /Not now/);
  q.k = 'dig';
  assert.deepEqual(tellings(S, 'you', b).map(o => o.k), ['truth', 'tale']);
  S.receipts.push({ by: 'you', on: b, why: 'hurt', show: 9 });
  assert.ok(offers(S, b).stir.some(o => o.k === 'settle'), 'the tag wrestler can still be met after the match');
});
