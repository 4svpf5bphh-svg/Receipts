import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, act } from '../rules/flow.js';
import { endings } from '../rules/endings.js';
import { offers } from '../rules/talk.js';
import { options } from '../rules/scrap.js';
import { boardLaySum, layOdds, laySum, smellsRat } from '../rules/lay.js';
import { layBeat, layLabel, layMemory, layNote, laySumText } from '../story/lay.js';
import { outcome, label, rumourText } from '../story/talk.js';
import { review } from '../story/after.js';
import { charge } from '../story/court.js';
import { memories } from '../story/memories.js';
import { yearText } from '../story/copy.js';
import { WORK } from '../rules/table.js';
import { settleBout } from '../rules/result.js';
import { order } from '../rules/year.js';
import { endingText } from '../story/match.js';
import { ensureWork } from '../rules/work.js';
import { roll } from '../rules/dice.js';
import { grudge, favour, receipt, log, promise } from '../rules/state.js';

import { setupTriple, toThree } from '../tools/work-night.js';

test('ordinary title match offers give ("Pull him on top") when you win, never for Apollo contract', () => {
  const S = newGame({ seed: 11 });
  S.stage = 'match';
  S.champ = 'you';
  S.match = {
    id: 'you', x: 'vic', pos: 4, title: true, win: 'you', lose: 'vic',
    phase: 'cover', log: [], meter: 30, kind: null, plan: 'job'
  };
  assert.ok(endings(S).some(e => e.k === 'give'));
  S.match.x = 'apollo';
  assert.ok(!endings(S).some(e => e.k === 'give'));
});

test('pinme offer replaces pair and detects rats and refusals', () => {
  const S = setupTriple(12);
  assert.ok(offers(S, 'chip').business.some(o => o.k === 'pinme'));
  assert.ok(offers(S, 'chip').business.some(o => o.k === 'pair'));
  assert.equal(label(S, 'chip', { k: 'pinme' })[0], 'Pin me tonight');

  // Refuses if likes other much more
  S.like.chip.matron = 4;
  S.like.chip.you = 0;
  act(S, { do: 'talk', who: 'chip', k: 'pinme' });
  assert.equal(S.said.kind, 'pinme');
  assert.equal(S.said.yes, false);
  assert.ok(!S.did.pinme);

  // Refuses if promised to other
  const S2 = setupTriple(13);
  promise(S2, 'chip', 'matron', 'stay');
  act(S2, { do: 'talk', who: 'chip', k: 'pinme' });
  assert.equal(S2.said.yes, false);

  // Accepts cleanly when no rat
  const S3 = setupTriple(14);
  act(S3, { do: 'talk', who: 'chip', k: 'pinme' });
  assert.equal(S3.said.yes, true);
  assert.equal(S3.said.rat, false);
  assert.equal(outcome(S3, S3.said)[0], 'Chip says yes. He doesn’t ask twice.');
  assert.ok(!offers(S3, 'matron').business.some(o => o.k === 'pair'));
  assert.ok(!offers(S3, 'chip').business.some(o => o.k === 'pair'));

  // Smells a rat if broken plan or receipt
  const S4 = setupTriple(15);
  log(S4, { k: 'work', a: 'you', b: 'chip', choices: { you: 'break', chip: 'keep' } });
  assert.equal(smellsRat(S4, 'chip'), true);
  act(S4, { do: 'talk', who: 'chip', k: 'pinme' });
  assert.equal(S4.said.yes, true);
  assert.equal(S4.said.rat, true);
  assert.equal(outcome(S4, S4.said)[0], 'Chip says yes. He says it to the door.');
});

test('laySum and boardLaySum match exact wording and only show when true', () => {
  const S1 = setupTriple(16, { you: 7, matron: 5, chip: 3, show: 23 });
  const sum1 = laySum(S1, 'you', 'chip', 'matron');
  assert.equal(sum1.kind, 'safe');
  assert.equal(laySumText(sum1), 'You’re two nights ahead. If Chip has it after tonight, the Matron can’t catch you.');
  assert.equal(laySumText(boardLaySum(S1)), 'You’re two nights ahead. If Chip has it after tonight, the Matron can’t catch you.');

  const S2 = setupTriple(17, { you: 6, matron: 5, chip: 3, show: 23 });
  const sum2 = laySum(S2, 'you', 'chip', 'matron');
  assert.equal(sum2.kind, 'level');
  assert.equal(laySumText(sum2), 'If Chip has it, the Matron needs the last night. If the Matron has it, she’s level tonight.');

  // Already clinched (8 vs 5 on show 23): no need to show sum
  const S3 = setupTriple(18, { you: 8, matron: 5, chip: 3, show: 23 });
  assert.equal(laySum(S3, 'you', 'chip', 'matron'), null);

  // Target can still catch you (6 vs 5 vs 4 on show 23)
  const S4 = setupTriple(19, { you: 6, matron: 5, chip: 4, show: 23 });
  assert.equal(laySum(S4, 'you', 'chip', 'matron'), null);

  // NPC leader on board
  const S5 = setupTriple(20, { you: 5, matron: 7, chip: 3, champ: 'matron', show: 23 });
  assert.equal(laySumText(boardLaySum(S5)), 'The Matron’s two nights ahead. If Chip has it after tonight, you can’t catch her.');
});

