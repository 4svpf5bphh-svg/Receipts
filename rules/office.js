// The booker, who travels with them, and the owner, who doesn't. He wants the company gone. She wants it kept.
import { SHOWS, T } from './table.js';
import { ahead, change, fell, foeOf, here, note, seatOf, secret, shuffle, throwFor, topOf, trust } from './state.js';
import { caseContents } from './shop.js';

const jobGoing = (S) => !S.gone;
// Four of them are seen going in on the second day and three on the third. He tells each of them that they're the only one.
export function callIns(S) {
  const n = T.calls[S.day];
  if (!n) return [];
  const order = shuffle(S.cast, S.seed + '|called').sort((a, b) => Number(b === S.lead) - Number(a === S.lead));
  const from = Object.keys(T.calls).filter((d) => +d < S.day).reduce((v, d) => v + T.calls[d], 0);
  const who = order.slice(from, from + n);
  for (const id of who) seatOf(S, id).asked = S.day;
  note(S, 'all', 'calledIn', { who });
  return who;
}
export function nextNight(S, p) {
  if (p.night >= S.day && !fell(S, p.night)) return p.night;
  return ahead(S, S.day - 1).find((d) => !fell(S, d)) || 0;
}
export function sign(S, id, why) {
  const p = seatOf(S, id),
    night = nextNight(S, p);
  if (!p.asked || p.signed || !jobGoing(S) || !night) return false;
  p.night = night;
  p.first = night;
  p.signed = S.day;
  change(S, p, 'cash', T.sign, 'signed');
  change(S, p, 'office', T.office.signed, 'signed');
  note(S, [id], 'signed', { night });
  secret(S, 'signed', { who: id, night, ...(typeof why === 'string' ? { why } : {}) });
  return true;
}
export function refuse(S, id) {
  const p = seatOf(S, id);
  change(S, p, 'office', T.office.refused, 'refused');
  note(S, [id], 'saidNo', { night: p.night });
}
// If the night that he named has come off after all, he names the next one. Once you've given the money back, he has finished with you.
export function rename(S) {
  if (!jobGoing(S)) return;
  for (const p of S.seats) {
    if (!p.signed || p.owned || p.night !== S.day || fell(S, p.night)) continue;
    const next = ahead(S).find((d) => !fell(S, d));
    p.night = next || p.night;
    note(S, [p.id], 'renamed', { night: next || 0, away: !here(S).includes(p.id) });
    secret(S, 'renamed', { who: p.id, night: next || 0 });
  }
}

// Money, and what he wants for it.
export function borrow(S, id) {
  const p = seatOf(S, id);
  if (p.slate + T.slate.advance > T.slate.limit || p.favour || p.lentOn === S.day) return false;
  p.slate += T.slate.advance;
  p.lentOn = S.day;
  change(S, p, 'cash', T.slate.advance, 'slate');
  note(S, [id], 'loan', { n: T.slate.advance });
  secret(S, 'loan', { who: id, n: T.slate.advance });
  return true;
}
export function payBack(S, id) {
  const p = seatOf(S, id);
  if (!p.slate || p.cash < p.slate || p.lentOn === S.day) return false;
  change(S, p, 'cash', -p.slate, 'slatePaid');
  p.slate = 0;
  p.favour = null;
  note(S, [id], 'slatePaid', {});
  return true;
}
export function favours(S) {
  const asks = {};
  for (const p of S.seats) {
    if (!p.slate || p.id === S.gone || p.lentOn === S.day || p.favour) continue;
    const t = S.tonight,
      list = [],
      foe = foeOf(t, p.id),
      soon = topOf(S, S.day + 1),
      next = ahead(S, S.day - 1).map((d) => topOf(S, d)).find((x) => x && x.state === 'up');
    if (foe && soon && SHOWS[S.day + 1]?.big && [soon.a, soon.b].includes(foe)) list.push({ kind: 'hurt', who: foe });
    if (t.ref === p.id && SHOWS[S.day].big) list.push({ kind: 'stop' });
    if (t.keys === p.id && SHOWS[S.day].big) list.push({ kind: 'long' });
    if (next && ![next.a, next.b].includes(p.id)) {
      const [who, about] = throwFor(S, 'tell|' + p.id) < 0.5 ? [next.a, next.b] : [next.b, next.a];
      list.push({ kind: 'tell', who, about });
    }
    const f = list[0] && (list.find((x) => x.kind !== 'tell') || list[0]);
    if (f) asks[p.id] = { ask: 'favour', ...f, owe: p.slate };
  }
  return asks;
}
export function answerFavour(S, id, q, yes) {
  const p = seatOf(S, id),
    { kind, who, about } = q;
  secret(S, 'favour', { who: id, kind, target: who, about, yes: !!yes });
  if (yes) {
    p.favour = { kind, who, about, day: S.day };
    note(S, [id], 'favourYes', { kind, who, about });
  } else callItIn(S, p);
}
function callItIn(S, p) {
  change(S, p, 'arrears', p.slate, 'calledIn');
  p.slate = 0;
  p.favour = null;
  change(S, p, 'office', T.office.no, 'no');
  note(S, [p.id], 'calledItIn', { n: p.arrears });
}
// Did they do it? He doesn't take their word for it.
export function settleFavours(S, cards) {
  for (const p of S.seats) {
    const f = p.favour;
    if (!f || f.day !== S.day) continue;
    const c = cards[p.id] || {};
    const did =
      f.kind === 'hurt' ? !['safe', 'big', undefined].includes(c.land)
      : f.kind === 'stop' ? c.stop === 'stop'
      : f.kind === 'long' ? c.drive === 'long'
      : S.log.some(({ event: e }) => e.k === 'claim' && e.day === S.day && e.by === p.id && e.to === f.who && e.c.k === 'means' && e.c.who === f.about);
    if (!did) {
      callItIn(S, p);
      continue;
    }
    p.slate = 0;
    p.favour = null;
    change(S, p, 'office', T.office.favour, 'favour');
    note(S, [p.id], 'straight', {});
    secret(S, 'didFavour', { who: p.id, kind: f.kind, target: f.who, about: f.about });
  }
}

// The owner has somebody's case opened, in front of everybody. She only ever does it because somebody rang.
export function inspections(S) {
  const calls = S.rang.filter((c) => c.who !== S.gone && c.by !== S.gone);
  S.rang = [];
  for (const who of new Set(calls.map((c) => c.who))) {
    const by = calls.filter((c) => c.who === who).map((c) => c.by),
      p = seatOf(S, who),
      packed = caseContents(S, p, 'owner'),
      // Somebody who really has been locked out has got the solicitor's letter to prove it. Then it's only a case.
      letter = packed && p.locks,
      caught = packed && !letter;
    note(S, 'all', 'opened', { by, who, packed, letter });
    if (caught) {
      p.known = true;
      p.packed = 0;
      change(S, p, 'word', T.word.caught, 'caught');
    }
    for (const id of by) {
      const q = seatOf(S, id);
      if (caught) q.caughtFor.push(who);
      change(S, q, 'word', caught ? T.word.right : T.word.cleared, caught ? 'right' : 'wrong');
      if (caught) {
        change(S, q, 'cash', T.reward, 'reward');
        note(S, [id], 'reward', { n: T.reward });
      }
      trust(p, id, T.trust.accused);
    }
  }
}
export const readyNights = (S, p) => (p.packed ? S.day - p.packed : 0);
