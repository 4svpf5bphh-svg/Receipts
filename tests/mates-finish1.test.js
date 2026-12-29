// Regression tests for every fault in spec/23-six-finish.md §1.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { begin, close } from '../mates/tour.js';
import { fakeStories } from '../mates/facts.js';
import { DEFAULT_PLAN } from '../mates/match.js';
import { hexRoll } from '../mates/table.js';
import { view } from '../mates/view.js';
import { countStepInfo, coverBeats, midCrossings, ownTrack } from '../story/mates/replay.js';
import { claim, reckoning, report } from '../story/mates/words.js';

const roll = hexRoll('finish-1');
const runText = (...a) => execFileSync('node', ['tools/text.js', '--as', 'f1_' + process.pid, ...a], { encoding: 'utf8' });

test('§1.1 & §1.2: door shows Receipts with both buttons grouped at bottom and Sound; solo title has Back to door', () => {
  const startSrc = readFileSync('screens/start.js', 'utf8');
  assert.match(startSrc, /<h1>Receipts<\/h1><div class="list">\$\{btn\('single'/, 'door groups buttons under Receipts');
  assert.match(startSrc, /data-a="sound"/, 'sound switch present on door');
  // Walk door -> single player -> back to door via terminal harness.
  runText('--new');
  const doorOut = runText('1');
  assert.match(doorOut, /Receipts/);
  assert.match(doorOut, /\[1\] Single player/);
  assert.match(doorOut, /\[2\] Multiplayer/);
  assert.match(doorOut, /\[3\] Sound:/);
  const soloOut = runText('1');
  assert.match(soloOut, /Start the year/);
  assert.match(soloOut, /‹ Back/);
  // Press Back on solo title page (button 4: Start the year, How it works, Sound, Back).
  const backOut = runText('4');
  assert.match(backOut, /\[1\] Single player/);
  assert.match(backOut, /\[2\] Multiplayer/);
});

test('§1.3: count wait and silence after Two are identical regardless of finish type', () => {
  const fixed = () => 0.5;
  const beats = [0, 1, 2].map(b => countStepInfo(b, false, fixed));
  assert.equal(beats[0].hush, false);
  assert.equal(beats[1].hush, true);
  assert.equal(beats[2].hush, false);
  assert.ok(beats[1].delay >= 900 && beats[1].delay <= 1500);
  // Count timing helper takes no finish/how argument; booked, shoot, lie and chairMiss all hush on Two.
  const src = readFileSync('screens/mates/replay.js', 'utf8');
  assert.ok(!/finish\.how\s*!==\s*'booked'/.test(src), 'count must not branch hush/delay on finish.how');
  // Shoot cover stops at two before the kick-out page, then cover-final goes to three.
  assert.deepEqual(coverBeats('cover', { how: 'shoot', nearFall: false }), { stopsAtTwo: true, beats: 2 });
  assert.deepEqual(coverBeats('cover-final', { how: 'shoot', nearFall: false }), { stopsAtTwo: false, nearFall: false, beats: 3 });
  assert.equal(coverBeats('cover', { how: 'booked', nearFall: false }).beats, 3);
});

test('§1.4: no spoilers before count, crossing has its own page when it happens, empty agreement omitted', () => {
  const plainBooked = { agreedWork: null, bothKeptWork: false, how: 'booked', events: [] };
  assert.deepEqual(ownTrack(plainBooked), ['opening', 'middle', 'cover', 'result']);

  const keptAgreed = { agreedWork: 'allout', bothKeptWork: true, how: 'booked', events: [] };
  assert.deepEqual(ownTrack(keptAgreed), ['opening', 'middle', 'agreement', 'cover', 'result']);

  const kickOnly = {
    agreedWork: null, bothKeptWork: false, how: 'shoot',
    events: [{ k: 'kick', by: 'p2', won: true }, { k: 'hitBack', by: 'p1', on: 'p2' }]
  };
  const kt = ownTrack(kickOnly);
  assert.deepEqual(kt, ['opening', 'middle', 'cover', 'kick', 'cover-final', 'result']);
  assert.equal(midCrossings(kickOnly).length, 0, 'kick-triggered hitBack must not appear before cover');

  const stiffAndChair = {
    agreedWork: null, bothKeptWork: false, how: 'chairDQ',
    events: [{ k: 'stiff', by: 'p1', on: 'p2' }, { k: 'tookIt', by: 'p2', on: 'p1' }, { k: 'chair', by: 'p2', seen: true }]
  };
  assert.deepEqual(ownTrack(stiffAndChair), ['opening', 'middle', 'crossing', 'chair', 'result']);
  assert.equal(midCrossings(stiffAndChair).some(e => e.k === 'chair'), false);
});

test('§1.5: empty name You uses grammatical English everywhere', () => {
  const S = begin({ seed: roll, players: [{ name: 'You', face: 'you1' }, { bot: true }, { bot: true }] });
  const v = view(S, 'p1');
  const shortYou = claim(v, { about: 'p1', story: 'short' });
  assert.equal(shortYou, 'you are short of money');
  const shortPub = claim(v, { about: 'p1', story: 'short' }, 'p2', true);
  assert.equal(shortPub, 'You are short of money');
  assert.ok(!/You is|You has|You kicks|You wins|You breaks/.test(shortPub));

  const repView = structuredClone(v);
  repView.last = {
    publicReport: {
      show: 2, town: 'lakes',
      main: { winner: 'p1', loser: 'p2', title: true, how: 'booked', gave: false },
      tinPrice: 20, nextCourtWho: 'p1',
      nights: [{ id: 'p1', name: 'You', nights: 1 }, { id: 'p2', name: 'Dora Flint', nights: 0 }]
    }
  };
  const rep = report(repView);
  assert.match(rep, /You are up in court next\./);
  assert.ok(!/You is/.test(rep));

  const endView = structuredClone(v);
  endView.end = {
    winner: 'p1', topNights: 2, byLine: false,
    lies: [{ show: 2, kind: 'stir', by: 'p1', to: 'p2', about: 'p3', story: 'short' }],
    votes: [{ show: 2, voter: 'p1', who: 'p2', vote: 'guilty' }],
    bids: [],
    changes: [{ show: 2, by: 'p1', a: 'p1', b: 'p2', win: 'p1' }],
    stats: { p1: { lies: 1, kept: 0, cash: 0 } },
    sorts: {}
  };
  const rScreen = reckoning(endView);
  assert.match(rScreen.changes[0], /You were on to win\./);
  const rPub = reckoning(endView, true);
  assert.match(rPub.changes[0], /You were on to win\./);
});

test('§1.6: made-up stories come from the same kinds as true stories and match their words', () => {
  const S = begin({ seed: roll, players: [{}, {}, {}] });
  const kinds = new Set();
  for (let i = 0; i < 40; i++) {
    const T = structuredClone(S);
    T.show = (i % 4) + 1;
    T.prevRoll = hexRoll('stir-pool', i);
    T.lastShow = T.show >= 3 ? { tin: { sold: true, item: 'watch', price: 22 } } : null;
    const fakes = fakeStories(T, 'p1', 'p2', 'p3');
    assert.equal(fakes.length, 3);
    for (const f of fakes) kinds.add(f.k);
  }
  for (const expected of ['booker', 'short', 'hurt', 'receipt', 'ref', 'finish']) {
    assert.ok(kinds.has(expected), `expected ${expected} in made-up stir pool`);
  }
  assert.ok(!kinds.has('kick') && !kinds.has('paid'), 'old kick/paid giveaway stories removed');
});

test('§1.7: both title wrestlers sitting out still produces a title match and re-pairs displaced opponents', () => {
  const S = begin({ seed: roll, players: [{}, {}, {}, {}] });
  S.show = 6;
  S.champ = 'p1';
  S.people.p1.body = 10;
  S.people.p2.body = 10;
  S.card.bouts = [
    { a: 'ox', b: 'silk', win: 'ox', lose: 'silk', title: false, pos: 1 },
    { a: 'p3', b: 'vic', win: 'p3', lose: 'vic', title: false, pos: 2 },
    { a: 'p4', b: 'presidente', win: 'p4', lose: 'presidente', title: false, pos: 3 },
    { a: 'p1', b: 'p2', win: 'p1', lose: 'p2', title: true, pos: 4 }
  ];
  const next = close(S, {
    p1: { visit: 1, doctor: 'out' },
    p2: { visit: 1, doctor: 'out' }
  }, roll);
  const title = next.card.bouts.find(b => b.title);
  assert.ok(title, 'a title match must still be booked when both original wrestlers sit out');
  assert.deepEqual([title.a, title.b].sort(), ['p3', 'p4'], 'first two fit people in the line get the vacant title match');
  // Displaced opponents vic and presidente should be paired together.
  const allWrestlers = next.card.bouts.flatMap(b => [b.a, b.b]);
  assert.ok(allWrestlers.includes('vic') && allWrestlers.includes('presidente'), 'displaced wrestlers get re-paired');
  assert.equal(new Set(allWrestlers).size, allWrestlers.length, 'nobody booked twice');
  assert.equal(next.card.bouts.length, 3);
});

test('§1.8: show 6 copied report never mentions next court', () => {
  let S = begin({ seed: roll, players: [{}, {}, {}] });
  while (!S.done) {
    if (S.show === 6 && S.visit === 2) {
      S.charges.push({ who: 'p2', by: 'p1', k: 'shoot', show: 6, weight: 90 });
    }
    S = close(S, {}, hexRoll('s6', S.turn));
  }
  const v = view(S, 'p1');
  assert.equal(v.last.publicReport.nextCourtWho, null);
  const rep = report(v);
  assert.equal(rep.split('\n').length, 4);
  assert.ok(!/up in court next|next time/i.test(rep), rep);
});
