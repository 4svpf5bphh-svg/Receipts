// Who meets whom, who owes whom, and what goes on the posters.
import { BIG, SHOWS, T } from './table.js';
import { change, fell, found, hash, here, lot, missing, note, sealed, seatOf, secret, shuffle, sores, staying, topOf } from './state.js';

// The first week goes round in a ring. Everybody beats the next one along, so they all win once, lose once and have one job.
export function ring(S) {
  let v = shuffle(S.cast, S.seed + '|ring');
  const lead = S.carry ? null : S.lead;
  if (lead) {
    // Whoever is new to it loses on the first night, so the first thing they learn is that somebody owes them one.
    const spot = [1, 3, 5][Math.floor(hash(S.seed + '|lead') * 3)];
    const i = v.indexOf(lead);
    [v[spot], v[i]] = [v[i], v[spot]];
  }
  // In the spring you start with the first name that you gave the owner. Neither of you can say that you weren't asked.
  const first = S.carry?.first;
  if (v.includes(first) && v.includes('you')) v = [...['you', first].sort((a, b) => v.indexOf(a) - v.indexOf(b)), ...v.filter((id) => !['you', first].includes(id))];
  const beats = (i) => ({ w: v[i], l: v[(i + 1) % v.length] });
  return [null, [beats(0), beats(2), beats(4)], [beats(3), beats(5)], [beats(1), beats(6)]];
}
const rested = (S, id) => {
  const last = S.nights.findLastIndex((n) => n.results.some((r) => [r.w, r.l].includes(id)));
  return S.nights.length - 1 - last;
};
// The booker likes people who lose when they're told to, and people who have signed. He never says so.
export const liked = (S, id) => seatOf(S, id).office + (seatOf(S, id).signed ? 1 : 0);
function bookPair(S, free, day) {
  const wanted = setUp(S, free, Math.floor(day));
  if (wanted) return bookWin(S, wanted, day);
  // The champion's on whenever there's room. That's what the belt's for.
  const champ = (id) => 9 * Number(id === S.belt);
  const pool = shuffle(free, S.seed + '|' + day + '|under').sort((a, b) => champ(b) - champ(a) + 2 * rested(S, b) - liked(S, b) / 2 - 2 * rested(S, a) + liked(S, a) / 2);
  return bookWin(S, pool.slice(0, 2), day);
}
// The night before a big one, he likes to put whoever signed for it in the ring with somebody who's on top of it.
function setUp(S, free, day) {
  const top = BIG.includes(day + 1) && !fell(S, day + 1) && topOf(S, day + 1);
  if (!top || hash(S.seed + '|' + day + '|setup') >= T.setUp) return null;
  const both = [top.a, top.b],
    by = free.find((id) => ((p) => p.signed && !p.owned && !found(p) && p.night === day + 1 && !both.includes(id))(seatOf(S, id))),
    at = both.filter((id) => free.includes(id)).sort((a, b) => sores(seatOf(S, b)).length - sores(seatOf(S, a)).length)[0];
  return by && at ? [by, at] : null;
}
function bookWin(S, pair, day) {
  const luck = (id) => liked(S, id) + 4 * hash(S.seed + '|' + day + '|book|' + id);
  const [w, l] = pair.slice().sort((a, b) => luck(b) - luck(a));
  return { w, l };
}

