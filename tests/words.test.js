// Every choice has words, every outcome has words, and none of them comes out half filled in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { KINDS, play } from '../tools/bots.js';
import { options } from '../rules/scrap.js';
import { scrapLabel } from '../story/scrap.js';
import { accounts } from '../rules/year.js';
import { account, lines as report, offerLine, verdict as annual } from '../story/year.js';
import { endings } from '../rules/match.js';
import { offers } from '../rules/talk.js';
import { bookerOffers, micOffers } from '../rules/backstage.js';
import { replies } from '../rules/approach.js';
import { behind, billed, lineSays, raceSays, stake, tally, trouble, waitingThere, when } from '../story/eve.js';
import { LETTER_MINE, LETTER_OWED, letter } from '../story/back.js';
import { firstOf } from '../rules/table.js';
import { pleas } from '../rules/court.js';
import { billOffers, dueNow } from '../rules/debts.js';
import { reason } from '../rules/booker.js';
import { SCENES } from '../rules/scenes.js';
import { road } from '../rules/later.js';
import { MOVES } from '../rules/moves.js';
import { MOMENTS } from '../rules/moments.js';
import { MOMENT } from '../story/moments.js';
import { npcs, NPCS, SHOWS, tourOf } from '../rules/table.js';
import { memory, REST } from '../rules/tours.js';
import { between, FLAGS, hello, label, outcome, regard } from '../story/talk.js';
import { approachText, bookerLabel, bookerSays, micLabel, micSays, pillSays, refSays } from '../story/office.js';
import { billLabel, billSaid, billPaid, billText, billWho, news, REASON, result, review, turned, verdict } from '../story/after.js';
import { charge, plea, ruling } from '../story/court.js';
import { ear, tellings } from '../rules/stir.js';
import { cameText, coming, earText, mischief, setSays, tellLabel, wayText } from '../story/stir.js';
import { askText, beat, endingText, entrance } from '../story/match.js';
import { MOVE } from '../story/moves.js';
import { fill } from '../story/people.js';
import { HOME, HOME2, LEVELS, OFF, ON } from '../story/end.js';
import { aim, aimSeen, lines, remembers, soFar, TOWNS } from '../story/start.js';
import { DRIVE, WORDS } from '../story/scenes.js';
import { flag } from '../rules/talk.js';
import { bailed } from '../story/eve.js';
import { hello as lamb, looked, lotText, opened, tinSays } from '../story/shop.js';
import { funeralSays, missedLabel, missedSays, perk } from '../story/debts.js';
import { bedside, outside } from '../story/homes.js';
import { royalBeats, royalLabel, royalSays } from '../story/royal.js';
import { royalChoices } from '../rules/royal.js';
import { ahead, cornerLabel, floorLabel, mateNote, outLabel, pullLabel, rules } from '../story/kinds.js';
import { floors, outside as putTo } from '../rules/jacks.js';
import { corners } from '../rules/tag.js';
import { routes, choices } from '../rules/falls.js';
import { board, fallLabel, routeLabel } from '../story/falls.js';
import { pulls } from '../rules/rope.js';
import { copyText } from '../story/copy.js';
import { wildChoices } from '../rules/wild.js';
import { wildChoiceText, wildOutcomeText, wildView } from '../story/wild.js';
import { dueChoices, planChoices } from '../rules/work.js';
import { askWords, dueLabel, factLines, planChoiceLabel } from '../story/work.js';

