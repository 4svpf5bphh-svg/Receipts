// What people say to each other. Every one of these works just as well when it isn't true.
import { BIG, PARTS } from './table.js';
import { note, page, pick, seatOf, secret, throwFor } from './state.js';
import { packedSeen, stories } from './record.js';

// night: which one he asked them about. 0 means that he never asked.
// signed, sore, case, aim, plan, trust, short: about somebody. means: that somebody means to hurt somebody else.
// blame: who was behind something that everybody saw. was: what somebody told somebody else.
// locks: that her solicitor has changed the locks, so the case is always packed. took: that they've had some out of the tin.
// dunno: that you can't say. v is what you were asked about somebody else.
export const KINDS = ['night', 'signed', 'sore', 'case', 'locks', 'aim', 'plan', 'trust', 'short', 'means', 'blame', 'took', 'dunno'];
export const same = (a, b) => ['k', 'who', 'v', 'key', 'pick'].every((k) => (a[k] ?? null) === (b[k] ?? null));
export function claimLike(S, c) {
  if (!c || !KINDS.includes(c.k) || c.v === undefined || c.v === null) return false;
  if (!S.cast.includes(c.who)) return false;
  if (c.k === 'night') return c.v === 0 || BIG.includes(c.v);
  if (c.k === 'sore') return PARTS.includes(c.v);
  if (c.k === 'means') return S.cast.includes(c.v);
  if (c.k === 'dunno') return ['night', 'signed', 'case', 'means'].includes(c.v);
  if (c.k === 'blame') return (c.v === 'nobody' || S.cast.includes(c.v)) && S.log.some((x) => x.event.k === 'trouble' && x.event.key === c.key);
  return true;
}
function truth(S, c, by) {
  const p = seatOf(S, c.who);
  if (c.k === 'night') return p.asked ? (p.first || p.night) === c.v || p.night === c.v : c.v === 0;
  if (c.k === 'signed') return !!p.signed === !!c.v;
  if (c.k === 'sore') return !!p.body[c.v];
  if (c.k === 'case') return !!p.packed === !!c.v;
  if (c.k === 'locks') return p.locks === !!c.v;
  if (c.k === 'aim') return p.aim === c.v && (p.pick || null) === (c.pick || null);
  if (c.k === 'blame') return (S.secret.find((x) => x.k === 'cause' && x.key === c.key).culprit || 'nobody') === c.v;
  if (c.k === 'trust') return seatOf(S, by).trust[c.who] >= 0 === !!c.v;
  if (c.k === 'took') return p.tinDebt > 0 === !!c.v;
  if (c.k === 'dunno' && c.v === 'night') return !stories(page(S, by), c.who).some((s) => s.to === by);
  if (c.k === 'dunno' && c.v === 'case') return !packedSeen(page(S, by), c.who);
  return null; // nobody can say until afterwards
}
export function claim(S, by, to, c) {
  if (!claimLike(S, c)) return null;
  const clean = { k: c.k, who: c.who, v: c.v, ...(c.key != null ? { key: c.key } : {}), ...(c.pick ? { pick: c.pick } : {}), ...(c.from ? { from: c.from } : {}) };
  const said = note(S, [by, to], 'claim', { by, to, c: clean });
  secret(S, 'said', { said, true: truth(S, clean, by) });
  return said;
}
// Standing by the boiler. You hear one thing that two other people said to each other today.
export function overhear(S, id, a, b) {
  const pair = (e) => [e.by || e.a, e.to || e.b].every((x) => [a, b].includes(x));
  const words = S.log.map((x) => x.event).filter((e) => e.day === S.day && ['claim', 'deal'].includes(e.k) && pair(e));
  if (!words.length) return note(S, [id], 'heardNothing', { a, b });
  const said = pick(words, throwFor(S, 'boiler|' + id));
  return note(S, [id], 'heard', said.k === 'claim' ? { a, b, by: said.by, to: said.to, c: said.c } : { a, b, deal: { a: said.a, b: said.b, give: said.give, want: said.want } });
}