// Tomorrow's matches go up as soon as tonight's show is over. Whoever isn't in one has a job.
export function nextCard(S, day = S.day + 1) {
  const show = SHOWS[day];
  if (!show) return (S.next = null);
  const fit = staying(S).filter((id) => !missing(S, id, day));
  const matches = [];
  const free = () => fit.filter((id) => !matches.some((m) => [m.w, m.l].includes(id)));
  const belt = (m) => [m.w, m.l].includes(S.belt);
  if (day <= T.week) {
    for (const m of ring(S)[day]) {
      const ok = [m.w, m.l].map((id) => (fit.includes(id) ? id : null));
      if (ok.every(Boolean)) matches.push({ ...m });
    }
    while (matches.length < 2 && free().length >= 4) matches.push(bookPair(S, free(), day + matches.length / 10));
    if (day === 1) matches[Math.floor(hash(S.seed + '|gold') * matches.length)].title = true;
  } else if (show.big) {
    const top = topOf(S, day);
    // Whoever is owed is down to win it. Nobody has told the owner that.
    if (top) matches.push({ w: top.a, l: top.b, top: true, ret: top.id, ...(show.barn ? { kind: 'barn' } : {}) });
    const under = S.board.find((r) => r.day === day && !r.top);
    if (under && fit.includes(under.a) && fit.includes(under.b)) matches.push({ w: under.a, l: under.b, ret: under.id, ...(show.barn ? { kind: 'barn' } : {}) });
    else if (free().length >= 4) matches.push({ ...bookPair(S, free(), day), ...(show.barn ? { kind: 'barn' } : {}) });
  } else if (show.tag) {
    const four = free();
    if (four.length >= 5) {
      const a = bookPair(S, four, day),
        b = bookPair(S, four.filter((x) => x !== a.w && x !== a.l), day + 0.5);
      matches.push({ ...a, kind: 'tag' }, { ...b, kind: 'tag' });
    } else if (four.length >= 3) matches.push(bookPair(S, four, day));
  } else if (show.last) {
    // It's on the poster whether or not they can both be there. Not turning up is the same as losing.
    if (S.pair) {
      const [w, l] = S.pair;
      matches.push({ w, l, top: true, kind: 'loser' });
    }
    const rest = free();
    if (rest.length >= 4 || (rest.length >= 2 && !matches.length)) {
      const m = rest.includes(S.belt)
        ? bookWin(S, [S.belt, shuffle(rest.filter((x) => x !== S.belt), S.seed + '|last').sort((a, b) => seatOf(S, b).over - seatOf(S, a).over)[0]], day)
        : bookPair(S, rest, day);
      matches.push(m);
    }
  }
  // Whoever's got the belt puts it up whenever they wrestle, whoever it is.
  if (S.belt) for (const m of matches) if (belt(m) && m.kind !== 'tag') m.title = true;
  return (S.next = { day, matches, free: free(), tin: null, keys: null, ref: null });
}
// Everybody who isn't wrestling can be given a job, unless court has said that nobody is to give them one.
export const canHold = (S, n = S.next) => {
  const ok = n.free.filter((id) => !shut(S.seats.find((p) => p.id === id), n.day));
  return ok.length ? ok : n.free;
};
export const shut = (p, day) => p.barred || p.alone >= day;
// Most names first. If two are level, it's whoever is trusted more, unless it isn't something that you'd want.
export function count(S, names, label, { eligible = [], worst = false } = {}) {
  const tally = Object.fromEntries(eligible.map((id) => [id, 0]));
  for (const id of Object.values(names)) if (id) tally[id] = (tally[id] || 0) + 1;
  return lot(S, Object.keys(tally), label).sort((a, b) => tally[b] - tally[a] || (seatOf(S, b).word - seatOf(S, a).word) * (worst ? -1 : 1));
}
// The tin goes to whoever has the most names. The two on top choose the shirt, and whoever is left has the truck.
export function giveJobs(S, tins, shirts) {
  const n = S.next;
  const able = canHold(S);
  const votes = Object.fromEntries(Object.entries(tins).filter(([id, x]) => able.includes(x) && x !== id));
  n.tin = count(S, votes, 'tin')[0] || lot(S, able, 'tin?')[0] || null;
  const left = able.filter((x) => x !== n.tin).sort((a, b) => liked(S, b) - liked(S, a) || a.localeCompare(b));
  const spare = n.free.filter((x) => x !== n.tin && !left.includes(x));
  const named = [...new Set(Object.values(shirts))].filter((x) => left.includes(x));
  // If the two of them don't agree, the booker picks. He picks the one he likes.
  n.ref = named.sort((a, b) => liked(S, b) - liked(S, a) || a.localeCompare(b))[0] || (SHOWS[n.day].big ? left[0] : left.at(-1)) || spare[0] || n.tin || null;
  n.keys = left.find((x) => x !== n.ref) || (n.free.length > 1 ? n.ref : n.tin) || null;
  n.disagreed = named.length > 1;
  n.votes = votes;
  n.chose = Object.keys(shirts);
  handOver(S, true);
}
// Somebody has gone, or they've been left at a garage. Whatever they were down to do, somebody else does it.
export function recast(S) {
  const was = S.next;
  if (!was) return;
  nextCard(S, was.day);
  const n = S.next,
    off = (id) => !id || id === S.gone || S.home?.includes(id),
    late = (id) => seatOf(S, id).late === n.day,
    used = () => [n.tin, n.keys, n.ref],
    find = () => {
      const list = canHold(S).slice().sort((a, b) => liked(S, b) - liked(S, a) || a.localeCompare(b));
      return list.find((x) => !used().includes(x)) || list[0] || null;
    };
  // Whoever has the tin keeps it, even if they'll be late. It's in their bag.
  n.tin = off(was.tin) ? null : was.tin;
  n.keys = off(was.keys) || late(was.keys) ? null : was.keys;
  n.ref = off(was.ref) || late(was.ref) || !n.free.includes(was.ref) ? null : was.ref;
  n.votes = {};
  n.tin ||= find();
  n.keys ||= find();
  n.ref ||= find();
  handOver(S);
}
// It's only given back once a day, however many times the jobs change after that.
function handOver(S, back = false) {
  const before = S.has,
    n = S.next;
  for (const k of back ? ['tin', 'keys'] : []) {
    const p = before[k] && seatOf(S, before[k]);
    // Nothing missing means that it was no lighter when they gave it back than when they got it.
    if (p && before[k] !== S.gone && !(k === 'tin' ? p.dipped > 0 : p.astray)) p.clean++;
    if (p) k === 'tin' ? (p.dipped = 0) : (p.astray = false);
  }
  S.has = { tin: n.tin, keys: n.keys };
  if (n.tin && S.held.at(-1)?.id !== n.tin) S.held.push({ id: n.tin, day: S.day });
  note(S, 'all', 'jobs', { for: n.day, tin: n.tin, keys: n.keys, ref: n.ref, votes: n.votes, ...(n.disagreed ? { disagreed: true } : {}), ...(back && n.chose?.length ? { chose: n.chose } : {}) });
}