const bad = /[{}]|undefined|NaN|\bnull\b|\[object|\byou (is|was|has|does|wants)\b|\bfor he\b/;
const ok = (t, where, max = 260) => {
  assert.equal(typeof t, 'string', where + ' has no words');
  assert.ok(!bad.test(t), where + ': ' + t);
  assert.ok(t.length <= max, `${where} is ${t.length} letters: ${t}`);
};
function read(S) {
  const s = S.said, all = (l, w) => l.forEach((t) => ok(t, w));
  if (s) {
    const lines = s.kind === 'approach' ? [approachText(S, S.asks, 'o', s.k.split('.')[1], s.good)] : { booker: bookerSays, mic: micSays, bill: billSaid }[s.kind]?.(S, s) ?? (s.kind === 'tin' ? tinSays(S, s) : s.kind === 'missed' ? missedSays(S, s) : s.kind === 'funeral' ? funeralSays(s.k) : s.kind === 'ref' ? refSays(s) : s.kind === 'pill' ? pillSays(s.n) : outcome(S, s));
    assert.ok(lines.length, 'nothing said for ' + s.kind + '.' + s.k);
    return all(lines, s.kind + '.' + s.k);
  }
  all([bedside(S), outside(S), ...perk(S)].filter(Boolean), 'debts');
  if (S.stage === 'missed') for (const k of ['who', 'ring', 'rest']) missedLabel(S, k).forEach((t) => ok(t, 'missed', 75));
  if (S.stage === 'town') {
    if (rules(S)) ok(rules(S), 'rules', 160);
    news(S).forEach((t) => ok(t, 'news'));
    const m = memory(S, 'you');
    if (m) ok(remembers(m), 'memory', 130);
  }
  ok(soFar(S), 'so far');
  if (S.stage === 'aim') (S.aims || [S.people.you.agenda]).forEach((a) => aim(a).forEach((t) => ok(t, 'aim')));
  if (S.stage === 'end') {
    ok(copyText(S), 'copy', 1500);
    all(behind(S, firstOf(S.show)).map(([, t]) => t), 'behind');
  }
  if (S.stage === 'eve') all([when(S.show), billed(S), trouble(S), stake(S), lineSays(S), bailed(S), coming(S), ...waitingThere(S)], 'eve');
  if (S.said?.kind === 'set') all(setSays(S.said), 'set');
  if (S.stage === 'after' && cameText(S)) Object.values(cameText(S)).forEach((t) => ok(t, 'came'));
  if (S.stage === 'after') for (const b of S.paid) all([...billPaid(S, b), billWho(S, b)], 'paid');
  if (S.stage === 'end') all(mischief(S, 1).map(([, t]) => t), 'mischief');
  if (S.stage === 'approach') {
    ok(approachText(S, S.asks, 't'), S.asks.k);
    for (const k of replies(S, S.asks)) all(approachText(S, S.asks, 'a', k), S.asks.k + '.' + k);
  }
  if (S.stage === 'after' && S.sold) Object.values(opened(S)).forEach((t) => ok(t, 'opened'));
  if (S.stage === 'back') {
    if (S.lot) all([lamb(S), looked(S.lot), ...lotText(S, S.lot)], 'tin');
    for (const x of npcs(S)) {
      const groups = offers(S, x);
      for (const l of Object.values(groups)) {
        assert.ok(l.length > 0 && l.length <= 3);
        for (const o of l) label(S, x, o).forEach((t) => ok(t, 'offer ' + o.k, 75));
      }
      const list = tellings(S, 'you', x), y = list[0].y;
      for (const o of list) tellLabel(S, x, o).forEach((t) => ok(t, 'tell', 75));
      all([wayText(x, y), earText(x, y, ear(S, 'you', x, y))], 'tell');
      ok(hello(S, x), 'hello');
      ok(fill(regard(S, x), { X: x }), 'regard');
      all(between(S, x), 'between');
      const f = flag(S, x);
      if (f) ok(fill(FLAGS[f], { X: x }), 'flag', 20);
    }
    for (const o of bookerOffers(S)) all(bookerLabel(o), 'booker');
    for (const o of micOffers(S)) all(micLabel(S, o), 'mic');
    for (const l of S.line) ok(REASON[reason(S, l.id)], 'reason');
  }
  if (S.stage === 'match') {
    if (S.match.phase === 'plan') {
      ok(askWords(S), 'work.ask', 200);
      for (const l of factLines(S)) ok(l, 'work.fact', 140);
      for (const o of planChoices(S)) planChoiceLabel(S, o).forEach(t => ok(t, 'work.plan.' + o.k, 160));
    }
    if (S.match.phase === 'due') {
      for (const o of dueChoices(S)) dueLabel(S, o).forEach(t => ok(t, 'work.due.' + o.k, 160));
    }
    for (const o of options(S)) for (const t of scrapLabel(S, o)) ok(t, S.match.phase, 75);
    ok(entrance(S), 'entrance', 90);
    for (const e of S.match.log) ok(beat(S, e), 'beat ' + e.k, 150);
    if (['cover', 'under', 'gift'].includes(S.match.phase)) for (const e of endings(S)) endingText(S, e.k).forEach((t) => ok(fill(t, { X: S.match.x }), 'ending'));
    if (['cover', 'under', 'gift'].includes(S.match.phase)) ok(fill(askText(S), { X: S.match.x }), 'ask');
    const summer = {
      market: () => routes(S, 'you').map(routeLabel),
      firstFall: () => choices(S, 'you').map(k => fallLabel(S.match, k)),
      secondFall: () => choices(S, 'you').map(k => fallLabel(S.match, k))
    };
    if (S.match.pins) ok(board(S.match), 'score');
    const own = { ...summer, pick: () => S.match.four.map((x) => [mateNote(S, x)]), floor: () => floors(S, 'you').map(o => floorLabel(S, o)), corner: () => corners(S, 'you').map((o) => cornerLabel(S, o.k)), rope: () => [[ahead(S)], ...pulls(S, 'you').map((o) => pullLabel(S, o.k))] }[S.match.phase];
    if (own) for (const l of own()) l.forEach((t) => ok(t, S.match.phase, S.match.phase === 'floor' ? 170 : 75));
    if (S.match.kind === 'jacks') outLabel(S, putTo(S, 'you')).forEach((t) => ok(t, 'out', 75));
    if (S.match.res) ok(verdict(S.match.res), 'verdict');
  }
  if (S.stage === 'after') for (const e of S.log.filter((q) => q.k === 'turn')) ok(turned(e), 'turned');
  if (S.stage === 'after') {
    all([tally(S), raceSays(S)], 'race');
    for (const r of S.results) ok(result(S, r), 'result');
    for (const r of S.results.filter((q) => [q.a, q.b].includes('you'))) ok(review(S, r), 'review');
  }
  if (S.stage === 'year') {
    all([annual(S), offerLine(S), ...report(S).text], 'the year');
    for (const e of accounts(S, 'you')) ok(account(e), e.k);
  }
  if (S.stage === 'royal') {
    royalBeats(S).forEach((t) => ok(t, 'royal', 220));
    if (!S.royal.done) {
      ok(royalSays(S), 'royal');
      for (const o of royalChoices(S, 'you')) royalLabel(S, o).forEach((t) => ok(t, 'royal ' + o.k, 75));
    }
  }
  if (S.stage === 'court') {
    const c = charge(S, S.court);
    all([c.h, c.t], 'charge');
    if (S.court.step === 'done') all(ruling(S, S.court), 'ruling');
    else for (const k of pleas(S)) plea(S.court, k).forEach((t) => ok(fill(t, { X: S.court.who, T: S.court.by }), 'plea'));
  }
  if (S.stage === 'bill') {
    const b = dueNow(S);
    all([...billText(S, b), billWho(S, b)], 'bill');
    for (const o of billOffers(S, b, 'you')) all(billLabel(S, o), 'bill');
  }
  if (S.stage === 'wild' && S.night?.wild) {
    const w = S.night.wild;
    if (w.step === 'done') wildOutcomeText(S, w).forEach(t => ok(t, 'wild.' + w.k + '.out', 350));
    else {
      const v = wildView(S, w);
      [v.h, ...v.lines].filter(Boolean).forEach(t => ok(t, 'wild.' + w.k, 350));
      for (const c of wildChoices(S, 'you')) all(wildChoiceText(S, w, c), 'wild.' + w.k + '.' + c.k);
    }
  }
}
for (const kind of Object.keys(KINDS)) {
  test(`${kind}: everything that turns up in thirty years can be read out`, () => {
    for (let seed = 101; seed <= 130; seed++) {
      const S = play(seed, kind, { each: read, shows: SHOWS.length });
      for (const x of npcs(S)) ok(aimSeen(x, S.people[x].agenda), 'aim');
      aim(S.people.you.agenda).forEach((t) => ok(t, 'aim'));
      ok(copyText(S), 'copy', 1500);
    }
  });
}
test('every road story has its answers, and every answer has what comes of it', () => {
  assert.deepEqual(Object.keys(WORDS).sort(), Object.keys(SCENES).sort());
  for (const [k, s] of Object.entries(SCENES)) {
    const w = WORDS[k];
    assert.equal(w.a.length, s.choices.length, k);
    assert.equal(w.o.length, s.choices.length, k);
    s.choices.forEach((c, i) => assert.equal(Array.isArray(w.o[i]), c.odds !== undefined, `${k} answer ${i}`));
    for (const t of [].concat(w.t)) ok(t.replace(/\{\w+\}/g, 'Colt'), k, 330);
    assert.ok(s.choices.some((c) => !road({ people: { you: { cash: 0 } } }, c)), k + ' leaves you something to do with no money');
  }
  for (const x of [...NPCS, 'matron', 'apollo']) assert.ok(DRIVE[x].length >= 3);
});
test('whatever comes in the post can be read out', () => {
  for (const t of [...['lie', 'shoot', 'dq', 'hurt', 'turn', 'buried', 'favour', 'told', 'tale', 'tales', 'royal', 'road'].map(letter), LETTER_MINE, LETTER_OWED]) for (const X of ['ox', 'matron']) ok(fill(t, { X }), 'post');
});
test('every move and town has a name', () => {
  for (const m in MOVES) assert.ok(MOVE[m].n && MOVE[m].hit.length);
  SHOWS.forEach((s, i) => { assert.ok(TOWNS[s.town].n); lines(s.town, tourOf(i + 1)).forEach((t) => ok(t, s.town)); });
  for (const k of Object.keys(REST)) OFF[k].forEach((t) => ok(t, k));
  for (let t = 1; t < SHOWS.length / 6; t++) assert.ok(ON[t] && OFF.t[t + 1]);
  assert.deepEqual(Object.keys(HOME), Object.keys(HOME2));
  assert.ok(LEVELS.none);
});
test('the companies are only named in one file, and no file is too long', () => {
  for (const dir of ['rules', 'seats', 'story', 'screens', 'solo', 'tools', 'tests']) {
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.js'))) {
      const t = readFileSync(`${dir}/${f}`, 'utf8');
      assert.ok(t.split('\n').length <= 325, `${dir}/${f} is too long`);
      if (f !== 'company.js' && dir !== 'tests') assert.ok(!/NWL|Titan|National Wrestling/.test(t), `${dir}/${f} names a company`);
    }
  }
});
test('everything that they can do to you has its three answers, and all of it can be read out', () => {
  assert.deepEqual(Object.keys(MOMENT).sort(), Object.keys(MOMENTS).sort());
  for (const [k, m] of Object.entries(MOMENTS)) {
    const w = MOMENT[k], say = (t, max) => ok(fill(t, { X: m.who || 'birdie' }), k, max);
    say(w.t, 150);
    assert.equal(w.a.length, 3);
    m.a.forEach((o, i) => {
      assert.equal(w.a[i].length, o.odds ? 3 : 2, `${k} answer ${i}`);
      assert.equal(!!o.risk, !!o.part, k);
      say(w.a[i][0], 32);
      w.a[i].slice(1).forEach((t) => say(t, 150));
    });
  }
});
