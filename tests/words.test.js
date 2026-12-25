// How it's written. These are the mistakes that have been made before.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { finale, asText, verdict } from '../story/lastpage.js';
import { AIMS, BURDENS } from '../rules/table.js';
import { levels, results, target } from '../story/goals.js';
import { inSeason } from '../story/calendar.js';
import { springWords } from '../story/spring.js';
import { why } from '../story/tin.js';
import { table } from './helpers.js';

const root = new URL('..', import.meta.url),
  files = ['rules', 'seats', 'story', 'screens', 'solo', 'table'].flatMap((d) => readdirSync(new URL(d, root)).filter((f) => /\.(js|css)$/.test(f)).map((f) => d + '/' + f)),
  read = (f) => readFileSync(new URL(f, root), 'utf8');
test('no file is too long to find your way round', () => {
  for (const f of files) assert.ok(read(f).split('\n').length <= 300, f + ' is over 300 lines');
});
test('nothing calls another site', () => {
  for (const f of [...files, 'index.html']) assert.doesNotMatch(read(f), /https?:\/\/(?!localhost)/, f);
});
test('babyface and heel, no long dashes, and nobody else’s spelling', () => {
  for (const f of files.filter((f) => /^(story|screens)\/.*js$/.test(f))) assert.doesNotMatch(read(f), /—|–|good guy|bad guy|\bcolor(ed|s)?\b(?!:|-)|\bgotten\b|\bfavorite\b/i, f);
});
test('every aim says what it asks for, and every level says what it means', () => {
  for (const aim of AIMS) for (const pick of ['vic', 'birdie']) assert.ok(target({ aim, pick }).length > 20);
  for (const k of ['major', 'victory', 'minor', 'defeat']) assert.ok(results[k] && levels[k]);
});
test('everything that changes in the spring is still written somewhere', () => {
  const words = files.filter((f) => /^(story|screens)/.test(f) && !/spring/.test(f)).map(read).join('');
  for (const [from] of springWords) assert.ok(words.includes(from), 'Nobody says this any more: ' + from);
});
test('no two people give the same reason in the same words', () => {
  for (const k of ['need', 'trouble', 'who', 'quiet', 'safe', 'share', 'light']) for (let day = 1; day <= 10; day++) assert.equal(new Set([0, 1, 2, 3, 4, 5, 6].map((i) => why(i, k, day))).size, 7, k);
});
test('thirty last pages, all of them whole', () => {
  for (let i = 0; i < 30; i++) {
    const { S } = table('last' + i, { setup: { you: { aim: AIMS[i % AIMS.length], pick: 'colt', burden: BURDENS[i % BURDENS.length], print: {} }, ...(i % 3 ? {} : { carry: null }) } });
    const all = JSON.stringify(finale(S)) + asText(S) + JSON.stringify(verdict(S));
    assert.doesNotMatch(all, /undefined|NaN|\[object/, 'last' + i + ': ' + /.{60}(undefined|NaN|\[object).{20}/.exec(all)?.[0]);
    assert.ok(inSeason(asText(S)));
  }
});
