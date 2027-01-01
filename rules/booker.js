// Who's on the card, who's next in line, and who's meant to win. The booker goes by the crowd, by his own opinion, and by who has been talking to him.
import { chance, clamp, roll } from './dice.js';
import { barred } from './dirt.js';
import { stripes } from './guest.js';
import { enemy } from './quit.js';
import { SCOUT } from './table.js';
import { clinched } from './year.js';
import { CROSS, partner, YEAR } from './table.js';
import { nextDefence } from './office.js';
import { field } from './chase.js';
import { obstacle } from './line.js';
import { LINE, CHASE, APOLLO, PLAYER, firstOf, seats, SHOWS, STIR, T, tourOf } from './table.js';
import { fit, tonight } from './state.js';
import { hasSummerShot, julyBoost, qualifierTonight, summerCandidates, summerPromise } from './summer-shot.js';
import { JULY } from './table.js';

// Nobody defends the belt in a tag match, so on tag night it isn't on the line, and that night doesn't count against anybody who's waiting for a shot.
export const tagNight = (show) => SHOWS[show - 1].mine === 'tag';
const ago = (S, show) => S.show - show - SHOWS.slice(show, S.show - 1).filter((s) => s.mine === 'tag').length;
// Pinned the champion when it wasn't for the belt. It's a good reason for a shot, for as long as it's the same champion. It isn't a promise.
export const claims = (S, id) => { const c = S.people[id].marks.pinned; return !!c && c.who === S.champ && ago(S, c.show) <= 2; };
const others = (S) => seats(S).filter((x) => x !== S.champ);
const summerLobby = (S, m) => S.show <= JULY.qualifier && julyBoost(m.julyLobby) && S.show > m.julyLobby;
const summerCall = (S, id) => JULY.enabled && S.show >= JULY.announce && S.show <= JULY.qualifier &&
  S.called?.who === id && S.called.show >= JULY.announce - 1;
export function standing(S, id) {
  const p = S.people[id];
  let n = p.over * LINE.over + p.office * LINE.office;
  if (p.loan > S.show) n -= APOLLO.wait;
  if (S.race?.hot.includes(id)) n += S.race.hot[0] === id ? CHASE.shot : CHASE.second;
  const m = p.marks;
  if (S.called?.who === id && ago(S, S.called.show) <= 1) n += S.called.n || T.callout;
  if (m.rematch && S.show <= m.rematch) n += T.rematch;
  if (claims(S, id)) n += T.pinned;
  if (m.shot && S.show - m.shot <= 1) n -= LINE.recent;
  else if (m.shot && S.show - m.shot === 2) n -= LINE.second;
  if (m.refused && S.show - m.refused <= 2) n -= S.show - m.refused < 2 ? CHASE.refused : CHASE.refused / 2;
  if (m.talked === S.show) n -= STIR.talked;
  if (m.lobby === S.show - 1) n += CHASE.lobby;
  if (summerLobby(S, m)) n += JULY.lobby;
  if (summerCall(S, id)) n += JULY.call;
  if (m.trade?.show===S.show) n+=m.trade.n;
  if (m.stood) n += 10; // the champion asked for them
  // Winning lately counts, however you did it. So does not having had a turn this tour. January’s belt doesn’t count against anybody in March.
  for (const r of S.results.filter((q) => q.a === id || q.b === id || q.third === id).slice(-2)) n += r.winner === id ? T.won : -T.won / 2;
  if (!m.shot && p.nights === (p.before || 0)) n += (S.show - firstOf(S.show) + 1) * T.fresh;
  return n;
}
// Why somebody is as high as they are, for the board.
function reasons(S, id) {
  const p = S.people[id], m = p.marks, list = [];
  if (barred(S, id)) list.push('report');
  if (hasRoyal(S, id)) list.push('royal');
  if (hasSummerShot(S, id)) list.push('summer');
  if (m.refused && S.show - m.refused <= 2) list.push('refused');
  if (S.race?.hot.includes(id)) list.push('chase');
  if (claims(S, id)) list.push('pinned');
  if (S.called?.who === id && (ago(S, S.called.show) <= 1 || summerCall(S, id))) list.push('called');
  if (m.rematch && S.show <= m.rematch) list.push('rematch');
  if (m.talked === S.show) list.push('talked');
  if (m.lobby === S.show - 1 || summerLobby(S, m)) list.push('lobby');
  if (m.stood || m.said) list.push('asked');
  if (m.shot && S.show - m.shot <= 2) list.push('had');
  if (p.loan > S.show) list.push('loan');
  const recent = S.results.filter(q => [q.a, q.b, q.third].includes(id)).slice(-2);
  if (recent.length && recent.every(q => q.winner !== id)) list.push('lost');
  if (!list.length) list.push(p.over < 45 && p.office < 45 ? 'new' :
    p.over >= p.office + 8 ? 'crowd' : p.office >= p.over + 8 ? 'office' : 'steady');
  return list;
}
export const reason = (S, id) => reasons(S, id)[0];
// Won it at the last show, so it's theirs, whatever anybody thinks of them.
export const hasRoyal = (S, id) => !!S.people[id].marks.royal && ago(S, S.people[id].marks.royal) <= 2;
export const makeLine = (S) => others(S).filter((x) => S.people[x].out < 1).map((id) => ({ id, n: standing(S, id) + (hasRoyal(S, id) || hasSummerShot(S, id) ? LINE.earned : 0) })).sort((a, b) => b.n - a.n);
export const place = (S, id) => S.line.findIndex((l) => l.id === id) + 1;

