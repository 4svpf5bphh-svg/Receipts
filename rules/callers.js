// Somebody else at the end of your match.
import { change, even, log, receipt } from './state.js';
import { add } from './match.js';

// Somebody who said that they'd be there. A friend holds a leg, and somebody with a receipt collects it.
export function callers(S, b) {
  const m = S.match, on = [b.a, b.b], v = (S.vows || []).find((q) => q.show <= S.show && on.includes(q.on) && !on.includes(q.by) && !S.people[q.by].out && (q.help || receipt(S, q.by, q.on)));
  if (!v) return;
  S.vows = S.vows.filter((q) => q !== v);
  m.hand = v.help ? 12 : -10;
  m.meter += 5;
  add(S, v.help ? 'friend' : 'collects', { by: v.by });
  if (!v.help) {
    change(S, v.on, 'body', -7);
    even(S, v.by, v.on);
  }
  log(S, { k: 'caller', by: v.by, on: v.on, help: v.help });
}
