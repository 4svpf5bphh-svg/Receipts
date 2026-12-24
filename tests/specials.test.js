import test from 'node:test';
import assert from 'node:assert/strict';
import { SEATS, T } from '../rules/table.js';
import { newTour, page, seatOf, throwFor } from '../rules/state.js';
import { morning } from '../rules/jobs.js';
import { shake } from '../rules/deals.js';
import { officiate } from '../rules/incidents.js';
import { fight, options } from '../rules/match.js';
import { bookSpecial } from '../rules/specials.js';
import { owes, open } from '../rules/receipts.js';

function show(kind, seed = 42) {
  const s = newTour(seed);
  s.day = kind === 'barn' ? T.barn : T.specialFrom;
  morning(s);
  const m = s.tonight.matches[0];
  return { s, m, w: seatOf(s, m.w), l: seatOf(s, m.l) };
}
function cards(m, a = {}, b = {}) {
  return {
    [m.w]: { neck: 'small', treat: 'care', finish: 'light', ...a },
    [m.l]: { neck: 'small', treat: 'care', finish: 'stay', ...b }
  };
}

test('a mutual cage beats an unbooked offer, and its count stays straight even with a bent card', () => {
  const { s, m, w, l } = show('cage');
  assert.equal(shake(s, m.w, m.l, ['cage'], []), false);
  assert.equal(shake(s, m.w, m.l, ['cage'], ['cage']), true);
  bookSpecial(s);
  assert.equal(m.kind, 'cage');
  assert.equal(options(page(s, s.tonight.ref))[m.w], undefined);
  const before = s.secret.length;
  const leans = officiate(s, { [m.w]: m.l });
  assert.equal(leans[m.w], undefined);
  assert.equal(s.secret.slice(before).some((e) => e.k === 'cause' && e.culprit === s.tonight.ref), false);
  const r = fight(s, m, cards(m), m.l);
  assert.equal(r.lean, null);
  assert.equal(w.body.knee + l.body.knee <= (T.start.box - 1) * 2, true);
});

test('collar force and slips have identical public results and produce no new receipts or trouble', () => {
  for (const slipped of [false, true]) {
    let seed = 0;
    while (true) {
      const { s, m } = show('collar', seed);
      if ((throwFor(s, 'chain|' + m.w) < T.wrong) === slipped) break;
      seed++;
    }
    const outcomes = ['pull', 'hurt'].map((treat) => {
      const { s, m, w, l } = show('collar', seed);
      m.kind = 'collar';
      m.title = false;
      owes(s, w.id, l.id, 'hurt');
      const r = fight(s, m, cards(m, { treat }, { treat: 'pull' }));
      assert.equal(s.receipts.length, 1);
      assert.equal(open(s, w.id, l.id).length, Number(treat === 'pull'));
      assert.equal(s.log.some(({ event }) => event.k === 'trouble'), false);
      return { s, r, w, l };
    });
    const [a, b] = outcomes;
    assert.deepEqual(a.r, b.r);
    for (const id of SEATS.filter((x) => x !== a.w.id && x !== a.l.id))
      assert.deepEqual(page(a.s, id), page(b.s, id));
    assert.deepEqual(page(a.s, a.l.id).receipts, page(b.s, b.l.id).receipts);
    if (slipped) assert.deepEqual(page(a.s, a.l.id), page(b.s, b.l.id));
  }
});

test('the barn seals the names, and only a real fight can be decided by the shirt', () => {
  for (const [a, b, win] of [['self', 'other', 'w'], ['self', 'self', 'l'], ['other', 'other', null]]) {
    const { s, m, w, l } = show('barn');
    assert.equal(m.kind, 'barn');
    assert.ok(!m.title);
    const r = fight(s, m, cards(m, { finish: a }, { finish: b }), l.id);
    assert.equal(r.win, win === 'w' ? w.id : win === 'l' ? l.id : null);
    assert.equal(r.robbed, false);
    assert.equal(Object.hasOwn(r, 'names'), false);
    const slips = s.secret.find((e) => e.k === 'barn').names;
    assert.equal(slips[w.id], a === 'self' ? w.id : l.id);
    assert.equal(slips[l.id], b === 'self' ? l.id : w.id);
    for (const id of SEATS) assert.equal(page(s, id).log.some((e) => e.k === 'barn'), false);
  }
});

test('a robe cannot be ruined twice or take its owner below one Over', () => {
  const { s, m, w, l } = show('barn');
  w.bag.razor = 2;
  l.bag.robe = 1;
  l.over = 1;
  w.held = true;
  const before = w.over;
  w.body.neck = 2;
  for (const _ of [1, 2]) {
    const r = fight(s, m, cards(m, { colour: true, finish: 'other' }, { finish: 'other' }));
    assert.deepEqual(r.colour, [w.id]);
    assert.equal(l.over, 1);
  }
  assert.equal(w.over, before + 2);
  assert.equal(open(s, l.id, w.id).filter((x) => x.why === 'robe').length, 1);
  assert.equal(s.log.filter(({ event: e }) => e.k === 'gearLost' && e.item === 'robe').length, 1);
});
