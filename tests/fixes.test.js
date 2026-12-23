import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, newSave } from '../solo/game.js';
import { newTour, note, secret } from '../rules/state.js';
import { claim, truthOf } from '../rules/talk.js';
import { valid } from '../rules/deals.js';
import { lies, reveal } from '../story/lastpage.js';
import { wall } from '../story/morning.js';

function firstVisit() {
  const g = new Game({ ...newSave('1', 'You'), setup: { aim: 'climber', burden: 'family' } });
  g.answer({ wait: true });
  g.answer({ to: 'vic' });
  return g;
}

test('open your opponent, go back, find the same offer and shake hands', () => {
  const g = firstVisit(),
    offer = g.q.offer;
  assert.ok(offer);
  g.answer({ pause: true, draft: offer });
  assert.ok(g.q.available.includes('vic'));
  g.answer({ to: 'vic' });
  assert.deepEqual(g.q.offer, offer);
  g.answer({ yes: true });
  assert.ok(g.S.deals.some((d) => d.a === 'you' && d.b === 'vic'));
  assert.ok(!g.q.available.includes('vic'));
});

test('a question and an unfinished deal survive leaving, but a refusal is final', () => {
  const g = firstVisit(),
    draft = { give: ['now5'], want: [] };
  g.answer({ ask: { k: 'plan', who: 'vic' } });
  g.answer({ offer: { give: [], want: ['stay'] } });
  const { rounds, offer } = g.q;
  assert.ok(rounds > 0);
  g.answer({ pause: true, draft });
  const copy = new Game(JSON.parse(JSON.stringify(g.save)));
  copy.go({ to: 'vic' });
  assert.deepEqual(copy.q.draft, draft);
  assert.equal(copy.q.rounds, rounds);
  assert.deepEqual(copy.q.offer, offer);
  assert.equal(copy.q.page.log.filter((e) => e.k === 'met' && e.a === 'you' && e.b === 'vic').length, 1);
  copy.go({ no: 'price' });
  assert.ok(!copy.q.available.includes('vic'));
});

test('cash cannot come straight back across the table', () => {
  const { S } = firstVisit();
  assert.ok(valid(S, 'you', 'vic', ['now5'], []));
  assert.ok(!valid(S, 'you', 'vic', ['now5'], ['now5']));
  const g = firstVisit();
  g.answer({ offer: { give: [], want: ['now5'] } });
  assert.equal(g.q.ask, 'room');
  assert.ok(g.fresh.some((e) => e.k === 'refused'));
});

test('only a later handshake followed through changes a plan', () => {
  for (const later of [true, false]) {
    const S = newTour(1);
    const deal = () => note(S, ['you', 'vic'], 'deal', { a: 'vic', b: 'you', give: ['stay'], want: [] });
    if (!later) deal();
    claim(S, 'vic', 'you', { k: 'plan', who: 'vic', v: 'up', src: 'say' });
    const x = S.secret.at(-1);
    if (later) deal();
    secret(S, 'cards', {
      w: 'you',
      l: 'vic',
      first: { finish: 'light' },
      second: { finish: 'stay' },
      necks: { you: 'small', vic: 'small' }
    });
    assert.equal(truthOf(S, x).true, later);
    assert.equal(lies(S, S.day).length, later ? 0 : 1);
    assert.equal(reveal(S, S.day).join(' ').includes('changed plans'), later);
  }
});

test('the wall names the promise, breach and cost and explains Word once', () => {
  const first = { k: 'wall', by: 'colt', on: 'silk', why: 'word', proof: { term: 'care', day: 2 } };
  const second = { ...first },
    pg = { log: [first, second] };
  assert.match(wall(pg, first), /Silk promised to look after Colt .* and failed to protect Colt\. Silk loses 2 Word.*gets the tin/);
  assert.doesNotMatch(wall(pg, second), /gets the tin/);
});
