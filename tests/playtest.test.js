// The first playtest. Recreate the choices at issue without relying on button numbers.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Phone } from './phone.js';
import { BIG, T } from '../rules/table.js';
import { newSeason, note, page, seatOf, trouble } from '../rules/state.js';
import { after } from '../rules/after.js';
import { court, evidence, ownUp } from '../rules/court.js';
import { lines, shake, settleWhere } from '../rules/deals.js';
import { aimed, newYear } from '../rules/endings.js';
import { rename, sign } from '../rules/office.js';
import { reasons } from '../rules/record.js';
import { garage } from '../rules/road.js';
import { morningCard, runShow } from '../rules/show.js';
import { nextCard } from '../rules/week.js';
import { fact } from '../story/court.js';
import { finale, nights } from '../story/lastpage.js';
import { lessons } from '../story/lessons.js';
import { votes } from '../story/memory.js';
import { news } from '../story/news.js';
import { showScenes } from '../story/show.js';

function show(day, seed = 'apple') {
  const S = newSeason(seed);
  S.day = day;
  S.tonight = { day, matches: [], cars: {}, ref: 'colt', keys: 'you', tin: 'birdie' };
  return S;
}
const mine = (S) => page(S, 'you');
const scenes = (S) => news(mine(S), mine(S).log);
const text = (S) => JSON.stringify(scenes(S));
const events = (S, k) => mine(S).log.filter((e) => e.k === k);

function drive(seed, does) {
  const S = show(5, seed);
  S.tonight.cars = { you: 'ox', ox: 'you' };
  const g = garage(S);
  g.next();
  g.next({ you: { does }, ox: { does: 'in' } });
  return S;
}

test('whoever waits did wait, and losing somebody at the wrong door looks to the others like leaving them', () => {
  const deliberate = drive('ember', 'leave');
  assert.match(text(deliberate), /drove off without Ox/);
  assert.doesNotMatch(text(deliberate), /still there|Two coffees/);
  assert.equal(deliberate.secret.find((e) => e.job === 'left').culprit, 'you');
  assert.ok(aimed(deliberate, { ...mine(deliberate).me, aim: 'receipt', pick: 'ox' }));
  assert.match(text(drive('apple', 'wait')), /You’re still there|Two coffees/);
  assert.match(text(drive('apple', 'in')), /You both go in/);
  // Now and then the two of them really do miss each other.
  let lost = null;
  for (let i = 0; !lost && i < 1000; i++) {
    const S = drive('door' + i, 'wait');
    if (S.secret.some((e) => e.job === 'left')) lost = S;
  }
  assert.equal(seatOf(lost, 'ox').late, 6);
  assert.equal(lost.secret.find((e) => e.job === 'left').culprit, null);
  assert.match(text(lost), /never came out/);
  assert.doesNotMatch(text(lost), /You drove off|Two coffees/);
  assert.ok(!aimed(lost, { ...mine(lost).me, aim: 'receipt', pick: 'ox' }));
  const seen = (S) => page(S, 'vic').log.filter((e) => e.k === 'trouble' || e.k === 'waited').map(({ key, ...e }) => e);
  assert.deepEqual(seen(lost), seen(deliberate));
});

test('the passenger left at the National call can miss a big night without crashing the last page', () => {
  const S = show(8, 'test2');
  S.tonight.cars = { you: 'ox', ox: 'you' };
  S.board.push({ id: 0, day: 9, a: 'ox', b: 'vic', top: true, state: 'up' });
  Object.assign(seatOf(S, 'you'), { signed: 2, packed: 3, first: 4, night: 4, cash: 300 });
  S.fell.push({ day: 4, why: 'door', who: ['vic'] });
  const g = garage(S);
  assert.ok(g.next().value.asks.you.checks.enough);
  g.next({ you: { does: 'ring' }, ox: { does: 'in' } });
  assert.equal(S.gone, 'you');
  assert.doesNotMatch(text(S), /still there|Two coffees/);
  assert.equal(seatOf(S, 'ox').late, 9);
  S.fell.push({ day: 9, why: 'late', who: ['ox'] });
  assert.match(nights(S).at(-1).lines[0], /You left Ox at the garage/);
});

