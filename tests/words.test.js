// Every choice has words, every outcome has words, and none of them comes out half filled in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { KINDS, play } from '../tools/bots.js';
import { endings } from '../rules/match.js';
import { offers } from '../rules/talk.js';
import { bookerOffers, micOffers } from '../rules/backstage.js';
import { REPLIES } from '../rules/approach.js';
import { pleas } from '../rules/court.js';
import { billOffers, dueNow } from '../rules/night.js';
import { reason } from '../rules/booker.js';
import { SCENES } from '../rules/scenes.js';
import { MOVES } from '../rules/moves.js';
import { MOMENTS } from '../rules/moments.js';
import { MOMENT } from '../story/moments.js';
import { NPCS, SHOWS } from '../rules/table.js';
import { between, FLAGS, hello, label, outcome, regard } from '../story/talk.js';
import { approachText, bookerLabel, bookerSays, micLabel, micSays, pillSays, refSays } from '../story/office.js';
import { billLabel, billSaid, billText, billWho, news, REASON, result, review, verdict } from '../story/after.js';
import { charge, PLEA, ruling } from '../story/court.js';
import { beat, ending, entrance } from '../story/match.js';
import { MOVE } from '../story/moves.js';
import { fill } from '../story/people.js';
import { aim, aimSeen, TOWNS } from '../story/start.js';
import { DRIVE, WORDS } from '../story/scenes.js';
import { flag } from '../rules/talk.js';
import { copyText } from '../story/copy.js';

const bad = /[{}]|undefined|NaN|\bnull\b|\[object|\byou (is|was|has|does|wants)\b|\bfor he\b/;
const ok = (t, where, max = 260) => {
  assert.equal(typeof t, 'string', where + ' has no words');
  assert.ok(!bad.test(t), where + ': ' + t);
  assert.ok(t.length <= max, `${where} is ${t.length} letters: ${t}`);
};
function read(S) {
  const s = S.said, all = (l, w) => l.forEach((t) => ok(t, w));
  if (s) {
    const lines = s.kind === 'approach' ? [approachText(S, S.asks, 'o', s.k.split('.')[1], s.good)] : { booker: bookerSays, mic: micSays, bill: billSaid }[s.kind]?.(S, s) ?? (s.kind === 'ref' ? refSays(s) : s.kind === 'pill' ? pillSays(s.n) : outcome(S, s));
    assert.ok(lines.length, 'nothing said for ' + s.kind + '.' + s.k);
    return all(lines, s.kind + '.' + s.k);
  }
  if (S.stage === 'town') news(S).forEach((t) => ok(t, 'news'));
  if (S.stage === 'approach') {
    ok(approachText(S, S.asks, 't'), S.asks.k);
    for (const k of REPLIES[S.asks.k]) all(approachText(S, S.asks, 'a', k), S.asks.k + '.' + k);
  }
  if (S.stage === 'back') {
    for (const x of NPCS) {
      const groups = offers(S, x);
      for (const l of Object.values(groups)) {
        assert.ok(l.length > 0 && l.length <= 3);
        for (const o of l) label(S, x, o).forEach((t) => ok(t, 'offer ' + o.k, 75));
      }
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
    ok(entrance(S), 'entrance', 90);
    for (const e of S.match.log) ok(beat(S, e), 'beat ' + e.k, 150);
    if (['cover', 'under', 'gift'].includes(S.match.phase)) for (const e of endings(S)) ending[e.k].forEach((t) => ok(fill(t, { X: S.match.x }), 'ending'));
    if (S.match.res) ok(verdict(S.match.res), 'verdict');
  }
  if (S.stage === 'after') for (const r of S.results) all([result(S, r), review(r.stars)], 'result');
  if (S.stage === 'court') {
    const c = charge(S, S.court);
    all([c.h, c.t], 'charge');
    if (S.court.step === 'done') all(ruling(S, S.court), 'ruling');
    else for (const k of pleas(S)) PLEA[k].forEach((t) => ok(fill(t, { X: S.court.who, T: S.court.by }), 'plea'));
  }
  if (S.stage === 'bill') {
    const b = dueNow(S);
    all([...billText(S, b), billWho(S, b)], 'bill');
    for (const o of billOffers(S, b)) all(billLabel(o), 'bill');
  }
}
for (const kind of Object.keys(KINDS)) {
  test(`${kind}: everything that turns up in thirty tours can be read out`, () => {
    for (let seed = 101; seed <= 130; seed++) {
      const S = play(seed, kind, { each: read });
      for (const x of NPCS) ok(aimSeen(x, S.people[x].agenda), 'aim');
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
    ok(w.t.replace(/\{\w+\}/g, 'Colt'), k, 330);
  }
  for (const x of NPCS) assert.ok(DRIVE[x].length >= 3);
});
test('every move and town has a name', () => {
  for (const m in MOVES) assert.ok(MOVE[m].n && MOVE[m].hit.length);
  for (const s of SHOWS) assert.ok(TOWNS[s.town].n);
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
