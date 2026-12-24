import { T, SEATS } from './table.js';
import { pick } from './dice.js';
import { here, note, seatOf, secret, throwFor, trust } from './state.js';
import { apart, makePeace, pairKey } from './rows.js';

const sameFields = (a, b, keys) => keys.every((k) => (a[k] ?? null) === (b[k] ?? null));
const sameSubject = (a, b) => sameFields(a, b, ['k', 'who', 'key', 'target']);
export const sameClaim = (a, b) => sameSubject(a, b) && sameFields(a, b, ['v', 'pick']);
export const kinds = ['blame', 'plan', 'aim', 'trust', 'case', 'bought', 'hatGift', 'slate', 'buried', 'officeUp'];
export const claimLike = (c) => !!c && kinds.includes(c.k) && SEATS.includes(c.who) && c.v != null;
export const report = (e, id) => (e.k === 'claim' && e.to === id) || e.k === 'heard' && !!e.c || e.k === 'repeat';
export const reportSource = (e) => e.k === 'heard' ? 'overheard' : e.by;

export function listening(S, id, excluded = []) {
  if (S.day < T.social.from) return null;
  const today = S.log.slice(S.talkStart || 0).map((x) => x.event).filter((e) => e.day === S.day);
  const pairs = new Map();
  for (const e of today) {
    const a = e.a || e.by, b = e.b || e.to;
    if (!a || !b || [a, b].includes(id) || excluded.includes(pairKey(a, b))) continue;
    const key = pairKey(a, b);
    if (e.k === 'met' && !pairs.has(key)) pairs.set(key, { a, b, words: [] });
    if (['claim', 'deal', 'offer'].includes(e.k)) pairs.get(key)?.words.push(e);
  }
  const selected = pick([...pairs.values()].filter((p) => p.words.length), throwFor(S, 'boiler|' + id));
  if (!selected) return null;
  const words = selected.words.filter((e) => e.k !== 'offer');
  return { a: selected.a, b: selected.b, said: pick(words.length ? words : selected.words, throwFor(S, 'boilerWords|' + id)) };
}

export function overhear(S, id, { a, b, said }) {
  const caught = throwFor(S, 'boilerCaught|' + id) < T.social.caught;
  const { by, to, c, prior, day } = said;
  const plan = ['stay', 'light', 'bend', 'straight'];
  const side = said.k === 'deal' ? [[said.a, said.b, said.give], [said.b, said.a, said.want]]
    .find(([, , terms]) => terms.some((k) => plan.includes(k))) : null;
  const [from, listener, terms] = side || [];
  const promise = side ? { by: from, to: listener, c: { k: 'plan', who: from, v: terms.find((k) => plan.includes(k)) } } : {};
  const words = c ? { by, to, c, prior, saidDay: day } : { deal: said, ...promise };
  note(S, [id], 'heard', { listener: id, a, b, ...words });
  secret(S, 'listen', { listener: id, a, b, said, caught });
  if (caught) {
    for (const x of [a, b]) trust(seatOf(S, x), id, T.social.misheard);
    note(S, [id, a, b], 'listener', { listener: id, a, b, ...words });
  }
}

export const relayOut = (S, id) => S.relays.some((m) => m.day === S.day && m.from === id);
export const relayIn = (S, id) => S.relays.some((m) => m.day === S.day && m.to === id);
export const relayTargets = (S, from, runner) => here(S).filter((id) => ![from, runner].includes(id) && !relayIn(S, id) && !apart(S, runner, id));
export const pendingRelay = (S, runner, to) => S.relays.find((m) =>
  m.day === S.day && !m.state && m.runner === runner && (!to || m.to === to));

export function sendRelay(S, from, runner, to, c) {
  if (relayOut(S, from) || !relayTargets(S, from, runner).includes(to) || !claimLike(c)) return false;
  const m = { day: S.day, from, runner, to, c };
  S.relays.push(m);
  note(S, [from, runner], 'relayAsk', { from, runner, to, c });
  return true;
}

export function finishRelay(S, m, answer, claim) {
  if (m.state) return;
  if (!answer?.carry && !(claimLike(answer?.change) && sameSubject(m.c, answer.change))) {
    m.state = 'kept';
    m.willSay = !!answer?.ack;
    return;
  }
  const c = answer.carry ? m.c : answer.change;
  const faithful = sameClaim(m.c, c);
  const delivered = { ...c, src: m.from };
  m.state = faithful ? 'carried' : 'changed';
  m.delivered = delivered;
  m.said = claim(S, m.runner, m.to, delivered, m);
  if (answer.public && m.runner === 'presidente' && faithful)
    note(S, SEATS.filter((id) => id !== m.to), 'repeat', { by: m.runner, to: m.to, c: delivered });
  if (faithful) makePeace(S, m.from, m.to, m.runner);
}

export function compareNotes(S, a, b) {
  for (const m of S.relays || []) {
    if (m.checked || m.state !== 'changed' || pairKey(a, b) !== pairKey(m.from, m.to)) continue;
    m.checked = true;
    const label = 'compare|' + m.from + '|' + m.runner + '|' + m.to + '|' + m.day;
    if (throwFor(S, label) >= T.social.compare) continue;
    const first = !S.relays.some((other) => other.runner === m.runner && other.found);
    m.found = true;
    for (const id of [a, b]) trust(seatOf(S, id), m.runner, first ? T.social.misheard : -1);
    note(S, [a, b, m.runner], 'relayFound', { from: m.from, to: m.to, runner: m.runner, first });
  }
}
