import assert from 'node:assert/strict';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { wordAbout } from '../mates/offers.js';
import { roadOptions, roadOutcome } from '../mates/road.js';
import { boutSeats, hexRoll } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { matchPage } from '../story/mates/match-page.js';
import { offerLine, offerResult } from '../story/mates/offers.js';
import { greeting, nextGreeting } from '../story/mates/people.js';
import { ROAD_WORDS, roadWords } from '../story/mates/road.js';
import { replayPages } from '../story/mates/replay.js';
import { name, TOWNS } from '../story/mates/words.js';
import { FRIENDS_RULES } from '../mates/plus.js';
import { readFriends, readFriendsPay } from './mates-friends-words.js';
import { checkWords, sentences } from './mates-copy-check.js';

export function checkCloserWords(count = 300, friends = false) {
  const roadUsed = new Set(), repeats = new Map();
  let lines = 0, greeted = 0, quiet = 0;
  for (let i = 0; i < count; i++) {
    for (const shelf of [0, 1]) {
      const seed = hexRoll('closer words', i, shelf);
      let S = begin({ seed, rules: friends ? FRIENDS_RULES : 2, shelf, players: Array.from({ length: 2 + i % 3 }, () => ({})) });
      const seen = Object.fromEntries(S.humans.map(id => [id, new Set()]));
      const heard = Object.fromEntries(S.humans.map(id => [id, []]));
      function read(v, text, kind, show = v.show, date = v.card.date) {
        if (!text) return;
        checkWords(text, { show, date, context: `Closer pair ${i}, shelf ${shelf}, ${v.seat}, ${kind}` });
        for (const raw of sentences(text)) {
          let normal = raw.toLowerCase();
          for (const id of Object.keys(v.roster)) normal = normal.replaceAll(name(v, id).toLowerCase(), '');
          for (const town of Object.values(TOWNS)) normal = normal.replaceAll(town.n.toLowerCase(), '');
          normal = normal.replace(/\$[\d,.]+|\p{P}/gu, '').replace(/\s+/g, ' ').trim();
          if (normal.split(' ').length < 3 || /^does the same$|^(?:you )?(?:hits?|leaves?) .*(?:back|alone) as well$|^(?:hits|leaves) (?:back|alone) as well$/.test(normal)) continue;
          if (/\bstars$|looked after$/.test(normal)) continue;
          if (seen[v.seat].has(normal)) repeats.set(normal, `pair ${i}, shelf ${shelf}, show ${show}, ${v.seat}, ${kind}: ${raw}`);
          seen[v.seat].add(normal);
          lines++;
        }
      }
      const next = v => (v.visit === 1 ? fillVisit1 : fillVisit2)(v, 'mate', { sort: S.people[v.seat].sort });
      while (!S.done) {
        const sheets = Object.fromEntries(S.humans.map(id => {
          const v = view(S, id);
          const sheet = next(v);
          if (friends) readFriends(v, sheet, (line, kind) => read(v, line, kind),
            (line, kind) => line && checkWords(line, { ...v.card, context: kind, label: true }));
          for (const wrestler of v.npcs) {
            const key = nextGreeting(v, wrestler, heard[id]);
            if (!key) { quiet++; continue; }
            heard[id].push(key);
            greeted++;
            read(v, greeting(key), 'greeting');
          }
          if (v.offer) {
            read(v, offerLine(v, v.offer), 'offer');
            const answer = sheet.offer || 'no';
            const fact = v.offer.kind === 'tell' && answer !== 'no' ? wordAbout(v, v.offer, answer) : null;
            read(v, offerResult(v, v.offer, answer, fact), 'answer');
          }
          if (v.road) {
            const answer = sheet.road ?? (v.road.group ? 'leave' : roadOptions(v.road, v.me.cash).at(-1));
            const words = roadWords(v, answer, roadOutcome(v.road, answer, v.prevRoll, id));
            roadUsed.add(words.title);
            read(v, words.story, 'road', v.road.show, v.last.date);
            if (!v.road.group) read(v, words.result, 'road answer', v.road.show, v.last.date);
          }
          return [id, sheet];
        }));
        const replay = S.visit === 2;
        S = close(S, sheets, hexRoll(seed, S.turn));
        if (replay) for (const id of S.humans) {
          const v = view(S, id);
          if (friends) readFriendsPay(v, (line, kind) => read(v, line, kind, v.last.show, v.last.date),
            (line, kind) => line && checkWords(line, { ...v.last, context: kind, label: true }));
          const own = v.last.results.find(r => boutSeats(r).includes(id));
          const title = v.last.results.find(r => r.title && r !== own);
          for (const step of replayPages(v)) {
            if (step.kind === 'pay') continue;
            const r = step.kind.startsWith('title') ? title : own;
            const page = matchPage(v, r, step);
            for (const line of [...(page.lines || []), page.lead, page.after].filter(Boolean)) {
              if (r.kind === 'rope') assert.doesNotMatch(line, /\b(?:pin|cover|kick out)\b/i);
              read(v, line, `${r.kind || (r.c ? 'three' : 'match')} ${step.kind}`, v.last.show, v.last.date);
            }
          }
        }
      }
    }
  }
  assert.equal(repeats.size, 0, `Lines said twice on one tour:\n${[...repeats.values()].join('\n')}`);
  if (count >= 300) assert.equal(roadUsed.size, ROAD_WORDS.flat().length);
  console.log(`${count} pairs of closer tours, ${lines} normalized lines, ${greeted} greetings, ${quiet} visits with nothing left to say, and ${roadUsed.size} road scenes`);
}

if (process.argv[1]?.endsWith('mates-closer-words.js')) checkCloserWords(
  Number(process.argv.find((arg, i) => i >= 2 && /^\d+$/.test(arg)) || 300), process.argv.includes('--friends')
);
