// Whole tours, played by every sort of player, checking that nothing breaks and nothing's impossible.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, play } from '../tools/bots.js';
import { newGame, act } from '../rules/flow.js';
import { wakeUp } from '../rules/night.js';
import { MOMENTS } from '../rules/moments.js';
import { twoAgendas } from '../rules/state.js';
import { NPCS, SEATS, SHOWS } from '../rules/table.js';

for (const kind of Object.keys(KINDS)) {
  test(`${kind}: forty tours finish, and the numbers stay sensible`, () => {
    for (let seed = 1; seed <= 40; seed++) {
      const S = play(seed, kind, { each: check });
      assert.equal(S.show, SHOWS.length);
      const nights = SEATS.reduce((n, x) => n + S.people[x].nights, 0);
      assert.ok(nights <= SHOWS.length && nights >= SHOWS.length - 2, 'somebody is champion nearly every night: ' + nights);
    }
  });
}
function check(S) {
  for (const x of SEATS) for (const k of ['over', 'office', 'word', 'body', 'burn']) {
    const n = S.people[x][k];
    assert.ok(Number.isInteger(n) && n >= 0 && n <= 100, `${x} ${k} is ${n}`);
  }
  for (const x of SEATS) assert.ok(S.people[x].cash >= 0 && Number.isInteger(S.people[x].cash));
  const ids = S.card.bouts.flatMap((b) => [b.a, b.b]);
  assert.equal(new Set(ids).size, ids.length, 'nobody wrestles twice');
  for (const b of S.card.bouts) assert.ok([b.a, b.b].includes(b.win) && b.win !== b.lose);
}
test('shutting the page halfway through changes nothing', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const a = play(seed, 'climber'), b = play(seed, 'climber', { reload: true });
    assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
  }
});
test('the same acts on the same number give the same tour, so a friend’s phone can check it', () => {
  const S = play(9, 'climber');
  const T = newGame({ seed: 9, burden: 'pills', side: 'face', agenda: twoAgendas(9)[0] });
  for (const a of S.trail) act(T, a);
  delete S.trail;
  assert.deepEqual(JSON.parse(JSON.stringify(T)), JSON.parse(JSON.stringify(S)));
});
test('you can’t act out of turn', () => {
  const S = newGame({ seed: 1 });
  assert.throws(() => act(S, { do: 'bell' }));
  act(S, { do: 'in' });
  S.time = 0;
  assert.throws(() => act(S, { do: 'talk', who: 'vic', k: 'hang' }));
});
test('a champion who can’t wrestle loses the belt', () => {
  const S = newGame({ seed: 4 });
  S.champ = 'you';
  S.people.you.body = 5;
  S.stage = 'doctor';
  act(S, { do: 'out' });
  assert.equal(S.champ, null);
  assert.equal(S.stage, 'missed');
  assert.ok(S.card.bouts.at(-1).vacant);
  act(S, { do: 'ok' });
  assert.ok(NPCS.includes(S.champ) || S.champ === null);
});
test('trying is worth it: somebody going for the belt gets it far more often than somebody who isn’t', () => {
  const share = (k) => Array.from({ length: 60 }, (_, i) => play(i + 1, k)).filter((S) => S.people.you.nights).length / 60;
  const climb = share('climber'), idle = share('idle');
  assert.ok(climb > 0.55 && climb < 0.92, 'climber ' + climb);
  assert.ok(idle < 0.12, 'idle ' + idle);
});
test('what you’re told about sleeping somewhere is what happens', () => {
  let n = 0;
  for (let seed = 1; seed <= 20; seed++) {
    play(seed, 'casual', { each: (S) => {
      if (S.stage !== 'night' || S.night.step !== 'where' || S.people.you.pilled) return;
      for (const k of ['bar', 'motel', 'car']) {
        const T2 = JSON.parse(JSON.stringify(S)), told = wakeUp(S, k);
        T2.people.you.cash = 50;
        act(T2, { do: 'sleep', k });
        assert.deepEqual({ body: T2.people.you.body, burn: T2.people.you.burn }, told);
        n++;
      }
    } });
  }
  assert.ok(n > 100);
});
test('nobody does the same thing to you twice in a tour', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const S = play(seed, 'casual'), l = S.moments || [];
    assert.equal(new Set(l).size, l.length, l.join());
    for (const k of l) assert.ok(MOMENTS[k]);
  }
});
