import { answer } from '../seats/npc.js';
import { roll, witnessed, rumour } from '../seats/worth.js';
import { T } from '../rules/table.js';
export const kinds = ['court: weighs evidence', 'court: random votes', 'court: frames a rival'];
export function courtPlayer(kind, base) {
  let framed;
  return (q) => {
    const a = base(q);
    if (kind === kinds[0] && q.jury) {
      const id = q.page.tonight.trial;
      const evidence = q.page.log.filter((e) => e.day === q.page.day);
      a.jury = !!(
        witnessed(q.page, id) ||
        rumour(q.page, id) ||
        evidence.some((e) => e.k === 'bench' || (e.k === 'witness' && e.against && ['case', 'sight', 'heard'].includes(e.kind)))
      );
    }
    if (q.ask === 'card' && q.jury && kind === kinds[2] && q.page.tonight.trial === framed) a.jury = true;
    if (q.ask === 'accuse' && kind === kinds[2]) {
      const options = q.page.seats.filter((p) => p.id !== 'you' && !p.caught && !witnessed(q.page, p.id) && !rumour(q.page, p.id));
      framed = options.sort((x, y) => y.over - x.over)[0]?.id;
      return { who: framed };
    }
    if (q.ask === 'card' && q.jury && kind === kinds[1]) a.jury = roll(q.page, 'random hand') < T.halve;
    return a;
  };
}
export function observe(c, q, a, bot) {
  if (q.ask !== 'card' || !q.jury) return;
  for (const e of q.page.log)
    if (e.day === q.page.day && e.k === 'witness') {
      const without = (q.seat === 'you' ? bot : answer)({
        ...q,
        comparison: true,
        page: { ...q.page, log: q.page.log.filter((x) => x !== e) }
      });
      if (without.jury !== a.jury) c.add(e);
    }
}
export const measures = () => ({
  method: 'sameSeat',
  nights: 0,
  trials: 0,
  packed: 0,
  opened: 0,
  swung: 0,
  frames: 0,
  cost: 0,
  worked: 0,
  playerVotes: 0,
  playerRight: 0,
  signs: 0,
  signsPacked: 0,
  signsFalse: 0,
  answers: [
    [0, 0, 0],
    [0, 0, 0]
  ]
});
export function countCourt(m, s, changed) {
  const events = s.log.map((x) => x.event);
  m.nights += s.secret.filter((e) => e.k === 'slips').length;
  for (const t of s.secret.filter((e) => e.k === 'trial')) {
    m.trials++;
    if (t.who !== 'you') {
      m.playerVotes++;
      m.playerRight += t.hands.includes('you') === (t.actual ?? t.packed);
    }
    for (const e of s.secret.filter((x) => x.k === 'testimony' && x.day === t.day && x.said.kind === 'sight' && x.said.against)) {
      m.signs++;
      m.signsPacked += t.actual ?? t.packed;
      m.signsFalse += e.lie;
    }
    m.packed += t.packed;
    m.opened += t.opened;
    const name = s.secret.find((e) => e.k === 'slips' && e.day === t.day - 1).names.you;
    if (!t.packed && name === t.who) {
      m.frames++;
      m.worked += t.opened;
      m.cost += t.hands.includes('you') && t.opened;
    }
    if (t.who !== 'you') {
      const answer = events.find((e) => e.k === 'defence' && e.day === t.day).answer;
      m.answers[+t.packed][['open', 'point', 'silent'].indexOf(answer)]++;
    }
  }
  if (s.secret.some((e) => e.k === 'testimony' && e.lie && changed.has(e.said))) {
    m.swung++;
    return true;
  }
  return false;
}
