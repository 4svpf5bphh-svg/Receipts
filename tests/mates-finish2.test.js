// Regression tests for every item in spec/23-six-finish.md §2.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { begin, close } from '../mates/tour.js';
import { hexRoll } from '../mates/table.js';
import { view } from '../mates/view.js';
import {
  askSub, bedNote, BILL_NOTE, bookerNote, bookingReasons, courtCharge,
  courtVoteNote, CROSS_NOTE, doctorNote, envelopeLine, envelopeSub,
  finishNote, GIVE_NOTE, MIC_NOTE, REF_NOTE, replyLine, roughNote,
  tinInfo, WORK_NOTE, youSummary
} from '../story/mates/info.js';

const roll = hexRoll('finish-2');

test('§2.1: About you summary includes private numbers, bag, bills, debts, favours, receipts and facts only for seat', () => {
  const S = begin({ seed: roll, players: [{ name: 'Red', face: 'you1', burden: 'ex' }, { bot: true }, { bot: true }] });
  S.people.p1.hurt = { knees: 2 };
  S.people.p1.items.watch = 1;
  S.people.p1.items.photo = 'ox';
  S.coachNext = 'p1';
  S.money.push({ from: 'p1', to: 'p2', n: 20 }, { from: 'p3', to: 'p1', n: 10 }, { from: 'p2', to: 'p3', n: 15 });
  S.favours.push({ from: 'p2', to: 'p1', why: 'deal' });
  S.receipts.push({ by: 'vic', on: 'p1', why: 'stiff' });
  S.facts.p1.push({ about: 'p2', k: 'short', show: 1, from: 'vic' });
  S.facts.p2.push({ about: 'p3', k: 'hurt', show: 1, from: 'ox' });

  const v1 = view(S, 'p1');
  const sum = youSummary(v1);
  assert.ok(sum.bills.length >= 1 && sum.bills[0].includes('due'));
  assert.ok(sum.bag.some(x => x.includes('gold watch')));
  assert.ok(sum.bag.some(x => x.includes('solicitor')));
  assert.ok(sum.bag.some(x => x.includes('photograph of Ox')));
  assert.ok(sum.bag.some(x => x.includes('coachload')));
  assert.deepEqual(sum.hurt, ['knees']);
  assert.equal(sum.money.length, 2, 'only debts involving p1');
  assert.equal(sum.favours.length, 1);
  assert.equal(sum.receipts.length, 1);
  assert.equal(sum.facts.length, 1);
  assert.match(sum.facts[0], /short of money/);

  // p2 cannot see p1's coachNext or facts.
  const v2 = view(S, 'p2');
  assert.equal(v2.me.coach, null);
  assert.ok(!v2.roster.p1.coach);
});

test('§2.2: every choice with a cost or effect has a concrete non-empty note', () => {
  const S = begin({ seed: roll, players: [{ name: 'Red', side: 'heel' }, { bot: true }, { bot: true }] });
  const v = view(S, 'p1');
  for (const k of ['easy', 'crowd', 'allout']) assert.ok(WORK_NOTE[k].length > 10);
  for (const k of ['clean', 'stiff', 'dirty']) assert.ok(roughNote(v, k).length > 10);
  for (const k of ['booked', 'kick', 'chair', 'lie']) assert.ok(finishNote(v, k).length > 10);
  for (const k of ['hit', 'fight', 'take']) assert.ok(CROSS_NOTE[k].length > 10);
  for (const k of ['motel', 'car', 'bar']) assert.ok(bedNote(v, k).includes('Body'));
  for (const k of ['belt', 'finish', 'errand']) assert.ok(bookerNote(v, k).length > 10);
  for (const k of ['call', 'sell']) assert.ok(MIC_NOTE[k].includes('Over'));
  assert.ok(REF_NOTE.includes('$15') && REF_NOTE.includes('+8'));
  assert.ok(doctorNote(v, 'pill').includes('$20'));
  assert.ok(doctorNote(v, 'out').includes('No pay'));
  for (const k of ['part', 'booker', 'cannot']) assert.ok(BILL_NOTE[k].length > 10);
  S.court = { who: 'p1', by: 'vic', k: 'plan', show: 0 };
  const vc = view(S, 'p1');
  for (const k of ['own', 'deny', 'drinks', 'card', 'guilty', 'not']) assert.ok(courtVoteNote(vc, k).length > 10);
  assert.ok(GIVE_NOTE.favour.includes('say no'));
});

