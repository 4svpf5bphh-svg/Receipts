import test from 'node:test';
import assert from 'node:assert/strict';
import { billed, carBooking, facingMate, seatWord, trouble, waitingThere } from '../story/eve.js';

function eve() {
  return {
    show: 8, eve: { mate: 'birdie' }, champ: 'vic',
    card: { bouts: [{ a: 'you', b: 'birdie', win: 'birdie' }] },
    people: { you: { cash: 45, marks: {} }, birdie: {}, vic: {} },
    like: { you: { you: 0 }, birdie: { you: 0 }, vic: { you: 0 } },
    log: [], results: [], receipts: [], bills: [], money: [], favours: [], vows: []
  };
}
test('the wrestler in the car gives the date, the stakes and the booking', () => {
  const S = eve(), b = S.card.bouts[0];
  assert.equal(carBooking(S)[0], '“It’s you and me on Saturday,” says Birdie.');
  assert.match(billed(S), /You’re booked to lose/);
  for (const [values, champ, expected] of [
    [{ title: true }, 'birdie', /For the belt\. You’re booked to lose/],
    [{ title: true, vacant: true }, null, /The belt’s vacant\. You’re booked to lose/],
    [{ title: true, win: 'you' }, 'you', /Your belt’s on the line\. You’re booked to keep it/],
    [{ title: true, win: 'birdie' }, 'you', /Your belt’s on the line\. You’re booked to lose it/],
    [{ title: true, third: 'vic' }, 'birdie', /me and Vic.*For the belt/],
    [{ title: false, third: 'vic' }, 'birdie', /me and Vic.*Winner gets the champion at Halloway/]
  ]) {
    Object.assign(b, { title: false, vacant: false, third: null, win: 'birdie' }, values);
    S.champ = champ;
    assert.match(billed(S), expected);
  }
  S.eve.mate = 'vic';
  assert.equal(facingMate(S), 'vic');
  assert.match(billed(S), /me and Birdie.*says Vic/);
  delete b.third;
  assert.equal(carBooking(S), null);
  assert.match(billed(S), /^You’ve got Birdie/);
  S.eve.mate = 'birdie';
  S.results.push({ show: 7, a: 'you', b: 'birdie', winner: 'birdie' });
  assert.match(billed(S), /me again on Saturday/);
  S.log.push({ k: 'ride', who: 'birdie', show: 6 });
  assert.match(billed(S), /me again on Saturday 17 March/);
  S.card.mine = 'quit';
  assert.match(billed(S), /An I Quit match/);
});

test('the five common conversations read naturally beside the wrestler', () => {
  const S = eve();
  assert.equal(trouble(S), '');
  S.like.birdie.you = 3;
  S.like.vic.you = 4;
  assert.equal(trouble(S), '“One of us has got to lie down,” she says. Nobody says anything for a mile.');
  S.like.vic.you = 0;
  assert.equal(trouble(S), 'She’s the best friend that you’ve got here. She’s brought sandwiches for both of you.');
  S.like.birdie.you = -2;
  assert.equal(trouble(S), 'She can’t stand you. It’s been a quiet drive.');
  S.like.birdie.you = 0;
  const past = { show: 7, a: 'you', b: 'birdie', winner: 'you' };
  S.results.push(past);
  assert.equal(trouble(S), '“You won the last one,” she says. She’s still looking at the road.');
  past.winner = 'birdie';
  assert.equal(trouble(S), '“I won the last one,” she says. You hadn’t forgotten.');
  S.log.push({ show: 6, k: 'ride', who: 'birdie' });
  assert.equal(trouble(S), 'She won the last one.');
  S.eve.mate = 'vic';
  assert.equal(trouble(S), 'She won the last one.');
});

test('the road copy covers receipts, court, favours, money and a real fight without giving the plan away', () => {
  const S = eve();
  for (const why of ['count', 'quit', 'lie', 'shoot', 'dq', 'hurt', 'buried', 'favour', 'told', 'turn', 'court', 'road', 'money', 'tale', 'tales', 'royal', 'walk', 'unknown']) {
    S.receipts = [{ by: 'birdie', on: 'you', why }];
    assert.ok(trouble(S));
    assert.doesNotMatch(trouble(S), /[{}]|undefined|asked for it to be done/);
  }
  S.receipts[0] = { by: 'birdie', on: 'you', why: 'lie', n: 25 };
  assert.match(trouble(S), /her \$25/);
  S.receipts[0] = { by: 'you', on: 'birdie' };
  assert.match(trouble(S), /her name/);
  for (const [c, expected] of [
    [{ who: 'birdie', said: 'against' }, /heard everything/],
    [{ who: 'birdie', said: 'for' }, /stuck up for her/],
    [{ who: 'you', by: 'birdie' }, /took you to court/]
  ]) {
    S.log = [{ k: 'court', show: 7, ...c }];
    assert.match(trouble(S), expected);
  }
  S.log = S.receipts = [];
  S.money = [{ from: 'you', to: 'birdie', n: 22 }];
  assert.match(trouble(S), /owe her \$22/);
  S.money = [{ from: 'birdie', to: 'you', n: 22 }];
  assert.match(trouble(S), /She owes you \$22/);
  S.money = [];
  S.favours = [{ from: 'you', to: 'birdie' }];
  assert.match(trouble(S), /owe her a favour/);
  S.favours = [{ from: 'birdie', to: 'you' }];
  assert.match(trouble(S), /She owes you one/);
  S.favours = [];
  S.results = [{ show: 7, a: 'you', b: 'birdie', winner: 'birdie', shooter: 'you', how: 'shoot' }];
  assert.match(trouble(S), /a real fight/);
  S.results[0].late = true;
  assert.match(trouble(S), /late getting a shoulder up/);
  S.results[0] = { show: 7, a: 'you', b: 'vic', third: 'birdie', winner: 'birdie', loser: 'vic' };
  assert.equal(trouble(S), 'Birdie pinned Vic at Kettle Point.');
});
test('a word from the passenger stays vague and is only printed once', () => {
  const S = eve();
  S.eve.mate = 'vic';
  S.asks = { who: 'vic', k: 'warning' };
  assert.equal(seatWord(S), '“I’ll want a word before the bell,” says Vic.');
  assert.deepEqual(waitingThere(S), [seatWord(S)]);
  S.vows.push({ by: 'vic', on: 'you', show: 8 });
  assert.deepEqual(waitingThere(S), [seatWord(S)]);
  S.asks = null;
  assert.deepEqual(waitingThere(S), ['“I’ll want a word before the bell,” says Vic.']);
  S.eve.mate = S.vows[0].by = 'birdie';
  S.tip = { by: 'vic', who: 'birdie', shoot: true };
  assert.deepEqual(waitingThere(S), ['“I’ll want a word before the bell,” says Birdie.']);
  S.vows = [];
  S.tip = { by: 'birdie', who: 'vic', shoot: true };
  assert.deepEqual(waitingThere(S), []);
});

test('a second Saturday with the same passenger uses the date even if the earlier booking fell through', () => {
  const S = eve();
  S.log.push({ show: 2, k: 'ride', who: 'birdie' });
  S.asks = { who: 'birdie', k: 'warning' };
  assert.match(billed(S), /on Saturday 17 March/);
  assert.equal(seatWord(S), '“I’ll want a word before the bell on Saturday 17 March,” says Birdie.');
  S.like.birdie.you = 4;
  assert.equal(trouble(S), 'She’s the best friend that you’ve got here.');
});
