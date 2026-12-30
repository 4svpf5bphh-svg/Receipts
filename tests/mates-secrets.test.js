import test from 'node:test';
import assert from 'node:assert/strict';
import { begin, close } from '../mates/tour.js';
import { DEFAULT_PLAN } from '../mates/match.js';
import { hexRoll } from '../mates/table.js';
import { fakeStories } from '../mates/facts.js';
import { view } from '../mates/view.js';

const setup = { seed: hexRoll('secrets'), players: [{}, {}, {}, {}] };
const noGift = { k: 'none', n: 0 };
const sheet = (extra = {}) => ({ visit: 2, plan: { ...DEFAULT_PLAN }, ...extra });

function beforeBell() {
  return close(begin(setup), {}, hexRoll('doors'));
}

test('a relayed fact and the same invented story have the same notice', () => {
  const base = begin(setup);
  const fakes = fakeStories(base, 'p1', 'p2', 'p3');
  assert.equal(fakes.length, 3);
  for (const fake of fakes) {
    const start = structuredClone(base);
    start.facts.p1.push({ about: 'p3', k: fake.k, ...(fake.on ? { on: fake.on } : {}), from: 'vic' });
    const tell = k => close(start, { p1: { visit: 1, stir: { who: 'p2', about: 'p3', k } } }, hexRoll('stir', fake.k));
    assert.deepEqual(view(tell('truth'), 'p2'), view(tell(fake.k), 'p2'));
    assert.deepEqual(view(tell('truth'), 'p3'), view(tell(fake.k), 'p3'));
    assert.equal(view(tell('truth'), 'p2').notices.find(n => n.k === 'stir').story, fake.k);
  }
});

test('a sold vote stays private when the voter votes the other way', () => {
  const start = begin(setup);
  start.court = { who: 'vic', by: 'silk', k: 'chair', show: 0 };
  const turn = close(start, {
    p1: { visit: 1, things: [{ do: 'env', to: 'p2', ask: 'vote', val: 'guilty', give: { k: 'cash', n: 10 } }] }
  }, hexRoll('sold vote'));
  const id = view(turn, 'p2').incoming[0].id;
  const sameVote = answer => close(turn, {
    p2: sheet({ replies: { [id]: answer }, vote: 'not' })
  }, hexRoll('count votes'));
  const refused = sameVote('no');
  const sold = sameVote('fake');
  assert.deepEqual(sold.lastShow.court, refused.lastShow.court);
  assert.deepEqual(sold.receipts, refused.receipts);
  assert.deepEqual(sold.charges, refused.charges);
  assert.deepEqual(sold.like, refused.like);
  assert.equal(sold.audit.lies.find(l => l.by === 'p2').keptAnyway, false);
  assert.equal(sold.audit.votes.find(v => v.voter === 'p2').vote, 'not');
});

test('unspotted dives are pins to the hall, including the copied report', () => {
  const turn = beforeBell();
  turn.show = 2;
  turn.card.bouts = [{ a: 'p1', b: 'p2', win: 'p1', lose: 'p2', title: true, pos: 3 }];
  turn.envelopes = [{ id: 'deal', from: 'p2', to: 'p1', ask: 'lie', give: noGift }];
  let unspotted = 0;
  let spotted = 0;
  for (let i = 0; i < 30; i++) {
    const next = close(turn, { p1: sheet({ replies: { deal: 'fake' }, plan: { ...DEFAULT_PLAN, finish: 'lie' } }) }, hexRoll('pin', i));
    const own = view(next, 'p1').last.results[0];
    const other = view(next, 'p3').last.results[0];
    const found = own.events.find(e => e.k === 'lied').spotted;
    assert.equal(own.how, 'lie');
    assert.equal(other.how, found ? 'lie' : 'pin');
    assert.equal(other.gave, found);
    assert.equal(other.events.some(e => e.k === 'lied'), found);
    assert.equal(next.lastShow.publicReport.main.how, other.how);
    assert.equal(next.lastShow.publicReport.main.gave, found);
    if (found) spotted++;
    else unspotted++;
  }
  assert.ok(spotted && unspotted);
});

test('a missed dirty trick is only in the playback of its participants', () => {
  const turn = beforeBell();
  turn.card.bouts = [{ a: 'p1', b: 'p2', win: 'p1', lose: 'p2', title: false, pos: 0 }];
  let missed = 0;
  for (let i = 0; i < 30; i++) {
    const next = close(turn, { p1: sheet({ plan: { ...DEFAULT_PLAN, rough: 'dirty' } }) }, hexRoll('dirty', i));
    const own = view(next, 'p2').last.results[0].events.find(e => e.k === 'dirty');
    assert.ok(own);
    assert.equal(view(next, 'p3').last.results[0].events.some(e => e.k === 'dirty'), own.seen);
    if (!own.seen) missed++;
  }
  assert.ok(missed);
});

test('liking is shown only for computer wrestlers', () => {
  const start = begin(setup);
  const before = view(start, 'p1');
  start.like.p2.p1 = -4;
  assert.deepEqual(view(start, 'p1'), before);
  assert.ok(before.npcs.every(id => Object.hasOwn(before.roster[id], 'likeMe')));
  assert.ok(before.humans.every(id => !Object.hasOwn(before.roster[id], 'likeMe')));
});
