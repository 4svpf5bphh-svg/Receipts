import { burnout, TRICK } from './table.js';
// A match. You show them something, the other one does something that needs an answer, you show them something else, and then somebody has to lie down.
import { intervene } from './guest.js';
import { noDQ, sight } from './referee.js';
import { quit } from './quit.js';
import { scramble, scrap } from './scrap.js';
import { chance, clamp, pick, weighted } from './dice.js';
import { BASICS, first, MOVES } from './moves.js';
import { nextOpening, told } from './openings.js';
import { MOMENTS } from './moments.js';
import { endings, fightOdds } from './endings.js';
import { last } from './last.js';
import { collared, shut } from './special.js';
import { jacks, land, lean, putOut } from './jacks.js';
import { fall, market, outside, score } from './falls.js';
import { fourth, pull } from './rope.js';
import { blind, corner, pair, pickMate, square } from './tag.js';
import { COLLAR, DIRT, ROPE, SHOWS, T, tourOf, WILD } from './table.js';
import { TEMPER } from '../seats/temper.js';
import {
  accuse, careless, change, even, grudge, injure, log, me, promised, receipt, warm, wrestleHurt
} from './state.js';
import { boutOf, kindOf, rival } from './booker.js';
import { callers } from './callers.js';
import { effort, settleBout } from './result.js';
import { welcome } from './halls.js';
import { crowd } from './lots.js';
import { keeps } from '../seats/mind.js';
import { hearWarning } from './lay.js';
import { initWork, openDue, resolveDue, workRound } from './work.js';

