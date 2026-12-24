// What happens between the shows: the microphone, ribs, the road, the motel and the bar.
import { T, SEATS } from './table.js';
import { ask, change, here, note, others, seatOf, secret, shuffle, throwFor, tick, trust } from './state.js';
import { pick } from './dice.js';
import { incident } from './incidents.js';
import { caseContents } from './cupboard.js';
import { open, owes } from './receipts.js';
import { apart } from './rows.js';

const L = T.life;
const lot = (S, xs, label) => shuffle(xs, S.seed + '|life|' + label);

// One thing a night. The open nights are dealt out by the seed, so no two seasons run the same way.
export function planFor(S, day = S.day) {
  if (L.ribs.includes(day)) return lot(S, L.kinds, 'ribs')[L.ribs.indexOf(day)];
  if (L.scenes.includes(day)) return 'scene';
  return lot(S, L.open, 'open')[L.openNights.indexOf(day)] || null;
}

// One of the two in the main match has it. Money for everybody, a friend for you, or a receipt read out loud.
export function* microphone(S) {
  const m = S.tonight.matches.find((x) => x.title) || S.tonight.matches[0];
  if (S.day < L.micFrom || !m) return;
  const id = throwFor(S, 'mic') < T.halve ? m.w : m.l,
    p = seatOf(S, id);
  const targets = others(id).filter((x) => open(S, id, x).length);
  const a = (yield ask(S, id, 'mic', { targets })) || {};
  const q = others(id).includes(a.who) && seatOf(S, a.who);
  if (a.kind === 'shoot' && targets.includes(a.who)) {
    const r = open(S, id, a.who)[0];
    r.open = false;
    change(S, q, 'word', -T.pinned, 'wall');
    change(S, q, 'over', -L.promo, 'shoot');
    change(S, p, 'over', L.promo, 'mic');
    trust(q, id, T.trust.betrayed);
    note(S, 'all', 'promo', { by: id, kind: 'shoot', who: q.id, why: r.why, on: r.on, proof: r.proof, earned: r.day });
  } else if (a.kind === 'over' && q) {
    change(S, q, 'over', L.promo, 'promo');
    trust(q, id, T.trust.big);
    note(S, 'all', 'promo', { by: id, kind: 'over', who: q.id });
  } else {
    S.tin += L.sell;
    note(S, 'all', 'promo', { by: id, kind: 'sell' });
  }
}

// Dutch has an idea, and he won't say what. Everybody can give him a name, and he picks one. If nobody does, he picks his own.
// Not saying is what keeps the letter from the National worth opening.
export function* ribs(S) {
  const kind = planFor(S);
  if (!L.kinds.includes(kind)) return;
  const names = [];
  for (const id of SEATS) {
    const a = yield ask(S, id, 'rib');
    if (others(id).includes(a?.who)) names.push({ by: id, who: a.who });
  }
  const chosen = pick(names, throwFor(S, 'rib'));
  const victim = chosen?.who || pick(SEATS, throwFor(S, 'ribAlone'));
  const about = lot(S, others(victim).filter((x) => x !== chosen?.by), 'near|' + S.day);
  const near = lot(S, chosen ? [chosen.by, about[0]] : about.slice(0, T.pair), 'order|' + S.day);
  S.tonight.rib = { kind, victim, by: chosen?.by || null, near };
  for (const { by, who } of names) secret(S, 'ribName', { by, who, kind });
  if (kind === 'letter') note(S, [victim], 'letter', { who: victim });
}
function laugh(S, { kind, victim, by, near }, details = {}) {
  incident(S, 'rib', near, by, { kind, victim, ...details });
  for (const x of near) trust(seatOf(S, victim), x, -L.ribTrust);
  if (by) change(S, seatOf(S, by), 'cash', L.ribPay, 'rib');
}
// The letter isn't found out until the morning after. Whoever believed it has packed.
export function settleRib(S) {
  const { rib } = S.tonight;
  if (!rib) return;
  if (rib.kind === 'letter') S.letter = rib;
  else {
    if (rib.kind === 'nails') change(S, seatOf(S, rib.victim), 'over', -1, 'rib');
    laugh(S, rib);
  }
}
export function letterOut(S) {
  if (!S.letter) return;
  const packed = !!seatOf(S, S.letter.victim).packed;
  laugh(S, S.letter, { packed });
  note(S, 'all', 'letterOut', { who: S.letter.victim, packed });
  S.letter = null;
}