// Set the finish, then let the normal result and end-of-show rules count the night.
function countNight(S, show, winner, loser, third) {
  const b = { a: winner, b: loser, third, title: true, pos: 4, win: winner, lose: loser, done: true };
  Object.assign(S, { show, stage: 'match', match: { phase: 'over', id: 'you' }, card: { ref: 'norris', bouts: [b] } });
  settleBout(S, b, { winner, on: loser, how: 'pin', stars: 3 });
  act(S, { do: 'ok' });
}

test('the two forecasts agree with the finish and the midnight tie-break', () => {
  for (const [leader, other] of [['you', 'matron'], ['matron', 'you']]) {
    for (const level of [false, true]) {
      const S = setupTriple(23, {
        champ: leader,
        you: leader === 'you' ? 6 + Number(!level) : 5,
        matron: leader === 'matron' ? 6 + Number(!level) : 5
      });
      const sum = boardLaySum(S);
      assert.equal(sum.kind, level ? 'level' : 'safe');
      assert.equal(sum.other, other);
      const text = laySumText(sum);
      if (level) assert.match(text, other === 'you' ? /you need the last night. If you have it, you’re level tonight/ : /the Matron needs the last night. If the Matron has it, she’s level tonight/);
      else assert.match(text, /can’t catch/);

      const chipWins = structuredClone(S);
      countNight(chipWins, 23, 'chip', leader, other);
      assert.equal(order(chipWins)[0], leader);
      const chipKeeps = structuredClone(chipWins);
      countNight(chipKeeps, 24, 'chip', other);
      assert.equal(order(chipKeeps)[0], leader);
      countNight(chipWins, 24, other, 'chip');
      assert.equal(order(chipWins)[0], level ? other : leader);

      countNight(S, 23, other, leader, 'chip');
      assert.equal(S.people[other].nights === S.people[leader].nights, level);
      assert.equal(order(S)[0], level ? other : leader);
    }
  }
  const target = setupTriple(24, { you: 3, chip: 5, matron: 6, champ: 'matron' });
  assert.match(laySumText(boardLaySum(target)), /^If you have it, Chip needs the last night/);
});

test('triple threat lay down applies exact costs, favour, receipt, court, Courier, memory, and 1 go limit', () => {
  let wonS = null, failedS = null;
  for (let seed = 1; seed <= 80 && (!wonS || !failedS); seed++) {
    const S = setupTriple(seed, { you: 6, matron: 5, chip: 3 });
    act(S, { do: 'talk', who: 'chip', k: 'pinme' });
    if (!toThree(S)) continue;
    const opt = options(S).find(o => o.k === 'lay');
    assert.ok(opt);
    const [h, stakes, debts] = layLabel(S, opt);
    assert.equal(h, 'Lie down for Chip');
    assert.match(stakes, /Office down 7, Noise down 12 and 50% for court/);
    assert.equal(debts, 'The Matron gets a receipt, and Chip owes you one on a pin.');
    assert.match(layNote(S, opt), /If Chip has it, the Matron needs the last night/);
    const offBefore = S.people.you.office;
    const meterBefore = S.match.meter;
    act(S, { do: 'round', k: 'lay' });
    if (S.match.phase === 'over' && S.match.res?.winner === 'chip') {
      assert.equal(S.champ, 'chip');
      assert.equal(S.people.you.office, offBefore - 7);
      assert.ok(favour(S, 'chip', 'you'));
      assert.ok(receipt(S, 'matron', 'you'));
      assert.equal(S.match.meter, meterBefore + WORK.lay.noise);
      assert.equal(review(S, S.match.res), 'The Courier says that he’s seen better acting at the school.');
      assert.equal(layMemory(S).text, 'At Kettle Point, you lay down for Chip. The Matron was one second away.');
      assert.ok(memories(S).some(m => m.text.includes('At Kettle Point, you lay down for Chip')));
      assert.match(yearText({ ...S, year: { winner: 'you' } }), /At Kettle Point, you lay down for Chip/);
      wonS = S;
    } else if (S.match.phase === 'three') {
      assert.ok(receipt(S, 'matron', 'you'));
      assert.ok(!options(S).some(o => o.k === 'lay'), 'only one go at lying down');
      failedS = S;
    }
  }
  assert.ok(wonS, 'lay down succeeded in at least one seed');
  assert.ok(failedS, 'lay down failed/saved in at least one seed');
  const c = { show: 23, who: 'you', k: 'lay', by: 'matron', forWho: 'chip', weight: 2 };
  const ch = charge(wonS, c);
  assert.equal(ch.h, 'You’re up for lying down');
  assert.equal(ch.t, 'You lay down for Chip. You picked who to lie down for.');
});

