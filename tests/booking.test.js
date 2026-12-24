// Who gets into the ring, and the other thing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SEATS, T } from '../rules/table.js';
import { newTour, others, page } from '../rules/state.js';
import { eligible, rested } from '../rules/jobs.js';
import { smallCourt } from '../rules/court.js';
import { play } from '../solo/drive.js';

const wrestles = (n, id) => n.results.some((r) => [r.w, r.l].includes(id));

test('a job never keeps anybody out of the ring for three shows running', () => {
  let seasons = 0;
  for (let seed = 1; seed <= 150; seed++) {
    const S = play(seed);
    if (S.nights.length < T.last) continue;
    seasons++;
    for (const id of SEATS) {
      const nights = S.nights.map((n) => wrestles(n, id));
      // From show 3, when the match that the Last Run needs can happen.
      assert.ok(nights.slice(T.great - 1).filter(Boolean).length >= T.pair, id + ' in season ' + seed);
      nights.forEach((_, i) => {
        const n = S.nights[i];
        if ([n.tin, n.keys].includes(id) && !wrestles(n, id)) assert.ok(rested(S.nights.slice(0, i), id) < T.pair, id + ' in season ' + seed);
      });
    }
  }
  assert.ok(seasons > 60);
});
test('the tin goes to somebody who wrestled tonight', () => {
  const S = newTour(1);
  S.day = 4;
  S.tonight = { tin: 'vic', keys: 'silk', ref: 'colt', matches: [], cars: {} };
  S.nights = [{ results: [{ w: 'vic', l: 'silk' }, { w: 'colt', l: 'ox' }] }, { results: [{ w: 'you', l: 'birdie' }, { w: 'ox', l: 'presidente' }] }];
  assert.deepEqual(eligible(page(S, 'you'), 'you').sort(), ['birdie', 'ox', 'presidente']);
  assert.ok(!eligible(page(S, 'vic'), 'vic').includes('silk'));
});
test('the other thing comes straight after the fine: everybody writes a name', () => {
  const S = newTour(2);
  S.day = T.court[0];
  S.tonight = { matches: [], cars: {}, home: [] };
  const asked = [], g = smallCourt(S);
  for (let r = g.next(); !r.done; r = g.next(r.value.ask === 'accuse' ? { who: others(r.value.seat)[0] } : null)) if (r.value.seat === 'you') asked.push(r.value.ask);
  assert.deepEqual(asked.slice(-1), ['accuse']);
  assert.equal(asked.length, 2);
  assert.equal(S.slips.vic, 'you');
});
test('labels hang off a picture, and a shelf picture is drawn once', () => {
  const css = readFileSync('screens/steps.css', 'utf8');
  assert.match(css, /\.shelf \.item\{[^}]*no-repeat/);
  assert.match(css, /\n\.tag\{[^}]*nowrap/);
  assert.doesNotMatch(readFileSync('screens/notes.js', 'utf8'), /The notice board/);
});
