// One question, one page, one answer. Nothing is remembered between them: everything a person knows is on their page.
import { read } from './read.js';
import { want } from './want.js';
import { answer } from './say.js';
import { balance } from './worth.js';
import { favour, signs } from './office.js';
import { day } from './day.js';
import { jury, plead, sentence, witness } from './court.js';
import { count, date, motel, names, own, sheet } from './night.js';
import { cars, garage } from './road.js';
import { valid } from '../rules/deals.js';
import { luck, temper } from './read.js';
import { T } from '../rules/table.js';

function offer(pg, mind, w, q) {
  const n = balance(pg, mind, w, q.from, q.give, q.want),
    m = mind[q.from];
  const wary = Math.max(0, m.signed - 0.5) * 1.2 - 0.12 * m.friend;
  if (n - wary > 0) return { yes: true };
  if (m.signed > 0.55 || m.friend < -1.2) return { no: 'trust' };
  // Not for that. But there might be something.
  if (!q.rounds && n - wary > -1.3 && luck(pg, 'haggle|' + q.from) < 0.6) {
    const extra = ['now10', 'favour', 'now20', 'care'].find((k) => valid(pg, pg.id, q.from, q.give, [...q.want, k]) && balance(pg, mind, w, q.from, q.give, [...q.want, k]) - wary > 0);
    if (extra) return { offer: { give: q.give, want: [...q.want, extra] } };
  }
  return { no: 'price' };
}
function loan(pg, mind, w, q) {
  const m = mind[q.from],
    t = temper(pg);
  if (pg.tin < q.n) return { yes: false, had: pg.tin };
  const V = w.V[pg.day] || 0;
  const n = 0.75 + 0.3 * m.friend - 1.1 * m.signed + (w.phase === 'wreck' ? 0.2 : 0) - (w.phase === 'go' ? 0.8 : 0) - (V > 0 && pg.tin - q.n < T.ring ? 0.15 * V : 0) + (luck(pg, 'loan|' + q.from) - 0.5) * 0.5;
  return { yes: n > 0, written: luck(pg, 'written') < 0.35 + 0.6 * t.honest };
}
const asks = {
  day,
  offer,
  loan,
  favour,
  question: answer,
  office: (pg) => {
    const why = signs(pg);
    return { sign: !!why, why };
  },
  date, own, names, sheet, count, cars, garage, motel, jury, witness, sentence,
  plead
};
// mind is who they think has signed. The tools can give them a different one, to see what being right is worth.
export function brain(pg, q, mind = read(pg)) {
  return asks[q.ask](pg, mind, want(pg), q);
}

