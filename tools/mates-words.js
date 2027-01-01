// Check the six-show prose on both passes of 300 same-name pairs.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { npcInstantAnswer } from '../mates/choices.js';
import { claimOf } from '../mates/facts.js';
import { begin, close } from '../mates/tour.js';
import { hexRoll } from '../mates/table.js';
import { view } from '../mates/view.js';
import { threatSays } from '../story/debts.js';
import { askSub, billNote, BILL_NOTE, bookingReasons, courtCharge, envelopeLine, envelopeSub, replyLine, tinInfo, youSummary } from '../story/mates/info.js';
import { ownPage } from '../story/mates/match.js';
import { replayPages } from '../story/mates/replay.js';
import { payProse, titlePage } from '../story/mates/title.js';
import { instantWords, mateEnvelopeVoice, npcNoticeLine } from '../story/mates/voices.js';
import { claim, name, reckoning, REF, report, TOWNS, visitProse } from '../story/mates/words.js';
import { checkCloserWords } from './mates-closer-words.js';
import { checkWords, sentences } from './mates-copy-check.js';

const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const labelsByNames = new Map();
function namesPattern(v) {
  const labels = [
    ...Object.keys(v.roster).map(id => name(v, id)),
    ...Object.values(TOWNS).map(t => t.n),
    ...Object.values(REF),
    v.card.date, v.last?.date
  ].filter(Boolean).sort((a, b) => b.length - a.length);
  const key = labels.join('\n');
  if (!labelsByNames.has(key)) {
    labelsByNames.set(key, new RegExp(`(?<![\\p{L}\\p{N}])(?:${labels.map(escapeRe).join('|')})(?![\\p{L}\\p{N}])`, 'giu'));
  }
  return labelsByNames.get(key);
}

