import assert from 'node:assert/strict';
import test from 'node:test';
import { bookCard } from '../mates/booker.js';
import { ropeNoise, ropePull } from '../mates/rope.js';
import { begin } from '../mates/tour.js';
import { boutSeats, hexRoll, rngOf } from '../mates/table.js';
import { coverBeats, ownPages } from '../story/mates/replay.js';
import { ropePage } from '../story/mates/rope.js';
import { view } from '../mates/view.js';

const start = () => begin({ rules: 2, seed: hexRoll('rope'), players: [{ name: 'Latch', side: 'face' }, { name: 'Clasp', side: 'heel' }] });
test('only bouts with a person get ropes at show five', () => {
  const S = start();
  S.show = 5;
  S.card = bookCard(S, rngOf('rope'));
  for (const bout of S.card.bouts) assert.equal(bout.kind, boutSeats(bout).some(id => S.humans.includes(id)) ? 'rope' : undefined);
});

test('dragging, following and the bell use the stated effects', () => {
  const S = start();
  S.people.p1.body = 70;
  S.people.p2.body = 70;
  const events = [];
  for (const [rough, noise] of [['clean', 5], ['stiff', -3], ['dirty', 0]]) {
    const plan = { rough, finish: 'kick' };
    assert.equal(ropeNoise(plan), noise);
    assert.equal(ropePull(S, 'p1', 'p2', plan, events), rough === 'stiff' ? 6 : 0);
  }
  assert.equal(S.people.p1.body, 67);
  assert.equal(S.people.p2.body, 61);
  assert.equal(S.people.p1.over, 16);
  assert.equal(S.receipts[0].by, 'p2');
  assert.deepEqual(events, [{ k: 'cowbell', by: 'p1', on: 'p2' }]);
});

test('rope result has four corners, no result hint in the lead and no pin words', () => {
  const v = { ...view(start(), 'p1'), last: { show: 5, town: 'kettle' } };
  const crossed = ['workBreak', 'hitBack', 'tookIt', 'cowbell', 'kick'].flatMap(k => [{ k, by: 'p1', on: 'p2' }, { k, by: 'p2', on: 'p1' }]);
  const bout = { a: 'p1', b: 'p2', kind: 'rope', events: crossed, injuries: [{ who: 'p2', part: 'neck' }], title: true, beltChanged: true };
  const lead = [];
  for (const winner of ['p1', 'p2']) {
    const r = { ...bout, winner };
    const pages = ownPages(r).map(p => p.kind);
    assert.equal(coverBeats('cover-final', r).beats, 4);
    lead.push(ropePage(v, r, 'cover-final').lead);
    for (const page of [...pages, 'title', 'title-cover']) {
      assert.doesNotMatch(JSON.stringify(ropePage(v, r, page)), /\b(?:pin|cover|kick out)\b/i);
    }
  }
  assert.equal(lead[0], lead[1]);
});