// A policeman, a torch, and two cases in the boot. Each of the two says whose he should open.
export function* roadblock(S) {
  if (planFor(S) !== 'police' || S.tonight.late) return;
  for (const [a, b] of Object.entries(S.tonight.cars)) {
    if (SEATS.indexOf(a) > SEATS.indexOf(b)) continue;
    const owners = new Set();
    for (const [id, mate] of [[a, b], [b, a]]) {
      const says = yield ask(S, id, 'boot', { mate });
      owners.add(says === 'theirs' ? mate : id);
      if (says !== 'theirs') trust(seatOf(S, mate), id, L.offered);
      note(S, [a, b], 'bootSaid', { by: id, theirs: says === 'theirs' });
    }
    const opened = [...owners].map((who) => {
      const by = who === a ? b : a,
        packed = caseContents(S, seatOf(S, who), 'road', [by]);
      seatOf(S, by).cases[who] = packed;
      note(S, [by], 'case', { who, packed, boot: true });
      if (packed) owes(S, by, who, 'case', false);
      return { who, packed };
    });
    for (const [id, mate] of [[a, b], [b, a]]) yield ask(S, id, 'boot', { mate, opened });
  }
}

// Everybody is out on the pavement at three in the morning. A case can be carried or left, and people look.
export function* alarm(S) {
  if (planFor(S) !== 'fire') return;
  const left = [];
  const answers = {};
  for (const id of SEATS) answers[id] = yield ask(S, id, 'fire');
  for (const id of SEATS) {
    if (!answers[id]?.bring) {
      left.push(id);
      continue;
    }
    const eyes = lot(S, others(id), 'fire|' + id).slice(0, L.eyes);
    note(S, eyes, 'heft', { who: id, packed: caseContents(S, seatOf(S, id), 'fire', eyes), how: 'fire' });
  }
  note(S, 'all', 'fire', { left });
  for (const id of SEATS) yield ask(S, id, 'fire', { left });
}

// Something at the motel that is none of your business.
export function* scenes(S) {
  if (planFor(S) !== 'scene') return;
  for (const id of here(S)) {
    const p = seatOf(S, id);
    const free = Object.keys(L.scene).filter((k) => !(S.spring && L.scene[k].winter) && !p.scenes.includes(k) && !L.scene[k].cast.includes(id));
    const key = lot(S, free, 'scene|' + id + '|' + S.day)[0];
    if (!key) continue;
    p.scenes.push(key);
    const { does } = L.scene[key];
    const a = yield ask(S, id, 'scene', { key });
    const reply = does[a?.reply] ? a.reply : does.length - 1;
    for (const [who, n] of Object.entries(does[reply].trust)) trust(seatOf(S, who), id, n);
    if (does[reply].body) tick(S, p, does[reply].body);
    if (does[reply].over) change(S, p, 'over', does[reply].over, 'motel');
    secret(S, 'scene', { who: id, key, reply });
    yield ask(S, id, 'scene', { key, reply });
  }
}

// A night out mends nothing. You hear one true thing, you tell one, and your case stays in the car with your passenger.
export function* bar(S) {
  const out = S.seats.filter((p) => p.outside === S.day).map((p) => p.id);
  const heard = {};
  for (const id of out) {
    const mate = S.tonight.cars[id],
      company = out.filter((x) => x !== id && !apart(S, x, id));
    const from = pick(company, throwFor(S, 'bar|' + id)) || null;
    const q = seatOf(S, from || pick(others(id), throwFor(S, 'lorraine|' + id)));
    heard[id] = { from, who: q.id, aim: q.aim, pick: q.pick };
    note(S, from ? [id, from] : [id], 'bar', { by: from, to: id, who: q.id, aim: q.aim, pick: q.pick });
    for (const x of company) trust(seatOf(S, id), x, T.trust.shared);
    if (mate && !out.includes(mate))
      note(S, [mate], 'heft', { who: id, packed: caseContents(S, seatOf(S, id), 'bar', [mate]), how: 'bar' });
  }
  for (const id of out) {
    const p = seatOf(S, id),
      dare = !p.dared && !!p.body.hands;
    p.dared = true;
    const a = yield ask(S, id, 'bar', { with: out.filter((x) => x !== id), heard: heard[id], dare });
    if (!dare || !a?.show) continue;
    change(S, p, 'over', L.promo, 'bar');
    tick(S, p, 'hands');
  }
}
