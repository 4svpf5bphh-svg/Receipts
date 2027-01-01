import assert from 'node:assert/strict';
import { test } from 'node:test';
import { beginChanges } from '../mates/changes.js';
import { canAskFavour, closeFriendVisit, favourFor, settleFavours, settleRingsideFriends } from '../mates/friends.js';
import { FRIENDS, FRIENDS_RULES } from '../mates/plus.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';

const seed = '0123456789abcdef';
const setup = { seed, players: [{}, {}, {}] };
const newTour = () => begin({ ...setup, rules: FRIENDS_RULES });
const withEmptyVisits = tour => close(tour, Object.fromEntries(tour.humans.map(seat =>
  [seat, { visit: 1, things: [] }])), seed);

test('ties keep the incumbent only when they still share the lead', () => {
  const tour = newTour();
  Object.assign(tour.like.vic, { p1: 2, p2: 2, p3: 1 });
  closeFriendVisit(tour);
  assert.equal(tour.friends.vic, null);
  tour.like.vic.p1++;
  closeFriendVisit(tour);
  assert.equal(tour.friends.vic, 'p1');
  tour.like.vic.p2++;
  closeFriendVisit(tour);
  assert.equal(tour.friends.vic, 'p1');
  tour.like.vic.p3 = 4;
  closeFriendVisit(tour);
  assert.deepEqual(tour.friendChanges.find(change => change.who === 'vic'), { who: 'vic', was: 'p1', with: 'p3' });
  Object.assign(tour.like.vic, { p1: 0, p2: -1, p3: -2 });
  closeFriendVisit(tour);
  assert.equal(tour.friends.vic, null);
});

test('a sealed word counts at the close, and the new owner is public', () => {
  const tour = newTour();
  const sheets = {
    p1: { visit: 1, things: [{ do: 'npc', who: 'vic', k: 'hang' }] },
    p2: { visit: 1, things: [] },
    p3: { visit: 1, things: [] }
  };
  const next = close(tour, sheets, seed);
  assert.equal(view(next, 'p2').friends.vic, 'p1');
  assert.equal(tour.friends, undefined);
  assert.equal(view(next, 'p2').friendOffers.vic, undefined);
  const legacy = withEmptyVisits(begin({ ...setup, rules: 2 }));
  assert.equal(legacy.friends, undefined);
  assert.equal(view(legacy, 'p2').friends, undefined);
});

test('Vic spends a point of liking only for a valid favour and adds next-card line', () => {
  const tour = withEmptyVisits(newTour());
  tour.friends.vic = 'p1';
  tour.like.vic.p1 = 2;
  const office = tour.people.p1.office;
  beginChanges(tour);
  assert.equal(canAskFavour(tour, 'p1', { who: 'vic', on: 'p2' }), false);
  assert.equal(canAskFavour(tour, 'p2', { who: 'vic', on: null }), false);
  settleFavours(tour, { p1: { pal: { who: 'vic', on: null } } });
  assert.equal(tour.people.p1.office, office + FRIENDS.vic.office);
  assert.equal(tour.people.p1.marks.friendLine, FRIENDS.vic.line);
  assert.equal(tour.like.vic.p1, 1);
  assert.deepEqual(tour.changes.p1, [{ stat: 'office', amount: FRIENDS.vic.office, reason: 'vicFriend' }]);
  tour.show = 6;
  assert.deepEqual(favourFor(tour, 'p1', 'vic'), { why: 'last' });
});

test('a rib keeps the requester out of the victim’s news and can only happen once', () => {
  const tour = withEmptyVisits(newTour());
  tour.friends.dutch = 'p1';
  if (favourFor(tour, 'p1', 'dutch').why === 'opponent') {
    tour.friends.dutch = 'p2';
  }
  const by = tour.friends.dutch;
  const on = 'p3';
  const old = { ...tour.people[on] };
  settleFavours(tour, { [by]: { pal: { who: 'dutch', on } } });
  assert.equal(tour.people[on].burn, old.burn + 6);
  assert.equal(tour.people[on].over, old.over - 2);
  assert.equal(canAskFavour(tour, by, { who: 'dutch', on }), false);
  tour.show++;
  assert.deepEqual(view(tour, on).myFriendNews, [{ who: 'dutch', on }]);
});

test('Ox charges each crossing wrestler once, after there is a result', () => {
  const tour = withEmptyVisits(newTour());
  const body = tour.people.p2.body;
  const result = { winner: 'p1', events: [
    { k: 'workBreak', by: 'p2', on: 'p1' },
    { k: 'dirty', by: 'p2', on: 'p1' },
    { k: 'dirty', by: 'p3', on: 'p2' }
  ] };
  settleRingsideFriends(tour, { a: 'p1', b: 'p2', c: 'p3', win: 'p1' }, result, [
    { who: 'ox', by: 'p1', publicTimes: 0 }
  ]);
  assert.equal(tour.people.p2.body, body + FRIENDS.ox.body);
  assert.equal(result.winner, 'p1');
  assert.deepEqual(result.events.at(-1), { k: 'oxAfter', by: 'p1', on: ['p2'], times: 0 });
});

test('dealing and keeping an aim changes only your view until the report', () => {
  const tour = newTour();
  const options = view(tour, 'p1').aimOptions;
  assert.equal(options.length, 2);
  assert.notEqual(options[0].key, options[1].key);
  const next = close(tour, { p1: { visit: 1, aim: 1, things: [] } }, seed);
  assert.equal(view(next, 'p1').aim.key, options[1].key);
  const other = view(next, 'p2');
  next.aims.p1 = { key: options[0].key };
  assert.deepEqual(view(next, 'p2'), other);
});

