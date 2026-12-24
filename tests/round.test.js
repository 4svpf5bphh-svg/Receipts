import test from 'node:test';
import assert from 'node:assert/strict';
import { newTour, page, seatOf, note } from '../rules/state.js';
import { SEATS, AIMS, NAMED, T } from '../rules/table.js';
import { fight } from '../rules/match.js';
import { phone } from '../rules/phone.js';
import { TEMPER } from '../seats/temper.js';
import { say } from '../seats/words.js';
import { profile } from '../story/profile.js';
import { beats } from '../story/match.js';
import { askAbout, quote, fact } from '../story/said.js';
import { N } from '../story/start.js';
import { Game, newSave } from '../solo/game.js';
import { anything } from './helpers.js';
import { ending as score } from '../rules/endings.js';
import { ending, summary, reveal } from '../story/lastpage.js';

function show(w, up, hold, lean) {
  const s = newTour(7),
    l = w === 'you' ? 'vic' : 'you';
  const card = { neck: 'small', treat: 'care' };
  const r = fight(
    s,
    { w, l },
    {
      [w]: { ...card, finish: hold ? 'hold' : 'light' },
      [l]: { ...card, finish: up ? 'up' : 'stay' }
    },
    { fast: w, slow: l }[lean]
  );
  s.nights.push({ results: [r] });
  return page(s, 'you');
}
test('only a new cover can win after two, in either seat', () => {
  for (const w of ['vic', 'you']) {
    for (const [up, hold, lean, stolen] of [
      [false, false],
      [true, false, null, true],
      [true, true],
      [true, false, 'fast'],
      [true, false, 'slow', true],
      [false, false, 'slow']
    ]) {
      const seq = beats(show(w, up, hold, lean));
      const three = seq.findIndex((b) => b.text.includes('Three.'));
      assert.equal(three, seq.length - 1);
      const pin = seq.findLast((b) => b.covering);
      assert.equal(pin.covering, stolen ? (w === 'you' ? 'vic' : 'you') : w);
      assert.match(seq[three].text, new RegExp(N(pin.covering) + ' win'));
      assert.equal(seq.filter((b) => b.covering).length, stolen ? 2 : 1);
      assert.ok(seq.length <= (stolen ? 10 : 7));
      if (stolen) assert.ok(seq.find((b) => /kicks? out/.test(b.text)).delay);
      if (lean === 'fast') assert.match(seq[three].text, /Two! Three/);
      if (lean === 'slow') assert.match(seq[4].text, /stops/);
    }
  }
  for (const fast of [false, true]) {
    const pages = [true, false].map((up) => show('you', up, !fast, fast ? 'fast' : null));
    assert.deepEqual(...pages);
    assert.deepEqual(...pages.map(beats));
  }
});
test('each aim has plausible true and false stories, consistent across listeners', () => {
  const counts = Object.fromEntries(AIMS.map((a) => [a, [0, 0]]));
  for (let seed = 1; seed <= 1000; seed++) {
    const s = newTour(seed);
    for (const a of AIMS) assert.ok(s.seats.slice(1).filter((p) => p.aim === a).length <= 2);
    for (const id of SEATS.slice(1)) {
      const pg = page(s, id);
      let first;
      for (const to of SEATS.filter((x) => x !== id)) {
        const c = say(pg, TEMPER[id], 'aim', id, to);
        if (!c) continue;
        if (first) assert.deepEqual(c, first);
        if (NAMED.includes(c.v)) assert.ok(c.pick && c.pick !== id);
        if (c.v === 'receipt') assert.notEqual(c.pick, to);
        first = c;
      }
      if (first) counts[first.v][Number(first.v === pg.me.aim)]++;
    }
  }
  for (const [yes, no] of Object.values(counts)) assert.ok(Math.max(yes, no) <= 0.8 * (yes + no));
});
test('listeners and sources are addressed directly in every claim', () => {
  for (const to of SEATS.slice(1)) {
    for (const [k, v] of Object.entries({ trust: true, plan: 'up', case: true, blame: to, aim: 'climber' })) {
      const c = { who: to, k, v, src: to };
      for (const past of [true, false]) assert.equal(askAbout(k, to, past).split(N(to)).length, 2);
      for (const line of [fact(c, 'you', to), quote({ by: 'you', to, c })]) {
        assert.doesNotMatch(line, new RegExp(N(to)));
        assert.match(line, /you/i);
      }
    }
  }
});
test('programme sees only the player page, separates unknowns and leaves saves untouched', () => {
  const g = new Game(newSave('3', 'You'));
  const save = structuredClone(g.save);
  const before = profile(g.page, 'vic');
  const v = seatOf(g.S, 'vic');
  Object.assign(v, { aim: 'company', cash: 0, office: 0, packed: 1, trust: {} });
  note(g.S, ['vic'], 'sight', { who: 'vic', part: 'neck' });
  const original = TEMPER.vic;
  try {
    TEMPER.vic = TEMPER.birdie;
    assert.deepEqual(profile(page(g.S, 'you'), 'vic'), before);
  } finally {
    TEMPER.vic = original;
  }
  assert.deepEqual(g.save, save);
  g.S.deals.push({ a: 'vic', b: 'you', give: ['stay', 'care'], want: [], day: 1, fate: { vicstay: 'unknown', viccare: 'kept' } });
  const pg = page(g.S, 'you');
  assert.match(profile(pg, 'vic').sections['Their word to you'][0], /1 of 1 settled promise. Nobody knows about 1/);
});
test('the National cuts the asking price on night five, and for a bigger name', () => {
  const s = newTour(5, { you: { aim: 'climber' } });
  s.tonight = { tin: 'you', cars: { you: 'vic' } };
  s.seats[0].packed = 2;
  for (const day of [3, 4, 5, 9])
    for (const over of [0, 3, 10])
      for (const short of [0, 1]) {
        s.seats[0].over = over;
        const wants = T.wants[day < 5 ? 0 : 1] - T.star * over;
        Object.assign(s, { day, tin: wants - short });
        assert.equal(phone(s, s.seats[0]).can, !short);
      }
});
test('nightly record fits including the heading and the ending names the haul', () => {
  for (let i = 1; i <= 30; i++) {
    const g = new Game(newSave(String(i), 'You')),
      bot = anything(i);
    while (g.q) g.go(bot(g.q));
    for (let d = 1; d <= g.S.day; d++) {
      const text = reveal(g.S, d, g.trail).join(' ');
      assert.ok(text.split(/\s+/).length <= 75);
      assert.doesNotMatch(text, /undefined|Dec/);
    }
  }
  const s = newTour(1);
  Object.assign(s, { gone: 'you', left: 'birdie', cargo: [{ k: 'tin', value: 135 }, { k: 'belt' }], end: 'gone' });
  s.nights.push({ belt: 'you' });
  score(s);
  s.deals.push({ a: 'you', b: 'birdie', give: ['after20'], want: [], fate: { youafter20: 'kept' } });
  assert.match(ending(s), /\$135 from the tin and the belt/);
  assert.doesNotMatch(ending(s), /including \$0/);
  assert.match(summary(s, []).find((x) => x.title === 'What mattered').lines[0], /20.*left Birdie/);
});

