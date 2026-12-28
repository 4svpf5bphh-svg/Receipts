import { chance, clamp } from './dice.js';
import { GUEST as G, PLAYER } from './table.js';
import { accuse, change, fond, grudge, log, receipt, spend } from './state.js';
import { TEMPER } from '../seats/temper.js';

export const top = S => S.card.bouts.at(-1);
const pair = S => [top(S).a, top(S).b];
const other = (S, id) => pair(S).find(x => x !== id);
function feeling(S, ref, x) {
  const aim = S.people[ref].agenda;
  const own = aim?.who === x ? ['maker', 'shepherd'].includes(aim.k) ? G.aim : -G.aim : 0;
  return fond(S, ref, x) + own - (S.race?.leader === x && S.race.live.includes(ref) ? G.aim : 0);
}
export function stripes(S, declined = false) {
  const stake = ref => Math.max(...pair(S).map(x => Math.abs(feeling(S, ref, x))
    + (receipt(S, ref, x) ? G.stake : 0))) + (S.race?.live.includes(ref) ? G.stake : 0);
  const list = S.card.bouts.slice(0, -1).flatMap(b => [b.a, b.b]);
  const offer = !declined && list.includes(PLAYER);
  const ref = offer ? PLAYER : list.filter(x => x !== PLAYER).sort((a, b) => stake(b) - stake(a))[0];
  if (!ref) return;
  const g = S.card.guest = { ref, promises: [], log: [], offer };
  if (!offer) for (const id of pair(S)) if (id !== PLAYER && chance(S, G.ask)) {
    askCount(S, id);
    if (g.promises.includes(id) && chance(S, G.tell)) g.heard = id;
  }
}
export function lean(S, id) {
  const ref = S.card.guest.ref;
  return feeling(S, ref, id) - feeling(S, ref, other(S, id));
}
export function keepsCount(S, id) {
  const { ref, promises } = S.card.guest;
  const both = promises.some(x => x !== id);
  return clamp((both ? 0.5 : TEMPER[ref]?.loyal ?? G.help) + lean(S, id) * G.friend, 0.05, 0.95);
}
export function askCount(S, id) {
  const g = S.card.guest;
  if (!pair(S).includes(id) || g.promises.includes(id)) throw new Error('No more promises');
  const yes = chance(S, clamp(G.ask + lean(S, id) * G.friend, 0.1, 0.95));
  if (yes) g.promises.push(id);
  return yes;
}
export function pickSide(S) {
  const g = S.card.guest;
  if (g.ref === PLAYER || g.side !== undefined) return;
  const [a, b] = g.promises;
  const first = top(S).a, n = lean(S, first);
  g.side = a ? chance(S, keepsCount(S, a)) ? a : b || null
    : chance(S, Math.abs(n) * G.friend) ? n > 0 ? first : top(S).b : null;
}
export function wrong(S, on) {
  const g = S.card.guest, by = g.ref;
  if (g.wrong) return;
  g.wrong = on;
  grudge(S, on, by, 'count');
  change(S, by, 'word', G.word);
  if (chance(S, G.hearing)) accuse(S, by, 'count', on, 3);
  log(S, { k: 'crooked', by, on });
}
// A warning or a break in a hold. The same referee sees the dirty work.
export function intervene(S, m, first) {
  const g = m.title && S.card.guest;
  if (!g?.side || g.wrong || !chance(S, G.help)) return;
  const on = other(S, g.side);
  if (!first && m.phase !== 'two') return;
  wrong(S, on);
  change(S, on, 'body', -G.pull);
  m.log.push({ k: first ? 'hair' : 'foul', by: g.ref, on });
}
export const eyeOdds = (S) => !S.card.guest.side ? G.neutral : S.card.guest.side === PLAYER ? 0 : G.eye;
export function eye(S) {
  if (S.card.guest.side === PLAYER) wrong(S, other(S, PLAYER));
  return eyeOdds(S);
}
export function calls(S) {
  return ['straight', 'slow', 'fast', 'slowOther', 'fastOther'];
}
export function officiate(S, b, r) {
  const g = S.card.guest;
  if (!b.title || !g) return;
  pickSide(S);
  const live = [b.a, b.b].includes(PLAYER), logbook = live ? S.match.log : g.log;
  const event = (k, by) => logbook.push({ k, by, ref: g.ref });
  r.ref = g.ref;
  if (['pin', 'shoot'].includes(r.how)) {
    // The booked cover looks the same until the hand comes down or stops.
    if (live) {
      logbook.pop();
      if (['mypin', 'theirpin'].includes(logbook.at(-1)?.k)) logbook.pop();
    }
    const original = r.winner;
    const call = g.call || (!g.side ? 'straight' : g.side === original ? 'fast' : 'slow');
    const favoured = g.call ? call.endsWith('Other') ? b.win : b.lose : g.side;
    const crooked = call !== 'straight';
    if (crooked) {
      wrong(S, other(S, favoured));
      spend(S, g.ref, favoured);
      if (chance(S, G.speed)) r.winner = favoured;
    }
    const slow = call.startsWith('slow'), fast = call.startsWith('fast');
    const first = slow ? other(S, favoured) : fast ? favoured : original;
    event('tries', first);
    if (first !== r.winner) {
      event(slow ? 'shoulder' : 'escapes', first);
      event('reverses', r.winner);
    }
    event(fast && first === r.winner ? 'quick' : 'third', r.winner);
    if (r.winner !== original && r.winner !== b.win) {
      change(S, g.ref, 'office', G.office);
      r.changedBy = g.ref;
      log(S, { k: 'changed', by: g.ref });
    }
  }
  if (g.wrong) r.cheated = g.wrong;
  g.done = true;
}
