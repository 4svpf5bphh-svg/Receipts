import assert from 'node:assert/strict';
import test from 'node:test';
import { open } from '../rules/card.js';
import { roll } from '../rules/dice.js';
import { BIG, ask, asking } from '../rules/favours.js';
import { act, newGame } from '../rules/flow.js';
import { favour, oweFavour } from '../rules/state.js';
import { flag, offers } from '../rules/talk.js';
import { goodwill } from '../seats/mind.js';
import { label, leadAdvice, outcome } from '../story/talk.js';
import { G, load, play } from '../solo/game.js';

const x = 'ox';
function before(owed) {
  const S = newGame({ seed: 7 });
  S.show = 8;
  S.stage = 'back';
  S.race = { leader: 'you', live: ['you', x, 'vic'], hot: [] };
  S.like[x].you = 5;
  S.people[x].agenda = { k: 'maker' };
  if (owed) oweFavour(S, x, 'you', owed);
  return S;
}
for (const k of BIG) test(`${k}: no favour, a capped favour, and a photograph`, () => {
  const S = before();
  assert.equal(asking(S, x, k).off, true);
  assert.equal(ask(S, x, k), false);
  oweFavour(S, x, 'you', 'lent');
  for (let like = -5; like <= 5; like++) {
    S.like[x].you = like;
    const o = asking(S, x, k);
    const p = Math.max(0, Math.min(1, (goodwill(S, x) - o.price + 11) / 22));
    assert.ok(Math.abs(o.p - Math.min(0.5, p)) < Number.EPSILON);
  }
  assert.equal(asking(S, x, k).p, 0.5);
  favour(S, x, 'you').why = 'photo';
  assert.equal(asking(S, x, k).lead, null);
  assert.equal(asking(S, x, k).off, false);
  assert.equal(ask(S, x, k), true);
  assert.equal(favour(S, x, 'you'), undefined);
});

test('the button quotes the roll, and the save keeps the refusal and the favour', () => {
  const S = before('lent'), action = { do: 'talk', who: x, k: 'word' };
  delete S.did;
  S.like[x].you = -4;
  const option = offers(S, x).business.find(o => o.k === 'word');
  assert.ok(option.p > 0 && option.p < 0.5);
  assert.match(label(S, x, option)[1], new RegExp(`^${Math.round(option.p * 100)}% chance`));
  while (roll({ rng: S.rng }) < option.p) S.rng++;
  let raw = JSON.stringify(S);
  globalThis.localStorage = { getItem: () => raw, setItem: (key, value) => { raw = value; } };
  G.S = S;
  const refusal = play(action);
  assert.equal(refusal.time, S.time - 1);
  assert.equal(refusal.rng, (S.rng + 0x6d2b79f5) | 0);
  assert.equal(refusal.like[x].you, S.like[x].you);
  assert.equal(refusal.said.kind, 'no');
  assert.match(outcome(refusal, refusal.said).at(-1), /still owes you one/);
  assert.equal(favour(refusal, x, 'you').why, 'lent');
  assert.deepEqual(JSON.parse(raw), refusal);
  assert.equal(load().did.favours[x], 'tried');
  assert.equal(offers(G.S, x).money.find(o => o.k === 'callin').off, true);
  assert.deepEqual(act(JSON.parse(JSON.stringify(S)), action), refusal);
  act(G.S, { do: 'ok' });
  act(G.S, { do: 'talk', who: x, k: 'learn' });
  assert.equal(G.S.time, refusal.time);
  assert.equal(G.S.rng, refusal.rng);
  oweFavour(G.S, 'vic', 'you', 'lent');
  assert.equal(asking(G.S, 'vic', 'word').lead, 'owed');
  G.S.show++;
  open(G.S);
  G.S.race = S.race;
  assert.equal(asking(G.S, x, 'word').lead, 'owed');
});

test('a yes uses up the favour, and the face never offers a blocked lesson', () => {
  const S = before('lent');
  while (roll({ rng: S.rng }) >= 0.5) S.rng++;
  act(S, { do: 'talk', who: x, k: 'word' });
  assert.equal(S.said.kind, 'yes');
  assert.equal(favour(S, x, 'you'), undefined);
  assert.notEqual(flag(S, x), 'teach');
  assert.equal(leadAdvice(S, x, offers(S, x).business).length, 3);
  oweFavour(S, x, 'you', 'photo');
  assert.deepEqual(leadAdvice(S, x, offers(S, x).business), []);
});
