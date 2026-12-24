import test from 'node:test';
import assert from 'node:assert/strict';
import { newTour, note, page, seatOf } from '../rules/state.js';
import { T } from '../rules/table.js';
import { claim } from '../rules/talk.js';
import { listening, overhear, sendRelay, pendingRelay, finishRelay } from '../rules/social.js';
import { startRows, apart } from '../rules/rows.js';
import { bell, ride } from '../rules/cars.js';
import { lines, shake } from '../rules/deals.js';
import { rooms } from '../rules/night.js';

const setup = () => {
  const S = newTour('boiler');
  S.day = T.social.from;
  S.tonight = { tin: 'vic', keys: 'ox', cars: {}, matches: [] };
  return S;
};
const packed = { k: 'case', who: 'ox', v: true, src: 'say' };

test('boiler uses what was actually said and seals words and listeners from other seats', () => {
  const S = setup();
  note(S, 'all', 'met', { a: 'vic', b: 'silk' });
  const said = claim(S, 'vic', 'silk', packed);
  const q = listening(S, 'you');
  assert.equal(q.said, said);
  assert.equal(q.said.day, S.day);
  const untouched = page(S, 'colt');
  overhear(S, 'you', q);
  assert.deepEqual(page(S, 'colt'), untouched);
  assert.deepEqual(page(S, 'you').log.find((e) => e.k === 'heard').c, said.c);
  assert.equal(page(S, 'you').log.find((e) => e.k === 'heard').by, said.by);
  claim(S, 'you', 'ox', { ...packed, src: 'overheard' });
  assert.equal(S.secret.at(-1).source, true);
  claim(S, 'colt', 'ox', { ...packed, src: 'overheard' });
  assert.equal(S.secret.at(-1).source, false);
  assert.equal(listening(S, 'vic'), null);
});

test('a changed message is indistinguishable to the recipient and the sender', () => {
  const run = (original, answer) => {
    const S = setup();
    assert.ok(sendRelay(S, 'vic', 'silk', 'ox', original));
    assert.equal(sendRelay(S, 'vic', 'birdie', 'colt', original), false);
    assert.equal(sendRelay(S, 'colt', 'birdie', 'ox', original), false);
    const sender = page(S, 'vic');
    finishRelay(S, pendingRelay(S, 'silk', 'ox'), answer, claim);
    assert.deepEqual(page(S, 'vic'), sender);
    return page(S, 'ox');
  };
  assert.deepEqual(run(packed, { carry: true }), run({ ...packed, v: false }, { change: packed }));
});

test('rows stop deals, rides and rooms and a faithful runner can end one', () => {
  const S = setup();
  const vic = seatOf(S, 'vic');
  vic.trust.silk = T.social.rowAt;
  vic.trust.ox = T.social.rowAt - 1;
  seatOf(S, 'birdie').trust.colt = T.social.rowAt;
  startRows(S);
  assert.equal(S.rows.length, T.social.rowLimit);
  assert.equal(apart(S, 'vic', 'silk'), false);
  assert.equal(apart(S, 'vic', 'ox'), true);
  assert.deepEqual(lines(S, 'vic', 'ox'), []);
  assert.equal(shake(S, 'vic', 'ox', ['favour'], []), false);
  assert.equal(ride(S, 'vic', 'ox', true), false);
  S.tonight.cars = { vic: 'ox', ox: 'vic' };
  assert.equal('half' in rooms(S, vic), false);
  S.tonight.cars = {};
  bell(S);
  assert.notEqual(S.tonight.cars.vic, 'ox');
  assert.ok(S.tonight.cars.vic && S.tonight.cars.ox);
  assert.ok(sendRelay(S, 'vic', 'you', 'ox', packed));
  finishRelay(S, pendingRelay(S, 'you', 'ox'), { carry: true }, claim);
  assert.ok(!apart(S, 'vic', 'ox'));
  assert.equal(vic.trust.ox, T.social.peace);
  assert.equal(seatOf(S, 'ox').trust.vic, T.social.peace);
  assert.equal(vic.trust.you, T.social.thanks);
  assert.equal(S.receipts.length, 0);
  S.day += T.social.rowNights;
  startRows(S);
  assert.equal(apart(S, 'birdie', 'colt'), false);
});

test('the car has the same second story with an open or packed case and a spent or unspent call', async () => {
  const { roadTrip } = await import('../rules/company-talk.js');
  const { haul } = await import('../rules/cars.js');
  const choices = [];
  for (const hidden of [false, true]) {
    const S = setup(), vic = seatOf(S, 'vic'), you = seatOf(S, 'you');
    S.day++;
    S.nights = [{ cars: {} }, { cars: { you: 'vic', vic: 'you' } }, { cars: { you: 'vic', vic: 'you' } }];
    S.tonight.cars = S.nights.at(-1).cars;
    vic.packed = hidden ? T.first : 0;
    vic.called = hidden;
    const before = haul(S, 'you'), cash = you.cash;
    const run = roadTrip(S, 'you');
    choices.push(run.next().value.story);
    const reply = run.next({ reply: 'right' }).value;
    assert.equal(reply.reply, 'right');
    assert.equal(vic.trust.you, T.social.storyGood);
    assert.equal(you.keepsakes.vic, 'gloves');
    assert.deepEqual(haul(S, 'you'), before);
    assert.equal(you.cash, cash);
    assert.deepEqual(you.bag, {});
    assert.equal(run.next().done, true);
  }
  assert.deepEqual(choices, [T.social.giftRide, T.social.giftRide]);
});

