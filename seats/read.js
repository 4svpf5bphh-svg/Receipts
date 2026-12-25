// Who one of them thinks has signed, from their own page and nothing else.
import { hash } from '../rules/dice.js';
import { causeOf, stories, topMen, twoStories } from '../rules/record.js';
import { SIGNS, TEMPER, W } from './temper.js';

export const prob = (x) => 1 / (1 + Math.exp(-x));
export const temper = (pg) => TEMPER[pg.id] || TEMPER.you;
// The same person on the same day always rolls the same number for the same thing.
export const luck = (pg, label) => hash(pg.luck + '|' + label);
export const always = (pg, label) => hash(pg.seedLuck + '|' + label);

// What kind of thing it was, to somebody who was standing there.
function kindOf(pg, e, fallen) {
  if (e.job === 'shirt') return e.hurt.length ? 'stopHurt' : 'stop';
  if (e.job === 'ring') return fallen || (e.out && topMen(pg, e.day + 1).includes(e.victim)) ? 'landed' : 'landedSoft';
  if (e.job === 'car') return e.late.some((x) => topMen(pg, e.day + 1).includes(x)) ? 'car' : 'carSoft';
  if (e.job === 'left') return topMen(pg, e.day + 1).includes(e.victim) ? 'drove' : 'droveSoft';
  if (e.job === 'truck') return e.stolen ? null : fallen ? 'truck' : 'truckPaid';
  if (e.job === 'tag') return 'tag';
  return null;
}
// What somebody says about somebody else. Whoever is thinking about it decides later on what that person's word is worth.
function hearsay(out, pg, { by, c }) {
  if (by === c.who || by === pg.id || !out[by]) return;
  const say = (who, k, n) => out[who] && who !== by && ((out[who].word_of ||= {})[by + '|' + k] = n);
  if (c.k === 'signed') say(c.who, 'signed', c.v ? 1 : -0.6);
  if (c.k === 'case') say(c.who, 'case', c.v ? 1.2 : -0.3);
  if (c.k === 'blame' && c.v !== 'nobody') say(c.v, 'blame', 0.5);
  if (c.k === 'trust') say(c.who, 'trust', c.v ? -0.4 : 0.4);
  if (c.k === 'means') say(c.who, 'means', 0.4);
}
// Everything about each of the others that might mean something, and how many times. What it's worth is in temper.js.
export function clues(pg) {
  const out = {},
    fell = new Set(pg.fell.map((f) => f.day)),
    causes = new Map(pg.fell.map((f) => [causeOf(pg, f)?.key, f]));
  for (const id of pg.cast) if (id !== pg.id) out[id] = {};
  const add = (id, k, n = 1) => k && out[id] && (out[id][k] = (out[id][k] || 0) + n);
  const said = {};
  for (const id in out) {
    const list = stories(pg, id),
      last = list.at(-1);
    said[id] = last?.v;
    out[id].night = last?.v || null;
    if (twoStories(pg, id)) add(id, 'twice');
    else if (last?.v === 0 && last.day > 3) add(id, 'never');
    // Whoever was asked about a night that fell through had a reason. Somebody whose night came off didn't take it.
    if (last?.v && fell.has(last.v)) add(id, 'named');
    if (last?.v && last.v < pg.day && !fell.has(last.v)) add(id, 'missed');
  }
  for (const f of pg.fell) {
    if (f.why === 'off') for (const id of f.who) add(id, said[id] === f.day ? 'offNamed' : 'off');
    if (f.why === 'door') for (const id of f.who) add(id, 'door');
    if (f.why === 'home') for (const id of f.who) add(id, 'home');
  }
  const seen = {},
    locks = {},
    proof = {},
    broke = {};
  for (const e of pg.log) {
    const who = e.who || e.by;
    switch (e.k) {
      case 'trouble':
        for (const id of e.near) add(id, kindOf(pg, e, causes.has(e.key)));
        break;
      case 'sight':
        seen[who] = true;
        break;
      case 'room':
        if (e.packed != null) seen[who] = e.packed;
        break;
      case 'opened':
        seen[who] = false;
        if (e.letter) proof[who] = true;
        add(who, e.letter || !e.packed ? 'clean' : locks[who] ? 'caughtLocks' : 'caught');
        break;
      case 'picture':
        if (e.key != null) add(who, 'picture');
        break;
      case 'witness':
        if (e.kind === 'picture' && e.by !== pg.id) add(who === e.by ? e.who : who, 'picture');
        break;
      case 'flush':
        add(who, 'flush');
        break;
      case 'atPhone':
        add(who, 'phone');
        break;
      case 'lidOff':
        add(who, 'lid');
        break;
      case 'counted':
        if (e.short) for (const h of e.held) add(h.id, 'light', 1 / e.held.length);
        break;
      case 'claim':
        if (e.c.k === 'locks' && e.c.v && e.by === e.c.who) locks[e.by] = true;
        if (e.c.k === 'signed' && e.c.v && e.by === e.c.who) out[e.by] && (out[e.by].boast = 1);
        hearsay(out, pg, e);
        break;
      case 'return':
        if (e.state === 'broken') add(e.b, 'broke');
        if (e.state === 'kept') add(e.b, 'kept');
        break;
      case 'word':
        if (e.fate === 'broken') broke[e.from] = (broke[e.from] || 0) + 1;
        break;
      case 'verdict':
        if (e.charge === 'signed') add(e.who, e.guilty ? 'guilty' : 'cleared');
        break;
      case 'bankVote':
        for (const id in e.up) if (!e.up[id]) add(id, 'object');
        break;
      case 'silent':
        if (e.about === 'night' && e.who === e.by) add(e.by, 'silent');
        break;
      case 'match':
        if (e.ret == null && !e.kind) add(e.l, 'buried');
        break;
      case 'ownedUp':
        add(who, 'owned');
    }
  }
  for (const id in out) {
    // Only one of them can really have been locked out, and somebody who has been can't have an empty case.
    const others = Object.keys(locks).filter((x) => x !== id);
    if (locks[id] && !proof[id] && (pg.me.locks || seen[id] === false || others.some((x) => proof[x]))) add(id, 'liar');
    else if (locks[id] && !proof[id] && others.length) add(id, 'both');
    if (seen[id] && !proof[id]) add(id, locks[id] ? 'packedLocks' : pg.day >= 8 ? 'packedLate' : 'packed');
    if (seen[id] === false) add(id, 'open');
    if (broke[id]) add(id, 'word', Math.min(2, broke[id]));
  }
  return out;
}
// How it would look to a room that has only seen what everybody has seen, once you've stood up and told them the rest.
const seenByAll = ['stop', 'stopHurt', 'landed', 'car', 'carSoft', 'drove', 'droveSoft', 'truck', 'truckPaid', 'tag', 'off', 'door', 'home', 'broke', 'kept', 'guilty', 'cleared', 'buried', 'twice', 'packed', 'picture'];
export const room = (m) => prob(seenByAll.reduce((x, k) => x + (m[k] ? SIGNS[k] * Math.min(3, m[k]) : 0), SIGNS.prior));
export function read(pg) {
  const t = temper(pg),
    mind = clues(pg),
    asked = pg.day > 3;
  for (const id in mind) {
    const c = mind[id];
    let x = asked ? SIGNS.prior : SIGNS.early;
    for (const k in c) if (k in SIGNS) x += SIGNS[k] * Math.min(3, c[k]);
    // How somebody feels about somebody gets into it as well, and some people see the worst in everybody.
    x += (0.55 - t.belief) * 0.6 - 0.15 * (pg.me.trust[id] || 0) + (always(pg, 'hunch|' + id) - 0.5) * 0.7;
    c.x = x;
    c.friend = pg.me.trust[id] || 0;
  }
  // What people have said about other people. It's worth as much as whoever said it.
  for (const id in mind) {
    let x = mind[id].x;
    for (const [key, n] of Object.entries(mind[id].word_of || {})) {
      const by = mind[key.split('|')[0]];
      x += n * W.told * (0.4 + t.belief) * (1 - 2 * prob(by.x)) * Math.max(0.2, 1 + 0.3 * by.friend);
    }
    mind[id].signed = pg.gone === id ? 1 : prob(Math.max(-W.limit, Math.min(W.limit, x)));
  }
  return mind;
}
// How likely it is that somebody does what they've promised you, as far as this one can tell.
export function keeps(pg, mind, id) {
  const p = pg.seats.find((x) => x.id === id);
  const record = pg.log.filter((e) => (e.k === 'return' && e.b === id && ['kept', 'broken'].includes(e.state)) || (e.k === 'word' && e.from === id && ['kept', 'broken'].includes(e.fate)));
  const good = record.filter((e) => (e.state || e.fate) === 'kept').length;
  const base = (good + 3) / (record.length + 4.2);
  return Math.max(0.05, Math.min(0.97, base + 0.06 * (p.word - 5) + 0.05 * (mind[id]?.friend || 0) - 0.12 * (mind[id]?.signed || 0)));
}
