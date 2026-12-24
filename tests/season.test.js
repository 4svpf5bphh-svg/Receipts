// Tag night, the holiday, Loser Leaves Town, the endings, and the second season.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { T, SEATS, SPRING, SHOWS } from '../rules/table.js';
import { newTour, page, partnerOf, seatOf } from '../rules/state.js';
import { tour } from '../rules/tour.js';
import { carry, naming, tags } from '../rules/season.js';
import { eligible } from '../rules/jobs.js';
import { fight } from '../rules/match.js';
import { play } from '../solo/drive.js';
import { Game, fromCode, newSave, toCode } from '../solo/game.js';
import { answer } from '../seats/npc.js';
import { before, loserResult, missed, tagBeats } from '../story/season.js';
import { closings, closing, homeDay } from '../story/burdens.js';
import { cameBack, springBurdens, springTowns, springWords, wereLeft } from '../story/spring.js';
import { date, setSpring } from '../story/calendar.js';
import { summary } from '../story/lastpage.js';
import { anything } from './helpers.js';

const words = (s) => s.split(/\s+/).filter((x) => /\w/.test(x)).length;
const clone = (x) => JSON.parse(JSON.stringify(x));
const run = (gen, reply) => {
  const seen = [];
  for (let x = gen.next(); !x.done; ) {
    seen.push(x.value);
    x = gen.next(reply(x.value));
  }
  return seen;
};
const tagMatches = () => [{ w: 'you', l: 'vic', kind: 'tag' }, { w: 'silk', l: 'colt', kind: 'tag' }];
function tagNight(cards = {}, seed = 1) {
  const S = newTour(seed);
  S.day = T.tag;
  S.tonight = { cars: {}, matches: tagMatches(), tin: 'birdie', keys: 'ox', ref: 'presidente' };
  tags(S, Object.fromEntries(SEATS.map((id) => [id, { tag: 'take', ...cards[id] }])));
  return S;
}

