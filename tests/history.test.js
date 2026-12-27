import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { newGame } from '../rules/flow.js';
import { book, boutOf } from '../rules/booker.js';
import { goals, strip } from '../rules/history.js';
import { memories, nightText } from '../story/memories.js';
import { yearText } from '../story/copy.js';

test('a runaway winner tops the bill unless the shot belongs to somebody else', () => {
  const S = newGame({seed:15});
  S.show = 24;
  S.champ = 'silk';
  S.people.vic.nights = 10;
  book(S);
  assert.equal(boutOf(S,'vic').tickets,'vic');
  S.finalist = 'ox';
  book(S);
  assert.equal(boutOf(S,'ox').title,true);
  assert.equal(boutOf(S,'vic'),S.card.bouts.at(-2));
  S.finalist = null;
  S.people.colt.marks.said = 'silk';
  book(S);
  assert.equal(boutOf(S,'colt').title,true);
  S.people.vic.out = 1;
  book(S);
  assert.equal(boutOf(S,'vic'),undefined);
});
test('the strip counts every night and the copy includes only recorded incidents', () => {
  for (const seed of [1, 4, 12]) {
    let count = 0;
    const S = play(seed,'climber',{shows:24,each(q){ if (q.year) count++; }});
    assert.ok(count + 1 <= 8);
    assert.deepEqual(Object.keys(goals(S)),["1","3"]);
    assert.equal(strip(S).filter(n => n.who === 'you').length,S.people.you.nights);
    const words = yearText(S);
    for (const n of strip(S)) assert.doesNotMatch(nightText(S,n), /undefined|NaN/);
    for (const m of memories(S)) assert.ok(words.includes(m.text));
    delete S.goals;
    assert.deepEqual(Object.keys(goals(S)), ['3']);
  }
});

test('a title fight won against orders or a chair costs the automatic ticket only', () => {
  for (const chair of [true,false]) {
    const S = newGame({seed:15});
    S.show = 24;
    S.champ = 'silk';
    Object.assign(S.people.vic,{nights:10,over:1,office:1});
    S.results.push({show:19,title:true,a:'vic',b:'ox',booked:'ox',shooter:'vic',winner:chair?'ox':'vic',chair});
    book(S);
    assert.equal(S.card.bouts.at(-2).refusedTicket,'vic');
    S.people.vic.marks.said='silk';
    book(S);
    assert.ok(boutOf(S,'vic').title);
    assert.ok(!boutOf(S,'vic').tickets);
  }
});

import { pursuit } from '../story/race.js';
test('a win draws level only with one night to go and the belt on the line', () => {
  const S = newGame({seed:4});
  S.show = 24;
  S.people.vic.nights = 7;
  S.people.you.nights = 6;
  S.finalist = 'you';
  book(S);
  assert.match(pursuit(S,1), /Win tonight and you’re level/);
  S.card.bouts.at(-1).title = false;
  assert.doesNotMatch(pursuit(S,1), /Win tonight|1 of the last 1/);
});
