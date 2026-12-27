import test from 'node:test';
import assert from 'node:assert/strict';
import { act, newGame } from '../rules/flow.js';
import { book } from '../rules/booker.js';
import { HALL, SHOWS } from '../rules/table.js';
import { bias, reception, welcome } from '../rules/halls.js';
import { local, reception as report } from '../story/halls.js';
import { posterNotes } from '../story/poster.js';

test('the Board gives all six stops and a change of side changes the opening noise', () => {
  for (const [i, s] of SHOWS.slice(0, 6).entries()) {
    const S = newGame({ seed: 4 });
    S.show = i + 1;
    book(S);
    const side = ['calder','fork'].includes(s.town) ? 'heel' : ['lakes','kettle'].includes(s.town) ? 'face' : null;
    const meters = ['face','heel'].map(side => {
      const q = structuredClone(S);
      q.people.you.side = side;
      q.stage = 'back';
      act(q, { do: 'bell' });
      return q.match.meter;
    });
    assert.equal(Math.round(meters[0] - meters[1]), side ? (side === 'face' ? 2 : -2) * HALL.noise : 0);
    if (side) {
      assert.ok(bias(s.town,side) > 0);
      assert.ok(posterNotes(S).tags.some(([t]) => t === local(S,s.town)));
    } else assert.match(local(S,s.town), /last time/);
  }
});

test('only a babyface against the house can win it over, only a heel can empty it', () => {
  for (const side of ['heel','face']) for (const show of [1,2,3,4,5,6]) for (const stars of [2.5,3,4]) {
    const S = newGame({ seed: 3, side });
    S.show = show;
    const r = { show, a: 'you', b: 'vic', stars };
    reception(S,'you',r);
    const h = r.hall.you;
    assert.equal(h.cheer, side === 'face' && [2,4].includes(show) && stars === 4);
    assert.equal(h.walk, side === 'heel' && [3,5].includes(show) && stars === 2.5);
    assert.equal(Math.sign(h.over), h.cheer ? 1 : h.walk ? -1 : 0);
    assert.equal(Math.abs(h.burn), HALL.rest);
    const lines = report(r);
    S.people.you.side = side === 'face' ? 'heel' : 'face';
    assert.deepEqual(report(JSON.parse(JSON.stringify(r))), lines);
    assert.ok(lines.length && lines.every(t => !/undefined|NaN/.test(t)));
  }
});

test('Fallow Cross and Halloway remember the last visit. Each street encounter happens once', () => {
  const streets = new Set();
  for (const [i,s] of SHOWS.slice(0,6).entries()) {
    const S = newGame({seed:4});
    S.show = i + 1;
    const r = { show:S.show, a:'you', b:'vic', stars:4 };
    reception(S,'you',r);
    streets.add(report(r).at(-1));
    S.results.push(r);
    S.show = SHOWS.findIndex((q,j) => j >= 6 && q.town === s.town) + 1;
    const next = { stars:3 };
    reception(S,'you',next);
    assert.deepEqual(report(next),[]);
    if (!HALL.side[s.town]) {
      assert.ok(welcome(S,'you') > 0);
      r.stars = 1;
      assert.ok(welcome(S,'you') < 0);
      assert.match(local(S,s.town), /quiet/);
    }
  }
  assert.equal(streets.size,6);
  assert.deepEqual(report({}),[]);
});