const work = (id) => TEMPER[id].work;
export function startMatch(S, id) {
  const b = boutOf(S, id);
  const x = rival(b, id);
  for (const who of [id, x]) wrestleHurt(S, who);
  const p = me(S);
  const m = (S.match = { id, x, phase: 'one', meter: 0, used: [], log: [], booked: b.win === id ? 'win' : 'lose', title: !!b.title, pos: b.pos, kind: kindOf(S, id) });
  if (b.enforcer) m.enforcer = b.b;
  if (b.noDQ) m.noDQ = true;
  if (b.qualifier) m.qualifier = true;
  m.meter = T.noise - (S.guard === 'safe' ? TRICK.quiet : 0) + (p.over + S.people[x].over) * 0.12 + b.pos * 1.5 + (p.items.robe ? 4 : 0) + (p.items.tape ? 3 : 0) - burnout(p.burn).noise - (p.hung ? 5 : 0);
  m.meter += welcome(S, id) + crowd(S, rival(b, x));
  m.clean = !!promised(S, x, id, 'clean') || !!promised(S, id, x, 'clean');
  m.reckless = careless(S, x);
  if (m.kind === 'jacks') jacks(S, id);
  // If there's nobody to make up the four, it's an ordinary match.
  if (m.kind === 'tag' && !pair(S, id)) m.kind = null;
  if (b.third) {
    wrestleHurt(S, b.third);
    Object.assign(m, { third: b.third, win: b.win, lose: b.lose });
  }
  if (m.kind === 'quit') {
    m.phase = 'arm';
    m.owed = !!receipt(S, x, id);
    add(S, 'quitBell');
  } else if (b.third || m.kind === 'barn') add(S, m.kind + 'Bell');
  else if (m.kind !== 'tag') ring(S, id);
  if (m.kind === 'falls') {
    m.pins = [];
    m.phase = 'firstFall';
  }
  initWork(S, id);
}
export function ring(S, id) {
  const m = S.match, on = (r) => [r.a, r.b].includes(id) && [r.a, r.b].includes(m.x), was = S.results.findLast(on);
  add(S, 'bell', { v: m.title ? 'belt' : !was ? 'new' : was.winner === m.x ? 'lost' : 'beat' });
}
export function add(S, k, more = {}) {
  S.match.log.push({ k, r: told(S, `${k} ${more.id || more.v || (more.pres ? 'pres' : more.plan ? more.plan + (more.sub || '') : '') || (/^their/.test(k) ? S.match.x : '')}`), ...more });
}
import { danger, dirt, kit, known, mishapRisk, preview } from './kit.js';
export { kit, known, noDQ, preview };
// The second half, and what's in front of you.
function opening(S, up) {
  if (S.match.kind === 'anywhere') return market(S, S.match.id);
  if (S.match.kind === 'rope') return corners(S);
  add(S, 'open', { id: (S.match.open = nextOpening(S, up, caged(S))) });
  S.match.phase = 'two';
}
// On a rope, the second half's a walk round the corners.
function corners(S) {
  Object.assign(S.match, { phase: 'rope', go: 1, run: [0, 0], lead: 0, sly: 0 });
  add(S, 'ropes');
}
// In the middle, the other one does something that you've got to answer. Tonight's sort of match might have its own idea of what.
function middle(S) {
  const m = S.match;
  if (m.work?.agreed && m.work.plan && !m.work.done) return openDue(S, add);
  if (m.kind !== 'jacks' && m.kind !== 'tag') return moment(S);
  m.phase = m.kind === 'jacks' ? 'floor' : 'corner';
  add(S, m.phase, m.kind === 'tag' ? { about: m.mate } : {});
}
// And its own answers, which finish with whatever comes next.
const OWN = { yard: scrap, rush: scrap, three: scrap, market: outside, firstFall: fall, secondFall: fall, pick: pickMate, floor: land, corner, rope: pull };
export const second = opening;
// Something that they do, and that you've got to answer. You won't see the same one twice until you've seen them all.
function moment(S) {
  const m = S.match, seen = (S.moments ??= []), show = SHOWS[S.show - 1];
  const fits = (k) => {
    const w = MOMENTS[k];
    if (k === 'belt' && m.title && S.card.cage && !S.card.collar) return false;
    if (w.wild && (!WILD.on || seen.includes(k) || !w.when(S))) return false;
    return (!w.who || w.who === m.x) && (!w.town || w.town === show.town) && (!w.ref || !(m.title && S.card.guest) && w.ref === S.card.ref) && (!w.cage || (S.card.cage && !S.card.collar && m.title)) && (!w.collar || (S.card.collar && m.title)) && (!w.tour || w.tour <= tourOf(S.show)) && (!w.title || m.title);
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
export const caged = (S) => shut(S, S.match.title);
// The referee's looking, or he isn't.
function caught(S, dq) {
  S.match.dirty = 1;
  if (me(S).side === 'face') change(S, 'you', 'over', -2);
  const seen = sight(S, dq, true);
  if (noDQ(S) || S.bribe === 'you' || !chance(S, seen)) return false;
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
    if (o.style === 'dirty' && caught(S, DIRT.answer)) return end(S, { winner: x, how: 'dq' });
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
  if (m.stiffs && n === 1 && !m.gave) {
    add(S, 'stiff');
    m.stiff = 1;
    change(S, 'you', 'body', -9);
    if (chance(S, 0.18)) hurtMe(S, 'neck');
    even(S, x, 'you');
    log(S, { k: 'stiff', by: x, on: 'you' });
    return opening(S, false);
  }
  const risk = m.reckless * mishapRisk(m);
  if (risk && chance(S, risk)) {
    add(S, 'clumsy');
    if (x === 'chip' && !S.did.receipt) m.accident = true;
    hurtMe(S, pick(S, ['back', 'neck', 'knees']));
    m.meter -= 3;
    if (n === 1) opening(S, false);
    return;
  }
  m.meter += work(x) * 0.55;
  if (n === 1) return middle(S);
  add(S, 'theirs', { n });
}
export function hurtMe(S, part) {
  injure(S, 'you', part, chance(S, 0.3) ? 3 : 2);
  add(S, 'hurt', { part });
}
export function round(S, k, id, planned) {
  const m = S.match, x = m.x;
  if (m.phase === 'plan') return workRound(S, k, id, round, add);
  if (m.phase === 'due') return resolveDue(S, k, id, opening, end, tooHurt, add);
  if (m.kind === 'quit') return quit(S, k);
  if (['one', 'two'].includes(m.phase)) intervene(S, m, m.phase === 'one');
  if (OWN[m.phase]) return OWN[m.phase](S, k, id);
  if (m.phase === 'answer') return answer(S, k);
  if (k === 'chain' && collared(S, m.title)) {
    add(S, 'chain');
    change(S, x, 'body', -COLLAR.pull);
    change(S, id, 'body', -COLLAR.back);
    m.meter += COLLAR.pop * known(S);
  } else if (k === 'out' && m.kind === 'jacks' && m.phase === 'two') putOut(S, id);
  else {
    const have = planned || kit(S), move = have[k], mv = MOVES[move], v = preview(S, move);
    // What everybody knows is only offered once a match. What you've been taught can wait for the second half.
    if (m.phase === 'one') m.offered = [...new Set([...(m.offered || []), ...Object.values(have)].filter((o) => BASICS.includes(o) || Object.values(first).includes(o)))];
    m.used.push(move);
    if (chance(S, v.risk)) {
      add(S, 'wrong', { id: move });
      m.meter += v.pop * known(S) * 0.3;
      hurtMe(S, mv.part);
    } else {
      m.meter += v.pop * known(S);
      add(S, 'move', { id: move, v: v.liked ? 'liked' : v.seen ? 'seen' : 'ok', ...(v.liked ? { t: told(S, 'hall ' + S.card.style) } : v.seen ? { t: told(S, 'hall') } : {}) });
      if (mv.rest) change(S, id, 'body', mv.rest);
      if (mv.office) change(S, id, 'office', mv.office);
      if (mv.hit) change(S, x, 'body', -mv.hit);
      const risk = (mv.bad || 0) * mishapRisk(m);
      if (risk && chance(S, risk)) {
        injure(S, x, mv.part || 'back');
        grudge(S, x, id, 'hurt');
        accuse(S, id, 'reckless', x, 2);
        add(S, 'theyhurt');
      }
      if (mv.style === 'dirty' && caught(S, mv.dq)) return end(S, { winner: x, how: 'dq' });
    }
  }
  if (tooHurt(S)) return end(S, { winner: x, how: 'stop' });
  if (m.phase === 'one') {
    if (m.kind === 'barn' || m.third) return scramble(S);
    theirTurn(S, 1);
  } else {
    theirTurn(S, 2);
    finish(S);
  }
}
// Somebody hits their finish, and then it's up to whoever is underneath.
export function finish(S) {
  const m = S.match, b = boutOf(S, 'you'), rope = m.kind === 'rope';
  m.plan = S.plans[m.x];
  if (m.kind === 'jacks') lean(S, 'you');
  else if (!caged(S)) callers(S, b);
  if (rope && m.booked === 'win') {
    m.phase = 'cover';
    m.meter += ROPE.end * known(S);
    add(S, 'ropemine', { n: m.run[1] });
  } else if (m.booked === 'win') {
    m.phase = 'cover';
    const id = me(S).slots.fin, v = preview(S, id);
    if (me(S).lasting?.[v.part] && chance(S, v.risk)) {
      hurtMe(S, v.part);
      if (tooHurt(S)) return end(S, { winner: m.x, how: 'stop' });
    }
    m.fin = v.pop;
    m.used.push(id);
    m.meter += v.pop * known(S);
    add(S, 'myfin', { id });
    if (m.kind === 'tag') blind(S, 'you');
  } else if (promised(S, m.x, 'you', 'lie') && keeps(S, m.x)) {
    m.phase = 'gift';
    m.meter += 8;
    add(S, rope ? 'ropegift' : 'gift');
  } else {
    m.phase = 'under';
    m.meter += (7 + work(m.x) * 0.55) * effort(S, m.x);
    if (promised(S, m.x, 'you', 'lie')) m.crossed = 1;
    add(S, rope ? (m.crossed ? 'ropecross' : 'ropetheirs') : m.crossed ? 'crossfin' : 'theirfin', rope ? { n: m.run[0] } : {});
  }
  m.b = b.pos;
}
export { endings, fightOdds, last };
export function end(S, r) {
  const m = S.match, b = boutOf(S, 'you');
  const stars = Math.round(clamp(m.meter, 5, 100) / 10) / 2;
  if (m.kind === 'rope' && r.how !== 'stop') fourth(m, r.winner !== m.x);
  m.phase = 'over';
  if (m.third) hearWarning(S, add);
  if (m.late) r.late = true;
  if (m.pins) score(S, r);
  if (m.where) r.where = m.where;
  if (b.win === 'apollo') Object.assign(r, { hands: m.hands || [], absent: m.absent || [], against: m.against });
  m.res = settleBout(S, b, { ...r, ...(m.odds ? { odds: m.odds } : {}), stars, kind: m.kind || undefined });
  if (m.kind === 'tag') square(S, m.res);
  const p = me(S);
  // The crowd remembers what it saw last time.
  for (const k in p.used) if (!m.used.includes(k)) p.used[k] = Math.max(0, p.used[k] - 1);
  for (const k of new Set(m.used)) p.used[k] = (p.used[k] || 0) + 1;
}