const normalize = (sentence, names) => sentence
  .replace(/^["“‘']|["”’']$/g, '').trim()
  // A location stuck on the beginning doesn't make an old line new.
  .replace(/^(?:by|beside|under|at|on|over|across|from|next to|behind|near|in|before|after)\b[^,.!?]{0,32},\s+/i, '')
  .toLowerCase().replace(names, '')
  .replace(/\$[\d,.]+/g, '')
  .replace(/\b\d+(?:\.\d+)?\s+stars?\b/g, '')
  .replace(/[\p{P}\p{Z}]+/gu, ' ')
  .trim();

let checked = 0;
function checkTour(seed, tourNumber) {
  const shelf = tourNumber === 1 ? 'words' : 'words again';
  let tour = begin({ seed: hexRoll(shelf, seed), players: [{}, {}, {}] });
  const seen = Object.fromEntries(tour.humans.map(id => [id, new Set()]));

  function reader(v, replay = false) {
    const names = namesPattern(v);
    const { show, date } = replay ? v.last : v.card;
    return (text, context, { story = true, label = false } = {}) => {
      if (!text) return;
      checkWords(text, { show, date, context: `Tour ${seed}/${tourNumber}, ${v.seat}, ${context}`, label });
      checked++;
      if (!story) return;
      for (const raw of sentences(text)) {
        const key = normalize(raw, names);
        if (!key || key.split(' ').length < 3) continue;
        assert.ok(!seen[v.seat].has(key), `Repeat on ${seed}/${tourNumber}, show ${show}, ${v.seat} (${context}): ${raw}`);
        seen[v.seat].add(key);
      }
    };
  }

  while (!tour.done) {
    const visit = tour.visit;
    const sheets = {};
    for (const seat of tour.humans) {
      const v = { ...view(tour, seat), tourNumber };
      const add = reader(v);
      const stateLine = (text, context) => add(text, context, { story: false });
      const opts = { sort: tour.people[seat].sort };
      add(visitProse(v), 'visit');
      for (const line of bookingReasons(v)) stateLine(line, 'booking');
      for (const line of Object.values(youSummary(v)).flat()) stateLine(line, 'about you');
      if (v.tin) stateLine(tinInfo(v)?.desc, 'tin');
      if (v.court) for (const line of Object.values(courtCharge(v, v.court))) stateLine(line, 'court');
      if (visit === 2) {
        for (const n of v.notices) {
          if (n.k === 'npcWord') add(npcNoticeLine(v, n), 'npcWord', { label: true });
          if (n.k === 'stir') stateLine(`${name(v, n.from)} says ${claim(v, n)}.`, 'received story');
        }
        for (const e of v.incoming) {
          add(mateEnvelopeVoice(v, e), 'envelope voice');
          stateLine(envelopeLine(v, e), 'envelope');
          stateLine(envelopeSub(v, e), 'envelope note');
        }
        for (const kind of Object.keys(BILL_NOTE)) stateLine(billNote(v, kind), 'bill');
      }
      const sheet = visit === 1 ? fillVisit1(v, 'mate', opts) : fillVisit2(v, 'mate', opts);
      sheets[seat] = sheet;
      if (visit === 1) {
        for (const [mate, offers] of Object.entries(v.envelopeChoices)) {
          for (const offer of offers) stateLine(askSub(v, mate, offer), 'envelope menu');
        }
        for (const fact of v.facts) if (claimOf(fact)) stateLine(claim(v, { ...fact, ...claimOf(fact) }), 'known story');
        for (const [slot, action] of (sheet.things || []).entries()) {
          if (!['npc', 'mic'].includes(action.do)) continue;
          const ans = npcInstantAnswer(tour, seat, action);
          const line = instantWords(v, slot, action, ans);
          add(line, `${action.do}:${action.k || ''}`, { story: action.k !== 'hang' || !ans.fact });
        }
      }
    }
    tour = close(tour, sheets, hexRoll(`word turn ${tourNumber === 1 ? '' : 'again'}`.trim(), seed, tour.turn));
    if (visit === 1) continue;
    for (const seat of tour.humans) {
      const v = { ...view(tour, seat), tourNumber }, last = v.last;
      const add = reader(v, true);
      const own = last.results.find(r => r.a === seat || r.b === seat);
      const otherTitle = last.results.find(r => r.title && r !== own);
      for (const step of replayPages(v)) {
        if (step.kind === 'pay') {
          add(payProse(v), 'pay');
          for (const reply of last.myReplies) add(replyLine(v, reply), 'answer', { story: false });
          continue;
        }
        const publicTitle = step.kind.startsWith('title');
        const page = publicTitle ? titlePage(v, otherTitle, step.kind) : ownPage(v, own, step);
        add(page.title, step.kind, { story: false, label: true });
        for (const [i, line] of (page.lines || []).entries()) {
          add(line, step.kind, { story: step.kind !== 'result' || i !== 0 });
        }
        add(page.lead, `${step.kind}:lead`);
        add(page.after, `${step.kind}:after`);
      }
      const threat = last.myBills.find(b => ['lost', 'warn'].includes(b.how));
      if (threat) for (const line of threatSays({ burden: v.me.burden }, { what: threat.how })) add(line, 'threat');
      add(report(v), 'copied show', { story: false, label: true });
      if (v.done) {
        for (const summary of Object.values(reckoning(v)).flat()) add(summary, 'last page', { story: false });
      }
    }
  }
  return seen;
}

for (const path of ['story/mates/', 'screens/mates/']) {
  for (const file of readdirSync(new URL('../' + path, import.meta.url)).filter(name => name.endsWith('.js'))) {
    const source = readFileSync(new URL('../' + path + file, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /[—–]/, path + file);
  }
}

let maxShare = 0, secondLines = 0, shared = 0;
for (let seed = 0; seed < 300; seed++) {
  const first = checkTour(seed, 1);
  const second = checkTour(seed, 2);
  for (const [seat, lines] of Object.entries(second)) {
    const repeats = [...lines].filter(line => first[seat].has(line));
    const ratio = repeats.length / lines.size;
    assert.ok(ratio <= 0.1, `Second tour ${seed}, ${seat}: ${repeats.length}/${lines.size} shared lines. ${repeats.join(' | ')}`);
    maxShare = Math.max(ratio, maxShare);
    shared += repeats.length;
    secondLines += lines.size;
  }
}
console.log(`300 tours × 3 seats, twice: ${checked} lines checked, zero normalized repeats within a tour. Second-tour overlap ${shared}/${secondLines}, maximum ${(maxShare * 100).toFixed(2)}% on one seat.`);
checkCloserWords(300);
if (process.argv.includes('--friends')) checkCloserWords(300, true);
