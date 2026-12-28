import test from 'node:test';
import assert from 'node:assert/strict';
import { book } from '../rules/booker.js';
import { newGame, offers } from '../rules/flow.js';
import { settleBout } from '../rules/result.js';
import { JULY } from '../rules/table.js';
import { result } from '../story/after.js';
import { boardRows } from '../story/board.js';
import { copyText } from '../story/copy.js';
import { qualifierCard, qualifierPreview, qualifierRoad } from '../story/july.js';
import { visitor } from '../story/kinds.js';
import { posterNotes } from '../story/poster.js';
import { play } from '../tools/bots.js';

function before(show = JULY.qualifier) {
  const S = newGame({ seed: 26 });
  S.show = show;
  for (const p of Object.values(S.people)) Object.assign(p, { over: 15, office: 15, marks: {} });
  Object.assign(S.people.silk, { over: 90, office: 90 });
  Object.assign(S.people.ox, { over: 80, office: 80 });
  Object.assign(S.people.rev, { over: 70, office: 70 });
  Object.assign(S.people.dutch, { over: 60, office: 60 });
  return S;
}
const last = S => S.card.bouts.at(-1);
const shot = S => S.card.bouts.find(b => b.qualifier);
const inIt = (b, id) => [b.a, b.b].includes(id);
const settle = (S, b, winner = b.win, how = 'pin', shooter) => settleBout(S, b, { winner, how, stars: 3, shooter });

test('the highest fit wrestlers outside the title match get the ordinary bout before it', () => {
  const S = before();
  S.feud = { a: 'ox', b: 'dutch' };
  S.people.rev.report = 'neck';
  S.people.rev.hurt.neck = 2;
  book(S);
  assert.deepEqual([last(S).a, last(S).b], ['vic', 'silk']);
  assert.deepEqual([shot(S).a, shot(S).b], ['ox', 'dutch']);
  assert.equal(S.feud.a, 'ox');
  assert.equal(S.card.bouts.at(-2), shot(S));
  assert.equal(S.card.scout, true);
  assert.equal(shot(S).title, undefined);
  assert.match(qualifierCard(S), /Ox and Dutch.*Halloway/);
  assert.ok(boardRows(S).some(r => /last shot at Halloway/.test(r.note)));
  assert.match(posterNotes(S).tags.flat().join(' '), /last shot at Halloway/);
  assert.ok(!offers(S, 'vic').business.some(o => o.k === 'shot'));
});

test('a promised shot stays with the challenger and replaces the qualifier', () => {
  const S = before();
  S.people.ox.marks.said = S.champ;
  book(S);
  assert.equal(shot(S), undefined);
  assert.equal(qualifierCard(S), 'The last night’s shot has been promised.');
  assert.equal(S.card.scout, true);
  assert.equal(S.people.ox.marks.said, S.champ);
  S.show++;
  book(S);
  assert.ok(inIt(last(S), 'ox'));
});

test('a result other than the booking wins the shot even when the belt changes hands', () => {
  const S = before();
  book(S);
  const b = shot(S), winner = b.lose;
  const won = settle(S, b, winner, 'shoot', winner);
  assert.equal(won.qualifier, true);
  assert.equal(won.scout, true);
  assert.ok(S.people[winner].marks.refused === S.show);
  assert.match(result(S, won), /won the last shot at Halloway/);
  assert.match(copyText(S), /won the last shot at Halloway/);
  settle(S, last(S), 'silk');
  assert.equal(S.champ, 'silk');
  S.show++;
  book(S);
  assert.ok(inIt(last(S), winner));
  assert.match(qualifierRoad(S), /main event at Halloway/);
});

test('a vacancy at Fallow Cross or at Halloway keeps the place that was won', () => {
  const S = before();
  S.champ = null;
  book(S);
  assert.ok(last(S).vacant);
  assert.ok(shot(S));
  const winner = settle(S, shot(S)).winner;
  S.show++;
  book(S);
  assert.ok(last(S).vacant);
  assert.ok(inIt(last(S), winner));
});

test('Apollo’s contract goes up at Dry Fork and the Fallow Cross scout sees the qualifier', () => {
  play(2, 'climber', { shows: 18, each(S) {
    if (S.stage !== 'town' || !S.people.apollo) return;
    if (S.show === JULY.announce) assert.match(visitor(S), /contract/);
    if (S.show === JULY.announce + 2) assert.doesNotMatch(visitor(S), /contract/);
    if (S.show >= JULY.announce && S.show < JULY.qualifier) assert.match(qualifierPreview(S), /tonight|Tonight/);
    if (S.show === JULY.qualifier) {
      assert.equal(S.card.scout, true);
      assert.ok(!inIt(shot(S), 'apollo'));
      assert.ok(S.results.filter(r => r.show === JULY.announce + 2).every(r => !r.scout));
    }
  } });
  const S = before();
  S.card = { summer: {}, bouts: [{ a: 'ox', b: 'you', qualifier: true }, { a: 'vic', b: 'silk', title: true }] };
  assert.equal(qualifierCard(S), 'Ox and you wrestle for the last shot at Halloway.');
  S.show = JULY.last;
  S.results.push({ show: JULY.qualifier, qualifier: true, winner: 'ox' });
  assert.equal(qualifierRoad(S), 'Ox won the last shot. He can’t take it.');
  S.card.bouts = [{ a: 'matron', b: 'vic', title: true }];
  S.results.at(-1).winner = 'matron';
  assert.equal(qualifierRoad(S), 'The Matron won at Fallow Cross. She’s in the main event at Halloway.');
});