// Losing in the first week is worth something. Whoever beat them owes them one, on a big night that they pick.
export function owe(S, r) {
  const a = r.win === r.w ? r.l : r.w,
    b = r.win;
  S.board.push({ id: S.board.length, a, b, from: S.day, day: null, top: false, state: 'up' });
}
const booked = (S, id, day) => S.board.some((r) => r.day === day && [r.a, r.b].includes(id));
export function openNights(S, r) {
  const free = BIG.filter((d) => S.board.filter((x) => x.day === d).length < T.board.most && !booked(S, r.a, d) && !booked(S, r.b, d));
  const bare = BIG.filter((d) => !S.board.some((x) => x.day === d));
  const waiting = S.board.filter((x) => !x.day).length + ring(S).slice(S.day + 1).flat().length;
  // She wants something on every one of them. When there are only just enough left to go round, they have to go on the empty ones.
  return waiting <= bare.length ? bare : free;
}
export function* dates(S) {
  if (S.day > T.week) return;
  for (;;) {
    const undated = S.board.filter((r) => !r.day);
    if (!undated.length) break;
    const got = yield* sealed(S, 'date', Object.fromEntries(undated.map((r) => [r.a, { ask: 'date', ret: r.id, by: r.b, nights: openNights(S, r) }])));
    const order = shuffle(undated, S.seed + '|' + S.day + '|dates').sort((x, y) => seatOf(S, y.a).over - seatOf(S, x.a).over);
    for (const r of order) {
      const open = openNights(S, r),
        want = got[r.a]?.day;
      if (!open.includes(want)) {
        if (open.includes(want) || BIG.includes(want)) {
          note(S, [r.a], 'taken', { night: want });
          continue; // Somebody else got there first. They're asked again
        }
        r.day = open[0];
      } else r.day = want;
      note(S, 'all', 'poster', { id: r.id, a: r.a, b: r.b, night: r.day });
    }
  }
  if (S.day === T.week) print(S);
}
function print(S) {
  for (const day of BIG) {
    if (!S.board.some((r) => r.day === day)) {
      const [a, b] = shuffle(here(S), S.seed + '|' + day + '|fill').sort((x, y) => S.board.filter((r) => [r.a, r.b].includes(x)).length - S.board.filter((r) => [r.a, r.b].includes(y)).length);
      S.board.push({ id: S.board.length, a, b, from: null, day, top: true, state: 'up' });
      note(S, 'all', 'poster', { id: S.board.length - 1, a, b, night: day, owner: true });
    }
    const pairs = S.board.filter((r) => r.day === day);
    const fans = (r) => seatOf(S, r.a).over + seatOf(S, r.b).over;
    pairs.sort((x, y) => fans(y) - fans(x) || x.id - y.id)[0].top = true;
  }
  note(S, 'all', 'posters', { top: BIG.map((d) => topOf(S, d).id) });
}
// What became of a promise on the board. Kept, broken, or nobody will ever know.
export function settleReturn(S, r) {
  const x = S.board.find((e) => e.id === r.ret);
  if (!x) return;
  if (r.stopped) x.state = 'stopped';
  else if (r.kind === 'barn') x.state = r.names[x.b] === x.a ? 'kept' : 'broken';
  else x.state = r.robbed ? 'broken' : r.hold ? 'held' : 'kept';
  const p = seatOf(S, x.b),
    q = seatOf(S, x.a);
  if (x.state === 'kept') {
    change(S, p, 'word', T.word.kept, 'promise');
    p.trust[x.a] != null && (q.trust[x.b] = Math.min(T.trust.limit, q.trust[x.b] + T.trust.kept));
  }
  if (x.state === 'broken') {
    change(S, p, 'word', T.word.broken, 'promise');
    q.trust[x.b] = Math.max(-T.trust.limit, q.trust[x.b] + T.trust.broken);
    S.favours.push({ by: x.b, to: x.a, why: 'promise', day: S.day, open: true });
  }
  note(S, x.state === 'broken' || r.kind === 'barn' ? 'all' : [x.a, x.b], 'return', { id: x.id, a: x.a, b: x.b, state: x.state });
}
export const level = (S) =>
  S.board.filter((x) => ['kept', 'held'].includes(x.state) && ![x.a, x.b].includes(S.gone)).map((x) => [x.a, x.b]);
export const secretBoard = (S) => secret(S, 'board', { board: S.board.map((r) => ({ ...r })) });