test('on tag night the two booked to win are partners, and so are the two booked to lose', () => {
  const t = { matches: tagMatches() };
  assert.deepEqual(['you', 'silk', 'vic', 'colt', 'ox'].map((id) => partnerOf(t, id)), ['silk', 'you', 'colt', 'vic', null]);
  for (let seed = 1; seed < 40; seed++) {
    const S = play(seed);
    for (const [i, n] of S.nights.entries())
      for (const r of n.results) assert.equal(r.kind === 'tag', i + 1 === T.tag && n.results.length === 2, 'seed ' + seed);
  }
});
test('a hand held back hurts your partner, puts you over, and looks like one that slipped', () => {
  const seeds = Array.from({ length: 200 }, (_, i) => i + 1);
  const said = (S) => S.log.filter((x) => x.event.job === 'tag' && x.event.near[0] === 'you').map((x) => x.event);
  const slip = seeds.find((s) => said(tagNight({}, s)).length), clean = seeds.find((s) => !said(tagNight({}, s)).length);
  assert.ok(slip && clean);
  const meant = tagNight({ you: { tag: 'let' } }, clean), accident = tagNight({}, slip);
  for (const [S, start] of [[meant, newTour(clean)], [accident, newTour(slip)]]) {
    assert.equal(seatOf(S, 'you').over, seatOf(start, 'you').over + T.hotTag);
    assert.equal(seatOf(S, 'silk').body.neck, seatOf(start, 'silk').body.neck - 1);
    assert.equal(seatOf(S, 'silk').body.back, seatOf(start, 'silk').body.back - 1);
  }
  const plain = ({ id, ...e }) => Object.keys(e).sort().join();
  assert.equal(plain(said(meant)[0]), plain(said(accident)[0]));
  assert.equal(missed(said(meant)[0]), missed(said(accident)[0]));
  const at = (S) => tagBeats(page(S, 'silk'), S.tonight);
  assert.deepEqual(at(meant), at(accident));
});
test('at most two go home, the office likes them best, and they are out of everything but the debt', () => {
  let away = 0, mended = 0;
  for (let seed = 1; seed < 60; seed++) {
    const bot = anything(seed), asked = {};
    const likes = {};
    const S = play(seed, {}, Object.fromEntries(SEATS.map((id) => [id, bot])), (q, a, S) => {
      if (q.ask === 'home' && 'due' in q && a) asked[q.seat] = true;
      if (q.ask === 'home' && q.home) likes[q.seat] ??= seatOf(S, q.seat).office;
      if (q.page.day === T.christmas && S.home?.includes(q.seat) && !['home', 'debt', 'help'].includes(q.ask)) {
        assert.ok(!['card', 'show', 'room', 'talk', 'envelope', 'road', 'ring', 'boiler', 'mic', 'trouble', 'rib', 'boot'].includes(q.ask), q.ask + ' at home');
      }
    });
    if (!S.home) continue;
    assert.ok(S.home.length <= T.home.most);
    const refused = Object.keys(asked).filter((id) => !S.home.includes(id));
    for (const id of S.home) for (const no of refused) assert.ok(likes[id] >= likes[no]);
    const n = S.nights[T.christmas - 1];
    if (!n) continue;
    for (const id of S.home) {
      away++;
      assert.ok(!n.cars[id] && ![n.tin, n.keys, n.ref].includes(id));
      assert.ok(!n.matches.some((m) => [m.w, m.l].includes(id)));
      const p = seatOf(S, id), healed = p.changes.filter((c) => c.k === 'body' && c.day === T.christmas && c.n > 0);
      assert.ok(!p.changes.some((c) => c.k === 'body' && c.day === T.christmas && c.n < 0), 'hurt at home');
      mended += healed.length;
    }
  }
  assert.ok(away > 8 && mended > away);
});
test('the two with the most names are in Loser Leaves Town, and can not be given the tin', () => {
  const S = newTour(3);
  S.day = T.last - 1;
  S.tonight = { cars: {}, matches: [] };
  const vote = { you: 'vic', vic: 'silk', silk: 'vic', colt: 'vic', birdie: 'silk', ox: 'ox', presidente: 'colt' };
  run(naming(S), (q) => (q.names ? { who: vote[q.seat] } : null));
  assert.deepEqual(S.pair, ['vic', 'silk']);
  assert.equal(S.log.at(-1).event.tally.ox, undefined); // nobody can write their own
  for (const id of SEATS) assert.ok(!eligible(page(S, id), id).some((x) => S.pair.includes(x)));
  for (let seed = 1; seed < 40; seed++) {
    const S = play(seed), n = S.nights[T.last - 1];
    if (!n) continue;
    const m = n.results.find((r) => r.kind === 'loser');
    assert.deepEqual([m.w, m.l].sort(), S.pair.slice().sort());
    assert.ok([m.w, m.l].includes(S.loser) && m.win !== S.loser);
    assert.equal(n.results.filter((r) => r.title).length, 1);
    assert.notEqual(seatOf(S, S.loser).marks.up, true);
  }
});
test('agreeing settles it, two who stay fight for it, and two who are polite get a coin', () => {
  const at = (mine, theirs) => {
    const S = newTour(1);
    S.day = T.last;
    const m = { w: 'you', l: 'vic', kind: 'loser' };
    S.tonight = { cars: {}, matches: [m] };
    seatOf(S, 'vic').body.back = 0;
    const r = fight(S, m, { you: { finish: mine, neck: 'small', treat: 'care' }, vic: { finish: theirs, neck: 'small', treat: 'care' } });
    return { r, S, line: loserResult(r) };
  };
  let x = at('self', 'other');
  assert.equal(x.r.win, 'you');
  assert.match(x.line, /^It was agreed\. You stay\. Vic leaves town\.$/);
  x = at('other', 'self');
  assert.equal(x.S.loser, 'you');
  x = at('self', 'self');
  assert.ok(x.r.fight);
  assert.equal(x.r.win, 'you'); // more boxes left
  x = at('other', 'other');
  assert.ok(x.r.coin && x.S.loser);
  for (const [a, b] of [['self', 'self'], ['other', 'other'], ['self', 'other']]) assert.ok(words(at(a, b).line) <= 16);
});
test('each of the six reasons has five endings, all different, and El Presidente has nothing to do with it', () => {
  const all = Object.values(closings).flatMap((x) => Object.values(x));
  assert.deepEqual(Object.keys(closings).sort(), Object.keys(springBurdens).sort());
  for (const x of Object.values(closings)) assert.deepEqual(Object.keys(x), ['home', 'gone', 'owing', 'left', 'town']);
  assert.equal(new Set(all).size, 30);
  for (const text of all) assert.ok(words(text) <= 60 && !/undefined|Presidente/.test(text), text);
  for (const burden of Object.keys(closings)) for (const on of [false, true]) {
    setSpring(on);
    assert.ok(homeDay(burden));
  }
  setSpring(false);
});
test('the spring follows on from the winter: grudges, half the trust, the debt, and what was learned', () => {
  let left = 0;
  for (let seed = 1; seed < 40; seed++) {
    const S = play(seed), c = clone(carry(S)), next = newTour(seed + 500, { carry: c }), g = tour(next);
    assert.equal(g.next().value.ask, 'before');
    assert.equal(next.belt, S.belt);
    for (const p of next.seats) {
      const old = seatOf(S, p.id);
      assert.equal(p.burden, old.burden);
      assert.deepEqual(p.learned, old.learned);
      assert.ok(p.arrears <= T.carry.debt);
      assert.ok(p.over >= T.carry.least && p.over <= T.carry.most);
      assert.ok(Object.values(p.body).every((n) => n >= T.start.box - 1) && !p.packed);
    }
    if (!S.left) continue;
    left++;
    assert.ok(next.receipts.some((r) => r.by === S.left && r.on === S.gone && r.why === 'left'));
    assert.ok(seatOf(next, S.left).trust[S.gone] < 0);
  }
  assert.ok(left > 5);
  assert.equal(JSON.stringify(play(9, { carry: clone(carry(play(8))) }).log), JSON.stringify(play(9, { carry: clone(carry(play(8))) }).log));
});
test('a spring season comes back from its code, with every page in one piece', async () => {
  globalThis.localStorage ??= { setItem() {}, getItem: () => null };
  for (let seed = 1; seed < 13; seed++) {
    const save = { ...newSave(seed + 70, 'You'), setup: { carry: clone(carry(play(seed))) } };
    const g = new Game(save), bot = anything(seed);
    while (g.q) g.answer(g.q.seat === 'you' ? bot(g.q) : answer(g.q));
    const again = new Game(await fromCode(await toCode(save)));
    assert.equal(again.q, null);
    assert.equal(JSON.stringify(again.S.log), JSON.stringify(g.S.log));
    const page = summary(g.S, g.trail);
    assert.ok(page.some((s) => s.lines.includes(closing(g.S))));
    const text = JSON.stringify(page);
    assert.doesNotMatch(text, /undefined|NaN|\[object/);
    assert.doesNotMatch(text, /New Year’s Night|\bDec\b/);
  }
  setSpring(false);
});
test('the spring has its own dates, towns and words, and every word that it changes is still in the game', () => {
  assert.equal(SPRING.length, SHOWS.length);
  assert.equal(springTowns.length, T.last);
  for (const x of Object.values(springBurdens)) assert.equal(x.length, 4);
  for (const x of [wereLeft, cameBack]) assert.deepEqual(Object.keys(x), SEATS.slice(1));
  setSpring(true);
  assert.equal(date(T.last), 'Mon 8 Apr');
  setSpring(false);
  assert.equal(date(T.last), 'Mon 31 Dec');
  const source = ['story', 'screens'].flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.js') && f !== 'spring.js').map((f) => readFileSync(d + '/' + f, 'utf8'))).join('\n');
  let after = source;
  for (const [from, to] of springWords) {
    assert.ok(after.includes(from), from);
    after = after.replaceAll(from, to);
  }
});
test('the first morning says who left whom', () => {
  const at = (gone, left) => before({ gone, left, loser: null }, { arrears: 0 });
  assert.equal(at('you', 'vic').say, wereLeft.vic);
  assert.equal(at('silk', 'you').say, cameBack.silk);
  assert.equal(at('silk', 'colt').say, null);
  assert.ok(before({ loser: 'you' }, { arrears: 90 }).lines.every((x) => words(x) <= 30));
});
