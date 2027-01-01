// An aim lasts from January to June, or from July to New Year. A year that was saved under the old rules mustn't get harder.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { act } from '../rules/flow.js';
import { got } from '../rules/agendas.js';
import { mend } from '../rules/mend.js';
import { firstOf, npcs, seats, tourOf } from '../rules/table.js';
import { known } from '../rules/stir.js';
import { aim, soFar } from '../story/start.js';

const copy = (S) => JSON.parse(JSON.stringify(S));
// What the same year would have looked like, saved before an aim lasted for two tours.
function old(S) {
  const q = copy(S);
  delete q.dealt;
  for (const id of seats(q)) {
    delete q.people[id].half;
    const { k, who } = q.people[id].agenda;
    q.people[id].agenda = { k, ...(who ? { who } : {}), ...(k === 'stars' || k === 'money' ? { n: k === 'stars' ? 3 : 90 } : {}) };
  }
  if (q.aims) q.aims = q.aims.map(({ k, who }) => ({ k, ...(who ? { who } : {}) }));
  return q;
}
test('everybody’s aim lasts for two tours, and nobody gets a new one in between', () => {
  for (let seed = 1; seed <= 12; seed++) {
    let kept = null, tour = 0;
    const offers = new Set();
    const S = play(seed, seed % 2 ? 'climber' : 'random', { shows: 24, each(q) {
      if (q.stage === 'aim' && q.aims) offers.add(q.show);
      if (q.stage !== 'town') return;
      const now = Object.fromEntries(seats(q).map((id) => [id, JSON.stringify(q.people[id].agenda)]));
      if (kept && tourOf(q.show) !== tour && tourOf(q.show) !== 3) for (const id in kept) if (now[id]) assert.equal(now[id], kept[id], id);
      if (kept && tourOf(q.show) !== tour && tourOf(q.show) === 3) for (const id in kept) assert.notEqual(now[id], kept[id], id);
      for (const id of npcs(q)) assert.equal(q.people[id].agenda.from, tourOf(q.show) > 2 ? 13 : id === 'matron' ? 7 : 1);
      kept = now;
      tour = tourOf(q.show);
    } });
    assert.deepEqual([...offers], [13]);
    assert.deepEqual(Object.keys(S.goals), ['1', '3']);
  }
});
test('nights and matches count from the start of the half, and winter’s are over by July', () => {
  const S = play(5, 'climber', { shows: 12 });
  S.people.you.agenda = { k: 'hold', n: 3, from: 1 };
  Object.assign(S.people.you, { nights: 3, before: 3 });
  assert.ok(got(S, 'you'));
  assert.match(soFar(S), /done/);
  S.people.you.before = S.people.you.half = 3;
  S.people.you.agenda.from = 13;
  S.show = 13;
  assert.ok(!got(S, 'you'));
  assert.equal(soFar(S), 'None of the three so far.');
  S.show = 19;
  S.people.you.nights = 6;
  S.people.you.before = 5;
  assert.ok(got(S, 'you'));
});
test('what you’ve been told about an aim is true until it changes', () => {
  let S;
  play(3, 'casual', { shows: 7, each: (q) => { if (q.show === 7 && q.stage === 'back' && !S) S = copy(q); } });
  S.people.rev.agenda = { k: 'stop', who: 'silk', from: 1 };
  S.people.rev.out = 0;
  S.known = [{ to: 'you', by: 'rev', on: 'silk', k: 'aim', show: 4 }];
  assert.ok(known(S, 'you', 'silk'));
  S.people.rev.agenda.from = 7;
  assert.ok(!known(S, 'you', 'silk'));
});
test('saved part way through any tour, the aim runs on with its old number and never gets harder', () => {
  const show = (at, stage) => {
    let S;
    play(4, 'climber', { shows: 24, each: (q) => { if (!S && q.show === at && q.stage === stage && !q.said) S = copy(q); } });
    return S;
  };
  for (const at of [3, 9, 15, 21]) {
    const was = old(show(at, 'back')), S = mend(copy(was)), end = at < 13 ? 12 : 24;
    for (const id of seats(S)) {
      assert.equal(S.people[id].agenda.from, firstOf(at));
      assert.equal(S.people[id].agenda.n, was.people[id].agenda.n);
    }
    let same = true;
    const done = play(4, 'climber', { resume: S, shows: end, each: (q) => { if (q.stage === 'town' && q.people.you.agenda.k !== was.people.you.agenda.k) same = false; } });
    assert.ok(same);
    assert.ok(done.goals[end / 6 - 1].aim.from === firstOf(at));
  }
  // The page between two tours, with two on offer.
  for (const at of [7, 13, 19]) {
    let S = show(at, 'home');
    S = mend(old(S));
    act(S, { do: 'rest', k: 'docks' });
    assert.equal(S.aims.length, 2);
    act(S, { do: 'keep', i: 0 });
    assert.equal(S.people.you.agenda.from, at);
  }
  const S = mend({ ...old(show(6, 'end')), goals: { 0: { aim: { k: 'steal' }, got: false } } });
  assert.equal(S.goals[0], undefined);
});
test('nobody has two chances to pick, or none', () => {
  const S = play(2, 'casual', { shows: 6 });
  act(S, { do: 'on' });
  act(S, { do: 'rest', k: 'docks' });
  assert.equal(S.aims, null);
  assert.throws(() => act(S, { do: 'keep', i: 0 }));
  act(S, { do: 'ok' });
  assert.equal(S.show, 7);
  assert.ok(aim(S.people.you.agenda)[1]);
});