test('a date taken down on departure only counts once, even when the show comes round', () => {
  const S = show(9);
  S.gone = 'silk';
  S.fell.push({ day: 9, why: 'gone', who: ['silk'] });
  S.tonight.matches.push({ top: true, w: 'vic', l: 'silk' });
  runShow(S, {});
  assert.equal(S.fell.length, 1);
  assert.equal(S.fell[0].why, 'gone');
});

test('two eligible callers use their calls, but only the first gets the job', () => {
  const S = show(8, 'test2');
  S.tonight.cars = { you: 'ox', ox: 'you', vic: 'colt', colt: 'vic' };
  S.board.push({ id: 0, day: 9, a: 'you', b: 'vic', top: true, state: 'up' });
  S.fell.push({ day: 4, why: 'door', who: ['silk'] });
  for (const id of ['you', 'vic']) Object.assign(seatOf(S, id), { signed: 2, packed: 3, first: 4, night: 4, cash: 300 });
  const g = garage(S);
  g.next();
  g.next({ you: { does: 'ring' }, vic: { does: 'ring' }, ox: { does: 'in' }, colt: { does: 'in' } });
  const other = S.gone === 'you' ? 'vic' : 'you';
  assert.ok(['you', 'vic'].includes(S.gone));
  assert.equal(seatOf(S, other).called, true);
  assert.ok(page(S, other).log.some((e) => e.k === 'noJob' && e.why === 'gone'));
  assert.ok(!page(S, S.gone).log.some((e) => e.k === 'noJob'));
  assert.equal(S.fell.filter((f) => f.day === 9).length, 1);
});

test('owning up leaves the original signature in the record but no further job', () => {
  const S = show(2, 'ember'), p = seatOf(S, 'you');
  Object.assign(p, { asked: 2, night: BIG[0] });
  assert.ok(sign(S, 'you'));
  p.cash = 10;
  assert.ok(ownUp(S, 'you'));
  assert.equal(p.tinDebt, T.sign - 10);
  assert.equal(page(S, 'vic').log.some((e) => e.k === 'returned'), false);
  assert.match(text(S), /still owe it \$40/);
  for (const day of BIG) {
    S.day = day;
    rename(S);
  }
  assert.equal(events(S, 'renamed').length, 0);
  assert.equal(p.first, BIG[0]);
  S.fell.push({ day: BIG[0], who: ['ox'], why: 'door' });
  assert.doesNotMatch(nights(S)[0].lines[0], /paid for that one/);
});

test('competing charges keep their turn and an accused referee never judges the case', () => {
  const S = show(5);
  S.favours.push({ by: 'colt', to: 'presidente', why: 'promise', open: true });
  const g = court(S, { you: { who: 'colt', charge: 'signed' }, presidente: { who: 'colt', charge: 'word' } });
  assert.equal(g.next().value.asks.colt.ask, 'plead');
  assert.equal(seatOf(S, 'you').sued, false);
  assert.equal(events(S, 'summons')[0].judge, 'you');
  assert.match(text(S), /Colt had the shirt.*you’re the judge/);
  assert.match(text(S), /You still have your turn/);
  assert.ok(!page(S, 'vic').log.some((e) => e.k === 'deferred'));
  const next = g.next({ colt: { plea: 'own' } });
  assert.equal(next.value.asks.you.ask, 'sentence');
  assert.equal(events(S, 'witness').length, 0);
});

