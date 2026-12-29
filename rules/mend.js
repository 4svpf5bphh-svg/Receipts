// Years that were saved before a rule changed, put right as they're opened. Each of these can go once nobody could have one.
import { stripes } from './guest.js';
import { boutOf, rival, tagNight } from './booker.js';
import { firstOf, seats, tourOf, WILD, WORK } from './table.js';
import { ensureWild } from './wild.js';
import { ensureWork } from './work.js';

// An aim used to last for a tour. One that's under way keeps its number, and runs to the end of the half.
function lengthen(S) {
  if (S.year || seats(S).every((id) => S.people[id].agenda?.from)) return;
  const from = firstOf(S.show), early = tourOf(S.show) % 2, boxes = (S.trips || []).flatMap((t) => t.box);
  const longer = (a) => ({ ...a, from, ...(a.k === 'company' && early ? { once: 1 } : {}) });
  for (const id of seats(S)) {
    const p = S.people[id], was = JSON.stringify(p.agenda);
    p.agenda = longer(p.agenda);
    for (const q of boxes) if (q.k === 'aim' && q.who === id && q.date >= from && JSON.stringify(q.agenda) === was) q.agenda = { ...p.agenda };
    if (tourOf(S.show) === 3) p.half = p.before || 0;
  }
  if (S.aims) S.aims = S.aims.map(longer);
  if (['home', 'aim'].includes(S.stage)) S.dealt = S.show;
  if (S.stage === 'end' && early && S.goals) delete S.goals[tourOf(S.show) - 1];
}
import { PLUS, plusState } from './plus.js';

export function mend(S) {
  if (PLUS.on) plusState(S);
  lengthen(S);
  if (WILD.on) ensureWild(S);
  if (WORK.on) ensureWork(S);
  const m = S.match;
  const inRing = S.stage === 'match' || S.returning?.to === 'match';
  if (S.show === 20 && S.card?.mine === 'barn' && !inRing && !S.results.some(r => r.show === 20))
    Object.assign(S.card, { mine: 'quit', ref: 'dot', scout: true });
  const before = S.card && !inRing && !S.results.some(r => r.show === S.show);
  if (before && S.show === 19) S.card.ref = 'norris';
  if (before && S.show === 21 && !S.card.guest) {
    // Keep any conversation already under way. The offer can wait for the bell.
    S.card.ref = 'norris';
    stripes(S);
    if (S.card.guest?.offer && ['town', 'doctor', 'eve'].includes(S.stage)) S.asks = { who: 'office', k: 'shirt' };
  }
  if (S.people.apollo && !S.people.apollo.loan) S.people.apollo.loan = 15;
  if (m?.kind === 'tag' && m.phase === 'two') {
    const tag = m.log.findIndex(e => e.k === 'tag');
    if (tag >= 0 && m.log[tag + 1]?.k !== 'backin') m.log.splice(tag + 1, 0, { k: 'backin', about: m.mate });
  }
  if (m?.kind === 'rope' && !m.run) {
    const done = ['cover', 'gift', 'under', 'over'].includes(m.phase);
    m.drag = m.sly || m.lead < 0 ? 1 : m.lead > 0 ? 0 : null;
    m.run = done ? [m.booked === 'win' || m.sly ? 3 : 0, m.booked === 'lose' ? 3 : 0]
      : [m.sly || Math.max(0, m.lead || 0), m.sly || Math.max(0, -m.lead || 0)];
    if (m.res && !['dq', 'stop'].includes(m.res.how)) m.run[Number(m.res.winner === m.x)] = 4;
  }
  const b = S.card?.bouts.at(-1);
  // The belt used to be on the line in a tag match. It doesn't touch one that's already over.
  if (!b?.title || !tagNight(S.show) || S.results.some((r) => r.show === S.show)) return S;
  const wrestling = S.match?.kind === 'tag' && inRing;
  if (b.vacant && !wrestling) return S;
  b.title = false;
  if (wrestling) S.match.title = false;
  if (S.champ) delete S.people[rival(b, S.champ)].marks.shot; // so that wasn't their go at it
  if (S.stage !== 'approach' && ['easy', 'lastnight'].includes(S.asks?.k) && boutOf(S, S.asks.who) === b) S.asks = null;
  return S;
}
