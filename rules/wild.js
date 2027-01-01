// The wild side of 1984: yard and late-night pages, with their own RNG stream.
import { chance, weighted } from './dice.js';
import { BURNOUT, PLAYER, WILD, YEAR } from './table.js';
import { change, log } from './state.js';
import { PAGES as BASE_PAGES } from './wild-pages.js';
import { EXTRA_PAGES } from './wild-extra.js';

export const ALL_PAGES = { ...BASE_PAGES, ...EXTRA_PAGES };
const getPage = (k) => BASE_PAGES[k] || EXTRA_PAGES[k];
const allEntries = () => [...Object.entries(BASE_PAGES), ...Object.entries(EXTRA_PAGES)];

export function initWild(S) {
  const seen = [];
  if (S.seen?.includes('real')) seen.push('fake');
  if (S.seen?.includes('punch')) seen.push('carMan');
  return { rng: (S.first ^ WILD.salt) | 0, seen, last: 0, rooms: 0, owe: [] };
}
export function ensureWild(S) {
  if (!S.wild) S.wild = initWild(S);
  S.wild.seen ??= [];
  S.wild.owe ??= [];
  S.wild.rooms ??= 0;
  S.wild.last ??= 0;
  if (S.wild.rng === undefined) S.wild.rng = (S.first ^ WILD.salt) | 0;
  return S.wild;
}
function startWild(S, k, ctx, page) {
  const w = ensureWild(S);
  S.night.wildDone = true;
  if (!w.seen.includes(k)) w.seen.push(k);
  if (page.counts !== false) w.last = S.show;
  if (ctx.pillsLine) w.pillsLine = true;
  if (k.startsWith('room')) w.doors = (w.doors || 0) + 1;
  if (k.startsWith('gun')) w.gun = true;
  S.night.wild = { k, when: page.when, step: 'ask', ...ctx };
  S.stage = 'wild';
  return true;
}
function tryOpen(S, when, id, rate) {
  if (!WILD.on || S.show <= 1 || !S.night || S.night.wildDone) return false;
  const w = ensureWild(S);
  const entries = allEntries().filter(([, p]) => p.when === when);
  for (const [k, page] of entries) {
    if (w.seen.includes(k) || !page.forced?.(S, id)) continue;
    const ctx = page.setup(S, id);
    if (ctx) return startWild(S, k, ctx, page);
  }
  if (w.last && S.show - w.last < WILD.gap) return false;
  const fits = [];
  for (const [k, page] of entries) {
    if (w.seen.includes(k) || page.forced) continue;
    if (page.where && !page.where.includes(S.night.where)) continue;
    if (S.show === YEAR - 1 && page.costsShow) continue;
    const ctx = page.setup(S, id);
    if (ctx) fits.push([k, ctx, page]);
  }
  if (!fits.length || !chance(w, rate)) return false;
  const picked = weighted(w, fits.map(([k, ctx]) => [k, ctx.weight ?? 1]));
  const [, ctx, page] = fits.find(([k]) => k === picked);
  return startWild(S, picked, ctx, page);
}
export function openYard(S, id = PLAYER) {
  return tryOpen(S, 'yard', id, WILD.yard);
}
export function openLate(S, id = PLAYER) {
  if (!S.night) return false;
  const where = S.night.where;
  let rate = WILD.late[where] || 0;
  if (where === 'motel' && S.people[id].burn >= BURNOUT.frayed.at) rate += WILD.tiredBonus;
  return tryOpen(S, 'late', id, rate);
}
export function wildChoices(S, id = PLAYER) {
  const w = S.night?.wild;
  const page = w && getPage(w.k);
  if (!page) return [];
  return page.choices(S, w, id).map(c => ({
    ...c,
    off: !!c.off || (c.need > 0 && S.people[id].cash < c.need)
  }));
}
export function wildAct(S, a, id = PLAYER) {
  const w = S.night?.wild;
  if (!w) throw new Error('No wild page');
  if (w.step === 'done') {
    if (a.do !== 'ok') throw new Error('Not now: wild.' + a.do);
    S.night.wild = null;
    S.stage = 'night';
    return S;
  }
  if (a.do !== 'wild') throw new Error('Not now: wild.' + a.do);
  const c = wildChoices(S, id).find(o => o.k === a.k && !o.off);
  if (!c) throw new Error('Not that choice');
  ensureWild(S);
  const res = getPage(w.k).resolve(S, w, c, id) || {};
  log(S, { k: 'wild', page: w.k, choice: c.k, ...(res.lucky !== undefined ? { lucky: res.lucky } : {}) });
  if (c.instant) {
    S.night.wild = null;
    S.stage = 'night';
    return S;
  }
  w.answer = c.k;
  w.lucky = res.lucky ?? null;
  w.out = res;
  w.step = 'done';
  return S;
}
export const wildBurnDue = (S) => WILD.on ? S.wild?.owe?.[0] || 0 : 0;

export function wildMorning(S, id = PLAYER) {
  if (!WILD.on || !S.wild) return;
  const w = ensureWild(S);
  const due = wildBurnDue(S);
  w.owe.shift();
  if (due) change(S, id, 'burn', due);
  if (w.wake) {
    const p = w.wake;
    w.wake = 0;
    if (S.show < YEAR - 1 && !S.people[id].out && chance(w, p)) {
      S.people[id].out = 1;
      S.people[id].slept = 1;
      log(S, { k: 'slept', who: id, from: 'room' });
    }
  }
}
