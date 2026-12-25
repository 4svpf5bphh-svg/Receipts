// In court. Whether they believe it, whether they care, and what they'd have them do.
import { troubles } from '../rules/record.js';
import { W } from './temper.js';
import { luck, temper } from './read.js';

const strong = { picture: 1.6, twice: 0.9, case: 0.75, flush: 0.9, saw: 0.45, night: 0.45, word: 0.35, lent: 0.3, coffee: 0.15 };
export function plead(pg, mind, w, q) {
  const me = pg.me,
    t = temper(pg),
    did = q.charge === 'word' ? true : q.charge === 'signed' ? me.signed && !me.owned : q.charge === 'tin' ? me.tinDebt > 0 : false;
  if (q.charge === 'word') return { plea: luck(pg, 'plea') < 0.55 + 0.35 * t.honest ? 'own' : 'deny' };
  if (did && q.charge === 'signed' && w.phase === 'stuck' && luck(pg, 'plea') < 0.5 * t.honest) return { plea: 'own' };
  if (did && q.charge === 'tin' && luck(pg, 'plea') < 0.6 * t.honest) return { plea: 'own' };
  // It's a good idea to look at somebody else, if there's anybody to look at.
  const other = q.points.filter((x) => mind[x] && x !== q.by).sort((a, b) => mind[b].signed - mind[a].signed)[0];
  if (other && mind[other].signed > 0.42 && luck(pg, 'point') < 0.35 + 0.35 * (did ? 1 : 0)) return { plea: 'point', point: other };
  return { plea: 'deny' };
}
export function witness(pg, mind, w, q) {
  const m = mind[q.who],
    t = temper(pg);
  const side = (m.signed - 0.42) * 1.6 - 0.22 * m.friend + (pg.me.signed && !pg.me.owned ? 0.25 : 0) + (pg.me.aim === 'receipt' && pg.me.pick === q.who ? 0.5 : 0);
  let best = null,
    most = 0.12 + 0.35 * t.quiet;
  q.facts.forEach((f, i) => {
    let n = (f.against ? side : -side) * strong[f.kind] * 2.2 + (f.kind === 'twice' ? 0.35 : 0);
    if (f.made) n -= 0.35 + 0.9 * t.honest;
    n += (luck(pg, 'fact' + i) - 0.5) * 0.3;
    if (n > most) [best, most] = [i, n];
  });
  return { fact: best };
}
export function jury(pg, mind, w, q) {
  const m = mind[q.who],
    today = pg.log.filter((e) => e.day === pg.day && e.k === 'witness' && e.who === q.who);
  // What somebody says in front of everybody counts for as much as whoever says it.
  const said = Math.max(-0.25, Math.min(0.3, today.reduce((n, e) => n + (e.against ? 1 : -1) * strong[e.kind] * (e.by === pg.id ? 0 : 0.2) * (1.15 - (mind[e.by]?.signed ?? 0.3)), 0)));
  // Whose idea it was counts as well. People believe whoever has always been straight with them.
  let p = q.charge === 'word' ? 0.95 : 0.05 + 0.9 * m.signed;
  if (q.charge === 'hurt') p += troubles(pg).filter((e) => e.near.includes(q.who) && pg.day - e.day < 3).length * 0.14;
  if (q.charge === 'tin') p += 0.12;
  if (today.some((e) => e.kind === 'picture')) p += 0.5;
  if (q.point && q.point !== pg.id) p -= 0.25 * ((mind[q.point]?.signed ?? 0.3) - 0.2);
  p += said - W.friend * m.friend * 0.45 + (q.point === pg.id ? 0.3 : 0) + (q.by === pg.id ? 0.4 : W.stood * (0.6 * (mind[q.by]?.friend || 0) + 0.2 * (pg.seats.find((x) => x.id === q.by).word - 5))) + (pg.me.signed && !pg.me.owned ? W.jury : 0) + (luck(pg, 'jury') - 0.5) * 0.3;
  return { guilty: p > W.beyond };
}
export function sentence(pg, mind, w, q) {
  const m = mind[q.who],
    crook = pg.me.signed && !pg.me.owned,
    keen = m.signed > 0.45 || crook;
  // Taking somebody off a poster is worth it if you think that they're going to spoil it. Somebody crooked leaves them where they are.
  if (q.bill && q.choices.includes('poster')) {
    const V = w.V[q.bill.night] || 0,
      worse = (mind[q.bill.now]?.signed ?? (crook ? 1 : 0)) - m.signed;
    if (q.bill.now === pg.id ? V < 0 || !crook : worse * V < -0.25) return { what: 'poster' };
  }
  if (q.choices.includes('strip') && (keen || luck(pg, 'strip') < 0.4)) return { what: 'strip' };
  if (q.choices.includes('bar') && m.signed > 0.5) return { what: 'bar' };
  if (m.friend > 0.8 || luck(pg, 'silly') < 0.4) return { what: q.choices.at(-1) };
  return { what: 'fine' };
}
