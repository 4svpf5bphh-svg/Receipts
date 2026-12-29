// What a year is made of, and the few ways that it's allowed to change.
import { clamp, pick, roll, shuffle } from './dice.js';
import { CAR_HELP, isFace, NPCS, partner, PLAYER, SEATS, start, T, WILD, WORK } from './table.js';
import { first } from './moves.js';
import { LIKES, TEMPER } from '../seats/temper.js';
import { deal } from './agendas.js';
import { initWild } from './wild.js';
import { PLUS, plusState } from './plus.js';

export const VERSION = 1;
export function newYear({ seed, name = 'You', side = 'face', burden = 'family', agenda, fin = '', face }) {
  const S = {
    v: VERSION, first: seed | 0, rng: seed | 0, name, fin, burden, show: 1, stage: 'town',
    people: {}, like: {}, champ: 'vic', run: 0, wonAt: 0, line: [], card: null, plans: {},
    money: [], favours: [], receipts: [], promises: [], bills: [], charges: [],
    log: [], results: [], news: [], feud: null, met: {}, said: null, time: T.things, seen: []
  };
  for (const id of SEATS) {
    const t = id === 'you' ? { ...start, side, tough: 12, work: 9, loyal: 1, wears: 1 } : TEMPER[id];
    S.people[id] = {
      over: t.over, office: t.office, word: t.word, body: t.body, burn: 20, cash: t.cash, side: t.side,
      hurt: {}, nights: 0, slots: id === 'you' ? { ...first } : null, moves: id === 'you' ? Object.values(first) : [],
      used: {}, crew: id === 'you' ? 2 : 0, items: {}, out: 0, pills: 0, agenda: null, marks: {}
    };
    S.like[id] = {};
    for (const x of SEATS) S.like[id][x] = LIKES[id]?.[x] || 0;
  }
  S.people.you.burn = start.burn;
  if (isFace(face)) S.people.you.face = face;
  S.people.you.terms = { warned: 0, lost: 0 };
  for (const id of NPCS) S.people[id].agenda = deal(S, id, pick(S, TEMPER[id].agendas));
  S.people.you.agenda = agenda || deal(S, 'you', 'steal');
  if (WILD.on) S.wild = initWild(S);
  if (PLUS.on) plusState(S);
  return S;
}
// The two that you're offered at the start. The same number always offers the same two.
export function twoAgendas(seed) {
  const S = { rng: seed ^ 0x5bd1e995 };
  const kinds = shuffle(S, ['steal', 'receipt', 'maker', 'company', 'money', 'scout', 'stop', 'stars']).slice(0, 2);
  return kinds.map((k) => deal(S, 'you', k));
}

export const me = (S) => S.people.you;
export function nextScore(p, k, d) {
  const was = p[k];
  // The higher the booker already thinks of you, the harder it is to go up. The same goes for the boys.
  if (d > 0 && ['office', 'word', 'over'].includes(k) && was > 50) d *= Math.max(0, 1 - (was - 50) / 42);
  d = Math.round(d);
  if (!d) return was;
  return k === 'cash' ? Math.max(0, was + d) : clamp(was + d, 0, 100);
}
// Changes a score, and remembers it if it was yours, so that the screen can show you.
export function change(S, id, k, d) {
  const p = S.people[id], was = p[k];
  p[k] = nextScore(p, k, d);
  const real = p[k] - was;
  if (id === 'you' && real) (S.delta ??= {})[k] = (S.delta?.[k] || 0) + real;
  return real;
}
export function warm(S, a, b, d) {
  if (a === b) return;
  S.like[a][b] = clamp((S.like[a][b] || 0) + d, -5, 5);
}
export const both = (S, a, b, d) => { warm(S, a, b, d); warm(S, b, a, d); };
export const log = (S, e) => { S.log.push({ show: S.show, ...e }); };

// Two that somebody has set on each other, for tonight. The next pair might already be waiting behind them.
export const tonight = (S) => (S.sets || []).find((q) => q.show === S.show);