// How often two people have met in the last few shows. Nobody pays to see the same thing every night.
export const met = (S, a, b, shows) => S.results.filter((r) => r.show >= S.show - shows && [r.a, r.b].includes(a) && [r.a, r.b].includes(b)).length;
function winnerOf(S, a, b) {
  const lean = (id) => {
    const runs = S.results.filter((r) => r.a === id || r.b === id || r.third === id).slice(-2);
    // Two on the trot, and it's somebody else's turn.
    const turn = runs.length === 2 && runs.every((r) => r.winner !== id) ? 26 : runs.length === 2 && runs.every((r) => r.winner === id) ? -14 : 0;
    return standing(S, id) + turn;
  };
  return chance(S, clamp(0.5 + (lean(a) - lean(b)) / 80, 0.08, 0.92)) ? a : b;
}
export function book(S) {
  const show = SHOWS[S.show - 1];
  field(S);
  S.line = makeLine(S).map(l => ({ ...l, why: reasons(S, l.id) }));
  S.line.forEach((l, i) => {
    if (i >= Math.ceil(S.line.length / 2)) l.block = obstacle(S, l.id, S.line);
  });
  const summer = qualifierTonight(S), promisedSummer = summer && summerPromise(S);
  const free = seats(S).filter((x) => fit(S, x));
  const bouts = [];
  const take = (x) => free.splice(free.indexOf(x), 1);
  // Two that have been set on each other get each other, and the belt goes with it if one of them has it.
  const winner = S.show === YEAR && clinched(S, 1);
  const leader = winner && free.includes(winner) && !barred(S, winner) && winner !== S.champ ? winner : null;
  const car = S.show===CROSS.friday && partner(S) && [PLAYER,partner(S)].every(x=>free.includes(x)) ? [PLAYER,partner(S)] : null;
  const refused = leader && S.results.some(r => r.title && r.show >= SCOUT.from && r.shooter === leader &&
    !r.gave && (r.chair || r.winner === leader && r.booked !== leader));
  const tickets = refused ? null : leader;
  const defence = !car && !tickets && nextDefence(S, free);
  const requested = tonight(S);
  const conflict = defence && requested && [requested.a, requested.b].some(x => x === S.champ || x === defence.id);
  const set = car || tickets || conflict || S.finalist || seats(S).some(id => hasSummerShot(S, id) && !barred(S, id) && fit(S, id)) || S.returned === S.show - 1 ? null : tonight(S), q = set && free.includes(set.a) && free.includes(set.b) ? [set.a, set.b] : null, forBelt = q?.includes(S.champ);
  const line = S.line.filter((l) => free.includes(l.id) && !barred(S, l.id) && !(q && !forBelt && q.includes(l.id)));
  const summerShot = line.find(l => hasSummerShot(S, l.id))?.id;
  if (S.finalist) line.sort((a, b) => Number(b.id === S.finalist) - Number(a.id === S.finalist));
  let top;
  const vacant = !free.includes(S.champ), title = vacant || !tagNight(S.show);
  if (vacant) {
    // If the last champion promised somebody a shot, and then couldn't get here, they still get one.
    const word = !S.finalist && S.lost?.show === S.show ? line.filter((l) => S.people[l.id].marks.said === S.lost.who) : [];
    top = [...new Set([S.finalist, summerShot, ...word.map(l => l.id), tickets, ...line.map(l => l.id)].filter(x => line.some(l => l.id === x)))].slice(0, 2);
  }
  else {
    // If the champion has given somebody their word, they get the shot. Otherwise it's whoever's top, unless everybody has just seen it twice.
    const queue = promisedSummer && line.some(l => l.id !== promisedSummer) ? line.filter(l => l.id !== promisedSummer) : line;
    const c = S.show === 1 ? 'silk' : (queue.find(l => l.id === S.finalist || l.id === summerShot) ||
      queue.find(l => hasRoyal(S, l.id)) || queue.find(l => S.people[l.id].marks.said === S.champ) ||
      queue.find(l => l.id === tickets) || (defence && queue.find(l => l.id === defence.id)) ||
      (forBelt && queue.find(l => q.includes(l.id))) || queue.find(l => S.race.hot.includes(l.id) || met(S, S.champ, l.id, 3) < 2) || queue[0]).id;
    top = [S.champ, c];
  }
  if (car) {
    const protectedShot = id => id===S.finalist || hasRoyal(S,id) || S.champ && S.people[id].marks.said===S.champ;
    if (car.includes(S.champ) && !protectedShot(top[1]) && !barred(S,partner(S,S.champ))) {
      top=[S.champ,partner(S,S.champ)];
    } else if (!car.includes(S.champ)) {
      const waiting=line.filter(l=>!car.includes(l.id) || protectedShot(l.id)).map(l=>l.id)
        .sort((a,b)=>Number(!!protectedShot(b))-Number(!!protectedShot(a)));
      top=vacant ? waiting.slice(0,2) : [S.champ,waiting[0]];
    }
  }
  // A title match at Kettle Point needs the closest challengers left in the race.
  // Reserve the third before pairing anyone off. A promised shot still stands.
  const kettle = show.mine === 'triple';
  const nearest = line.map(l => l.id).sort((a, b) =>
    Number(S.race.live.includes(b)) - Number(S.race.live.includes(a)) || S.people[b].nights - S.people[a].nights);
  if (!defence && kettle && !vacant && !S.people[top[1]].marks.said) {
    if (S.champ === PLAYER) top[1] = nearest[0];
    else if (top[1] === PLAYER && !nearest.slice(0, 2).includes(PLAYER)) top[1] = nearest[0];
  }
  const extra = kettle && top.includes(PLAYER) && nearest.find(x => !top.includes(x));
  if (extra) take(extra);
  top.forEach(take);
  if (title) for (const id of top) if (id !== S.champ) {
    S.people[id].marks.shot = S.show;
    if (id !== promisedSummer) {
      if (S.people[id].marks.said === S.champ && S.champ) S.log.push({ show: S.show, k: 'keptWord', by: S.champ, to: id });
      delete S.people[id].marks.said;
    }
    delete S.people[id].marks.royal;
    delete S.people[id].marks.pinned;
  }
  const [champ, rival] = top;
  let win = champ;
  if (vacant) win = winnerOf(S, champ, rival);
  else if (S.show > 1) {
    const gap = standing(S, rival) - (S.people[champ].over * 0.55 + S.people[champ].office * 0.45);
    const chase = S.race.leader === champ ? CHASE.catch : S.race.leader === rival ? -CHASE.catch : 0;
    const selling = S.race.leader && S.race.leader !== champ && S.race.live.includes(champ)
      && S.race.gap > 1 && S.people[champ].nights >= S.people[rival].nights;
    const p = chase - (selling ? CHASE.hold : 0) + T.want[tourOf(S.show) - 1] + gap / 70 + S.run * T.bored[tourOf(S.show) - 1] + (S.people[champ].body < 45 ? 0.12 : 0) + (show.big ? 0.12 : 0) + (S.nod === rival ? 0.4 : 0) + (S.sour?.who === champ && S.sour.show === S.show ? STIR.sour : 0);
    if (chance(S, clamp(p, 0.05, 0.96))) win = rival;
  }
  // You, and then everybody else. Somebody who has called you out gets you.
  const qualifier = summer && !promisedSummer ? summerCandidates(S, top) : [];
  if (qualifier.length === 2) qualifier.forEach(take);
  const waitingFeud = S.feud && qualifier.length === 2 && qualifier.some(id => id === S.feud.a || id === S.feud.b);
  const pairs = [];
  const points = Object.fromEntries(free.map(x => [x, standing(S, x)]));
  const pairUp = (a) => {
    take(a);
    const f = !waitingFeud && S.feud && [S.feud.a, S.feud.b].includes(a) ? (S.feud.a === a ? S.feud.b : S.feud.a) : null;
    if (f && free.includes(f)) {
      S.feud = null;
      take(f);
      return pairs.push([a, f]);
    }
    if (!free.length) return (S.off = a);
    const best = free.map((x) => ({ x, n: Math.abs(points[x] - points[a]) + (S.people[x].side === S.people[a].side ? 9 : 0) + met(S, a, x, 2) * 24 + met(S, a, x, S.show - firstOf(S.show)) * 8 + roll(S) * 12 })).sort((p, q) => p.n - q.n)[0].x;
    take(best);
    pairs.push([a, best]);
  };
  S.off = null;
  if (car && !car.every(x=>top.includes(x))) {
    for(const x of car) if(free.includes(x)) take(x);
    pairs.push(car);
  }
  if (q && !forBelt && q.every(id => free.includes(id))) {
    q.forEach(take);
    pairs.push(q);
  }
  if (S.show === 1) {
    const x = S.people.you.side === 'face' ? 'dutch' : 'colt';
    take('you');
    take(x);
    pairs.push(['you', x]);
  }
  if (show.mine === 'quit' && free.includes(PLAYER) && free.length > 1) {
    const x = enemy(S, PLAYER, free);
    take(PLAYER);
    take(x);
    pairs.push([PLAYER, x]);
  }
  if (S.feud && !waitingFeud) {
    const a = [S.feud.a, S.feud.b].find((x) => free.includes(x));
    if (a) pairUp(a);
  }
  if (free.includes('you')) pairUp('you');
  while (free.length) pairUp(free.slice().sort((a, b) => points[b] - points[a])[0]);
  pairs.sort((p, q) => points[p[0]] + points[p[1]] - points[q[0]] - points[q[1]]);
  if (leader && !top.includes(leader)) {
    const index = pairs.findIndex(pair => pair.includes(leader));
    if (index >= 0) pairs.push(...pairs.splice(index, 1));
    else if (S.off === leader && pairs.length) {
      S.off = pairs.at(-1)[1];
      pairs.at(-1)[1] = leader;
    }
  }
  for (const [a, b] of pairs) bouts.push({ a, b, win: S.show === 1 && a === 'you' ? b : winnerOf(S, a, b) });
  const main = { a: champ, b: rival, win, title, vacant };
  if (tickets && top.includes(tickets)) main.tickets = tickets;
  if (defence?.id === rival) {
    if (defence.noDQ) main.noDQ = true;
    else Object.assign(main, { win: rival, enforcer: true, contract: true });
  }
  if (refused && !top.includes(leader)) bouts.at(-1).refusedTicket = leader;
  if (qualifier.length === 2) {
    const [a, b] = qualifier;
    bouts.push({ a, b, win: winnerOf(S, a, b), qualifier: true });
  }
  bouts.push(main);
  if(car) bouts.find(b=>car.includes(b.a) && car.includes(b.b)).road=true;
  bouts.forEach((b, i) => {
    b.pos = i === bouts.length - 1 ? 4 : Math.min(i, 3);
    if ([b.a, b.b].includes('apollo')) {
      b.contract = true;
      b.win = show.big ? (b.a === 'apollo' ? b.b : b.a) : 'apollo';
    }
    b.lose = b.win === b.a ? b.b : b.a;
  });
  if (show.mine === 'triple') {
    const b = bouts.find(b => [b.a, b.b].includes(PLAYER));
    if (b) {
      if (extra) {
        b.third = extra;
        S.people[extra].marks.shot = S.show;
      } else if (!S.off) {
        const spare = bouts.find(q => q !== b && !q.title);
        if (spare) {
          bouts.splice(bouts.indexOf(spare), 1);
          S.off = spare.a;
        }
      }
      if (!extra && S.off) {
        b.third = S.off;
        S.off = null;
        if (b.title) S.people[b.third].marks.shot = S.show;
      }
    }
  }
  S.nod = null;
  S.card = { bouts, falls: !!show.falls, ref: show.ref, style: show.style, scout: !!show.scout || summer, big: !!show.big, cage: !!(show.cage || show.collar), collar: !!show.collar, mine: show.mine };
  if (summer) S.card.summer = { ...(promisedSummer ? { promise: promisedSummer } : {}) };
  if (show.guest) stripes(S);
  S.bribe = null;
  return S.card;
}
export const boutOf = (S, id) => S.card.bouts.find((b) => !(b.road && b.done) && (b.a === id || b.b === id || b.third === id));
// What sort of match somebody's in. If the belt's vacant, whoever's fighting for it does that one against one.
export const kindOf = (S, id) => { const b = boutOf(S, id); return S.card.mine === 'triple' ? (b?.third ? 'triple' : null) : b?.title && S.card.falls ? 'falls' : (b && !(b.title && S.card.mine === 'tag') && S.card.mine) || null; };
export const rival = (b, id) => (b.a === id ? b.b : b.a);
export function flip(b) {
  if (b.contract) throw new Error('It’s in the contract');
  [b.win, b.lose] = [b.lose, b.win];
}
