// Whole tours, played by every sort of player, checking that nothing breaks and nothing's impossible.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { KINDS, play } from '../tools/bots.js';
import { newGame, act } from '../rules/flow.js';
import { book, tagNight } from '../rules/booker.js';
import { news } from '../story/after.js';
import { billOffers, dueNow } from '../rules/debts.js';
import { wakeUp } from '../rules/night.js';
import { pleas } from '../rules/court.js';
import { road } from '../rules/later.js';
import { SCENES } from '../rules/scenes.js';
import { LATER } from '../rules/back.js';
import { aims, closest, rest, turnNow } from '../rules/tours.js';
import { MOMENTS } from '../rules/moments.js';
import { twoAgendas } from '../rules/state.js';
import { JULY, scores, seats, npcs, SHOWS, T } from '../rules/table.js';

for (const kind of Object.keys(KINDS)) {
  test(`${kind}: forty years, as far as they go, finish, and the numbers stay sensible`, () => {
    for (let seed = 1; seed <= 40; seed++) {
      const held = {};
      const S = play(seed, kind, { each(q) {
        check(q);
        if (q.stage === 'after' && q.champ) held[q.champ] = (held[q.champ] || 0) + 1;
      }, shows: SHOWS.length });
      assert.equal(S.show, SHOWS.length);
      // A visitor leaves with every night still on the board.
      const table = scores(S);
      for (const id of new Set([...Object.keys(held), ...Object.keys(table)]))
        assert.equal(table[id].nights, held[id] || 0, id);
      const nights = Object.values(table).reduce((n, p) => n + p.nights, 0);
      assert.ok(nights <= SHOWS.length && nights >= SHOWS.length - 3, 'somebody is champion nearly every night: ' + nights);
    }
  });
}
function check(S) {
  const SEATS = seats(S);
  for (const x of SEATS) for (const k of ['over', 'office', 'word', 'body', 'burn']) {
    const n = S.people[x][k];
    assert.ok(Number.isInteger(n) && n >= 0 && n <= 100, `${x} ${k} is ${n}`);
  }
  for (const x of SEATS) assert.ok(S.people[x].cash >= 0 && Number.isInteger(S.people[x].cash));
  if (!S.card) return;
  const ids = S.card.bouts.flatMap((b) => b.third ? [b.a, b.b, b.third] : [b.a, b.b]);
  assert.equal(new Set(ids).size, ids.length, 'nobody wrestles twice');
  for (const b of S.card.bouts) assert.ok([b.a, b.b].includes(b.win) && b.win !== b.lose);
}
test('shutting the page halfway through changes nothing', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const a = play(seed, 'climber', { shows: SHOWS.length }), b = play(seed, 'climber', { reload: true, shows: SHOWS.length });
    assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
  }
});
test('the same acts on the same number give the same tour, so a friend’s phone can check it', () => {
  const S = play(9, 'climber', { shows: SHOWS.length });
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
  assert.ok(npcs(S).includes(S.champ) || S.champ === null);
});
test('trying is worth it: somebody going for the belt gets it far more often than somebody who isn’t', () => {
  const starts = 1200;
  const share = k => Array.from({ length: starts }, (_, i) => play(i + 1, k)).filter(S => S.people.you.nights).length / starts;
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
// The faults that a playtest found, on 26 December. None of them gets to come back.
const until = (seed, stage, ready = () => true, kind = 'casual') => {
  let got;
  play(seed, kind, { shows: SHOWS.length, each: (S) => { if (!got && S.stage === stage && !S.said && ready(S)) got = structuredClone(S); } });
  return got;
};
test('missing a show costs you one show', () => {
  for (const [stage, before] of [['doctor', (S) => { S.stage = 'doctor'; act(S, { do: 'out' }); }], ['missed', (S) => { S.people.you.out = 1; S.stage = 'missed'; }]]) {
    const S = until(3, 'town', (q) => q.show === 2);
    before(S);
    assert.equal(S.stage, 'missed', stage);
    act(S, { do: 'ok' });
    for (let i = 0; S.show === 2 && i < 20; i++) act(S, S.stage === 'court' && S.court.step !== 'done' ? { do: 'plead', k: pleas(S)[0] } : S.stage === 'bill' && !S.said ? { do: 'pay', k: billOffers(S, dueNow(S), 'you').find((o) => !o.off).k } : S.stage === 'night' ? (S.night.step === 'where' ? { do: 'sleep', k: 'car' } : S.night.step === 'ride' ? { do: 'ride', who: 'alone' } : { do: 'scene', i: SCENES[S.night.scene].choices.findIndex((c) => !road(S, c)) }) : { do: 'ok' });
    assert.equal(S.show, 3);
    assert.ok(S.log.some((e) => e.k === 'cell' && e.show === 2) || S.eve.to !== 'missed', 'back at the next show');
  }
});
test('you can’t buy anything with money that you haven’t got', () => {
  const S = until(5, 'night', (q) => q.night.step === 'scene');
  S.night.scene = 'breakdown';
  S.people.you.cash = 0;
  assert.throws(() => act(structuredClone(S), { do: 'scene', i: 1 }));
  act(S, { do: 'scene', i: 0 });
  assert.equal(S.stage, 'eve');
});
test('two people never promise each other to lose', () => {
  for (let seed = 1; seed <= 40; seed++) play(seed, 'random', { shows: SHOWS.length, each: (S) => {
    for (const p of S.promises.filter((q) => q.show === S.show && q.k === 'lie')) assert.ok(!S.promises.some((q) => q.show === S.show && q.k !== 'clean' && q.by === p.to && q.to === p.by));
  } });
});
test('a champion who promises you a shot, and keeps the belt, gives you it', () => {
  let n = 0;
  for (let seed = 1; seed <= 200; seed++) {
    let sworn = null;
    play(seed, 'casual', { shows: SHOWS.length, each: (S) => {
      const by = S.people.you.marks.said;
      if (S.stage === 'back' && by) sworn = { by, show: S.show };
      if (S.stage === 'town' && sworn?.show === S.show - 1) {
        if (S.champ === sworn.by && S.results.at(-1).show === S.show - 1) {
          if (S.show === JULY.qualifier && S.card.summer?.promise === 'you') {
            assert.equal(by, sworn.by, 'the promise carries over to Halloway');
            assert.ok(!S.card.bouts.some(b => b.qualifier), 'the promise replaces the qualifier');
            sworn.show = S.show;
            return;
          }
          assert.ok((S.card.bouts.at(-1).title || tagNight(S.show)) && [S.card.bouts.at(-1).a, S.card.bouts.at(-1).b].includes('you'));
          n++;
        }
        sworn = null;
      }
    } });
  }
  assert.ok(n > 3, 'it came up ' + n + ' times');
});
test('only the main event is in the cage', () => {
  const S = [1, 2, 3, 4, 5, 6].map((n) => until(n, 'match', (q) => q.show === 6 && !q.match.title && q.match.phase === 'one', 'idle')).find(Boolean);
  assert.ok(S.card.cage);
  let out = 0;
  for (let i = 0; i < 200; i++) {
    const c = structuredClone(S);
    c.rng = i * 7919;
    c.card.ref = 'norris';
    act(c, { do: 'round', k: 'trick' });
    out += c.match.res?.how === 'dq';
  }
  assert.ok(out > 0);
});
test('the microphone’s yours once a night, and the booker only wants one errand', () => {
  const S = until(4, 'back', (q) => q.time === 3);
  act(S, { do: 'mic', k: 'sell' });
  act(S, { do: 'ok' });
  assert.throws(() => act(structuredClone(S), { do: 'mic', k: 'sell' }));
  act(S, { do: 'booker', k: 'errand' });
  act(S, { do: 'ok' });
  assert.throws(() => act(S, { do: 'booker', k: 'errand' }));
});
test('what you did comes back', () => {
  const seen = {};
  for (let seed = 1; seed <= 140; seed++) for (const kind of ['casual', 'random']) for (const k of play(seed, kind, { shows: SHOWS.length }).seen) seen[k] = (seen[k] || 0) + 1;
  for (const k of Object.keys(LATER)) assert.ok(seen[k], k + ' never turns up');
});
test('nobody does the same thing to you twice in a tour', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const S = play(seed, 'casual'), l = S.moments || [];
    assert.equal(new Set(l).size, l.length, l.join());
    for (const k of l) assert.ok(MOMENTS[k]);
  }
});
test('spring starts with what you ended winter with, apart from what heals', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const S = play(seed, 'casual'), was = structuredClone(S), p = S.people.you;
    act(S, { do: 'on' });
    assert.equal(S.stage, 'home');
    assert.equal(S.champ, was.champ);
    if (S.burden === 'ex') assert.equal(p.items.card, 1, 'the solicitor’s card');
    if (S.burden === 'ex') was.people.you.items.card = 1;
    for (const k of ['cash', 'nights', 'moves', 'items']) assert.deepEqual(p[k], was.people.you[k], k);
    assert.deepEqual([S.money, S.favours, S.receipts], [was.money, was.favours, was.receipts]);
    for (const [k, [to]] of Object.entries(T.fade)) assert.ok(Math.abs(p[k] - to) <= Math.abs(was.people.you[k] - to), k + ' drifts back');
    assert.ok(S.people.matron && !was.people.matron);
    act(S, { do: 'rest', k: 'docks' });
    assert.equal(p.cash, was.people.you.cash + 45);
    assert.deepEqual(p.agenda, was.people.you.agenda);
    act(S, { do: 'ok' });
    assert.equal(S.card.bouts.length, 5);
  }
});
test('everything that’s new works for whoever’s in the seat, person or not', () => {
  for (const id of ['colt', 'silk', 'matron', 'you']) {
    const S = play(3, 'casual', { shows: 7 }), was = structuredClone(S.people[id]), x = closest(S, id);
    rest(S, id, 'school');
    assert.ok(S.people[id].moves.includes('hook'));
    assert.equal(aims(S, id).length, 2);
    S.people[id].turning = x;
    turnNow(S, id);
    assert.notEqual(S.people[id].side, was.side);
    assert.ok(S.receipts.some((r) => r.by === x && r.on === id));
  }
});
test('a belt that’s vacant is only vacant until somebody wins it, and a champion’s word outlives a bad back', () => {
  let shots = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const S = play(seed, 'casual', { shows: 2, each: (q) => { if (q.stage === 'town') assert.ok(!news(q).some((t) => /vacant/.test(t)) || q.card.bouts.at(-1).vacant, 'seed ' + seed); } });
    const old = S.champ;
    if (!old || old === 'you' || S.people.you.out) continue;
    // They promised you a shot, and then they couldn't get their boots on.
    S.people.you.marks.said = old;
    S.people[old].body = 5;
    S.lost = { who: old, show: S.show };
    S.champ = null;
    S.card = null;
    book(S);
    const top = S.card.bouts.at(-1);
    assert.ok(top.vacant && [top.a, top.b].includes('you'));
    shots++;
  }
  assert.ok(shots > 10);
});
// Friends will sit in these seats one day. Every one of these is a place that would have to change first, so there can be fewer, and never more.
test('the rules don’t lean on there being one player any more than they did', () => {
  const most = { 'agendas.js': 1, 'approach.js': 0, 'backstage.js': 46, 'booker.js': 5, 'court.js': 33, 'endings.js': 6, 'flow.js': 0, 'match.js': 15, 'night.js': 34, 'result.js': 1, 'scenes.js': 0, 'spring.js': 1, 'state.js': 8, 'table.js': 2, 'talk.js': 85, 'tours.js': 0 };
  for (const f of readdirSync('rules')) {
    const n = (readFileSync('rules/' + f, 'utf8').match(/'you'/g) || []).length;
    assert.ok(n <= (most[f] || 0), `rules/${f} says 'you' ${n} times, and it’s allowed ${most[f] || 0}. Take a seat’s id instead.`);
  }
});
