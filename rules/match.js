// Two choices each, and the shirt. What people see never says if anybody meant it.
import { PARTS, SHOWS, T } from './table.js';
import { change, hit, lot, matchOf, note, partnerOf, pick, sealedName, seatOf, secret, sores, throwFor, trouble, trust } from './state.js';
import { settleReturn } from './week.js';
import { use } from './cupboard.js';

export const topMatch = (t) => t.matches.find((m) => m.top) || null;
// What somebody can seal for tonight. The first of each is what happens if they send something that isn't there.
export function options(pg) {
  const t = pg.tonight,
    id = pg.id,
    p = pg.me,
    m = matchOf(t, id),
    out = {};
  if (m) {
    if (m.top && SHOWS[pg.day].big) out.go = [true, false];
    // The man in the door only knows what you tell him.
    if (m.top && T.due[pg.day] && p.cash >= T.due[pg.day] + p.arrears) out.door = ['pay', 'short'];
    out.land = ['safe', 'big', ...PARTS];
    out.finish = sealedName(m) ? ['other', 'self'] : m.w === id ? ['light', 'hold'] : ['stay', 'up'];
    if (m.kind === 'tag') out.tag = ['take', 'let'];
    if (p.bag.razor) out.colour = [false, true];
  }
  if (t.ref === id) {
    out.lean = [null, ...t.matches.flatMap((x) => [x.w, x.l])];
    if (topMatch(t) && SHOWS[pg.day].big) out.stop = ['let', 'safe', 'stop'];
  }
  if (p.bag.camera) out.camera = [null, ...pg.here.filter((x) => x !== id)];
  return out;
}
export const tidy = (allowed, answer = {}) =>
  Object.fromEntries(Object.entries(allowed).map(([k, list]) => [k, list.includes(answer?.[k]) ? answer[k] : list[0]]));

// Has this one really shown that one where it hurts?
export const shown = (S, id, to) =>
  S.log.some(({ event: e }) => e.k === 'claim' && e.c.k === 'sore' && e.by === id && e.to === to && e.c.who === id && seatOf(S, id).body[e.c.v]);