test('witnesses keep the actual injury, and a future date is no alibi', () => {
  const S = show(5);
  trouble(S, 'ring', ['vic'], null, { victim: 'presidente', part: 'neck' });
  note(S, ['vic', 'you'], 'claim', { by: 'vic', to: 'you', c: { k: 'night', who: 'vic', v: 9 } });
  const facts = evidence(mine(S), 'vic');
  assert.match(fact(facts.find((f) => f.kind === 'saw'), 'vic'), /El Presidente’s neck went/);
  assert.ok(!facts.some((f) => f.kind === 'night'));
  const g = court(S, { you: { who: 'vic', charge: 'signed' } });
  g.next();
  const { asks } = g.next({ vic: { plea: 'deny' } }).value;
  assert.ok(asks.you.facts.every((f) => f.against));
  assert.ok(asks.colt.facts.some((f) => !f.against));
  g.next({ you: { fact: 0 } });
  assert.equal(events(S, 'witness')[0].part, 'neck');
});

test('the Christmas ballot includes absent wrestlers but only those present vote', () => {
  const S = show(9);
  S.home = ['ox'];
  Object.assign(seatOf(S, 'presidente'), { signed: 3, first: 5, night: 5 });
  const g = after(S);
  g.next();
  const { asks } = g.next({ presidente: { own: true } }).value;
  assert.ok(!asks.ox);
  for (const [id, q] of Object.entries(asks)) {
    assert.ok(q.free.includes('ox'));
    assert.ok(!q.free.includes(id) && !q.free.includes('presidente'));
  }
  g.next({ you: { who: 'ox' }, birdie: { who: 'ox' }, vic: { who: 'vic' } });
  assert.deepEqual(S.pair, ['presidente', 'ox']);
  assert.deepEqual(S.pairVotes.you, ['ox']);
  assert.deepEqual(S.pairVotes.vic, []);
  assert.ok(scenes(S).some((s) => s.tally?.some(([id, by]) => id === 'ox' && by.length === 2)));
});

test('a finalist leaving for the National forfeits if the other finalist turns up', () => {
  const S = show(T.last);
  S.gone = 'silk';
  S.pair = ['ox', 'silk'];
  for (const p of S.seats) for (const k of Object.keys(p.body)) p.body[k] = 0;
  nextCard(S, T.last);
  morningCard(S);
  runShow(S, Object.fromEntries(S.cast.map((id) => [id, { land: 'safe' }])));
  assert.equal(S.loser, 'silk');
  assert.equal(events(S, 'forfeit')[0].to, 'ox');
});

test('a promised place stands when two more signers own up together for one place', () => {
  const S = show(9);
  for (const id of ['you', 'vic', 'silk']) Object.assign(seatOf(S, id), { signed: 2, first: 4, night: 4 });
  ownUp(S, 'silk');
  const g = after(S);
  assert.equal(g.next().value.name, 'own');
  const next = g.next({ you: { own: true }, vic: { own: true } });
  assert.equal(next.value.name, 'count');
  assert.equal(S.pair[0], 'silk');
  assert.ok(['you', 'vic'].includes(S.pair[1]));
  assert.equal(S.pair.length, 2);
  assert.equal(events(S, 'names')[0].draw, true);
  assert.match(text(S), /drew lots/);
});

test('a car breaking down says nothing about whether a replacement ring was needed', () => {
  const S = show(3);
  note(S, 'all', 'bankVote', { up: { vic: false }, why: { vic: 'trouble' } });
  trouble(S, 'car', ['silk', 'colt'], null);
  S.day++;
  const last = () => reasons(mine(S), 'vic').at(-1);
  assert.equal(last().so, null);
  S.nights.push({ day: 4 });
  assert.match(votes(last(), 'vic'), /truck got there/);
  trouble(S, 'truck', ['birdie'], null);
  assert.match(votes(last(), 'vic'), /did need another ring/);
});

test('a favour for naming somebody for the tin only becomes payable with the vote', () => {
  for (const outcome of ['lapsed', false, true]) {
    const S = show(3);
    assert.ok(shake(S, 'birdie', 'you', ['favour'], ['tin']));
    assert.ok(!lines(mine(S), 'you', 'birdie').includes('callin'));
    settleWhere(S, ['tin'], () => outcome);
    assert.equal(lines(mine(S), 'you', 'birdie').includes('callin'), outcome === true);
    S.board.push({ a: 'birdie', b: 'ox', day: 4, top: true });
    assert.ok(!lines(mine(S), 'you', 'birdie').includes('tin'));
    assert.ok(!shake(S, 'birdie', 'you', ['favour'], ['tin']));
  }
});

