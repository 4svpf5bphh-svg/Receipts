// A match. You show them something, the other one does something that needs an answer, you show them something else, and then somebody has to lie down.
import { chance, clamp, pick, weighted } from './dice.js';
import { BASICS, first, MOVES, SLOTS } from './moves.js';
import { nextOpening, told } from './openings.js';
import { MOMENTS } from './moments.js';
import { SHOWS, T, tourOf } from './table.js';
import { TEMPER } from '../seats/temper.js';
import {
  accuse, both, careless, change, even, grudge, injure, isHurt, log, me, numb, odds, oweFavour, power, promised, receipt, warm
} from './state.js';
import { boutOf, rival } from './booker.js';
import { callers } from './callers.js';
import { settleBout } from './result.js';
import { memory } from './tours.js';
import { crowd } from './lots.js';
import { keeps } from '../seats/mind.js';

const work = (id) => TEMPER[id].work;
export function startMatch(S) {
  const b = boutOf(S, 'you');
  const x = rival(b, 'you');
  const p = me(S);
  const m = (S.match = { x, phase: 'one', meter: 0, used: [], log: [], booked: b.win === 'you' ? 'win' : 'lose', title: !!b.title, pos: b.pos });
  m.meter = T.noise + (p.over + S.people[x].over) * 0.12 + b.pos * 1.5 + (p.items.robe ? 4 : 0) + (p.items.tape ? 3 : 0) - (p.burn > 65 ? 5 : 0) - (p.hung ? 5 : 0);
  m.meter += (memory(S, 'you')?.n || 0) + crowd(S, rival(b, x));
  m.clean = !!promised(S, x, 'you', 'clean') || !!promised(S, 'you', x, 'clean');
  // Somebody with a receipt on you will use it, unless they gave their word.
  const angry = receipt(S, x, 'you') || S.like[x].you <= -3;
  m.stiffs = angry && !(promised(S, x, 'you', 'clean') && keeps(S, x)) && chance(S, 0.8);
  m.reckless = careless(S, x);
  const last = S.results.findLast((r) => [b.a, b.b].includes(r.a) && [b.a, b.b].includes(r.b));
  add(S, 'bell', { v: m.title ? 'belt' : !last ? 'new' : last.winner === x ? 'lost' : 'beat' });
}
export function add(S, k, more = {}) {
  S.match.log.push({ k, r: told(S, `${k} ${more.id || more.v || (/^their/.test(k) ? S.match.x : '')}`), ...more });
}
// How likely it is to hurt you, and how much worse it looks if that part of you is hurt already.
function danger(S, mv) {
  const id = 'you', p = S.people[id], hurt = !!mv.part && isHurt(S, id, mv.part);
  const risk = (mv.risk || 0) * (p.hung ? 1.6 : 1) * (p.burn > 65 ? 1.4 : 1) * (S.match?.clean ? 0.5 : 1);
  return { hurt, risk: hurt ? Math.min(0.75, risk * 3 + 0.12) : risk, less: hurt && !p.pilled && !numb(S, id) ? 0.7 : 1 };
}
// The better a crowd knows you, the more it takes to get them on their feet.
const known = (S) => T.loud * (1 - Math.max(0, me(S).over - 45) / T.known);
const dirt = (S, pop, liked) => pop * (me(S).side === 'heel' ? 1.3 : liked ? 0.8 : 0.4);
// What a move would do for you tonight, before you choose it. The screen shows all of this.
export function preview(S, id) {
  const mv = MOVES[id], p = me(S);
  const seen = T.seen[Math.min(2, p.used[id] || 0)];
  const liked = mv.style === S.card.style;
  const again = S.match?.used.includes(id) ? 0.5 : 1;
  let pop = mv.pop * seen * again * (liked ? T.taste : 1);
  if (mv.style === 'dirty') pop = dirt(S, pop, liked);
  const { hurt, risk, less } = danger(S, mv);
  return { pop: Math.round(pop * less), risk, liked, seen: seen < 1, hurt, part: mv.part };
}
// What you've got for tonight: out of everything you know, whatever this crowd would like best. Your finisher's always the one you chose.
export function kit(S) {
  const p = me(S), all = [...new Set([...p.moves, ...BASICS])], used = [...(S.match?.used || []), ...(S.match?.offered || [])];
  const worth = (id) => preview(S, id).pop * (1 - preview(S, id).risk * 1.8);
  const best = (slot) => {
    const own = all.filter((id) => MOVES[id].slot === slot), fresh = own.filter((id) => !used.includes(id));
    return (fresh.length ? fresh : own).sort((a, b) => worth(b) - worth(a))[0];
  };
  const open = S.match?.phase === 'two' && S.match.open;
  return { ...Object.fromEntries(SLOTS.slice(0, 3).map((k) => [k, best(k)])), ...(open ? { [MOVES[open].slot]: open } : {}), fin: p.slots.fin };
}
// The second half, and what's in front of you.
function opening(S, up) {
  add(S, 'open', { id: (S.match.open = nextOpening(S, up, caged(S))) });
  S.match.phase = 'two';
}
// Something that they do, and that you've got to answer. You won't see the same one twice until you've seen them all.
function moment(S) {
  const m = S.match, seen = (S.moments ??= []), show = SHOWS[S.show - 1];
  const fits = (k) => {
    const w = MOMENTS[k];
    return (!w.who || w.who === m.x) && (!w.town || w.town === show.town) && (!w.ref || w.ref === S.card.ref) && (!w.cage || (S.card.cage && !S.card.collar && m.title)) && (!w.collar || (S.card.collar && m.title)) && (!w.tour || w.tour <= tourOf(S.show)) && (!w.title || m.title);
  };
  const list = Object.keys(MOMENTS).filter(fits), fresh = list.filter((k) => !seen.includes(k));
  m.moment = weighted(S, (fresh.length ? fresh : list).map((k) => [k, MOMENTS[k].often || 1]));
  seen.push(m.moment);
  m.phase = 'answer';
  add(S, 'moment', { id: m.moment });
}
// The three things you could do about it.
export const answers = (S) => MOMENTS[S.match.moment].a.map((o) => {
  const liked = o.style === S.card.style, { hurt, risk, less } = danger(S, o), p = me(S);
  const pop = o.style === 'dirty' ? dirt(S, o.pop * (liked ? T.taste : 1), liked) : o.pop * (liked ? T.taste : 1);
  return { ...o, liked, hurt, risk, pop: Math.round(pop * less), p: o.odds && clamp(o.odds + (p.body - S.people[S.match.x].body) / 250 - (p.hung ? 0.1 : 0), 0.15, 0.95) };
});
// Only the main event's in the cage. Everybody else can still be thrown out.
const caged = (S) => S.card.cage && S.match.title;
// The referee's looking, or he isn't.
function caught(S, dq) {
  S.match.dirty = 1;
  if (me(S).side === 'face') change(S, 'you', 'over', -2);
  const eye = { norris: 0.3, dot: 0.12, teddy: 0.03 }[S.card.ref] + (dq - 0.05);
  if (caged(S) || S.bribe === 'you' || !chance(S, eye)) return false;
  add(S, 'caught');
  return true;
}
function answer(S, k) {
  const m = S.match, x = m.x, o = answers(S)[k];
  if (!o) throw new Error('No such answer');
  const good = !o.p || chance(S, o.p), slip = chance(S, o.risk);
  if (slip) {
    add(S, 'wrong', { id: m.moment });
    m.meter += o.pop * known(S) * 0.3;
    hurtMe(S, o.part);
  } else {
    m.meter += o.pop * known(S) * (good ? 1 : 0.35);
    add(S, 'answer', { id: m.moment, i: +k, good });
    if (!good) change(S, 'you', 'body', -4);
    else {
      for (const s of ['body', 'office', 'word']) if (o[s]) change(S, 'you', s, o[s]);
      if (o.hit) change(S, x, 'body', -o.hit);
    }
    if (o.like) warm(S, x, 'you', o.like);
    if (o.style === 'dirty' && caught(S, 0.08)) return end(S, { winner: x, how: 'dq' });
  }
  if (tooHurt(S)) return end(S, { winner: x, how: 'stop' });
  opening(S, good && !slip);
}
function tooHurt(S) {
  if (S.card.ref !== 'dot' || caged(S) || me(S).body >= 12) return false;
  add(S, 'stopped');
  return true;
}
function theirTurn(S, n) {
  const m = S.match, x = m.x;
  if (m.stiffs && n === 1) {
    add(S, 'stiff');
    m.stiff = 1;
    change(S, 'you', 'body', -9);
    if (chance(S, 0.18)) hurtMe(S, 'neck');
    even(S, x, 'you');
    log(S, { k: 'stiff', by: x, on: 'you' });
    return opening(S, false);
  }
  if (m.reckless && !m.clean && chance(S, m.reckless)) {
    add(S, 'clumsy');
    hurtMe(S, pick(S, ['back', 'neck', 'knees']));
    m.meter -= 3;
    if (n === 1) opening(S, false);
    return;
  }
  m.meter += work(x) * 0.55;
  if (n === 1) return moment(S);
  add(S, 'theirs', { n });
}
function hurtMe(S, part) {
  injure(S, 'you', part, chance(S, 0.3) ? 3 : 2);
  add(S, 'hurt', { part });
}
export function round(S, k) {
  const m = S.match, x = m.x;
  if (m.phase === 'answer') return answer(S, k);
  if (k === 'receipt') {
    add(S, 'receipt');
    change(S, x, 'body', -12);
    warm(S, x, 'you', -1);
    even(S, 'you', x);
    m.meter += 6;
    m.gave = 1;
  } else {
    const have = kit(S), id = have[k], mv = MOVES[id], v = preview(S, id);
    // What everybody knows is only offered once a match. What you've been taught can wait for the second half.
    if (m.phase === 'one') m.offered = Object.values(have).filter((o) => BASICS.includes(o) || Object.values(first).includes(o));
    m.used.push(id);
    if (chance(S, v.risk)) {
      add(S, 'wrong', { id });
      m.meter += v.pop * known(S) * 0.3;
      hurtMe(S, mv.part);
    } else {
      m.meter += v.pop * known(S);
      add(S, 'move', { id, v: v.liked ? 'liked' : v.seen ? 'seen' : 'ok', ...(v.liked ? { t: told(S, 'hall ' + S.card.style) } : v.seen ? { t: told(S, 'hall') } : {}) });
      if (mv.rest) change(S, 'you', 'body', mv.rest);
      if (mv.office) change(S, 'you', 'office', mv.office);
      if (mv.hit) change(S, x, 'body', -mv.hit);
      if (mv.bad && !m.clean && chance(S, mv.bad)) {
        injure(S, x, mv.part || 'back');
        grudge(S, x, 'you', 'hurt');
        accuse(S, 'you', 'reckless', x, 2);
        add(S, 'theyhurt');
      }
      if (mv.style === 'dirty' && caught(S, mv.dq)) return end(S, { winner: x, how: 'dq' });
    }
  }
  if (tooHurt(S)) return end(S, { winner: x, how: 'stop' });
  if (m.phase === 'one') {
    theirTurn(S, 1);
  } else {
    theirTurn(S, 2);
    finish(S);
  }
}
// Somebody hits their finish, and then it's up to whoever is underneath.
function finish(S) {
  const m = S.match, b = boutOf(S, 'you');
  m.plan = S.plans[m.x];
  if (!caged(S)) callers(S, b);
  if (m.booked === 'win') {
    m.phase = 'cover';
    const id = me(S).slots.fin, v = preview(S, id);
    m.fin = v.pop;
    m.used.push(id);
    m.meter += v.pop * known(S);
    add(S, 'myfin', { id });
  } else if (promised(S, m.x, 'you', 'lie') && keeps(S, m.x)) {
    m.phase = 'gift';
    m.meter += 8;
    add(S, 'gift');
  } else {
    m.phase = 'under';
    m.meter += 7 + work(m.x) * 0.55;
    if (promised(S, m.x, 'you', 'lie')) m.crossed = 1;
    add(S, m.crossed ? 'crossfin' : 'theirfin');
  }
  m.b = b.pos;
}
// The best that you know of each sort. It all comes back to you when it's real.
const edge = (S) => SLOTS.reduce((t, k) => t + Math.max(...(k === 'fin' ? [me(S).slots.fin] : [...me(S).moves, ...BASICS].filter((id) => MOVES[id].slot === k)).map((id) => MOVES[id].edge)), 0) * 0.55;
export function fightOdds(S, extra = 0) {
  const x = S.match.x;
  return odds(power(S, 'you') + edge(S) + extra - (me(S).marks.times || 0) * T.ready + (S.bribe === 'you' ? 10 : 0) + (S.match.hand || 0), power(S, x) + work(x) * 0.5 + T.hungry[tourOf(S.show) - 1] * 0.75 + (S.bribe === x ? 10 : 0));
}
// How often each of them would see a chair.
const SEES = { norris: 1, dot: 0.8, teddy: 0.4 };
// What you can do at the end. Each one says what it would mean, and the odds if it turns into a fight.
export function endings(S) {
  const m = S.match, p = me(S), champ = m.title && S.champ === 'you';
  if (m.phase === 'gift') return [{ k: 'take' }, { k: 'refuse' }];
  if (m.phase === 'cover')
    return [{ k: 'cover' }, { k: 'hold' }, ...(!m.title || promised(S, 'you', m.x, 'lie') ? [{ k: 'give' }] : [])];
  const list = [{ k: 'stay' }, { k: 'kick', p: fightOdds(S) }];
  if (p.items.coins) list.push({ k: 'coins', p: fightOdds(S, 18) });
  if (p.items.razor) list.push({ k: 'bleed' });
  if (champ && !caged(S)) list.push({ k: 'dq', p: SEES[S.card.ref] < 1 ? SEES[S.card.ref] : 0 });
  return list;
}
export function last(S, k) {
  const m = S.match, x = m.x, p = me(S);
  const fightIt = (starter, extra = 0) => {
    const win = chance(S, fightOdds(S, extra));
    m.meter += 6;
    add(S, starter === 'you' ? 'ikick' : 'theykick');
    add(S, 'fight');
    change(S, 'you', 'body', win ? -7 : -12);
    change(S, x, 'body', win ? -12 : -7);
    add(S, win ? 'fightwon' : 'fightlost');
    return end(S, { winner: win ? 'you' : x, how: 'shoot', shooter: starter });
  };
  if (k === 'cover' || k === 'hold') {
    if (k === 'hold') {
      m.meter -= 4;
      warm(S, x, 'you', -1);
    }
    if (m.plan === 'shoot') return fightIt(x, k === 'hold' ? 12 : 0);
    add(S, 'three');
    return end(S, { winner: 'you', how: 'pin' });
  }
  if (k === 'give') {
    add(S, 'gave');
    both(S, 'you', x, 2);
    if (!promised(S, 'you', x, 'lie')) oweFavour(S, x, 'you', 'gave');
    return end(S, { winner: x, how: 'shoot', shooter: 'you', gave: 1 });
  }
  if (k === 'take') {
    add(S, 'three');
    m.lay = 1;
    oweFavour(S, 'you', x, 'lie');
    log(S, { k: 'lay', by: x, to: 'you' });
    return end(S, { winner: 'you', how: 'shoot', shooter: x, gave: 1 });
  }
  if (k === 'refuse') {
    add(S, 'refused');
    warm(S, x, 'you', 1);
    return end(S, { winner: x, how: 'pin' });
  }
  if (k === 'stay' || k === 'bleed') {
    if (k === 'bleed') {
      add(S, 'bled');
      m.meter += 13;
      change(S, 'you', 'body', -8);
      if (--p.items.razor < 1) delete p.items.razor;
    }
    add(S, 'mythree');
    return end(S, { winner: x, how: 'pin' });
  }
  if (k === 'dq') {
    // He has to see it.
    if (chance(S, SEES[S.card.ref])) {
      add(S, 'thrown');
      m.meter -= 8;
      return end(S, { winner: x, how: 'dq', shooter: 'you' });
    }
    add(S, 'unseen');
    add(S, 'mythree');
    return end(S, { winner: x, how: 'pin' });
  }
  if (k === 'coins') {
    delete p.items.coins;
    add(S, 'coins');
    if (!caged(S) && S.bribe !== 'you' && chance(S, { norris: 0.45, dot: 0.2, teddy: 0.05 }[S.card.ref])) {
      add(S, 'caught');
      return end(S, { winner: x, how: 'dq', shooter: 'you' });
    }
    return fightIt('you', 18);
  }
  return fightIt('you');
}
function end(S, r) {
  const m = S.match, b = boutOf(S, 'you');
  const stars = Math.round(clamp(m.meter, 5, 100) / 10) / 2;
  m.phase = 'over';
  m.res = settleBout(S, b, { ...r, stars });
  const p = me(S);
  // The crowd remembers what it saw last time.
  for (const k in p.used) if (!m.used.includes(k)) p.used[k] = Math.max(0, p.used[k] - 1);
  for (const k of new Set(m.used)) p.used[k] = (p.used[k] || 0) + 1;
}
