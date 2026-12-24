import { T } from './table.js';
import { change, note, seatOf, trust } from './state.js';

export function owes(S, by, on, why, told = true, proof = null) {
  S.receipts.push({ by, on, why, day: S.day, open: true, told, proof });
  note(S, told ? [by, on] : [by], 'receipt', { by, on, why, proof });
}
export function exposeCase(S, who, packed, viewers) {
  for (const { event: e } of S.log.slice()) {
    if (e.day !== S.day) continue;
    const direct = e.k === 'claim' && e.c.k === 'case' && e.c.src === 'saw' && e.c.who === who && !!e.c.v !== packed;
    const sworn = e.k === 'witness' && ['case', 'sight'].includes(e.kind) && e.who === who && e.against !== packed;
    if (!direct && !sworn) continue;
    for (const id of viewers) {
      if (id === e.by || (direct && id !== e.to)) continue;
      if (S.receipts.some((r) => r.day === S.day && r.by === id && r.on === e.by && r.why === 'caseClaim' && r.proof.who === who)) continue;
      owes(S, id, e.by, 'caseClaim', false, { who, day: S.day });
      trust(seatOf(S, id), e.by, T.trust.exposed);
    }
  }
}
export function catchOut(S, id, actors = []) {
  const p = seatOf(S, id);
  if (!p.caught) for (const by of actors) {
    seatOf(S, by).caughtFor.push(id);
    note(S, [by], 'caughtFor', { who: id });
  }
  p.caught = true;
  change(S, p, 'word', -p.word, 'caught');
}
export const open = (S, by, on) => S.receipts.filter((r) => r.open && r.by === by && (!on || r.on === on));
export function pin(S, id, index) {
  const r = open(S, id)[index];
  if (!r) return;
  r.open = false;
  note(S, 'all', 'wall', { by: id, on: r.on, why: r.why, proof: r.proof, earned: r.day });
  change(S, seatOf(S, r.on), 'word', -T.pinned, 'wall');
  if (r.why === 'case') catchOut(S, r.on, [id]);
  for (const d of S.deals)
    if (d.fate[id + 'quiet'] === 'pending' && [d.a, d.b].includes(r.on)) {
      d.fate[id + 'quiet'] = 'broken';
      owes(S, r.on, id, 'word', true, { a: d.a, b: d.b, give: d.give, want: d.want, term: 'quiet', day: d.day });
    }
}
