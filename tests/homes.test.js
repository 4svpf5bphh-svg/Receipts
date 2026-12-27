// What you hear from home shouldn't come round twice in a year.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dueNow } from '../rules/debts.js';
import { billPaid, billText } from '../story/after.js';
import { bedside, dayOff, goneBy, outside } from '../story/homes.js';
import { news, requestText } from '../story/requests.js';
import { play } from '../tools/bots.js';

const BURDENS = ['family', 'parents', 'ex', 'pills', 'drink', 'business'];
// Every line about home in a year, with how many shows it was on.
function year(seed, kind, burden) {
  const seen = {}, asked = new Set(), add = (S, t) => t && (seen[t] ??= new Set()).add(S.show + S.stage);
  play(seed, kind, { burden, shows: 24, each: (S) => {
    if (S.said) return;
    if (S.stage === 'after') {
      add(S, outside(S));
      for (const b of S.paid) if (['burden', 'booker'].includes(b.who)) billPaid(S, b).forEach((t) => add(S, t));
      if (S.request?.due === S.show && !['miss', 'warn', 'lost'].includes(S.request.result)) news(S).forEach((t) => add(S, t));
    }
    if (S.stage === 'night') add(S, bedside(S));
    if (S.stage === 'notice' || (S.stage === 'request' && S.request.to !== 'missed' && burden !== 'pills')) add(S, requestText(S)[1]);
    if (S.stage === 'missed' && S.people.you.away === 'school') add(S, dayOff(S)[1]);
    if (S.stage === 'end' && S.people.you.terms.lost) add(S, goneBy(S));
    if (S.stage === 'bill' && dueNow(S).who === 'burden') asked.add(S.show + billText(S, dueNow(S))[0]);
  } });
  return { seen, asked: [...asked].map((t) => t.replace(/^\d+/, '')) };
}
for (const burden of BURDENS) {
  test(`${burden}: nothing from home is said twice in a year`, () => {
    for (const kind of ['climber', 'casual', 'idle']) {
      for (let seed = 401; seed <= 408; seed++) {
        const { seen, asked } = year(seed, kind, burden);
        for (const [t, on] of Object.entries(seen)) assert.equal(on.size, 1, `${kind} ${seed}, ${[...on]}: ${t}`);
        // Somebody who never has the money runs them out of things to say in the end.
        assert.equal(new Set(asked.slice(0, 5)).size, Math.min(5, asked.length), asked.join('\n'));
      }
    }
  });
}
