// What one of them says when they're asked. What they say about themselves always sounds the same, whether it's so or not.
import { AIMS, BIG, NAMED, PARTS } from '../rules/table.js';
import { foeOf, sores } from '../rules/state.js';
import { packedSeen, stories, troubles } from '../rules/record.js';
import { W } from './temper.js';
import { always, luck, temper } from './read.js';
import { willUp } from './card.js';
import { down, short } from './want.js';

const mine = (pg) => pg.me.first || pg.me.night;
// Which night they say he asked them about. A liar who has any sense says the same one every time.
export function myNight(pg, mind, w, to) {
  const me = pg.me,
    t = temper(pg),
    fell = down(pg),
    real = mine(pg);
  if (!me.asked) return 0;
  const before = pg.log.filter((e) => e.k === 'claim' && e.by === pg.id && e.c.k === 'night' && e.c.who === pg.id).at(-1);
  const steady = 0.45 + 0.5 * t.nerve;
  if (before && before.c.v && luck(pg, 'stick|' + to) < steady * W.stick + 0.1) return before.c.v;
  const awkward = fell.has(real);
  if (!me.signed || me.owned) {
    if (awkward && luck(pg, 'awkward|' + to) < 0.5 * (1 - t.honest) + 0.08) return elsewhere(pg, to, real);
    if (luck(pg, 'closed|' + to) < 0.3 * t.quiet + (mind[to]?.signed > 0.55 ? 0.3 : 0) + (awkward ? 0.2 : 0)) return null;
    return luck(pg, 'fib|' + to) < W.fib * (1 - t.honest) ? elsewhere(pg, to, real) : real;
  }
  if (luck(pg, 'bold|' + to) < 0.1 + 0.14 * t.nerve - (awkward ? 0.1 : 0)) return real;
  return luck(pg, 'dumb|' + to) < 0.12 + 0.2 * t.quiet ? null : elsewhere(pg, to, real);
}
// Somewhere else. One that has come off is best, because then nobody has anything to ask about.
function elsewhere(pg, to, real) {
  const fell = down(pg),
    list = BIG.filter((d) => d !== real && d !== pg.me.night && !fell.has(d));
  const off = BIG.filter((d) => d !== real);
  const from = list.length ? list : off;
  return from[Math.floor(luck(pg, 'else|' + pg.day + '|' + to) * from.length)];
}
export function myAim(pg, to) {
  const me = pg.me,
    t = temper(pg);
  if (luck(pg, 'aim|' + to) < 0.35 + 0.45 * t.honest) return { v: me.aim, ...(me.pick ? { pick: me.pick } : {}) };
  const v = AIMS[Math.floor(always(pg, 'aimlie') * AIMS.length)];
  return { v: v === 'receipt' ? 'company' : v, ...(NAMED.includes(v) && v !== 'receipt' ? { pick: to } : {}) };
}
export function soreTo(pg, mind, to) {
  const list = sores(pg.me),
    t = temper(pg);
  if (!list.length) return null;
  const trusts = 0.55 + 0.15 * (mind[to]?.friend || 0) - 0.9 * (mind[to]?.signed || 0) + 0.2 * t.honest;
  const good = PARTS.filter((k) => !pg.me.body[k]);
  if (luck(pg, 'sore|' + to) < trusts || !good.length) return list[0];
  // Showing them the wrong place costs nothing. If they land on it, you know what they are.
  return luck(pg, 'trap|' + to) < 0.6 ? good[Math.floor(luck(pg, 'which|' + to) * good.length)] : null;
}
function culprit(pg, mind, e, to) {
  if (e.near.includes(pg.id)) {
    const other = e.near.find((x) => x !== pg.id && x !== to);
    return other && luck(pg, 'point|' + e.key) < 0.5 ? other : 'nobody';
  }
  const near = e.near.filter((x) => mind[x]).sort((a, b) => mind[b].signed - mind[a].signed)[0];
  return near && near !== to && mind[near].signed > 0.32 ? near : 'nobody';
}
// Somebody who has signed likes it to be somebody else. They pick whoever already looks bad.
export function suspect(pg, mind, not = []) {
  const list = Object.keys(mind).filter((x) => !not.includes(x) && pg.staying.includes(x));
  return list.sort((a, b) => mind[b].signed - mind[a].signed)[0] || null;
}
// A good reason for a packed case, for somebody who hasn't got one. It has to be told before anybody has seen it, and kept up.
export const alibi = (pg, w) => !pg.me.locks && !!pg.me.signed && !pg.me.owned && !pg.me.known && !!w.leave && always(pg, 'alibi') < W.alibi + 0.5 * temper(pg).nerve;
const told = (pg) => pg.log.some((e) => e.k === 'claim' && e.by === pg.id && e.c.k === 'locks');
export function answer(pg, mind, w, q) {
  const me = pg.me,
    t = temper(pg),
    own = q.who === pg.id,
    say = (k, who, v, more = {}) => ({ say: { k, who, v, ...more } }),
    crook = me.signed && !me.owned;
  switch (q.k) {
    case 'night': {
      if (own) {
        const v = myNight(pg, mind, w, q.from);
        return v == null ? {} : say('night', pg.id, v);
      }
      const heard = stories(pg, q.who).findLast((x) => x.to !== q.from);
      if (!heard) return say('dunno', q.who, 'night');
      if (crook && luck(pg, 'twist|' + q.who) < 0.22 * (1.4 - t.honest)) {
        const bad = pg.fell.at(-1)?.day || BIG.find((d) => d !== heard.v);
        return say('night', q.who, bad, { from: pg.id });
      }
      return say('night', q.who, heard.v, { from: heard.to });
    }
    case 'signed': {
      if (own) return say('signed', pg.id, pg.id === 'presidente' && luck(pg, 'boast') < 0.6);
      const m = mind[q.who];
      if (crook && m.friend < 1 && luck(pg, 'frame|' + q.who) < 0.3) return say('signed', q.who, true);
      if (m.signed > 0.46) return say('signed', q.who, true);
      return m.signed < 0.3 ? say('signed', q.who, false) : say('dunno', q.who, 'signed');
    }
    case 'sore': {
      if (!own) return {};
      const v = soreTo(pg, mind, q.from);
      return v ? say('sore', pg.id, v) : {};
    }
    case 'case': {
      if (!own) {
        const seen = packedSeen(pg, q.who);
        return seen ? say('case', q.who, seen.packed) : say('dunno', q.who, 'case');
      }
      if (me.locks) return luck(pg, 'locks|' + q.from) < 0.85 ? say('locks', pg.id, true) : say('case', pg.id, true);
      if (told(pg) || alibi(pg, w)) return say('locks', pg.id, true);
      if (!me.packed) return say('case', pg.id, false);
      return luck(pg, 'case|' + q.from) < 0.4 + 0.3 * t.nerve ? say('locks', pg.id, true) : say('case', pg.id, false);
    }
    case 'aim':
      if (!own) return {};
      return luck(pg, 'mute|' + q.from) < 0.35 * t.quiet ? {} : ((a) => say('aim', pg.id, a.v, a.pick ? { pick: a.pick } : {}))(myAim(pg, q.from));
    case 'plan': {
      if (!own || !foeOf(pg.tonight, pg.id)) return {};
      const up = willUp(pg, mind, w);
      return say('plan', pg.id, up && luck(pg, 'open|' + q.from) < 0.25 * t.honest ? 'up' : 'stay');
    }
    case 'trust':
      return q.who in mind ? say('trust', q.who, mind[q.who].signed < 0.36 && mind[q.who].friend > -1) : {};
    case 'short':
      return own ? say('short', pg.id, short(pg) > 0) : {};
    case 'means': {
      const m = mind[q.who];
      return m && m.signed > 0.45 ? say('means', q.who, q.from) : say('dunno', q.who, 'means');
    }
    case 'blame': {
      const e = troubles(pg).find((x) => x.key === q.key);
      return e ? say('blame', culprit(pg, mind, e, q.from) === 'nobody' ? e.near[0] : culprit(pg, mind, e, q.from), culprit(pg, mind, e, q.from), { key: q.key }) : {};
    }
    case 'took':
      return own ? say('took', pg.id, me.tinDebt > 0 && luck(pg, 'took|' + q.from) < t.honest * 0.7) : {};
  }
  return {};
}