test('the last envelope and the subsequent share each show the money at the time', () => {
  const S = show(T.last);
  Object.assign(seatOf(S, 'you'), { cash: 10, tinDebt: 10, over: 4 });
  S.tin = S.lid = 100;
  S.bank = 240;
  runShow(S, {});
  const pocket = mine(S).me.cash;
  newYear(S);
  const share = events(S, 'share')[0];
  assert.equal(share.total, 280);
  assert.equal(mine(S).me.cash, pocket + share.each - 10);
  const row = (list, name) => list.flatMap((s) => s.rows || []).find(([key]) => key === name)?.[1];
  assert.equal(row(showScenes(mine(S)), 'In your pocket'), '$' + pocket);
  assert.equal(row(finale(S), 'Your share'), '$40');
  assert.equal(row(finale(S), 'In your pocket now'), '$' + mine(S).me.cash);
  assert.ok(!page(S, 'ox').log.some((e) => e.k === 'pay' && e.pocket === pocket));
});

test('the Kingmaker must deal with the title winner, on the day they win', () => {
  const S = show(5), p = seatOf(S, 'you');
  Object.assign(p, { aim: 'kingmaker', pick: 'vic' });
  const title = { title: true, w: 'vic', l: 'silk' };
  S.tonight.matches = [title];
  S.nights.push({ day: 5, ref: 'colt', results: [{ ...title, win: 'vic' }] });
  assert.ok(shake(S, 'you', 'silk', ['now10'], []));
  assert.ok(!aimed(S, p));
  S.day = 6;
  assert.ok(shake(S, 'you', 'vic', ['now10'], []));
  assert.ok(!aimed(S, p));
  S.nights.push({ ...S.nights[0], day: 6 });
  assert.ok(aimed(S, p));
});

test('tag night names the actual teams and only promises a hand to a partner', () => {
  const S = show(7);
  S.tonight.matches = [{ kind: 'tag', w: 'ox', l: 'silk' }, { kind: 'tag', w: 'colt', l: 'vic' }];
  const intro = () => lessons(mine(S))[1].join(' ');
  assert.match(intro(), /Ox and Colt against Silk and Vic/);
  assert.doesNotMatch(intro(), /Your partner/);
  S.tonight.matches[0].w = 'you';
  assert.match(intro(), /Your partner’s Colt/);
  S.tonight.matches = [];
  assert.doesNotMatch(intro(), /Your partner/);
});

test('the Back button skips an empty tin ballot and car rankings only show the lid', async () => {
  const phone = await new Phone('control').start();
  const { app } = await import('../screens/app.js');
  const { count } = await import('../screens/after.js');
  const { cars } = await import('../screens/road.js');
  const S = show(5);
  S.has.tin = 'colt';
  S.lid = 145;
  S.tin = 112;
  seatOf(S, 'you').signed = 2;
  app.game = { page: mine(S) };
  count({ able: ['you'], sue: true, bank: true, owes: [] });
  const press = async (k, v) => phone.press(phone.buttons.find((b) => b.a === k && !b.off && (!v || b.v === v)));
  await press('pick');
  await press('pick');
  assert.ok(phone.buttons.some((b) => b.a === 'sue'));
  await press('back');
  assert.match(phone.screen, /Let’s bank it/);

  cars({ first: [], free: S.cast.slice(1) });
  assert.match(phone.screen, /Lid \$145/);
  assert.doesNotMatch(phone.screen, /\$112/);
  for (const id of ['colt', 'ox', 'birdie']) await press('who', id);
  assert.equal(phone.buttons.filter((b) => b.a === 'who' && b.off).length, 3);
  await press('who', 'ox');
  assert.ok(phone.buttons.filter((b) => b.a === 'who').every((b) => !b.off));
});