test('§2.3: envelopes name who it is against, what happens, and what a favour buys', () => {
  const S = begin({ seed: roll, players: [{ name: 'Red', face: 'you1' }, { name: 'Dora Flint', face: 'you4' }, { bot: true }] });
  S.card.bouts = [
    { a: 'p1', b: 'ox', win: 'ox', lose: 'p1', title: false, pos: 1 },
    { a: 'p2', b: 'silk', win: 'silk', lose: 'p2', title: false, pos: 2 }
  ];
  const v = view(S, 'p1');
  const env = { id: 'e1', from: 'p2', to: 'p1', ask: 'kick', val: null, give: { k: 'cash', n: 20 } };
  const line = envelopeLine(v, env);
  assert.match(line, /Dora Flint wants you to kick out on Ox tonight\.\s*\$20\./);
  const sub = envelopeSub(v, env);
  assert.match(sub, /real fight/i);
  assert.match(sub, /Office/);
  const favEnv = { id: 'e2', from: 'p2', to: 'p1', ask: 'stay', val: null, give: { k: 'favour', n: 0 } };
  assert.match(envelopeSub(v, favEnv), /finish, a shot, a vote or a ride/);
  assert.match(askSub(v, 'p2', { ask: 'kick' }), /Silk/);
});

test('§2.4: court names the charge from story/court.js, who brought it, and guilty cost', () => {
  const S = begin({ seed: roll, players: [{ name: 'Oxley', face: 'you1' }, { name: 'Dora Flint', face: 'you4' }, { bot: true }] });
  for (const k of ['plan', 'shoot', 'lie', 'chair', 'cross']) {
    S.court = { who: 'p2', by: 'p1', k, show: 1 };
    const v = view(S, 'p3');
    const c = courtCharge(v, v.court);
    assert.ok(c.headline.includes('Dora Flint'), k);
    assert.ok(c.brought.includes('Oxley'), k);
    assert.ok(c.cost.includes('$15') && c.cost.includes('8 Word'), k);
    assert.ok(!/Vic|undefined|\{/.test(c.headline + c.body), `${k}: ${c.headline} ${c.body}`);
  }
});

test('§2.5: Mrs Lamb tin names item effect and photo subject, and screen uses stepper buttons', () => {
  const S = begin({ seed: roll, players: [{}, {}, {}] });
  S.show = 2;
  for (const item of ['watch', 'coach', 'photo', 'lesson', 'diary']) {
    S.tin = { item, target: 'dutch' };
    const info = tinInfo(view(S, 'p1'));
    assert.ok(info.title && info.desc.length > 15 && info.pic, item);
    if (item === 'photo') {
      assert.match(info.title, /Dutch/);
      assert.match(info.desc, /Dutch/);
    }
  }
  const firstSrc = readFileSync('screens/mates/first.js', 'utf8');
  assert.match(firstSrc, /class="bid"/);
  assert.ok(!/type="number"/.test(firstSrc), 'bare number input replaced by stepper');
});

test('§2.6, §2.7, §2.8: booking reasons are sentences, Board line drops raw Over, replies state what was answered', () => {
  const S = begin({ seed: roll, players: [{ name: 'Red', face: 'you1' }, { name: 'Dora Flint', face: 'you4' }, { bot: true }] });
  S.show = 4;
  S.card.why = { challenger: 'p2', challengerWhy: 'wait', challengerDetail: 3, winner: 'p2', winnerWhy: 'nights' };
  const v = view(S, 'p1');
  const reasons = bookingReasons(v);
  assert.equal(reasons.length, 2);
  assert.match(reasons[0], /Dora Flint\. She hasn’t had a shot since The Lakes\./);
  assert.match(reasons[1], /Dora Flint is booked to win\. She has fewer nights with the belt\./);

  const replaySrc = readFileSync('screens/mates/replay.js', 'utf8');
  assert.ok(!/roster\[x\.id\]\.over\} Over/.test(replaySrc), 'Board line must not show bare Over beside unexplained rank');

  const rep = replyLine(v, { to: 'p2', ask: 'kick', val: null, answer: 'no' });
  assert.equal(rep, 'Dora Flint said no to kicking out tonight.');
  const favRep = replyLine(v, { to: 'p2', ask: 'favour', val: 'vote:guilty', answer: 'yes' });
  assert.equal(favRep, 'Dora Flint said yes to your favour — voting guilty in court.');
});
