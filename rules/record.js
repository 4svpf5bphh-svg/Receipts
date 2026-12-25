// What one seat can work out from its own page. The phone shows it to people, and the computers use the same thing.
import { BIG, SHOWS, T } from './table.js';

// What somebody has said about which night he asked them about, and who they said it to.
export function stories(pg, who) {
  const out = [];
  for (const e of pg.log) {
    const c = e.c;
    if (c?.k !== 'night' || c.who !== who) continue;
    if (['claim', 'heard'].includes(e.k) && e.by === who) out.push({ to: e.to, v: c.v, day: e.day, heard: e.k === 'heard' });
    else if (c.from) out.push({ to: c.from, v: c.v, day: e.day, via: e.by });
  }
  return out;
}
// More than one night from the same person. The last thing they said to each person is what counts.
export function twoStories(pg, who) {
  const by = new Map();
  for (const s of stories(pg, who)) by.set(s.to, s);
  const list = [...by.values()];
  const values = [...new Set(list.map((s) => s.v))];
  return values.length > 1 ? values.map((v) => list.find((s) => s.v === v)) : null;
}
export const lastStory = (pg, who) => stories(pg, who).at(-1) || null;
export function nightsNobodySaid(pg) {
  const said = new Set(pg.cast.filter((id) => id !== pg.id).flatMap((id) => stories(pg, id).map((s) => s.v)));
  if (pg.me.asked) said.add(pg.me.first || pg.me.night);
  return BIG.filter((d) => !said.has(d));
}
// Everything that has gone wrong, and what it did to a big night.
export const troubles = (pg) => pg.log.filter((e) => e.k === 'trouble');
export function causeOf(pg, f) {
  const list = troubles(pg).slice().reverse();
  if (f.why === 'hurt') return list.find((e) => e.day <= f.day && e.out && f.who.includes(e.victim));
  if (f.why === 'late') return list.find((e) => e.day === f.day - 1 && (e.late?.some((x) => f.who.includes(x)) || (e.job === 'left' && f.who.includes(e.victim))));
  if (f.why === 'stopped') return list.find((e) => e.day === f.day && e.job === 'shirt');
  if (f.why === 'ring') return list.find((e) => e.day === f.day && e.job === 'truck');
  return null;
}
// Where somebody is sore, as far as this seat knows: they showed them, they shared a room, or the whole hall saw it.
export function soreAt(pg, who) {
  const at = {};
  const see = (part, day, how) => (at[part] = { day, how });
  for (const e of pg.log) {
    if (e.k === 'claim' && e.by === who && e.c.k === 'sore' && e.c.who === who) see(e.c.v, e.day, 'told');
    if (e.k === 'room' && e.who === who) {
      for (const k in at) if (at[k].how !== 'told') delete at[k];
      for (const k of e.sores) see(k, e.day, 'room');
    }
    if (e.k === 'match' && e.falls?.[who]) {
      const f = e.falls[who];
      if (f.how === 'wrong' && !f.boots) see(f.part, e.day, 'seen');
      if (f.fight) see(f.fight, e.day, 'seen');
      if (f.sore && [e.w, e.l].includes(pg.id)) see(f.sore, e.day, 'seen');
    }
    if (e.k === 'trouble' && e.job === 'tag' && e.victim === who) see(e.part, e.day, 'seen');
  }
  return at;
}
// What somebody has said about their own case, as far as this seat knows, and whether they've ever proved it.
export function excuse(pg, who) {
  const said = pg.log.findLast((e) => ['claim', 'heard'].includes(e.k) && e.by === who && e.c?.who === who && ['locks', 'case'].includes(e.c.k));
  const letter = pg.log.find((e) => e.k === 'opened' && e.letter);
  return { said: !said ? null : said.c.k === 'locks' ? 'locks' : said.c.v ? 'packed' : 'open', letter: letter?.who || null };
}
export const packedSeen = (pg, who) => pg.log.findLast((e) => ['sight', 'room', 'opened'].includes(e.k) && e.who === who && e.packed != null) || null;
// Which jobs somebody has had, and which big nights they could have touched.
export const topMen = (pg, day) => {
  const x = pg.board.find((r) => r.day === day && r.top);
  return x ? [x.a, x.b] : [];
};
export const promises = (pg, id) => pg.board.filter((r) => r.b === id && r.from);
// Why somebody wanted the tin left alone, and whether it turned out to be so.
export function reasons(pg, who) {
  return pg.log
    .filter((e) => e.k === 'bankVote' && e.why[who])
    .map((e) => {
      const why = e.why[who],
        due = Object.keys(T.due).map(Number).find((d) => d > e.day) || T.last;
      let so = null;
      if (why === 'need' && pg.day >= due) so = pg.log.some((x) => x.k === 'tinLoan' && x.to === who && x.day > e.day && x.day <= due) || null;
      if (why === 'trouble' && pg.nights.some((n) => n.day === e.day + 1)) so = troubles(pg).some((x) => x.job === 'truck' && x.day === e.day + 1);
      if (why === 'light') so = pg.log.find((x) => x.k === 'counted' && x.day > e.day)?.short > 0 || null;
      return { day: e.day, up: e.up[who], why, so };
    });
}
export const dateOf = (day) => SHOWS[day].date;