// Money between two of them. n is what `from` owes `to`.
export function owe(S, from, to, n) {
  const d = S.money.find((m) => m.from === from && m.to === to);
  if (d) d.n += n;
  else S.money.push({ from, to, n, since: S.show });
}
export const debt = (S, from, to) => S.money.find((m) => m.from === from && m.to === to)?.n || 0;
export function settle(S, from, to) {
  S.money = S.money.filter((m) => !(m.from === from && m.to === to));
}
export const favour = (S, from, to) => S.favours.find((f) => f.from === from && f.to === to);
export function oweFavour(S, from, to, why) {
  if (from === to || favour(S, from, to)) return;
  // Two favours that cross cancel out, the way they would.
  if (spend(S, to, from)) return;
  S.favours.push({ from, to, why, show: S.show });
}
export function spend(S, from, to) {
  const i = S.favours.findIndex((f) => f.from === from && f.to === to);
  if (i < 0) return false;
  S.favours.splice(i, 1);
  return true;
}
// A receipt: `by` has it, and it's `on` somebody.
export const receipt = (S, by, on) => S.receipts.find((r) => r.by === by && r.on === on);
export function grudge(S, by, on, why, n) {
  if (by === on) return;
  warm(S, by, on, why === 'plan' ? WORK.planGrudge : -2);
  if (!receipt(S, by, on)) S.receipts.push({ by, on, why, show: S.show, n });
  const t = CAR_HELP.chance && on === PLAYER && partner(S, on) === by && S.trips?.at(-1);
  if (t?.x === by) t.letDown ??= S.show;
}
export function even(S, by, on) {
  S.receipts = S.receipts.filter((r) => !(r.by === by && r.on === on));
}
// How far somebody would go for somebody else, once the bell's gone.
export const fond = (S, x, id) => S.like[x][id] + (favour(S, x, id) ? 2 : 0) - (receipt(S, x, id) ? 5 : 0);
export const promised = (S, by, to, k) => S.promises.find((p) => p.show === S.show && p.by === by && p.to === to && (!k || p.k === k));
// Saying that you'll lie down takes the place of anything else that the two of you had said about the finish. n is what it cost.
export const promise = (S, by, to, k, n) => {
  if (promised(S, by, to, k)) return;
  if (k === 'lie') S.promises = S.promises.filter((p) => !(p.show === S.show && p.k === 'stay' && [p.by, p.to].includes(by) && [p.by, p.to].includes(to)));
  S.promises.push({ show: S.show, by, to, k, n });
};
export const accuse = (S, who, k, by, weight) => { S.charges.push({ show: S.show, who, k, by, weight }); };

export const fit = (S, id) => !S.people[id].out && (id === 'you' || S.people[id].body >= T.doctor);
export const isHurt = (S, id, part) => !!(S.people[id].hurt[part] || S.people[id].lasting?.[part]);
export const warnings = p => Object.keys(p.hurt).filter(k => p.hurt[k] && p.worked?.[k] && !p.lasting?.[k]);
// Count the injury you walked in with. A fresh one starts its own count.
export function wrestleHurt(S, id) {
  const p = S.people[id];
  for (const k of warnings(p)) (p.lasting ??= {})[k] = S.show;
  for (const k in p.hurt) if (p.hurt[k]) (p.worked ??= {})[k] = true;
}
export function heal(p, n) {
  for (const k in p.hurt) {
    p.hurt[k] = Math.max(0, p.hurt[k] - n);
    if (p.report === k && !p.hurt[k] && !p.lasting?.[k]) delete p.report;
    if (!p.hurt[k] && p.worked) delete p.worked[k];
  }
}
// Somebody who's booked to win tonight has said that they'll lie down. After that, there's nothing left to ask for.
export const settled = (S, b) => !!promised(S, b.win, b.lose, 'lie');
// Chip hurts people. He does it less if somebody has shown him how to fall.
export const careless = (S, id) => (TEMPER[id]?.reckless || 0) * (S.people[id].taught ? 0.35 : 1);
export function injure(S, id, part, n = 2) {
  const p = S.people[id];
  if (part === 'knees' && p.items.boots) n = 1;
  if (!p.hurt[part] && p.worked) delete p.worked[part];
  p.hurt[part] = Math.max(p.hurt[part] || 0, n);
  change(S, id, 'body', -10);
  log(S, { k: 'hurt', who: id, part });
}
// How it would go if both of them meant it. Nobody ever sees the number, only the odds.
// It doesn't stop them being hurt. It only stops them feeling it until afterwards.
export const numb = (S, id) => S.burden === 'pills' && !!S.people[id].terms;
export function power(S, id) {
  const p = S.people[id], pain = !numb(S, id);
  const tough = TEMPER[id]?.tough ?? T.tough;
  return Math.max(p.body, pain ? 0 : T.numb) * 0.45 + tough * 1.3 - Object.keys({ ...p.hurt, ...p.lasting }).filter(k => p.lasting?.[k] || (pain && p.hurt[k])).length * T.lasting.pain + (p.pilled ? 6 : 0);
}
export const odds = (a, b) => clamp(1 / (1 + Math.exp((b - a) / 11)), 0.05, 0.95);
export { roll };
