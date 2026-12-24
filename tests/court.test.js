import test from 'node:test';
import assert from 'node:assert/strict';
import { newTour, page, seatOf, note, secret } from '../rules/state.js';
import { T, SEATS } from '../rules/table.js';
import { morning } from '../rules/jobs.js';
import { hear, nominate, smallCourt, verdict, serve } from '../rules/court.js';
import { owes, open } from '../rules/receipts.js';
import { lines, shake } from '../rules/deals.js';
import { answer } from '../seats/npc.js';
import { night } from '../rules/night.js';
import { vote } from '../seats/court.js';
import { TEMPER } from '../seats/temper.js';
import { records, unpack } from '../story/court.js';
import { lookOf } from '../story/looks.js';
import { load, newCompany, fromCode } from '../solo/game.js';
const run = (g, fn = () => null) => {
  let r = g.next();
  while (!r.done) r = g.next(fn(r.value));
};
function trial(names = ['vic', 'vic']) {
  const s = newTour(42);
  s.day = 5;
  morning(s);
  const plans = {};
  for (const [i, id] of ['you', 'ox', 'birdie', 'colt'].entries()) plans[id] = { nominate: names[i] };
  nominate(s, plans);
  s.day++;
  morning(s);
  return s;
}
const find = (s, k) => s.log.find((x) => x.event.k === k)?.event;
test('no trial without two slips, after a getaway or if caught overnight', () => {
  for (const reason of ['one', 'gone', 'caught']) {
    const s = trial(reason === 'one' ? ['vic', 'colt'] : undefined);
    if (reason === 'gone') s.gone = 'vic';
    if (reason === 'caught') seatOf(s, 'vic').caught = true;
    run(hear(s));
    assert.equal(find(s, 'charge'), undefined);
  }
  const s = trial(['vic', 'vic', 'ox', 'ox']);
  s.day--;
  seatOf(s, 'ox').word = 0;
  s.secret = [];
  nominate(s, { you: { nominate: 'vic' }, birdie: { nominate: 'vic' }, silk: { nominate: 'ox' }, presidente: { nominate: 'ox' } });
  s.day++;
  run(hear(s));
  assert.equal(s.tonight.trial, 'ox');
});
test('folded slips, the bench and an unopened case stay separate', () => {
  const seats = [trial(), trial()];
  for (const [i, s] of seats.entries()) {
    const p = seatOf(s, 'vic');
    p.packed = i;
    secret(s, 'privateVote', { id: 'silk', hand: !!i });
    s.secret[0].names.colt = i ? 'ox' : 'silk';
    run(hear(s));
    assert.equal(s.tonight.trial, 'vic');
    run(verdict(s, { you: true, ox: true }));
    assert.equal(find(s, 'hands').opened, false);
    assert.ok(!('packed' in find(s, 'hands')));
    assert.equal(p.packed, i);
    assert.equal(p.caught, false);
    assert.ok(p.trust.you < 0);
  }
  for (const id of SEATS.filter((x) => x !== 'vic')) assert.deepEqual(...seats.map((s) => page(s, id)));
  assert.notDeepEqual(...seats.map((s) => records(s.secret)));
  assert.deepEqual(...[false, true].map((b) => unpack('vic', b).slice(0, 3)));
});
test('Rev locks both an empty and a packed case, including negotiated unpacking', () => {
  for (const packed of [0, 1]) {
    const s = trial(),
      p = seatOf(s, 'vic');
    p.packed = packed;
    owes(s, 'you', 'vic', 'case', false);
    run(hear(s));
    assert.ok(!lines(page(s, 'you'), 'vic', 'you').includes('unpack'));
    assert.equal(shake(s, 'you', 'vic', ['quiet'], ['unpack']), false);
    run(night(s), () => ({ pack: !packed }));
    assert.equal(p.packed, packed);
  }
});
test('a receipt on the bench is public and spent without taking Word', () => {
  const s = trial(),
    p = seatOf(s, 'vic'),
    word = p.word;
  owes(s, 'you', 'vic', 'case', false);
  assert.equal(page(s, 'ox').receipts.length, 0);
  run(hear(s), (q) => (q.ask === 'bench' ? 0 : null));
  assert.equal(open(s, 'you').length, 0);
  assert.ok(page(s, 'ox').log.some((e) => e.k === 'bench'));
  assert.equal(p.word, word);
});
test('votes are public after the show and a broken promise makes a receipt', () => {
  const s = trial();
  run(hear(s));
  assert.equal(shake(s, 'you', 'vic', ['shut'], []), true);
  assert.equal(shake(s, 'vic', 'ox', ['open'], []), false);
  assert.equal(find(s, 'hands'), undefined);
  const old = seatOf(s, 'you').word,
    v = seatOf(s, 'vic').word;
  note(s, 'all', 'witness', { by: 'colt', against: true });
  run(verdict(s, { you: true, ox: true, silk: true }), (q) => q.choices?.at(-1));
  assert.equal(seatOf(s, 'you').word, old - 1);
  assert.equal(seatOf(s, 'vic').word, v + 1);
  assert.equal(open(s, 'vic', 'you')[0].proof.term, 'shut');
  assert.equal(find(s, 'sentence').who, 'colt');
  s.day++;
  serve(s);
  assert.equal(find(s, 'served').task, find(s, 'sentence').task);
});
test('three hands catch a packed defendant and honour a promise to open', () => {
  const s = trial(),
    p = seatOf(s, 'vic');
  p.packed = 1;
  run(hear(s));
  assert.ok(shake(s, 'ox', 'you', ['open'], []));
  run(verdict(s, { ox: true, you: true, silk: true }));
  assert.equal(p.word, 0);
  assert.equal(p.caught, true);
  assert.equal(seatOf(s, 'silk').word, T.start.word + 1);
  assert.ok(seatOf(s, 'silk').caughtFor.includes('vic'));
  assert.equal(s.deals[0].fate.oxopen, 'kept');
});
test('answers and portraits do not depend on the case, votes can depend on a defence', () => {
  const results = new Set();
  for (let i = 0; i < 100; i++) {
    const s = trial();
    s.seed = i;
    const p = seatOf(s, 'vic');
    const compare = (packed) => {
      p.packed = packed;
      return [
        answer({ ask: 'defend', seat: 'vic', page: page(s, 'vic'), points: [{ who: 'silk' }] }),
        lookOf(page(s, 'you'), 'vic')
      ];
    };
    assert.deepEqual(compare(1), compare(0));
    s.tonight.trial = 'vic';
    const pg = page(s, 'you');
    const compareVote = (answer) => vote({ ...pg, log: [...pg.log, { k: 'defence', day: s.day, answer }] }, TEMPER.you);
    results.add(compareVote('open') !== compareVote('silent'));
  }
  assert.ok(results.has(true));
});
test('a silly charge never repeats. Both pleas pay, only guilty gains Word', () => {
  const s = trial();
  s.day = 5;
  s.nights = [{ results: [{ w: 'vic', l: 'ox', win: 'ox' }], tin: 'birdie', keys: 'colt' }];
  for (const guilty of [true, false]) {
    const before = structuredClone(s.seats);
    run(smallCourt(s), () => guilty);
    const e = s.log.findLast((x) => x.event.k === 'small').event;
    const p = seatOf(s, e.who),
      old = before.find((x) => x.id === e.who);
    assert.equal(p.cash, old.cash - T.fine);
    assert.equal(p.word, old.word + Number(guilty));
    s.day = 8;
    s.nights = Array(8).fill(s.nights[0]);
  }
  assert.equal(new Set(s.log.filter((x) => x.event.k === 'small').map((x) => x.event.kind)).size, 2);
});
test('court never resumes or reinterprets a fourth-round save', async () => {
  globalThis.localStorage = { getItem: (k) => (k === 'receipts-call-4' ? '{"v":4}' : null) };
  try {
    assert.deepEqual(load(), { restart: newCompany });
  } finally {
    delete globalThis.localStorage;
  }
  await assert.rejects(fromCode('C4.abc'), /older game/);
});

