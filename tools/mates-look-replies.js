// Check reply order using second visits reached with legal sheets.
import assert from 'node:assert/strict';
import { optionsForReply, validateSheet } from '../mates/choices.js';
import { hexRoll } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { acceptedLetters, projectedPlan, reviseReply, visitSheet } from '../screens/mates/second-draft.js';

function orders(list) {
  if (!list.length) return [[]];
  return list.flatMap((item, i) => orders(list.filter((_, j) => i !== j)).map(rest => [item, ...rest]));
}

function secondVisit(i) {
  const seed = hexRoll('reply-order', i);
  const count = i % 2 ? 3 : 4;
  const tour = begin({ seed, players: Array.from({ length: count }, (_, n) => ({ name: `Seat ${n + 1}` })) });
  // A prior complaint may be pending at the doors. Both offered votes must be possible.
  if (i % 3 === 0) tour.court = { who: 'ox', by: 'vic', k: 'plan', show: 0 };
  const sheets = Object.fromEntries(tour.humans.map((id, j) => {
    const v = view(tour, id);
    const asks = v.envelopeChoices.p1?.filter(o => !o.blocked) || [];
    const ask = tour.court ? 'vote' : i % 3 === 1 ? 'lend' : 'ride';
    const offer = asks.find(o => o.ask === ask);
    const val = offer?.vals?.[(i + j) % (offer.vals.length || 1)] ?? null;
    const things = id === 'p1' ? [] : [{ do: 'env', to: 'p1', ask, val, give: { k: 'none' } }];
    return [id, { visit: 1, things }];
  }));
  return close(tour, sheets, hexRoll(seed, 'doors'));
}

let changed = 0;
let verified = 0;
for (let i = 0; i < 500; i++) {
  const tour = secondVisit(i);
  const v = view(tour, 'p1');
  assert.equal(v.incoming.length, tour.humans.length - 1);
  const fresh = { visit: 2, replies: {}, plan: { rough: 'stiff', cross: 'hit' }, vote: v.court ? 'not' : null, ride: null, bed: 'car' };
  const options = (d, e) => optionsForReply(e, acceptedLetters(v, d.replies, e.id), v.me.cash);
  const complete = draft => {
    const { lock } = projectedPlan(v, draft);
    const sheet = visitSheet(v, { ...draft, vote: lock.vote?.value ?? draft.vote ?? (v.court ? 'not' : null) });
    validateSheet(tour, 'p1', sheet);
    return sheet;
  };
  const consensus = new Map();
  function verify(draft) {
    const sheet = complete(draft);
    const key = JSON.stringify(sheet.replies);
    if (consensus.has(key)) assert.deepEqual(sheet, consensus.get(key));
    else consensus.set(key, sheet);
    verified++;
  }
  function play(order, d, at = 0) {
    if (at === order.length) {
      verify(d);
      for (const e of order) {
        for (const reply of options(d, e).filter(reply => reply !== d.replies[e.id])) {
          const revised = reviseReply(v, d, e, reply);
          for (const other of order.filter(other => other.id !== e.id)) assert.equal(revised.replies[other.id], d.replies[other.id]);
          assert.equal(revised.plan.rough, d.plan.rough);
          assert.equal(revised.plan.cross, d.plan.cross);
          assert.equal(revised.bed, d.bed);
          verify(revised);
          changed++;
        }
      }
      return;
    }
    const env = order[at];
    for (const reply of options(d, env)) play(order, reviseReply(v, d, env, reply), at + 1);
  }
  for (const order of orders(v.incoming)) play(order, fresh);
}
console.log(`500 visits, ${verified} valid sheets in every order, ${changed} changed answers`);
