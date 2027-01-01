// A tag match: the two of you, and two more from another match. You choose who's in your corner, and whether you can count on them depends on what you've done to them.
// It's still your match against whoever you were booked with. But somebody else can win it, or lose it.
// The champion can be in one, and the belt's never on the line. Pin the champion, and you're nearer a shot at it.
import { chance, clamp } from './dice.js';
import { accuse, change, fond, grudge, oweFavour, warm, wrestleHurt } from './state.js';
import { TAG } from './table.js';
import { TEMPER } from '../seats/temper.js';
import { boutOf, kindOf, rival } from './booker.js';
import { settleBout } from './result.js';
import { add, end, known, ring, second } from './match.js';

// Whoever's nearest to you on the card, and the bigger match if there are two. Never one that's for the belt.
export function near(S, id) {
  const b = boutOf(S, id);
  return b && S.card.bouts.filter((c) => c !== b && !c.title).sort((p, q) => Math.abs(p.pos - b.pos) - Math.abs(q.pos - b.pos) || q.pos - p.pos)[0];
}
export function tagLineup(S, id) {
  if (S.card?.mine !== 'tag' || kindOf(S, id) !== 'tag') return null;
  const bout = boutOf(S, id), other = near(S, id);
  return other ? { bout, other, opponent: rival(bout, id), partners: [other.a, other.b] } : null;
}
export function pair(S, id) {
  const tag = tagLineup(S, id);
  if (!tag) return false;
  Object.assign(S.match, { phase: 'pick', four: tag.partners });
  return true;
}
export function pickMate(S, k, id) {
  const m = S.match;
  if (!m.four.includes(k)) throw new Error('Not one of those two');
  for (const who of m.four) wrestleHurt(S, who);
  m.mate = k;
  m.foe = m.four.find((o) => o !== k);
  m.meter += (TEMPER[m.mate].work + TEMPER[m.foe].work) * 0.1;
  m.phase = 'one';
  ring(S, id);
}
export const trust = (S, x, id) => clamp(TAG.trust + fond(S, x, id) * TAG.fond, 0.1, 0.95);
export const handOdds = (S, id) => clamp(trust(S, S.match.mate, id) - TAG.last - (S.match.let ? 0.25 : 0), 0.05, 0.8);
// You're in the wrong corner, and there's a hand out in the right one.
export const corners = (S, id) => [
  { k: 'tag', p: trust(S, S.match.mate, id), pop: 13 },
  { k: 'fight', p: clamp(TAG.fight + (S.people[id].body - S.people[S.match.x].body) / 200, 0.2, 0.8), pop: 15 },
  { k: 'hold', pop: 16 }
];
export function corner(S, k, id) {
  const m = S.match, o = corners(S, id).find((q) => q.k === k);
  if (!o) throw new Error('Not in a corner');
  const good = !o.p || chance(S, o.p);
  m.meter += o.pop * known(S) * (good ? 1 : 0.5);
  add(S, (k === 'fight' ? 'swing' : k) + (good ? '' : 'no'), { about: k === 'tag' ? m.mate : m.x, and: k === 'tag' ? m.x : m.mate });
  if (k === 'hold') change(S, id, 'body', TAG.hold);
  if (k === 'fight') change(S, good ? m.x : id, 'body', -6);
  if (k === 'tag' && good) {
    add(S, 'backin', { about: m.mate });
    change(S, id, 'body', TAG.rest);
    change(S, m.x, 'body', -6);
  } else if (k === 'tag') {
    m.let = 1;
    change(S, id, 'body', -TAG.let);
  }
  second(S, good && k !== 'hold');
}
// You've done the work, and somebody slaps you on the back on their way past. They only do it if they don't like you.
export function blind(S, id) {
  const m = S.match, f = fond(S, m.mate, id);
  if (f > 0 || !chance(S, (m.x === S.champ ? TAG.champ : TAG.steal) * (f <= -2 ? 1.6 : 1))) return;
  add(S, 'blind', { about: m.mate, and: m.x });
  grudge(S, id, m.mate, 'blind');
  end(S, { winner: id, how: 'tag', by: m.mate, on: m.x, blind: 1 });
}
export function handOver(S, id) {
  const m = S.match;
  if (m.phase === 'cover') {
    add(S, 'handed', { about: m.mate, and: m.x });
    warm(S, m.mate, id, 2);
    oweFavour(S, m.mate, id, 'tag');
    change(S, id, 'over', -2);
    return end(S, { winner: id, how: 'tag', by: m.mate, on: m.x });
  }
  const taken = chance(S, handOdds(S, id));
  add(S, 'offer', { about: m.mate, and: m.x });
  if (!taken) {
    add(S, 'handno', { about: m.mate, and: m.x });
    return end(S, { winner: m.x, how: 'pin' });
  }
  add(S, 'handlost', { about: m.mate, and: m.x });
  warm(S, m.mate, id, -1);
  oweFavour(S, id, m.mate, 'tag');
  change(S, id, 'office', TAG.office);
  return end(S, { winner: m.x, how: 'tag', by: m.x, on: m.mate });
}
// Down off the ring, and up the aisle. Nobody pins you, because you aren't there.
export function walkOut(S, id) {
  const m = S.match;
  add(S, 'walk', { about: m.mate, and: m.x });
  for (const [k, n] of Object.entries(TAG.walk)) change(S, id, k, n);
  S.people[id].marks.refused = S.show;
  grudge(S, m.mate, id, 'walk');
  accuse(S, id, 'walk', m.mate, 2);
  return end(S, { winner: m.x, how: 'tag', by: m.x, on: m.mate, walk: 1 });
}
// The other two had a match tonight as well, and it was this one.
export function square(S, r) {
  const m = S.match, c = S.card.bouts.find((b) => b.a !== r.a && [b.a, b.b].includes(m.mate)), mine = r.winner !== m.x;
  c.done = 1;
  const last = ['stop', 'dq'].includes(r.how) ? {} : r.how === 'tag' ? { by: r.by, on: r.on } : { by: r.winner, on: r.loser };
  Object.assign(r, { mate: m.mate, foe: m.foe });
  settleBout(S, c, { winner: mine ? m.mate : m.foe, how: 'tag', stars: r.stars, ...last, tagged: 1 });
}