test('profiles keep visible jobs, rides and evidence separate from rumours', () => {
  const s = newTour(31);
  s.nights = [{ ref: 'vic', tin: 'ox', keys: 'silk', cars: {} }];
  s.day = 2;
  s.tonight = { tin: 'vic', keys: 'colt', cars: { vic: 'you', you: 'vic' } };
  note(s, ['you', 'vic'], 'claim', { by: 'vic', to: 'you', c: { k: 'case', who: 'vic', v: false, src: 'say' } });
  const read = () => profile(page(s, 'you'), 'vic').sections;
  assert.match(read()['Trusted with'].join(' '), /shirt.*tin/);
  assert.match(read().Riding[0], /You/);
  assert.match(read()['What they told you'][0], /only have his word/);
  note(s, ['you'], 'case', { who: 'vic', packed: true, aim: 'company' });
  assert.match(read()['What they told you'][0], /saw otherwise/);
});

test('custom finishers appear in both covers and results without changing the count', () => {
  const pg = show('you', false, false);
  const old = beats(pg);
  pg.me.print = { move: 'Figure-four leglock', fin: 'The Toll' };
  const seq = beats(pg);
  assert.match(seq[3].text, /the Toll.*shoulders touch.*cover Vic/);
  assert.deepEqual(seq.slice(4), old.slice(4));
});
