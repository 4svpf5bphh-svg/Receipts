import assert from 'node:assert/strict';
import test from 'node:test';
import { begin } from '../mates/tour.js';
import { bookCard, rankLine } from '../mates/booker.js';
import { repairCard } from '../mates/repair.js';
import { DEFAULT_PLAN, runMatch } from '../mates/match.js';
import { boutOf, boutSeats, hexRoll, rngOf } from '../mates/table.js';
import { ownPages, coverBeats } from '../story/mates/replay.js';
import { firstFall, threePage } from '../story/mates/three.js';

const start = (count = 4) => begin({ seed: hexRoll('triple-test'), rules: 2, players: Array.from({ length: count }, () => ({})) });

test('shows four and six book three, replace withdrawals and can fill a vacant belt', () => {
  for (const size of [2, 3, 4]) for (const show of [4, 6]) for (const champ of [null, 'vic', 'p1']) {
    const S = start(size);
    S.show = show;
    S.champ = champ;
    for (const id of S.humans) S.people[id].shots = id === 'p2' ? 0 : 1;
    S.line = rankLine(S, rngOf('line'));
    S.card = bookCard(S, rngOf('card'));
    const title = S.card.bouts.find(b => b.title);
    const ids = boutSeats(title);
    assert.equal(new Set(ids).size, 3);
    if (champ) assert.equal(ids[0], champ);
    assert.equal(S.card.cage, show === 6);
    assert.ok(ids.includes('p2'));
    for (const id of ids) assert.equal(boutOf(S, id), title);
    S.people[title.b].out = 1;
    repairCard(S, rngOf('repair'));
    const replacement = S.card.bouts.find(b => b.title);
    assert.equal(boutSeats(replacement).length, 3);
    assert.ok(!boutSeats(replacement).includes(title.b));
    assert.ok(boutSeats(replacement).includes(title.c));
  }
});

test('each set of three-way finishes pays one night and exposes the same pages before the count', () => {
  for (const show of [4, 6]) for (const win of ['p1', 'vic']) {
    const bout = { a: win, b: 'p2', c: 'p3', win, lose: 'p2', title: true, pos: 4 };
    for (const b of ['booked', 'kick']) for (const c of ['booked', 'kick']) {
      for (const finish of ['booked', 'lie/p2', 'lie/p3']) {
        for (let roll = 0; roll < 16; roll++) {
          const S = start();
          S.show = show;
          S.champ = win;
          const plans = Object.fromEntries([[win, finish], ['p2', b], ['p3', c]].map(([id, choice]) =>
            [id, { ...DEFAULT_PLAN, finish: choice }]));
          const result = runMatch(S, bout, plans, rngOf('finish', roll));
          assert.equal(S.champ, result.winner);
          assert.equal(Object.values(S.people).reduce((n, p) => n + p.nights, 0), 1);
          assert.equal(S.people[result.winner].nights, 1);
          assert.equal(S.people.p2.burn, 39);
          assert.equal(S.people.p3.burn, 39);
          if (finish === 'booked' && b === 'booked' && c === 'booked') assert.equal(result.winner, win);
          assert.deepEqual(ownPages(result).map(page => page.kind), ['opening', 'middle', 'turn', 'cover', 'cover-final', 'result'],
            'nobody finds out about a kick-out, or a dive, before the count');
          assert.deepEqual(coverBeats('cover-final', result), { stopsAtTwo: false, beats: 3 });
        }
      }
    }
  }
});

test('the words say who has got whom, and who wins, before the count of three', () => {
  const ids = ['p1', 'p2', 'p3'];
  const names = { p1: 'Ash', p2: 'Bo', p3: 'Cy' };
  const roster = Object.fromEntries(ids.map(id => [id, { human: true, name: names[id], face: 1 }]));
  const bout = { a: 'p1', b: 'p2', c: 'p3', win: 'p1', lose: 'p2', injuries: [] };
  const kick = by => ({ k: 'kick', by });
  for (const seat of [...ids, 'p4']) for (const shelf of [0, 1]) for (const show of [4, 6]) for (const stars of [2.5, 3, 3.5, 4]) {
    const v = { seat, shelf, roster, length: 6, show, last: { show, date: 'Sat 4 Feb' } };
    const called = id => id === seat ? 'you' : names[id];
    const says = (text, id) => new RegExp(`\\b${called(id)}\\b`, 'i').test(text);
    for (const [winner, loser, events] of [['p1', 'p2', []], ['p1', 'p3', []], ['p2', 'p1', [kick('p2')]], ['p3', 'p1', [kick('p2'), kick('p3')]]]) {
      const r = { ...bout, stars, winner, loser, events };
      for (const kind of ['title', 'middle', 'turn']) for (const id of ids) assert.ok(says(threePage(v, r, kind).lines.join(' '), id), `${kind} leaves ${id} out`);
      const fall = firstFall(v, r);
      const first = threePage(v, r, 'cover');
      assert.deepEqual(fall, firstFall({ ...v, seat: 'p1' }, r), 'everybody saw the same thing');
      for (const id of [fall.P, fall.Q].flat()) assert.ok(says(first.title, id) && says(first.lead, id));
      if (events.length) assert.deepEqual(fall.Q, events.map(e => e.by), 'you can only get up if you were down');
      else assert.ok(says(first.after, fall.K) && !says(first.lead, fall.K));
      const last = threePage(v, r, 'cover-final');
      assert.match(last.title, new RegExp(`^${called(winner)} covers? ${called(loser)}$`, 'i'));
      for (const id of ids) assert.ok(says(last.lead, id));
      for (const text of [first.title, first.lead, first.after, last.title, last.lead]) {
        assert.doesNotMatch(text, /[{}]|undefined|(^|[.!?] )you\b|[a-z,] You\b|\b[Yy]ou (is|has|goes|lands|covers|puts)\b/);
      }
    }
  }
});
