// What fits tonight, what's come back from before, and what somebody in the car has heard about tomorrow.
import { chance } from './dice.js';
import { SCENES } from './scenes.js';
import { fuel, partner, tourOf, WILD } from './table.js';
import { log, me } from './state.js';
import { boutOf } from './booker.js';

// Did you do the thing that this one's about, at least two shows ago?
function started(S, n, s) {
  const [scene, i] = s.after;
  return S.log.some((e) => e.k === 'scene' && e.scene === scene && e.i === i && e.lucky !== false && e.show <= S.show - 2 && (!s.same || (e.mate && e.mate === n.mate)));
}
export function fits(S, n, k) {
  if (WILD.on && (k === 'real' || k === 'punch')) return false;
  const s = SCENES[k], m = n.mate;
  if (s.tour && s.tour !== tourOf(S.show)) return false;
  if (s.again ? S.seen.slice(-5).includes(k) : S.seen.includes(k)) return false;
  if (s.pair && !m) return false;
  if (s.after && !started(S, n, s)) return false;
  if (s.when && !s.when(S, n)) return false;
  if (s.where && !s.where.includes(n.where)) return false;
  if (s.mate && m !== s.mate) return false;
  if (s.who && s.who !== 'mate' && (s.who === m) !== !!s.inCar) return false;
  return true;
}
export const dueBack = (S, n) => Object.keys(SCENES).filter((k) => (SCENES[k].after || SCENES[k].first) && fits(S, n, k));
// Why you'd pick them to ride with: something that they've been waiting to say.
export const waiting = (S, x) => dueBack(S, { ...S.night, mate: x }).some((k) => SCENES[k].mate || SCENES[k].same);
// What a choice needs you to have on you, if you haven't got it.
export function road(S, c) {
  const cost = c.need || (c.fx?.cash <= -4 && !c.fine ? -c.fx.cash : 0);
  return me(S).cash < cost ? cost : 0;
}
export const short = (S, mate) => me(S).cash < fuel(S, mate);
// You asked about tomorrow, and there's only a card to know about once the booker has made it. Silk's right about half the time.
export function tip(S) {
  if (!S.heardFrom) return void (S.tip = null);
  const { by, to } = S.heardFrom, mine = boutOf(S, to), top = S.card.bouts.at(-1);
  S.heardFrom = S.tip = null;
  const who = [mine, top].filter(Boolean).map((b) => b.lose).find((x) => x !== to && x !== by);
  if (!who) return;
  let shoot = S.plans[who] === 'shoot';
  if (by === 'silk' && partner(S, by) !== to && chance(S, 0.5)) {
    shoot = !shoot;
    log(S, { k: 'fib', by, about: who, what: shoot ? 'shoot' : 'straight' });
  }
  S.tip = { by, who, shoot };
}
