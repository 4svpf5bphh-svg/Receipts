// Somebody else at the end of your match.
import { arrive } from './apollo.js';
import { change, even, log, receipt } from './state.js';
import { add } from './match.js';

// Somebody who said that they'd be there. A friend holds a leg, and somebody with a receipt collects it.
export function callers(S, b) {
  if (b.win === 'apollo') {
    const m = S.match;
    Object.assign(m, arrive(S, b));
    for (const by of m.absent) add(S, 'missing', { about: by });
    for (const by of m.hands) add(S, 'second', { about: by });
    if (m.against) add(S, 'against', { about: m.against });
    return;
  }
  const m = S.match, on = [b.a, b.b], v = (S.vows || []).find((q) => q.show <= S.show && on.includes(q.on) && !on.includes(q.by) && !S.people[q.by].out && (q.help || receipt(S, q.by, q.on)));
  if (!v || !v.help && (S.did.receipt || b.paid || m.stiff || m.gave)) return;
  S.vows = S.vows.filter((q) => q !== v);
  m.hand = v.help ? 12 : -10;
  m.meter += 5;
  add(S, v.help ? 'friend' : 'collects', { by: v.by });
  if (!v.help) {
    S.did.receipt = true;
    change(S, v.on, 'body', -7);
    even(S, v.by, v.on);
  }
  log(S, { k: 'caller', by: v.by, on: v.on, help: v.help });
}
