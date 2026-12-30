import test from 'node:test';
import assert from 'node:assert/strict';
import { begin, close } from '../mates/tour.js';
import { bookCard } from '../mates/booker.js';
import { envelopeAsksFor, validateSheet } from '../mates/choices.js';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { resolveRingside } from '../mates/ringside.js';
import { view } from '../mates/view.js';
import { boutSeats, hexRoll, rngOf } from '../mates/table.js';

test('the lumberjacks restore, hurt and settle receipts with a capped swing', () => {
  const S = begin({ seed: hexRoll('jacks'), rules: 2, players: [{}, {}, {}] });
  S.show = 3;
  S.champ = 'p1';
  S.card = bookCard(S, rngOf('jacks'));
  const bout = S.card.bouts.find(b => b.title);
  const out = S.humans.find(id => !boutSeats(bout).includes(id));
  const [helped, hurt] = [bout.lose, bout.win];
  const arms = Object.keys(S.people).filter(id => !boutSeats(bout).includes(id));
  S.people[helped].body = S.people[hurt].body = 70;
  for (const id of arms) {
    S.like[id][helped] = 5;
    S.like[id][hurt] = -5;
  }
  S.receipts.push({ by: out, on: hurt });
  assert.ok(envelopeAsksFor(S, helped, out).some(a => a.ask === 'ringside'));
  const res = resolveRingside(S, bout, { [out]: { ringside: helped } });
  assert.equal(res.events.length, arms.length);
  assert.equal(res.bias, 0.12);
  assert.equal(S.people[helped].body, 88);
  assert.equal(S.people[hurt].body, 36);
  assert.equal(S.receipts.length, 0);
});

test('an accepted envelope locks a lumberjack choice and keeps the answer sealed', () => {
  const seed = hexRoll('jacks-post');
  let S = begin({ seed, rules: 2, players: [{}, {}, {}] });
  while (S.show < 3) {
    const fill = S.visit === 1 ? fillVisit1 : fillVisit2;
    const sheets = Object.fromEntries(S.humans.map(id => [id, fill(view(S, id), 'honest')]));
    S = close(S, sheets, hexRoll(seed, S.turn));
  }
  const title = S.card.bouts.find(b => b.title);
  const sender = S.humans.find(id => boutSeats(title).includes(id));
  const receiver = S.humans.find(id => !boutSeats(title).includes(id));
  assert.ok(sender && receiver);
  S = close(S, { [sender]: { visit: 1, things: [{ do: 'env', to: receiver, ask: 'ringside', val: null, give: { k: 'none' } }] } }, hexRoll(seed, 5));
  const receiverView = view(S, receiver);
  const env = receiverView.incoming.find(e => e.ask === 'ringside');
  assert.ok(env);
  const sheet = fillVisit2(receiverView, 'honest');
  sheet.replies[env.id] = 'yes';
  assert.throws(() => validateSheet(S, receiver, { ...sheet, ringside: 'fair' }), /must match accepted promise/);
  assert.doesNotThrow(() => validateSheet(S, receiver, { ...sheet, ringside: sender }));
  assert.equal(view(S, sender).ringside, undefined);
});