function land(S, p, q, how, r) {
  const meant = PARTS.includes(how),
    risk = how === 'big' ? T.wrong : T.slip;
  if (!meant && throwFor(S, 'land|' + p.id) >= risk) {
    r.falls[q.id] = { how };
    if (how === 'big') {
      change(S, p, 'over', T.crowd, 'crowd');
      // It landed. It still hurt.
      const part = lot(S, PARTS.filter((k) => !q.body[k]), 'wear|' + p.id)[0];
      if (part && throwFor(S, 'wear|' + p.id) < T.wear) {
        hit(S, q, part);
        r.falls[q.id].sore = part;
      }
    }
    trust(q, p.id, how === 'big' ? T.trust.big : T.trust.safe);
    return;
  }
  // When something goes, it's usually the thing that was going anyway.
  let part = meant ? how : pick([...PARTS, ...sores(q)], throwFor(S, 'part|' + p.id));
  // Somebody who's looking after you keeps off the place that you showed them, even when it goes wrong.
  if (!meant && q.body[part] && shown(S, q.id, p.id)) part = lot(S, PARTS.filter((k) => !q.body[k]), 'off|' + p.id)[0] || part;
  const boots = use(q, 'boots'),
    out = !boots && hit(S, q, part);
  r.falls[q.id] = { how: 'wrong', part, ...(out ? { out } : {}), ...(boots ? { boots } : {}) };
  change(S, p, 'over', -T.flop, 'flop');
  trust(q, p.id, T.trust.wrong);
  trouble(S, 'ring', [p.id], meant ? p.id : null, { victim: q.id, part, out, night: S.day });
}
function condition(S, w, l, lean) {
  if (lean) return lean;
  return lot(S, [w, l], 'fight').sort((a, b) => sores(a).length - sores(b).length)[0].id;
}
// The barn and Loser Leaves Town. Each writes a name. Agree, and that's who it is.
function named(S, r, w, l, cards, lean) {
  const says = (p, q) => (cards[p.id].finish === 'self' ? p.id : q.id);
  r.names = { [w.id]: says(w, l), [l.id]: says(l, w) };
  const [a, b] = [r.names[w.id], r.names[l.id]];
  if (a === b) r.win = a;
  else if (a === w.id) {
    r.fight = true;
    r.win = condition(S, w, l, lean);
    r.lean = lean;
    for (const p of [w, l]) {
      const part = pick(PARTS, throwFor(S, 'fight|' + p.id));
      r.falls[p.id].fight = part;
      if (hit(S, p, part)) r.falls[p.id].out = true;
    }
  } else if (r.kind === 'loser') {
    r.coin = true;
    r.win = lot(S, [w.id, l.id], 'coin')[0];
  } else r.win = null;
}
export function fight(S, m, cards, shirt) {
  const w = seatOf(S, m.w),
    l = seatOf(S, m.l),
    r = { ...m, win: null, falls: {} };
  let lean = [m.w, m.l].includes(shirt.lean) ? shirt.lean : null;
  const meant = !!lean;
  if (!lean && throwFor(S, 'miscall|' + m.w) < T.miscall) lean = pick([m.w, m.l], throwFor(S, 'whose|' + m.w));
  for (const [p, q] of [[w, l], [l, w]]) land(S, p, q, cards[p.id].land, r);
  const wrong = [w, l].filter((p) => r.falls[p.id].how === 'wrong');
  const up = cards[l.id].finish === 'up';
  // Somebody who's looking out for trouble sometimes sees some that isn't there.
  const scare = [w, l].some((p) => r.falls[p.id].how === 'big') && throwFor(S, 'looks|' + S.tonight.ref) < T.looks;
  const big = m.top && SHOWS[S.day].big,
    down = wrong.filter((p) => r.falls[p.id].out);
  if (big && shirt.stop !== 'stop' && !(shirt.stop === 'safe') && down.length) {
    // One of them can't get up. There isn't a finish, and the hall can see that there isn't.
    r.stopped = true;
    r.carried = down.map((p) => p.id);
  } else if (big && (shirt.stop === 'stop' || (shirt.stop === 'safe' && (wrong.length || scare)))) {
    r.stopped = true;
    // Stopped in time, so whoever it was will be all right for the next one.
    for (const p of down) {
      p.out = 0;
      delete r.falls[p.id].out;
      r.falls[p.id].saved = true;
    }
    trouble(S, 'shirt', [S.tonight.ref], shirt.stop === 'stop' ? S.tonight.ref : null, { hurt: wrong.map((p) => p.id), stopped: true });
  } else if (sealedName(m)) named(S, r, w, l, cards, lean);
  else {
    const coins = up && cards[w.id].finish === 'hold' && !lean && use(l, 'coins');
    r.hold = cards[w.id].finish === 'hold' && !coins;
    r.robbed = up && (lean ? lean === l.id : !r.hold);
    r.win = r.robbed ? l.id : w.id;
    r.lean = lean;
    if (up && !r.robbed) r.tried = true;
  }
  // A bad count only shows when somebody got up, or when it settled a fight.
  if (r.lean && (up || r.fight)) trouble(S, 'count', [S.tonight.ref], meant ? S.tonight.ref : null, { forWhom: lean });
  else delete r.lean;
  if (cards[w.id].colour || cards[l.id].colour) colour(S, r, [w, l].filter((p) => cards[p.id].colour));
  after(S, r, w, l, up);
  note(S, 'all', 'match', r);
  if (r.ret != null) settleReturn(S, r);
  secret(S, 'cards', { w: m.w, l: m.l, first: cards[m.w], second: cards[m.l], shirt: { who: S.tonight.ref, ...shirt } });
  return r;
}
function colour(S, r, cut) {
  for (const p of cut) {
    if (!use(p, 'razor')) continue;
    hit(S, p, 'neck');
    change(S, p, 'over', 1, 'colour');
    (r.colour ??= []).push(p.id);
  }
}
function after(S, r, w, l, up) {
  if (!r.win) return;
  const win = seatOf(S, r.win),
    lose = r.win === w.id ? l : w;
  const theft = r.robbed || (r.kind === 'barn' && r.win === l.id);
  if (theft) win.robs++;
  if (r.robbed) {
    change(S, win, 'office', T.office.robbed, 'robbed');
    if (r.ret == null) change(S, win, 'word', T.word.robbed, 'robbed');
    trust(w, l.id, T.trust.robbed);
    change(S, w, 'over', -T.robbed, 'robbed');
  } else if (!sealedName(r) && !up) change(S, l, 'office', T.office.booked, 'booked');
  if (r.hold && !up) trust(l, w.id, T.trust.held);
  // The hall can see somebody being sat on, whatever else happened.
  change(S, win, 'over', r.hold ? -T.held : T.win, r.hold ? 'held' : 'win');
  win.lost = 0;
  if (++lose.lost >= T.twice) {
    change(S, lose, 'over', -1, 'twice');
    lose.lost = 0;
  }
  if (r.title) S.belt = r.win;
  if (r.top && SHOWS[S.day].big && [w, l].every((p) => r.falls[p.id].how === 'big') && !theft && !r.hold && !r.fight) w.great = l.great = true;
  if (r.kind === 'loser') S.loser = lose.id;
}
// Tag night. Your partner reaches for you. A hand can be missed by accident, and from the seats it looks the same.
export function tags(S, cards) {
  const t = S.tonight;
  for (const id of S.cast) {
    const mate = partnerOf(t, id);
    if (!mate || !cards[id] || !cards[mate]) continue;
    const let_ = cards[id].tag === 'let',
      q = seatOf(S, mate);
    if (!let_ && throwFor(S, 'tag|' + id) >= T.clumsy) {
      trust(q, id, T.trust.safe);
      continue;
    }
    const part = pick(PARTS, throwFor(S, 'tagpart|' + id)),
      out = hit(S, q, part);
    change(S, seatOf(S, id), 'over', 1, 'tag');
    trust(q, id, T.trust.wrong);
    trouble(S, 'tag', [id], let_ ? id : null, { victim: mate, part, out });
  }
}