test('sentOut reduces save odds to 10% and NPC champion can lie down with true rumour', () => {
  const S = setupTriple(31);
  if (!toThree(S)) return;
  S.match.sentOut = 'matron';
  const o = layOdds(S, S.match, 'you');
  assert.equal(o.sentOut, true);
  assert.equal(o.pSaveVisible, WORK.lay.out);

  // NPC champion lying down
  const S2 = setupTriple(40, { you: 5, matron: 6, chip: 2, champ: 'matron' });
  S2.like.matron.you = -3;
  S2.like.matron.chip = 2;
  S2.work = { rng: 123, hist: {}, npcLay: { show: 23, by: 'matron', to: 'chip' }, npcLayDone: true };
  assert.match(rumourText(S2, 'vic', { k: 'npcLay', who: 'matron', on: 'chip' }), /The Matron’s going to lie down for Chip tonight/);
  act(S2, { do: 'bell' });
  act(S2, { do: 'round', k: 'work' });
  assert.equal(S2.match.phase, 'rush');
  assert.deepEqual(S2.match.npcLay, { by: 'matron', to: 'chip' });
  assert.ok(layBeat(S2, S2.match.log.at(-1)).includes('waves Chip over'));
  act(S2, { do: 'round', k: 'wait' });
  assert.equal(S2.match.phase, 'over');
  assert.equal(S2.match.res.winner, 'chip');
  assert.equal(S2.champ, 'chip');
  assert.ok(receipt(S2, 'you', 'matron'));
});

test('the booked and ordinary give buttons describe the actual Office and favour', () => {
  for (const champ of ['you', 'vic']) for (const asked of [false, true]) {
    const S = newGame({ seed: 11 });
    const b = { a: 'you', b: 'vic', win: 'you', lose: 'vic', title: true, pos: 4 };
    Object.assign(S, { stage: 'match', champ, card: { ...S.card, bouts: [b] },
      match: { id: 'you', x: 'vic', booked: 'win', title: true, phase: 'cover', log: [], used: [], meter: 60 } });
    if (asked) {
      S.asks = { k: 'nephew' };
      promise(S, 'you', 'vic', 'lie');
    }
    const before = S.people.you.office;
    const [, label] = endingText(S, 'give');
    assert.match(label, asked ? /Office up 2.*keep your word/ : /Office down 7.*owe you one/);
    assert.match(label, champ === 'you' ? /take the belt/ : /keep the belt/);
    act(S, { do: 'last', k: 'give' });
    assert.equal(S.champ, 'vic');
    assert.equal(S.people.you.office - before, asked ? 2 : -7);
    assert.equal(!!favour(S, 'vic', 'you'), !asked);
  }
});

test('a hidden warning only comes out after the try and never alters the visible chance', () => {
  const shown = [];
  for (const warned of [false, true]) {
    const S = setupTriple(2);
    S.like.chip.matron = 2;
    let rng = 1;
    while ((roll({ rng }) < WORK.lay.warn) !== warned) rng++;
    ensureWork(S).rng = rng;
    act(S, { do: 'talk', who: 'chip', k: 'pinme' });
    assert.equal(S.did.pinme.warned, warned);
    assert.ok(!Object.hasOwn(S.said, 'warned'));
    assert.ok(toThree(S));
    shown.push(layLabel(S, options(S).find(o => o.k === 'lay')));
    assert.ok(!S.match.log.some(e => e.k === 'layWarned'));
    act(S, { do: 'round', k: 'lay' });
    assert.equal(S.match.log.filter(e => e.k === 'layWarned').length, Number(warned));
  }
  assert.deepEqual(shown[0], shown[1]);
});

test('a booked lay-down has no Office penalty, for the belt or the Halloway place', () => {
  for (const title of [true, false]) {
    const S = setupTriple(2, { title });
    S.card.bouts[0].win = 'chip';
    assert.ok(toThree(S));
    const o = options(S).find(q => q.k === 'lay');
    const [, stakes] = layLabel(S, o);
    assert.equal(o.bookedThis, true);
    assert.match(stakes, /as booked/);
    assert.doesNotMatch(stakes, /Office down/);
    let rng = 1;
    while (true) {
      const draw = { rng };
      if (roll(draw) < o.pCover && roll(draw) >= o.pSaveVisible) break;
      rng++;
    }
    ensureWork(S).rng = rng;
    const before = S.people.you.office;
    act(S, { do: 'round', k: 'lay' });
    assert.equal(S.match.res.how, 'pin');
    assert.equal(S.match.res.laid, 'chip');
    assert.equal(S.people.you.office - before, S.match.res.stars >= 3.5 ? 5 : 3);
    assert.equal(title ? S.champ : S.finalist, 'chip');
    if (!title) assert.equal(S.champ, 'you');
  }
});
