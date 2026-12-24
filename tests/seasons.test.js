import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../solo/drive.js';
import { page } from '../rules/state.js';
import { T, AIMS } from '../rules/table.js';
import { beats } from '../story/match.js';
import { nearly, lies } from '../story/lastpage.js';
import { truthOf } from '../rules/talk.js';
import { saidOnly } from '../story/said.js';
import { lookOf } from '../story/looks.js';
import { anything } from './helpers.js';

const setup = (i) => ({ you: { aim: AIMS[i % AIMS.length], burden: 'family' } });
test('2,000 seasons of legal button choices finish, with sealed cards, real quotes and all missed calls', () => {
  let declined = 0,
    lied = 0,
    full = 0;
  for (let i = 0; i < 2000; i++) {
    const S = play(i, setup(i), { you: anything(i) }, (q, a, s) => {
      if (q.ask === 'card') assert.ok(!s.log.some((x) => x.event.k === 'match' && x.event.day === s.day));
      if (q.ask === 'show') for (const beat of beats(q.page)) assert.ok(beat.text.split(/\s+/).length <= 16, beat.text);
    });
    assert.equal(S.nights.length, S.day);
    assert.ok(S.day <= T.last && S.end);
    if (S.day === T.last) full++;
    for (const p of S.seats) {
      assert.ok(p.marks.level && p.cash >= 0 && p.over >= 0 && p.over <= T.max && p.word >= 0 && p.word <= T.max);
      for (const n of Object.values(p.body)) assert.ok(n >= 0 && n <= T.start.box);
      if (p.aim === 'company') assert.equal(p.packed, 0);
    }
    for (const [j, n] of S.nights.entries()) {
      if (j && n.tin) assert.notEqual(n.tin, S.nights[j - 1].tin);
      if (j && n.keys) assert.notEqual(n.keys, S.nights[j - 1].keys);
      if (j) for (const x of [n.tin, n.keys]) if (x) assert.ok(n.cars[x]);
      for (const [a, b] of Object.entries(n.cars)) assert.equal(n.cars[b], a);
    }
    for (const e of S.secret) {
      if (e.k === 'phone' && !e.yes) {
        declined++;
        const index = S.secret.filter((x) => x.day === e.day && x.k === 'phone' && !x.yes).indexOf(e);
        const row = nearly(S, e.day)[index].toLowerCase();
        assert.ok(row.includes(e.who) && row.includes(e.mate));
      }
      if (i < 100 && e.k === 'said' && !truthOf(S, e).true) {
        lied++;
        assert.ok(S.log.some((x) => x.event === e.said && x.event.by === e.said.by && x.event.day === e.day));
        assert.ok(lies(S, e.day).some((x) => x.includes(saidOnly(e.said))));
        const pg = page(S, e.said.to);
        assert.ok(pg.log.some((x) => x === e.said));
        assert.equal(lookOf(pg, e.said.by), lookOf({ ...pg, log: pg.log.filter((x) => x.k !== 'claim') }, e.said.by));
      }
    }
  }
  assert.ok(declined > 0 && lied > 0 && full > 0);
});