test('door lines share the public account of a fall and remember the first unused occasion', async () => {
  const { greeting } = await import('../rules/company-talk.js');
  const S = setup();
  note(S, 'all', 'match', { w: 'vic', l: 'you', win: 'you', robbed: true });
  note(S, 'all', 'trouble', { job: 'drop', near: ['you'], victim: 'vic' });
  greeting(S, 'you', 'vic');
  greeting(S, 'you', 'vic');
  assert.deepEqual(page(S, 'you').log.filter((e) => e.k === 'greeting').map((e) => e.key), ['stole', 'hurt']);
  assert.ok(!page(S, 'vic').log.some((e) => e.k === 'greeting'));
});

test('Ox uses the supplied replacement signature when Colt goes, and a departing wrestler writes to you', async () => {
  const { letter } = await import('../story/keepsakes.js');
  const S = setup();
  S.gone = 'colt';
  S.left = 'ox';
  assert.equal(letter(S).signed, 'Vic');
  assert.match(letter(S).prose, /Ox asked me/);
  S.gone = 'ox';
  S.left = 'you';
  assert.equal(letter(S).signed, 'The front desk');
});

test('a new row lets a promised lift lapse without a receipt and both jobs still have a passenger', () => {
  const S = setup();
  assert.ok(shake(S, 'vic', 'ox', ['ride', 'after20'], []));
  assert.ok(ride(S, 'silk', 'colt'));
  assert.ok(ride(S, 'you', 'birdie'));
  seatOf(S, 'vic').trust.ox = T.social.rowAt;
  startRows(S);
  bell(S);
  assert.equal(S.deals[0].fate.vicride, 'lapsed');
  assert.equal(S.deals[0].fate.vicafter20, 'lapsed');
  assert.equal(S.receipts.length, 0);
  assert.notEqual(S.tonight.cars.vic, 'ox');
  assert.ok(S.tonight.cars.vic && S.tonight.cars.ox);
});

test('a saved conversation can be reopened at the boiler and at the recipient’s door', async () => {
  const { Game, newSave, fromCode, toCode } = await import('../solo/game.js');
  const { player, habits, socialPlayer } = await import('../tools/bots.js');
  const g = new Game({ ...newSave('1', 'You'), setup: { aim: 'climber', burden: 'family' } });
  const decide = socialPlayer('social: carry', player(habits[2], {}));
  const seen = new Set();
  while (g.q && seen.size < 2) {
    const { ask, delivery } = g.q;
    const key = delivery ? 'delivery' : ask === 'boiler' ? 'boiler' : null;
    if (key && !seen.has(key)) {
      const code = await toCode(g.save);
      assert.match(code, /^[CR]11\./);
      const copy = new Game(await fromCode(code));
      assert.deepEqual(copy.q, g.q);
      const action = decide(g.q);
      copy.go(action);
      g.answer(action);
      assert.deepEqual(copy.page, g.page);
      seen.add(key);
    } else g.answer(decide(g.q));
  }
  assert.deepEqual([...seen].sort(), ['boiler', 'delivery']);
});

test('a promise heard through a door can be attributed without printing a receipt', () => {
  const S = setup();
  note(S, 'all', 'met', { a: 'vic', b: 'silk' });
  note(S, ['vic', 'silk'], 'deal', { a: 'vic', b: 'silk', give: ['stay'], want: ['light'] });
  overhear(S, 'you', listening(S, 'you'));
  claim(S, 'you', 'colt', { k: 'plan', who: 'vic', v: 'stay', src: 'overheard' });
  assert.equal(S.secret.at(-1).source, true);
  assert.ok(S.secret.some((e) => e.k === 'listen' && e.said.k === 'deal'));
  assert.equal(S.receipts.length, 0);
});
test('a message about trust is told as the sender’s, and never as the runner’s', async () => {
  const { quote } = await import('../story/said.js');
  const e = (by, to, src, who, v) => quote({ by, to, c: { k: 'trust', who, v, src } });
  assert.equal(e('ox', 'you', 'vic', 'you', true), '“Vic says he trusts you.”');
  assert.equal(e('ox', 'you', 'birdie', 'you', false), '“Birdie says she wouldn’t trust you.”');
  assert.equal(e('silk', 'ox', 'you', 'ox', true), '“You said you trust Ox.”');
});
