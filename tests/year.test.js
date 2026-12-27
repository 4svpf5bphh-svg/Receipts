import test from 'node:test';
import assert from 'node:assert/strict';
import { act, newGame } from '../rules/flow.js';
import { settleBout } from '../rules/result.js';
import { accounts, bestMatch, clinched, notes, offer, order } from '../rules/year.js';
import { SCOUT } from '../rules/table.js';
import { play } from '../tools/bots.js';
import { level, yearText } from '../story/copy.js';
import { verdict } from '../story/year.js';
import { raceSays } from '../story/eve.js';

test('on New Year’s Eve the champion can lose the belt on a count out or disqualification', () => {
  for (const how of ['dq', 'count']) for (const show of [1, 19, 24]) {
    const S = newGame({ seed: 9 });
    S.show = show;
    const b = S.card.bouts.at(-1);
    const r = settleBout(S, b, { winner: b.b, how, stars: 2 });
    assert.equal(S.champ, show === 24 ? b.b : b.a);
    assert.equal(!!r.held, show < 24);
  }
});
test('an early lead can be safe. Midnight wins a tie, then the last of those tied. A visitor can win', () => {
  const S = newGame({ seed: 91 });
  S.show = 18;
  S.people.you.nights = 10;
  S.people.vic.nights = 3;
  assert.match(raceSays(S), /year’s yours/);
  assert.equal(clinched(S, 7), null);
  S.people.vic.nights = 10;
  S.results = [{ title: true, winner: 'you', show: 17 }, { title: true, winner: 'vic', show: 18 }];
  S.champ = 'you';
  assert.equal(order(S)[0], 'you');
  S.champ = 'ox';
  assert.equal(order(S)[0], 'vic');
  S.departed = { apollo: { nights: 11 } };
  assert.equal(order(S)[0], 'apollo');
  assert.match(verdict(S), /three hundred miles/);
});
test('one notebook for the whole year. A fourth tick beats three and a tie goes to you', () => {
  const S = newGame({ seed: 7 });
  const p = S.people.you;
  p.over = SCOUT.over;
  p.nights = 2;
  p.lasting = { neck: 3 };
  S.results = [{ a: 'you', b: 'ox', stars: 5, scout: false, show: 1 }, { a: 'you', b: 'vic', stars: 5, scout: true, show: 4 }];
  assert.equal(bestMatch(S, 'you', true).show, 4);
  assert.deepEqual(notes(S, 'you').tests, [true, true, true, false]);
  assert.equal(offer(S), 'you');
  S.people.vic.over = SCOUT.over;
  assert.equal(offer(S), 'vic');
  delete p.lasting;
  assert.equal(offer(S), 'you');
  S.burden = 'pills';
  assert.equal(offer(S), 'vic');
  S.results.length = 0;
  S.champ = null;
  assert.equal(offer(S), null);
});
test('the offer is a choice, and neither answer changes the year. Each page can be opened again', () => {
  let at;
  for (let seed = 1; seed < 30 && !at; seed++) play(seed, 'climber', { shows: 24, each(S) {
    if (S.stage === 'offer' && S.year.offer === 'you') at = structuredClone(S);
  } });
  assert.ok(at);
  assert.throws(() => act(structuredClone(at), { do: 'ok' }));
  for (const choice of ['sign', 'stay']) {
    let S = structuredClone(at);
    act(S, { do: choice });
    const pages = new Set();
    for (let i = 0; S.stage !== 'end' && i < 100; i++) {
      pages.add(S.stage);
      S = act(JSON.parse(JSON.stringify(S)), { do: 'ok' });
    }
    assert.deepEqual([...pages], ['answer', 'homecoming', 'memories', 'accounts']);
    assert.equal(S.year.choice, choice);
    assert.equal(S.year.winner, at.year.winner);
    assert.equal(level(S), level(at));
    assert.equal(S.stage, 'end');
  }
});
test('the last book only lists what happened', () => {
  const S = newGame({ seed: 7 });
  assert.deepEqual(accounts(S, 'you'), []);
  S.log.push({ k: 'fib', by: 'silk', show: 2 }, { k: 'lied', by: 'vic', to: 'ox', show: 6 });
  S.results.push({ winner: 'you', loser: 'chip', kept: 1, a: 'chip', b: 'you', show: 3 });
  assert.deepEqual(accounts(S, 'you').map(e => e.by), ['silk', 'chip']);
});
test('a finished year can be copied, with all twenty-four nights in it', () => {
  for (const seed of [3, 11, 24]) {
    const S = play(seed, 'climber', { shows: 24 }), text = yearText(S), nights = text.split('\n').filter((l) => /^[1-6]\. /.test(l));
    assert.equal(nights.length, 24);
    assert.equal(nights.filter((l) => !l.endsWith('Missed it.')).length, S.results.filter((r) => [r.a, r.b, r.third].includes('you')).length);
    assert.doesNotMatch(text, /undefined|null|NaN|\{/);
    assert.match(text, new RegExp(`Game number ${S.first}$`));
  }
});

import { pursuit } from '../story/race.js';
import { roadYear } from '../story/car.js';

test('a tie names the leaders, then anyone else still close enough', () => {
  const S = newGame({seed:2});
  S.people.vic.nights = S.people.you.nights = 5;
  S.champ = 'you';
  assert.equal(pursuit(S,1),'You and Vic are level. Only those two can win.');
  S.people.silk.nights = 4;
  assert.equal(pursuit(S,1),'You and Vic are level. Silk can still catch them.');
});
test('the last lift and the confidence kept are remembered by town', () => {
  const t = {x:'vic', miles:200, box:[{who:'you',k:'pills',date:1}]};
  assert.match(roadYear(t), /At Fallow Cross, Vic learnt that the pills in the glove box were yours. Vic never told a soul/);
  t.end = 2;
  t.by = 'you';
  assert.match(roadYear(t), /At Port Calder, you turned on Vic/);
  t.by = 'vic';
  assert.match(roadYear(t), /At Port Calder, Vic turned on you/);
  t.broken = true;
  t.end = 22;
  assert.match(roadYear(t), /Vic broke the promise at Fallow Cross/);
});
