// Check every narrative sentence shown on tour screens, on all seats of 300 tours.
import assert from 'node:assert/strict';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { npcInstantAnswer } from '../mates/choices.js';
import { begin, close } from '../mates/tour.js';
import { hexRoll } from '../mates/table.js';
import { view } from '../mates/view.js';
import { threatSays } from '../story/debts.js';
import { ownPage } from '../story/mates/match.js';
import { replayPages } from '../story/mates/replay.js';
import { payProse, titlePage } from '../story/mates/title.js';
import { instantWords, mateEnvelopeVoice, npcNoticeLine } from '../story/mates/voices.js';
import { name, REF, TOWNS, VISIT } from '../story/mates/words.js';

const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const splitSentences = text => text
  .replace(/([.!?]["”’]?)\s+(?=[A-Z“"‘])/g, '$1\n')
  .split('\n')
  .map(s => s.trim())
  .filter(Boolean);

const normalize = (sentence, v) => {
  const labels = [
    ...Object.keys(v.roster).map(id => name(v, id)),
    ...Object.values(TOWNS).map(t => t.n),
    ...Object.values(REF),
    v.card.date, v.last?.date
  ].filter(Boolean);
  let out = sentence.replace(/^[“"‘']|[”"’']$/g, '').trim();
  // Strip any short leading location/prepositional opener so prefix tricks can never pass.
  out = out.replace(/^(?:by|beside|under|at|on|over|across|from|next to|behind|near|in|before|after)\b[^,.!?]{0,32},\s+/i, '');
  out = out.toLowerCase();
  for (const label of labels.sort((a, b) => b.length - a.length)) {
    const escaped = escapeRe(label);
    out = out.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'giu'), '');
  }
  return out
    .replace(/\$[\d,.]+/g, '')
    .replace(/\b\d+(?:\.\d+)?\s+stars?\b/g, '')
    .replace(/[\p{P}\p{Z}]+/gu, ' ')
    .trim();
};

let sentences = 0;
for (let seed = 0; seed < 300; seed++) {
  let tour = begin({ seed: hexRoll('words', seed), players: [{}, {}, {}] });
  const seen = Object.fromEntries(tour.humans.map(id => [id, new Set()]));
  const add = (v, text, context = '') => {
    if (!text) return;
    for (const raw of splitSentences(text)) {
      const key = normalize(raw, v);
      const words = key ? key.split(' ').filter(Boolean) : [];
      if (words.length < 3) continue;
      assert.ok(!seen[v.seat].has(key), `Repeat on tour ${seed}, show ${v.show}, ${v.seat} (${context}): ${raw}`);
      seen[v.seat].add(key);
      sentences++;
    }
  };
  while (!tour.done) {
    const visit = tour.visit;
    const sheets = {};
    for (const seat of tour.humans) {
      const v = view(tour, seat);
      const opts = { sort: tour.people[seat].sort };
      add(v, VISIT[visit - 1][v.show - 1], 'visit');
      if (visit === 2) {
        for (const n of v.notices) if (n.k === 'npcWord') add(v, npcNoticeLine(v, n), 'npcWord');
        for (const e of v.incoming) add(v, mateEnvelopeVoice(v, e), 'envelope');
      }
      const sheet = visit === 1 ? fillVisit1(v, 'mate', opts) : fillVisit2(v, 'mate', opts);
      sheets[seat] = sheet;
      if (visit === 1) {
        for (const [slot, action] of (sheet.things || []).entries()) {
          if (!['npc', 'mic'].includes(action.do)) continue;
          const ans = npcInstantAnswer(tour, seat, action);
          if (action.k === 'hang' && ans.fact) continue;
          add(v, instantWords(v, slot, action, ans), `${action.do}:${action.k || ''}`);
        }
      }
    }
    tour = close(tour, sheets, hexRoll('word turn', seed, tour.turn));
    if (visit === 1) continue;
    for (const seat of tour.humans) {
      const v = view(tour, seat), last = v.last;
      const own = last.results.find(r => r.a === seat || r.b === seat);
      const main = last.results.find(r => r.title);
      const other = main && main !== own ? main : null;
      for (const step of replayPages(v)) {
        if (step.kind === 'pay') {
          add(v, payProse(v), 'pay');
        } else if (step.kind === 'title' || step.kind === 'title-cover') {
          const tp = titlePage(v, other, step.kind);
          if (tp.lines) for (const line of tp.lines) add(v, line, step.kind);
          if (tp.lead) add(v, tp.lead, `${step.kind}:lead`);
          if (tp.after) add(v, tp.after, `${step.kind}:after`);
        } else {
          const op = ownPage(v, own, step);
          if (op.lines) for (const line of op.lines) {
            if (step.kind === 'result' && line === op.lines[0]) continue;
            add(v, line, step.kind);
          }
          if (op.lead) add(v, op.lead, `${step.kind}:lead`);
          if (op.after) add(v, op.after, `${step.kind}:after`);
        }
      }
      const threat = last.myBills.find(b => ['lost', 'warn'].includes(b.how));
      if (threat) for (const line of threatSays({ burden: v.me.burden }, { what: threat.how })) add(v, line, 'threat');
    }
  }
}
console.log(`300 tours × 3 seats, ${sentences} sentences, zero normalized repeats.`);
