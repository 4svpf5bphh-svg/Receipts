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

import { WHO } from '../story/people.js';
import { SHOWS } from '../rules/table.js';

const NAMES = [...new Set(Object.entries(WHO).filter(([k]) => !['you', 'office'].includes(k))
  .flatMap(([, v]) => [v.full, v.n]))].sort((a, b) => b.length - a.length);
const DATES = [...new Set(SHOWS.map(s => s.date))].sort((a, b) => b.length - a.length);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const nameRe = new RegExp(`\\b(?:${NAMES.map(esc).join('|')})\\b`, 'gi');
const dateRe = new RegExp(`\\b(?:${DATES.map(esc).join('|')}|New Year[’']s Eve|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December)\\b`, 'gi');
const amountRe = /\$\d+|\b(?:\d+|no|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:-[a-z]+)?\s+dollars?\b|\b\d+\b/gi;
const pronRe = /\b(?:he|she|him|her|his|hers|himself|herself)\b/gi;
const norm = s => s
  .replace(/<[^>]+>/g, '')
  .replace(dateRe, '<date>')
  .replace(amountRe, '<amt>')
  .replace(nameRe, '<name>')
  .replace(pronRe, '<p>')
  .replace(/\s+/g, ' ')
  .trim()
  .toLowerCase();
const splitSentences = s => s.split(/(?<=[.!?][”"]?)\s+(?=[A-Z“"‘'$0-9])/).map(t => t.trim()).filter(Boolean);

const count = Number(process.argv[2] || 200), bots = ['sharp', 'gambler', 'holdout', 'telly', 'afternoons', 'random'];
const failures = [];
let lines = 0;
for (let seed = 1; seed <= count; seed++) {
  const words = new Set(), viewed = new Set();
  function read(key, text) {
    if (viewed.has(key)) return;
    viewed.add(key);
    for (const para of text.filter(Boolean)) {
      for (const sentence of splitSentences(para)) {
        const clean = norm(sentence);
        if (!clean) continue;
        if (words.has(clean)) failures.push(`${seed}, ${key}: ${sentence}`);
        words.add(clean);
        lines++;
      }
    }
  }
  function readPage(S) {
    const q = S.plus.page, number = S.show + ':';
    if (q.kind === 'cards') {
      const text = q.answer ? (q.answer === 'listen' ? cardResult(S, q).slice(0, 2) : cardResult(S, q))
        : q.step === 'table' ? cardTable(S, 'you', q).slice(0, q.playedBefore ? 1 : 2) : cardHand(q);
      read(number + 'cards-' + (q.answer || q.step), text);
    }
    if (q.kind === 'beltHold' || q.kind === 'beltMoney')
      read(number + q.kind + (q.answer || ''), q.answer ? [holdResult(q)] : holdWords(q));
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