test('an adverse statement can move a hand, but its lie flag stays sealed', () => {
  const s = trial();
  note(s, ['ox'], 'case', { who: 'vic', packed: false });
  run(hear(s), (q) => (q.ask === 'testify' && q.against ? 0 : null));
  const statement = find(s, 'witness');
  assert.equal(statement.against, true);
  assert.equal(statement.kind, 'case');
  assert.ok(!Object.hasOwn(statement, 'lie'));
  assert.ok(s.secret.find((e) => e.k === 'testimony').lie);
  run(verdict(s, { silk: true, colt: true, ox: true }));
  secret(s, 'influence', { by: 'ox', voter: 'silk' });
  assert.match(records(s.secret)[0].lines.join(' '), /Ox lied.*changed the verdict/);
  assert.ok(!JSON.stringify(page(s, 'silk')).includes('influence'));
});
test('a sealed case stays eligible for a call, while a conviction blocks it', async () => {
  const { phone } = await import('../rules/phone.js');
  for (const open of [false, true]) {
    const s = trial(),
      p = seatOf(s, 'vic');
    p.packed = 4;
    p.aim = 'climber';
    s.tonight.tin = 'vic';
    s.tin = 400;
    s.tonight.cars.vic = 'colt';
    run(hear(s));
    run(verdict(s, { silk: true, ox: true, you: open }));
    assert.equal(phone(s, p).can, !open);
  }
});
test('the evidence comparison re-runs the same juror, including an NPC with a human at a different seat', async () => {
  const { observe } = await import('../tools/court.js');
  const s = trial();
  run(hear(s));
  const e = note(s, 'all', 'witness', { by: 'ox', who: 'vic', kind: 'case', against: true });
  const q = { ask: 'card', seat: 'birdie', jury: true, page: page(s, 'birdie') };
  const changes = new Set();
  observe(changes, q, answer(q), () => assert.fail('the player cannot cast Birdie’s vote'));
  const without = answer({ ...q, page: { ...q.page, log: q.page.log.filter((x) => x !== e) } });
  assert.equal(changes.has(e), answer(q).jury !== without.jury);
});

test('same-day firsthand statements earn a private receipt when the listener sees the opposite', async () => {
  const { claim } = await import('../rules/talk.js');
  const s = trial();
  claim(s, 'silk', 'ox', { k: 'case', who: 'vic', v: true, src: 'saw' });
  claim(s, 'ox', 'colt', { k: 'case', who: 'vic', v: true, src: 'silk' });
  s.day--;
  claim(s, 'silk', 'birdie', { k: 'case', who: 'vic', v: true, src: 'saw' });
  s.day++;
  run(hear(s));
  run(verdict(s, { silk: true, colt: true, ox: true }));
  assert.deepEqual(open(s, 'ox', 'silk').map((r) => r.why), ['caseClaim']);
  assert.equal(open(s, 'colt', 'ox').length, 0);
  assert.equal(open(s, 'birdie', 'silk').length, 0);
  assert.equal(page(s, 'silk').receipts.length, 0);
});
