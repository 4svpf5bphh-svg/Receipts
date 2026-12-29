// node tools/last-lines.js [years]
import assert from 'node:assert/strict';
import { play } from './bots.js';
import { holdWords, holdResult, missingWords, beltWageLines, beltMotelText, beltMorning } from '../story/bag.js';
import { cardHand, cardResult, cardTable } from '../story/cards.js';
import { studioAfter, studioIntro, studioMatch, studioMicIntro, studioMemory } from '../story/studio.js';
import { afternoonAfter, afternoonWords } from '../story/afternoon.js';
import { beltReturned } from '../rules/bag.js';
import { afternoonResult } from '../rules/afternoon.js';
import { studioLocals, studioResult } from '../rules/studio.js';

const count = Number(process.argv[2] || 200), bots = ['sharp', 'gambler', 'holdout', 'telly', 'afternoons', 'random'];
const failures = [];
let lines = 0;
for (let seed = 1; seed <= count; seed++) {
  const words = new Set(), viewed = new Set();
  function read(key, text) {
    if (viewed.has(key)) return;
    viewed.add(key);
    for (const line of text.filter(Boolean)) {
      if (words.has(line)) failures.push(`${seed}, ${key}: ${line}`);
      words.add(line);
      lines++;
    }
  }
  function readPage(S) {
    const q = S.plus.page, number = S.show + ':';
    if (q.kind === 'cards') {
      const text = q.answer ? cardResult(S, q) : q.step === 'table' ? cardTable(S, 'you', q).slice(0, q.playedBefore ? 1 : 2) : cardHand(q);
      read(number + 'cards-' + (q.answer || q.step), text);
    }
    if (q.kind === 'beltHold' || q.kind === 'beltMoney')
      read(number + q.kind + (q.answer || ''), q.answer ? [holdResult(q, S.show)] : holdWords(q, S.show));
    if (q.kind === 'beltMissing') read(number + 'find-' + (q.last || ''), missingWords(q));
    if (q.kind === 'studio')
      read(number + 'studio-' + q.step, q.step === 'match' ? studioIntro(q) : [studioMatch(q), studioMicIntro(q)]);
    if (q.kind === 'afternoon') read(number + 'afternoon', afternoonWords(S, q).slice(0, 1));
  }
  const S = play(seed, bots[seed % bots.length], { shows: 24, each(state) {
    if (state.stage === 'plus') readPage(state);
    if (state.stage === 'after') read(state.show + ':wages', beltWageLines(state));
    if (state.stage === 'night' && state.night.step === 'ride' && state.night.beltDesk !== undefined)
      read(state.show + ':desk', [beltMotelText(state.night.beltDesk, state.show)]);
    if (state.stage === 'eve') {
      const returned = beltReturned(state, 'you');
      if (returned?.show === state.show - 1) read(state.show + ':returned', [beltMorning(returned)]);
    }
    if (state.stage === 'town' || state.stage === 'doctor') {
      const studio = studioResult(state, 'you'), afternoon = afternoonResult(state, 'you');
      if (studio) read(state.show + ':studio-outcome', [studioAfter(studio)]);
      if (afternoon) read(state.show + ':afternoon-outcome', afternoonAfter(afternoon));
    }
  } });
  read('year', [studioMemory(studioLocals(S, 'you'))]);
}
assert.equal(failures.length, 0, failures.slice(0, 20).join('\n'));
console.log(`${lines} original story lines in ${count} years, without repeats`);
