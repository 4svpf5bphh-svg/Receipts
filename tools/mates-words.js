// Check the narrative lines used by the tour screens, on all seats of 300 tours.
import assert from 'node:assert/strict';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { npcInstantAnswer } from '../mates/choices.js';
import { begin, close } from '../mates/tour.js';
import { hexRoll } from '../mates/table.js';
import { view } from '../mates/view.js';
import { threatSays } from '../story/debts.js';
import { instantWords, name, PLAYBACK, TOWNS, VISIT } from '../story/mates/words.js';

const normalize = (line, v) => {
  const names = [...Object.keys(v.roster).map(id => name(v, id)),
    ...Object.values(TOWNS).map(t => t.n), v.card.date, v.last?.date].filter(Boolean);
  let result = line.toLowerCase();
  for (const label of names.sort((a, b) => b.length - a.length)) {
    const escaped = RegExp.escape(label);
    result = result.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'giu'), '');
  }
  return result.replace(/\$[\d,.]+/g, '').replace(/[\p{P}\p{Z}]+/gu, ' ').trim();
};
let lines = 0;
for (let seed = 0; seed < 300; seed++) {
  let tour = begin({ seed: hexRoll('words', seed), players: [{}, {}, {}] });
  const seen = Object.fromEntries(tour.humans.map(id => [id, new Set()]));
  const add = (v, line) => {
    const key = normalize(line, v);
    assert.ok(key && !seen[v.seat].has(key), `Repeat on tour ${seed}, show ${v.show}, ${v.seat}: ${line}`);
    seen[v.seat].add(key);
    lines++;
  };
  while (!tour.done) {
    const visit = tour.visit, show = tour.show;
    const sheets = {};
    for (const seat of tour.humans) {
      const v = view(tour, seat);
      const opts = { sort: tour.people[seat].sort };
      add(v, VISIT[visit - 1][show - 1]);
      const sheet = visit === 1 ? fillVisit1(v, 'mate', opts) : fillVisit2(v, 'mate', opts);
      sheets[seat] = sheet;
      if (visit === 1) {
        for (const [slot, action] of (sheet.things || []).entries()) {
          if (!['npc', 'mic'].includes(action.do)) continue;
          add(v, instantWords(v, slot, action, npcInstantAnswer(tour, seat, action)));
        }
      }
    }
    tour = close(tour, sheets, hexRoll('word turn', seed, tour.turn));
    if (visit === 1) continue;
    for (const seat of tour.humans) {
      const v = view(tour, seat), last = v.last;
      const own = last.results.find(r => r.a === seat || r.b === seat);
      for (const key of ['opening', 'middle', 'agreement', 'cover', 'title', 'pay']) {
        if (key === 'title' ? last.results.some(r => r.title && own !== r) : key === 'pay' || own) add(v, PLAYBACK[key][show - 1]);
      }
      const threat = last.myBills.find(b => ['lost', 'warn'].includes(b.how));
      if (threat) for (const line of threatSays({ burden: v.me.burden }, { what: threat.how })) add(v, line);
    }
  }
}
console.log(`300 tours × 3 seats, ${lines} lines, zero normalized repeats.`);
