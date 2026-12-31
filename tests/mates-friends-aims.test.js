import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aimView } from '../mates/aims.js';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { cardOption, settleCards } from '../mates/cards.js';
import { AIMS, FRIENDS, FRIENDS_RULES } from '../mates/plus.js';
import { bookedLoss, boutOf, hexRoll } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { aimResults } from '../story/mates/aims.js';
import { FRIEND_WORDS } from '../story/mates/friends.js';

const start = (n = 3, key = 'aims') => begin({ seed: hexRoll(key), rules: FRIENDS_RULES, players: Array.from({ length: n }, () => ({ bot: true })) });
const fill = S => Object.fromEntries(S.humans.map(id =>
  [id, (S.visit === 1 ? fillVisit1 : fillVisit2)(view(S, id), 'mate', { sort: S.people[id].sort })]));

test('the receipt wants a win for the belt that you were booked to lose', () => {
  const S = start();
  S.aims = { p1: { key: 'receipt', target: 'p2' } };
  const night = { show: 3, a: 'p1', b: 'p2', win: 'p2', winner: 'p1', loser: 'p2', title: true, how: 'pin', stars: 3 };
  const done = change => { S.results = [{ ...night, ...change }]; return aimView(S, 'p1').aim.done; };
  assert.equal(done({}), true);
  assert.equal(done({ win: 'p1' }), false, 'As booked');
  assert.equal(done({ title: false }), false);
  assert.equal(done({ kind: 'rope' }), false);
  assert.equal(done({ winner: 'p2' }), false);
  assert.equal(done({ b: 'p3' }), false, 'Somebody else');
  assert.equal(done({ b: 'p3', c: 'p2', win: 'p3', loser: 'p3' }), true, 'In a three-way with them');
});

test('nobody saw wants all four, and the same one twice counts once', () => {
  const S = start();
  S.aims = { p1: { key: 'unseen' } };
  S.unseen = { p1: ['trick', 'trick', 'trick', 'cards', 'ref'] };
  assert.equal(aimView(S, 'p1').aim.n, 3);
  assert.equal(aimView(S, 'p1').aim.done, false);
  S.unseen.p1.push('belt');
  assert.equal(aimView(S, 'p1').aim.done, true);
  assert.equal(AIMS.unseen, 4);
});

test('card money is always whole dollars, whoever folds and whoever calls', () => {
  for (let i = 0; i < 60; i++) {
    const S = start(4, `card money ${i}`);
    S.show = 4;
    assert.equal(cardOption(S, 'p1').stake, 15);
    for (const id of S.humans) S.people[id].cash = 100;
    const actions = ['fold', i % 2 ? 'call' : 'straight', i % 3 ? 'cheat' : 'call', 'call'];
    settleCards(S, S.humans.map((id, seat) => ({ id, action: actions[seat] })), structuredClone(S));
    for (const id of S.humans) {
      assert.ok(Number.isInteger(S.people[id].cash));
      assert.ok(S.people[id].cash >= 70);
    }
  }
});

test('the computer’s mates never give up asking about a title match to sit with somebody', () => {
  let asked = 0;
  for (let i = 0; i < 25; i++) {
    let S = start(3, `busy ${i}`);
    while (!S.done) {
      const sheets = fill(S);
      if (S.visit === 1) for (const id of S.humans) {
        const bout = boutOf(S, id), { things } = sheets[id];
        if (!bout?.title || !bookedLoss(bout, id) || !things?.some(t => ['hang'].includes(t.k) || t.do === 'cards')) continue;
        asked++;
        assert.ok(things.some(t => t.k === 'finish'), `${i}, show ${S.show}, ${id}`);
      }
      S = close(S, sheets, hexRoll('busy', i, S.turn));
    }
  }
  assert.ok(asked > 10);
});

test('every button for a favour says what the numbers say', () => {
  const says = who => FRIEND_WORDS[who][2];
  assert.ok(says('vic').includes(`+${FRIENDS.vic.office}`));
  assert.ok(says('ox').includes(`${-FRIENDS.ox.body} Body`));
  assert.ok(says('dutch').includes(`+${FRIENDS.dutch.burn}`) && says('dutch').includes(`−${-FRIENDS.dutch.over}`));
  assert.ok(says('presidente').includes(`+${FRIENDS.presidente.over}`));
  assert.ok(says('birdie').includes(`+${FRIENDS.birdie.body}`));
});

test('the last page keeps its order, and yours gets the good line when two came for the same thing', () => {
  let S = start(3, 'last page');
  while (!S.done) S = close(S, fill(S), hexRoll('last page', S.turn));
  const v = view(S, 'p3');
  for (const id of S.humans) v.end.aims[id] = { key: 'money', done: false, n: 12, owing: 0 };
  const rows = aimResults(v);
  assert.deepEqual(rows.map(r => r.id), v.end.table.map(r => r.id).filter(id => S.humans.includes(id)));
  assert.match(rows.find(r => r.id === 'p3').line, /\$12(?:\. It isn’t enough|, and a long way back)/);
  assert.equal(new Set(rows.map(r => r.line)).size, 3);
});
