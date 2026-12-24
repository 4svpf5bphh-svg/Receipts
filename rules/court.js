import { SEATS, T } from './table.js';
import { ask, here, isHome, page, change, others, seatOf, note, secret, shuffle, trust } from './state.js';
import { open, catchOut } from './receipts.js';
import { caseContents } from './cupboard.js';
import { settle, sides } from './deals.js';

const order = (s, tag) => shuffle(here(s), s.seed + '|' + s.day + '|' + tag);
const past = (s, k) => s.log.map((x) => x.event).filter((e) => e.k === k);
export function* smallCourt(s) {
  if (!T.court.includes(s.day)) return;
  // Only a public incident supplies a name. Private motel choices stay private.
  const from = T.court.findLast((d) => d < s.day) || 0;
  const choices = [];
  for (const n of s.nights.slice(from)) {
    for (const r of n.results) {
      choices.push({ kind: 'boots', who: r.win }, { kind: 'canvas', who: r.win === r.w ? r.l : r.w });
      if (r.robbed) choices.push({ kind: 'stolen', who: r.win });
      if (r.title) choices.push({ kind: 'gold', who: r.win });
      choices.push({ kind: 'hat', who: r.win }, { kind: 'sandwich', who: r.l });
    }
    if (n.keys) choices.push({ kind: n.late ? 'late' : 'truck', who: n.keys });
    if (n.tin) choices.push({ kind: 'tin', who: n.tin });
    if (n.ref) choices.push({ kind: 'shirt', who: n.ref });
  }
  for (const r of past(s, 'ride').filter((e) => e.day > from)) choices.push({ kind: 'ride', who: r.a, mate: r.b });
  for (const e of past(s, 'bank').filter((e) => e.day > from)) choices.push({ kind: 'bank', who: e.who });
  const previous = past(s, 'small');
  const options = choices.filter((c) => !previous.some((e) => e.kind === c.kind));
  const item = shuffle(options, s.seed + '|' + s.day + '|silly')[0] || { kind: 'notice', who: null };
  note(s, 'all', 'small', item);
  const plea = item.who && (yield ask(s, item.who, 'plea'));
  if (item.who) {
    const p = seatOf(s, item.who);
    change(s, p, 'cash', -T.fine, 'fine');
    if (plea === true) change(s, p, 'word', 1, 'court');
  }
  note(s, 'all', 'fine', { who: item.who, guilty: plea === true });
  for (const id of SEATS) if (id !== item.who) yield ask(s, id, 'silly');
  // The other thing. Everybody writes a name while they are still in the room.
  s.slips = {};
  for (const id of here(s)) s.slips[id] = (yield ask(s, id, 'accuse', { names: others(id) }))?.who;
}
export function nominate(s) {
  if (!T.court.includes(s.day)) return;
  const names = {},
    tally = {};
  for (const id of SEATS) {
    // Nobody can be tried on a night when they are at home.
    const name = s.home?.includes(s.slips?.[id]) ? null : s.slips?.[id];
    names[id] = others(id).includes(name) ? name : null;
    if (names[id]) tally[name] = (tally[name] || 0) + 1;
  }
  const who =
    order(s, 'jury')
      .filter((id) => tally[id] >= T.summons)
      .sort((a, b) => tally[b] - tally[a] || seatOf(s, a).word - seatOf(s, b).word)[0] || null;
  secret(s, 'slips', { names, who, count: tally[who] || 0 });
}
export function deflections(pg, id) {
  const points = [];
  for (const e of pg.log)
    if (e.k === 'trouble' && e.job !== 'rib')
      for (const who of e.near)
        if (who !== id && !points.some((x) => x.who === who && x.when === e.day)) points.unshift({ who, when: e.day });
  return points;
}
// A witness can quote an observation, or invert it. Never include its source record in the public log.
export function evidence(pg, id) {
  const facts = [];
  for (const e of pg.log) {
    if (e.k === 'case' && e.who === id) facts.push({ kind: 'case', against: e.packed, when: e.day });
    if (['sight', 'heft'].includes(e.k) && e.who === id) facts.push({ kind: 'sight', against: !!e.packed, when: e.day });
    if (e.k === 'claim' && e.to === pg.me.id && e.c.k === 'case' && e.c.who === id)
      facts.push({ kind: 'heard', against: !!e.c.v, source: e.by, when: e.day });
    if (e.k === 'word' && e.from === id && ['broken', 'kept'].includes(e.fate))
      facts.push({ kind: 'promise', against: e.fate === 'broken', when: e.day });
    if (e.k === 'trouble' && e.job !== 'rib' && e.near.includes(id)) facts.push({ kind: e.job, against: true, when: e.day });
    if (e.k === 'match' && e.kind !== 'collar' && e.necks[id] && e.necks[pg.me.id])
      facts.push({ kind: 'catch', against: !['small', 'big'].includes(e.necks[pg.me.id]), when: e.day });
  }
  return facts.reverse();
}
export function* hear(s) {
  const folded = s.secret.find((e) => e.k === 'slips' && e.day === s.day - 1);
  if (!folded || s.gone) return;
  const { who, count } = folded;
  if (!who || seatOf(s, who).caught) {
    note(s, 'all', 'folded', { who });
    for (const id of here(s)) yield ask(s, id, 'folded');
    return;
  }
  s.tonight.trial = who;
  note(s, 'all', 'charge', { who, count });
  const points = deflections(page(s, who), who);
  const defence = yield ask(s, who, 'defend', { points });
  const redirect = points[defence?.point];
  note(s, 'all', 'defence', { who, answer: redirect ? 'point' : defence === 'open' ? 'open' : 'silent', redirect });
  const speakers = [];
  for (const against of [true, false]) {
    const candidates = order(s, 'witness').filter((x) => x !== who && !speakers.includes(x));
    for (const by of candidates) {
      const facts = evidence(page(s, by), who).filter(
        (f) => f.against === against || ['heard', 'case', 'sight', 'catch', 'promise'].includes(f.kind)
      );
      if (!facts.length) continue;
      const index = yield ask(s, by, 'testify', { facts, against });
      if (!Number.isInteger(index) || !facts[index]) continue;
      const fact = facts[index];
      const said = note(s, 'all', 'witness', { by, who, ...fact, against });
      secret(s, 'testimony', { said, lie: fact.against !== against });
      speakers.push(by);
      break;
    }
  }
  for (const id of here(s)) {
    const receipts = open(s, id, who);
    if (!receipts.length) continue;
    const i = yield ask(s, id, 'bench', { receipts: receipts.map((r) => ({ ...r })) });
    if (!Number.isInteger(i) || !receipts[i]) continue;
    const r = receipts[i];
    r.open = false;
    note(s, 'all', 'bench', { by: id, on: who, why: r.why, proof: r.proof, earned: r.day });
  }
  for (const id of here(s)) yield ask(s, id, 'hearing');
}
export function* verdict(s, votes) {
  const who = s.tonight.trial;
  if (!who) return;
  const p = seatOf(s, who),
    jury = others(who),
    hands = jury.filter((x) => votes[x] === true);
  const opened = hands.length >= T.hands,
    packed = opened ? caseContents(s, p, 'court', SEATS) : !!p.packed;
  secret(s, 'trial', { who, hands, packed, actual: !!p.packed, opened });
  note(s, 'all', 'hands', { who, hands, opened, ...(opened ? { packed } : {}) });
  for (const d of s.deals)
    if (d.day === s.day)
      for (const [a, b, terms] of sides(d))
        for (const k of terms)
          if (['open', 'shut'].includes(k)) settle(s, d, a, b, k, hands.includes(a) === (k === 'open') ? 'kept' : 'broken');
  for (const id of hands) trust(p, id, T.trust.wrong);
  if (opened && packed) {
    catchOut(s, who, hands);
    for (const id of hands) change(s, seatOf(s, id), 'word', 1, 'court');
  }
  if (opened && !packed) {
    change(s, p, 'word', 1, 'court');
    for (const x of hands) change(s, seatOf(s, x), 'word', -1, 'court');
  }
  delete s.tonight.trial;
  for (const id of here(s)) yield ask(s, id, 'hands');
  const speaker = past(s, 'witness').find((e) => e.day === s.day && e.against)?.by;
  if (opened && !packed && speaker) {
    const choices = shuffle(T.sentences, s.seed + '|sentence|' + s.day).slice(0, T.sentenceChoices);
    const choice = yield ask(s, who, 'sentence', { speaker, choices });
    note(s, 'all', 'sentence', { by: who, who: speaker, task: choices.includes(choice) ? choice : choices[0] });
  }
}
export function serve(s) {
  const sentence = past(s, 'sentence').find((e) => e.day === s.day - 1);
  if (sentence && !isHome(s, sentence.who)) note(s, 'all', 'served', { who: sentence.who, task: sentence.task });
}
