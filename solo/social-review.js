import { secret } from '../rules/state.js';

// Compare a decision using the seat's own page with a copy missing just those words.
export function reviewWords(S, q, answer, decide) {
  if (!['card', 'night', 'ring'].includes(q.ask)) return;
  const pg = q.page;
  const changed = S.relays.filter((m) => m.state === 'changed' && m.to === q.seat && pg.log.includes(m.said));
  const read = pg.log.filter((e) => e.k === 'heard' && e.c && e.day === pg.day);
  const actual = JSON.stringify(answer);
  for (const event of [...changed.map((m) => m.said), ...read]) {
    const without = decide({ ...q, page: { ...pg, log: pg.log.filter((e) => e !== event) } });
    if (JSON.stringify(without) !== actual) secret(S, 'wordsMattered', { event });
  }
}
