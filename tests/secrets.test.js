// Nobody can see what they couldn't know, and nothing says whether something was done on purpose.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { page } from '../rules/state.js';
import { Table } from '../table/table.js';
import { brain } from '../seats/brain.js';
import { standin } from '../seats/standin.js';
import { wild } from './helpers.js';

// Whatever is only between somebody and their case.
const PRIVATE = { signed: true, owed: 7, night: 9, first: 9, aim: 'draw', pick: null, burden: 'drink', cash: 999, arrears: 77, slate: 55, tinDebt: 33, office: 9, robs: 5, clean: 5, gave: 50, mood: 1, great: true, lentOn: 3, sued: true, called: true, favour: { kind: 'long' } };
test('nothing private about anybody gets on to anybody else’s page', () => {
  const people = ['you', 'vic', 'birdie'],
    t = new Table({ seed: 'private', people, brain: wild(), standin: wild('s') });
  let looked = 0;
  for (let n = 0; !t.over && n < 4000; n++) {
    const id = t.waiting()[0],
      [q] = t.questions(id);
    if (n % 15 === 0) for (const p of t.S.seats) {
      const others = t.S.cast.filter((x) => x !== p.id),
        before = others.map((x) => JSON.stringify(page(t.S, x))),
        kept = structuredClone(p);
      Object.assign(p, PRIVATE, { packed: p.packed ? 0 : t.S.day, body: { neck: 3 }, bag: { razor: true }, trust: Object.fromEntries(Object.keys(p.trust).map((k) => [k, 9])) });
      others.forEach((x, i) => assert.equal(JSON.stringify(page(t.S, x)), before[i], x + ' can see something about ' + p.id + ' on day ' + t.S.day));
      for (const k of Object.keys(p)) delete p[k];
      Object.assign(p, kept);
      looked++;
    }
    t.answer(id, q.id, wild('p' + n)(t.page(id), q));
  }
  assert.ok(looked > 60);
});
test('what everybody sees never says that something was meant, or who did it', () => {
  for (let i = 0; i < 12; i++) {
    const { S } = new Table({ seed: 'meant' + i, brain, standin });
    for (const { event } of S.log) for (const k of ['culprit', 'meant', 'onPurpose', 'why_']) assert.ok(!(k in event), event.k + ' gives away ' + k);
    for (const n of S.nights) assert.doesNotMatch(JSON.stringify(n), /"(culprit|meant)":/, 'night ' + n.day);
  }
});
test('the count of the tin is only known to whoever has it', () => {
  const { S } = new Table({ seed: 'tin', people: ['you'], brain, standin });
  S.has.tin = 'vic';
  assert.equal(page(S, 'you').tin, undefined);
  assert.equal(page(S, 'vic').tin, S.tin);
});
