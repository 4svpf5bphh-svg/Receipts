// Regression tests for spec/23-six-finish.md section 3: match playback, voices, ending prose, places and no repeat tricks.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { begin, close } from '../mates/tour.js';
import { DEFAULT_PLAN } from '../mates/match.js';
import { view } from '../mates/view.js';
import { ownPage } from '../story/mates/match.js';
import { coverBeats, ownPages } from '../story/mates/replay.js';
import { hallPlace, lockerPlace, titlePage } from '../story/mates/title.js';
import { instantWords, mateEnvelopeVoice, npcNoticeLine } from '../story/mates/voices.js';
import { reckoning } from '../story/mates/words.js';
import { bench } from '../story/voices.js';

const roll = '1234567890abcdef';

test('§3.1: own match has 5+ rich pages and easy vs allout read genuinely differently', () => {
  const S = begin({ seed: roll, players: [{ name: 'Kev', face: 'you1' }, { name: 'Dora Flint', face: 'you4', bot: true }, { bot: true }] });
  const v = view(S, 'p1');
  const baseBout = {
    a: 'p1', b: 'p2', win: 'p1', lose: 'p2', winner: 'p1', loser: 'p2',
    title: false, pos: 2, stars: 3.5, how: 'booked', shooter: null, gave: false,
    chairSeen: false, beltChanged: false, nearFall: false,
    agreedWork: null, bothKeptWork: false, aBrokeWork: false, bBrokeWork: false,
    events: [], injuries: [], moves: ['headlock', 'slam']
  };
  const easyBout = { ...baseBout, work: { p1: 'easy', p2: 'easy' } };
  const alloutBout = { ...baseBout, work: { p1: 'allout', p2: 'allout' } };
  v.last = { show: 2, town: 'lakes', date: '18 January', ref: 'teddy', results: [easyBout], champAfter: 'vic' };

  const pages = ownPages(easyBout);
  assert.ok(pages.length >= 5, `expected at least 5 pages, got ${pages.length}`);
  assert.deepEqual(pages.map(p => p.kind), ['opening', 'middle', 'turn', 'cover', 'result']);

  const easyMid = ownPage(v, easyBout, { kind: 'middle' }).lines.join(' ');
  const alloutMid = ownPage(v, alloutBout, { kind: 'middle' }).lines.join(' ');
  assert.notEqual(easyMid, alloutMid);
  assert.ok(ownPage(v, easyBout, { kind: 'opening' }).lines.length >= 3);
  assert.ok(ownPage(v, easyBout, { kind: 'middle' }).lines.length >= 3);
  assert.ok(ownPage(v, easyBout, { kind: 'turn' }).lines.length >= 3);
});

test('§3.2: every crossing has its own page written distinctly for actor and target', () => {
  const S = begin({ seed: roll, players: [{ name: 'Kev', face: 'you1' }, { name: 'Dora Flint', face: 'you4', bot: true }, { bot: true }] });
  const v = view(S, 'p1');
  const bout = {
    a: 'p1', b: 'p2', win: 'p1', lose: 'p2', winner: 'p1', loser: 'p2',
    title: true, pos: 3, stars: 4, how: 'shoot', shooter: 'p2', gave: false,
    chairSeen: false, beltChanged: false, nearFall: false,
    agreedWork: 'allout', bothKeptWork: false, aBrokeWork: false, bBrokeWork: true,
    work: { p1: 'allout', p2: 'easy' },
    events: [
      { k: 'workBreak', by: 'p2', on: 'p1' },
      { k: 'stiff', by: 'p1', on: 'p2' },
      { k: 'dirty', by: 'p2', on: 'p1', seen: true },
      { k: 'hitBack', by: 'p1', on: 'p2' },
      { k: 'kick', by: 'p2', won: false }
    ],
    injuries: [], moves: ['headlock', 'slam']
  };
  v.last = { show: 3, town: 'calder', date: '25 January', ref: 'teddy', results: [bout], champAfter: 'p1' };
  const pages = ownPages(bout);
  assert.equal(pages.filter(p => p.kind === 'crossing').length, 4);
  assert.equal(pages.filter(p => p.kind === 'kick').length, 1);

  const pureKick = { ...bout, events: [{ k: 'kick', by: 'p2', won: false }, { k: 'tookIt', by: 'p1', on: 'p2' }] };
  assert.equal(ownPages(pureKick).filter(p => p.kind === 'response').length, 1);

  for (const [kind, ev] of [
    ['crossing', { k: 'workBreak', by: 'p1', on: 'p2' }],
    ['crossing', { k: 'stiff', by: 'p1', on: 'p2' }],
    ['crossing', { k: 'dirty', by: 'p1', on: 'p2', seen: true }],
    ['crossing', { k: 'hitBack', by: 'p1', on: 'p2' }],
    ['crossing', { k: 'tookIt', by: 'p1', on: 'p2' }],
    ['kick', { k: 'kick', by: 'p1', won: true }],
    ['chair', { k: 'chair', by: 'p1', seen: true }],
    ['lie', { k: 'lied', by: 'p1', to: 'p2', spotted: false }]
  ]) {
    const asActor = ownPage(v, bout, { kind, event: ev }).lines.join(' ');
    const asTarget = ownPage(v, bout, { kind, event: { ...ev, by: 'p2', on: 'p1', to: 'p1' } }).lines.join(' ');
    assert.ok(asActor.length > 20 && asTarget.length > 20);
    assert.notEqual(asActor, asTarget, `${kind}/${ev.k} must differ for actor vs target`);
  }
});

