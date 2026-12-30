import assert from 'node:assert/strict';
import test from 'node:test';
import { act, newGame } from '../rules/flow.js';
import { nextScore } from '../rules/state.js';
import { openStudio, studioChoices, studioOdds } from '../rules/studio.js';
import { PLUS } from '../rules/plus.js';
import { mend } from '../rules/mend.js';
import { studioAfter, studioIntro } from '../story/studio.js';

function morning(show, champion, score) {
  const S = newGame({ seed: 11 });
  Object.assign(S, { stage: 'town', show, champ: champion ? 'you' : 'colt', wonAt: 1, time: 3 });
  Object.assign(S.people.you, { body: 90, cash: 100, over: score, word: score, office: score, burn: score });
  S.card.bouts = [{ a: 'you', b: 'silk', win: 'silk', lose: 'you', title: champion }];
  return S;
}
const pick = (S, k) => act(S, { do: 'plus', k });
const saved = S => mend(JSON.parse(JSON.stringify(S)));
const score = (S, k) => S.people.you[k];

test('each studio answer has the stated costs, leaves the booking, and resumes after reload', () => {
  for (const champ of [false, true]) for (const stat of [0, 100]) for (const local of [false, true]) {
    const S = morning(local ? 11 : 5, champ, stat), rng = S.rng;
    openStudio(S, 'you');
    assert.equal(S.plus.page.winning, champ || stat >= PLUS.studio.winning);
    for (const k of studioChoices(S, S.plus.page)) {
      const C = saved(S);
      const forecast = Object.entries(PLUS.studio.match[k]).map(([stat, n]) => [stat, nextScore(C.people.you, stat, n)]);
      const stage = k === 'bed' ? 'town' : 'plus';
      pick(C, k);
      assert.equal(C.stage, stage);
      for (const [stat, expected] of forecast) assert.equal(score(C, stat), expected, k + '.' + stat);
      assert.equal(C.champ, S.champ);
      assert.equal(C.time, S.time);
      assert.equal(C.rng, rng);
      assert.deepEqual(C.card.bouts, S.card.bouts);
      if (stage !== 'plus') continue;
      for (const mic of studioChoices(C, C.plus.page)) {
        const T = saved(C);
        const expected = Math.min(1, Math.max(0, studioOdds(T, 'you')));
        assert.equal(expected, studioOdds(T, 'you'));
        pick(T, mic);
        const seen = T.plus.studios.you.result;
        assert.equal(T.stage, 'town');
        const v = PLUS.studio.mic[mic];
        assert.equal(score(T, 'over'), nextScore(C.people.you, 'over', seen.good ? v.good : v.bad));
        assert.equal(score(T, 'office'), nextScore(C.people.you, 'office', v.office));
        assert.equal(score(T, 'burn'), nextScore(C.people.you, 'burn', PLUS.studio.burn));
        assert.equal(score(T, 'cash') - score(C, 'cash'), seen.winning ? PLUS.studio.pay : 0);
        assert.ok(studioAfter(seen));
      }
    }
  }
});

test('four local vignettes are distinct, and there’s no winter microphone pitch to the big company', () => {
  const seen = new Set();
  for (const show of [5, 11, 17, 23]) {
    const S = morning(show, true, 40);
    openStudio(S, 'you');
    for (const t of studioIntro(S.plus.page)) {
      assert.ok(!seen.has(t));
      seen.add(t);
    }
    pick(S, 'look');
    assert.equal(studioChoices(S, S.plus.page).includes('titan'), show > 5);
  }
});

test('the losing studio booking takes the highest fit wrestler in line and stays in the morning', () => {
  const S = morning(5, false, 0);
  S.line = [{ id: 'vic' }, { id: 'presidente' }, { id: 'silk' }];
  S.people.vic.out = 1;
  openStudio(S, 'you');
  assert.equal(S.plus.page.other, 'presidente');
  for (const tour of [1, 2, 3, 4]) {
    const text = studioIntro({ winning: false, tour, other: 'matron' }).join(' ');
    assert.doesNotMatch(text, /\btonight\b/i);
  }
});
