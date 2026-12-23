// The three tests that every step has to pass (the swap, the secrets, the season), and the house rules for the code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { play } from '../solo/drive.js';
import { answer } from '../seats/npc.js';
import { newTour, page } from '../rules/state.js';
import { SEATS } from '../rules/table.js';
import { lookOf } from '../story/looks.js';
import { VOICE } from '../story/voices/index.js';
import { Game, newSave, toCode, fromCode } from '../solo/game.js';
import { asText } from '../story/lastpage.js';
import { anything } from './helpers.js';

const setup = s => ({ you: { aim: ['outlaw', 'lastrun', 'draw', 'receipt', 'shepherd'][s % 5], pick: SEATS[1 + s % 5], burden: 'family' } });

test('the swap: a person who makes the same choices as the NPC gets the same tour', () => {
  for (let s = 0; s < 40; s++) for (const seat of ['silk', 'birdie']) {
    const said = []; const a = play(s, setup(s), { you: anything(s) }, (q, x) => q.seat === seat && said.push([q.ask, JSON.stringify(x ?? null)]));
    const b = play(s, setup(s), { you: anything(s), [seat]: q => { const [ask, x] = said.shift(); assert.equal(ask, q.ask); return JSON.parse(x); } });
    assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b))); assert.equal(said.length, 0);
  }
});

test('the secrets: a page never changes when something changes that its seat could not know', () => {
  for (let s = 0; s < 40; s++) play(s, setup(s), { you: anything(s) }, (q, a, S) => {
    const text = JSON.stringify(q.page); for (const k of ['"see"', '"secret"', '"seed"', '"said"', '"stubs":']) assert.ok(!text.includes(k), k);
    if (q.ask !== 'card') return; const T = structuredClone(S);
    for (const p of T.seats) if (p.id !== q.seat) { p.cash += 7; p.aim = 'other'; p.pick = null; p.burden = 'other'; p.bag = { razor: 1 }; p.body.hands = 9; p.knows = null; }
    T.secret.push({ k: 'finish', up: true }); T.deals.push({ i: 99, day: S.day, a: 'x', b: 'z', give: { k: 'stay' }, want: { k: 'light' }, fate: {} });
    assert.deepEqual(page(T, q.seat), q.page);
  });
});

test('nobody sees a sealed card before the bell', () => {
  play(3, setup(3), { you: anything(3) }, (q, a, S) => { if (q.ask === 'card') assert.ok(!S.log.some(e => e.k === 'match' && e.day === S.day)); });
});

test('a sore knee is never seen on somebody who has been held down', () => {
  let held = 0, knees = 0;
  for (let i = 0; i < 300; i++) { const S = play(i, setup(i), { you: anything(i) });
    for (const e of S.log) { if (e.k === 'match' && e.hold) held++; if (e.k !== 'sight' || e.sight.part !== 'knee') continue; knees++; assert.ok(!S.log.some(m => m.k === 'match' && m.i < e.i && m.hold && m.l === e.who)); } }
  assert.ok(held > 50 && knees > 0);
});

test('a face never gives a lie away: the look is the same whatever they have said', () => {
  const seen = {};
  for (let s = 0; s < 60; s++) play(s, setup(s), { you: anything(s) }, q => {
    if (q.seat !== 'you') return; const quiet = { ...q.page, log: q.page.log.filter(e => !['claim', 'sight', 'aim', 'stubs', 'heard'].includes(e.k)) };
    for (const { id } of q.page.seats) if (id !== 'you') { const l = lookOf(q.page, id); seen[l] = true; assert.equal(l, lookOf(quiet, id)); }
  });
  assert.deepEqual(Object.keys(seen).sort(), ['', 'friendly', 'guarded']);
});

test('the copied text covers every day, has no holes in it, and its code plays the same tour back', async () => {
  for (let s = 0; s < 60; s++) {
    const save = { ...newSave(s, 'Nobody'), setup: setup(s).you }, g = new Game(save), a = anything(s); while (g.q) g.answer(a(g.q));
    const code = await toCode(save), text = asText(g.S, 'Nobody', g.trail, code), again = new Game(await fromCode(code));
    for (const w of [/undefined|NaN|\[object|null|\{/]) assert.ok(!w.test(text), text.match(/.*(undefined|NaN|\[object|null|\{).*/)?.[0]);
    assert.equal(text.match(/WHAT I DID ON/g).length, 3); assert.equal(asText(again.S, 'Nobody', again.trail, code), text);
  }
});

test('the season: whatever anybody presses, a tour finishes, and nobody goes below nothing', () => {
  for (let s = 0; s < 400; s++) {
    const S = play(s, setup(s), { you: anything(s) });
    assert.equal(S.nights.length, 3);
    for (const p of S.seats) { assert.ok(p.cash >= 0, `${p.id} has ${p.cash}`); assert.ok(p.over >= 0 && p.over <= 10); for (const k in p.body) assert.ok(p.body[k] >= 0 && p.body[k] <= 2); }
    for (const d of S.deals) for (const [x, t] of [[d.a, d.give], [d.b, d.want]]) if (!['now', 'favour', 'callin', 'tear'].includes(t.k)) assert.ok(d.fate[x], `${t.k} was never settled`);
  }
});

test('no seat comes to more than one person a day, and nobody is visited more than twice', () => {
  for (let s = 0; s < 60; s++) { const S = play(s, setup(s), { you: anything(s) });
    for (let d = 0; d < 3; d++) for (const id of SEATS) { const m = S.log.filter(e => e.k === 'met' && e.day === d); assert.ok(m.filter(e => e.a === id).length <= 1); assert.ok(m.filter(e => e.b === id).length <= 2); } }
});

test('a new tour is the same tour for the same number', () => assert.deepEqual(newTour(9), newTour(9)));

test('every voice has every line', () => {
  const [first, ...rest] = Object.values(VOICE); for (const v of rest) for (const k of ['want', 'give', 'no', 'plan', 'aim']) assert.deepEqual(Object.keys(v[k]).sort(), Object.keys(first[k]).sort());
});

test('the rules know nothing about words or screens, only one story file is given the truth, and no file is over 300 lines', () => {
  const files = readdirSync('.', { recursive: true }).filter(f => /\.(js|css|html)$/.test(f) && !/node_modules|dist/.test(f) && statSync(f).isFile());
  for (const f of files) {
    const s = readFileSync(f, 'utf8'); assert.ok(s.split('\n').length <= 300, f);
    if (/^(rules|seats)\//.test(f)) assert.ok(!/from '\.\.\/(story|screens|solo)|document\.|localStorage/.test(s), f);
    if (/^story\//.test(f) && !f.endsWith('lastpage.js')) assert.ok(!/\.secret|truthOf/.test(s), f);
  }
});