test('§3.3: count names who covers whom, stops at two on shoot or booked near-fall, and title match stays public', () => {
  const S = begin({ seed: roll, players: [{ name: 'Kev', face: 'you1' }, { name: 'Dora Flint', face: 'you4', bot: true }, { name: 'Gil Rooker', face: 'you7', bot: true }] });
  const v = view(S, 'p1');
  const nearBout = {
    a: 'p1', b: 'p2', win: 'p1', lose: 'p2', winner: 'p1', loser: 'p2',
    title: false, pos: 2, stars: 3.5, how: 'booked', nearFall: true,
    events: [], injuries: [], moves: ['headlock', 'slam'], work: { p1: 'crowd', p2: 'crowd' }
  };
  assert.equal(coverBeats('cover', nearBout).stopsAtTwo, true);
  assert.equal(coverBeats('cover-final', nearBout).beats, 3);
  assert.deepEqual(ownPages(nearBout).map(p => p.kind), ['opening', 'middle', 'turn', 'cover', 'cover-final', 'result']);

  // Non-participant title match with unspotted dive and unseen dirty trick must not leak them.
  const otherTitle = {
    a: 'p2', b: 'p3', win: 'p2', lose: 'p3', winner: 'p3', loser: 'p2',
    title: true, pos: 3, stars: 3, how: 'pin', shooter: null, gave: false,
    beltChanged: true, nearFall: false,
    events: [], injuries: [], moves: ['headlock', 'slam']
  };
  v.last = { show: 2, town: 'lakes', date: '18 January', ref: 'norris', results: [nearBout, otherTitle], champAfter: 'p3' };
  const t1 = titlePage(v, otherTitle, 'title');
  const t2 = titlePage(v, otherTitle, 'title-cover');
  assert.ok(t1.lines.length >= 2);
  assert.match(t2.lead, /Gil Rooker/);
  assert.match(t2.lead, /Dora Flint/);
  assert.ok(!/dive|dirty|secret/i.test([...t1.lines, t2.lead, t2.after].join(' ')));
});

test('§3.4: NPCs use their own voices and computer mate envelope lines never reveal sort', () => {
  const S1 = begin({ seed: roll, players: [{ name: 'Kev', face: 'you1' }, { name: 'Dora Flint', face: 'you4', bot: true, sort: 'straight' }, { bot: true }] });
  const S2 = begin({ seed: roll, players: [{ name: 'Kev', face: 'you1' }, { name: 'Dora Flint', face: 'you4', bot: true, sort: 'snake' }, { bot: true }] });
  const v1 = view(S1, 'p1');
  const v2 = view(S2, 'p1');
  const env = { id: 'e1', from: 'p2', to: 'p1', ask: 'stay', val: null, give: { k: 'cash', n: 20 } };
  assert.equal(mateEnvelopeVoice(v1, env), mateEnvelopeVoice(v2, env));
  assert.ok(mateEnvelopeVoice(v1, env).length > 15);

  // NPCs sound like themselves from bench (story/voices.js)
  for (const id of ['vic', 'silk', 'ox', 'dutch', 'presidente']) {
    const hello = npcNoticeLine(v1, { k: 'npcWord', who: id });
    assert.ok(bench[id].hello.some(line => hello.endsWith(line)), `${id} hello must come from bench`);
    const quiet = instantWords(v1, 0, { do: 'npc', who: id, k: 'hang' }, { ok: true, fact: null });
    assert.ok(bench[id].quiet.includes(quiet), `${id} quiet must come from bench`);
  }
});

test('§3.5: last page reckoning reads like game prose, HEARD trick is gone, and places vary by hall', () => {
  const S = begin({ seed: roll, players: [{ name: 'Kev', face: 'you1' }, { name: 'Dora Flint', face: 'you4', bot: true }, { name: 'Gil Rooker', face: 'you7', bot: true }] });
  const v = view(S, 'p1');
  v.end = {
    winner: 'p1', topNights: 3, byLine: false,
    lies: [
      { show: 3, kind: 'env', by: 'p3', to: 'p1', ask: 'stay', val: null, cash: 20, keptAnyway: false },
      { show: 5, kind: 'stir', by: 'p2', to: 'p1', about: 'p3', story: 'booker' }
    ],
    votes: [], bids: [], changes: [], stats: { p1: { lies: 0, kept: 1, cash: 20 } }, sorts: {}
  };
  const r = reckoning(v);
  assert.equal(r.lies[0], 'Show 3. Gil Rooker took $20 from you to stay down. He never meant to.');
  assert.equal(r.lies[1], 'Show 5. Dora Flint told you that Gil Rooker had been to the booker. He hadn’t.');

  const wordsSrc = readFileSync('story/mates/words.js', 'utf8');
  assert.ok(!wordsSrc.includes('HEARD') && !wordsSrc.includes('Beside the coats'));

  assert.equal(lockerPlace({ card: { town: 'halloway' } }), 'dressing');
  assert.equal(lockerPlace({ card: { town: 'fork' } }), 'stable');
  assert.equal(lockerPlace({ card: { town: 'lakes' } }), 'locker');
  assert.equal(hallPlace({ card: { town: 'lakes' } }), 'hall-ballroom');
});