test('the cards offer is fixed before choices and results go only to players', () => {
  let tour = newTour();
  tour = withEmptyVisits(tour);
  tour = close(tour, {}, seed);
  assert.equal(tour.show, 2);
  const seat = tour.humans.find(id => !view(tour, id).cards.opponent);
  assert.ok(seat);
  const other = tour.humans.find(id => id !== seat);
  const before = view(tour, other);
  const choices = { [seat]: { visit: 1, things: [{ do: 'cards', k: 'fold' }] } };
  assert.deepEqual(view(tour, other), before);
  const next = close(tour, choices, seed);
  assert.ok(Array.isArray(view(next, seat).cardNews.saw));
  assert.equal(view(next, other).cardNews, null);
  assert.equal(view(next, seat).cards, null);
  assert.equal(view(tour, seat).me.cash - view(next, seat).me.cash, 5);
});

test('mutual television attacks preserve Word and only add noise to a shared final match', async () => {
  const { settleStudio, studioNoise } = await import('../mates/studio.js');
  const tour = newTour();
  tour.show = 5;
  for (const id of tour.humans) tour.people[id].over = 50;
  const word = tour.people.p1.word;
  settleStudio(tour, {
    p1: { studio: { k: 'attack', on: 'p2' } },
    p2: { studio: { k: 'attack', on: 'p1' } },
    p3: { studio: { k: 'attack', on: 'p2' } }
  });
  assert.equal(tour.people.p1.over, 58);
  assert.equal(tour.people.p2.over, 54);
  assert.equal(tour.people.p1.word, word);
  assert.equal(studioNoise(tour, ['p1', 'p2']), 0);
  tour.show = 6;
  assert.equal(studioNoise(tour, ['p1', 'p2']), 6);
  assert.equal(studioNoise(tour, ['p1', 'p3']), 0);
});

test('switching the culprit leaves the missing belt clue and the victim’s view identical', async () => {
  const { recoverBelt } = await import('../mates/bag.js');
  const tour = newTour();
  tour.show = 3;
  tour.champ = 'p1';
  tour.bagMissing = { victim: 'p1', show: 2, thief: 'p2', suspects: ['p2', 'p3'] };
  const victim = view(tour, 'p1');
  tour.bagMissing.thief = 'p3';
  assert.deepEqual(view(tour, 'p1'), victim);
  const cash = tour.people.p1.cash;
  recoverBelt(tour, { p1: { bagAnswer: 'pay' } });
  assert.equal(tour.champ, 'p1');
  assert.equal(tour.people.p1.cash, cash - 20);
  assert.equal(view(tour, 'p1').bagResult.on, null);
  assert.equal(view(tour, 'p2').bagResult, null);
  assert.deepEqual(tour.unseen.p3, ['belt']);
});

test('attempts on a human belt are sealed and only one wrestler gets the bag', async () => {
  const { settleTheft } = await import('../mates/bag.js');
  const tour = newTour();
  tour.show = 2;
  tour.visit = 2;
  tour.champ = 'p1';
  settleTheft(tour, { p2: { bagTake: true }, p3: { bagTake: true } }, seed);
  assert.equal(tour.champ, 'p1');
  assert.equal(tour.bagMissing.victim, 'p1');
  assert.deepEqual(Object.values(tour.bagAttempt).map(x => x.k).sort(), ['empty', 'got']);
  assert.equal(tour.bagMissing.suspects.length, 2);
  assert.ok(tour.bagMissing.suspects.includes(tour.bagMissing.thief));
});

test('holding the belt quotes the actual Office scale and never changes the booking', async () => {
  const { holdBag, holdItUp } = await import('../mates/bag.js');
  const tour = newTour();
  tour.champ = 'p1';
  tour.card.bouts = [{ a: 'p1', b: 'p2', win: 'p2', lose: 'p1', title: true }];
  const booking = structuredClone(tour.card);
  const cases = [[0, 29], [47, 44], [50, 45], [53, 46], [100, 61]];
  for (const [office, odds] of cases) {
    tour.people.p1.office = office;
    assert.equal(holdBag(tour, 'p1'), odds);
  }
  const before = tour.people.p1.cash;
  holdItUp(tour, structuredClone(tour), 'p1');
  assert.equal(tour.people.p1.cash - before, tour.bagHold.p1.paid ? 30 : 0);
  assert.equal(tour.people.p1.office, tour.bagHold.p1.paid ? 95 : 90);
  assert.deepEqual(tour.card, booking);
  assert.equal(holdBag(tour, 'p1'), null);
});

test('a wrong question costs the holder while the innocent wrestler gets a receipt', async () => {
  const { recoverBelt } = await import('../mates/bag.js');
  const tour = newTour();
  tour.show = 3;
  tour.champ = 'p1';
  tour.bagMissing = { victim: 'p1', show: 2, thief: 'p2', suspects: ['p2', 'p3'] };
  const { word, office } = tour.people.p1;
  recoverBelt(tour, { p1: { bagAnswer: 'p3' } });
  assert.equal(tour.people.p1.word, word - 3);
  assert.equal(tour.people.p1.office, office - 6);
  assert.equal(view(tour, 'p1').bagResult.on, 'p3');
  assert.equal(view(tour, 'p3').bagResult.k, 'accused');
  assert.equal(view(tour, 'p3').receipts.find(r => r.on === 'p1')?.by, 'p3');
});
