import { T } from './table.js';
import { change, note, seatOf, trust } from './state.js';

export function owes(S, by, on, why, told = true, proof = null) {
  S.receipts.push({ by, on, why, day: S.day, open: true, told, proof });
  note(S, told ? [by, on] : [by], 'receipt', { by, on, why, proof });
}
export function catchOut(S, id) {
  const p = seatOf(S, id);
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
  if (r.why === 'case') catchOut(S, r.on);
  for (const d of S.deals)
    if (d.fate[id + 'quiet'] === 'pending' && [d.a, d.b].includes(r.on)) {
      d.fate[id + 'quiet'] = 'broken';
      owes(S, r.on, id, 'word', true, { a: d.a, b: d.b, give: d.give, want: d.want, term: 'quiet', day: d.day });
    }
}
export function stubs(S) {
  for (const { by, on, n } of S.stubs) {
    owes(S, by, on, 'tin', false, { n });
    trust(seatOf(S, by), on, T.trust.dropped);
  }
  S.stubs = [];
}
