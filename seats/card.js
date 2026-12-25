// What one of them writes down for tonight, once nobody can talk them out of it.
import { BIG, PARTS, SHOWS, T } from '../rules/table.js';
import { cardFor } from '../rules/day.js';
import { foeOf, matchOf, partnerOf, sealedName, sores } from '../rules/state.js';
import { soreAt, topMen } from '../rules/record.js';
import { W } from './temper.js';
import { keeps, luck, temper } from './read.js';
import { blame, wage } from './want.js';

const each = (d) => [[d.a, d.b, d.give], [d.b, d.a, d.want]];
export const pledged = (pg, from, to, k) => pg.deals.some((d) => d.day === pg.day && each(d).some(([a, b, terms]) => a === from && b === to && terms.includes(k)));
const best = (score) => Object.keys(score).reduce((a, b) => (score[b] > score[a] ? b : a));
const jitter = (pg, label, n = 1) => (luck(pg, label) - 0.5) * W.jitter * n;
export const chance = (n) => Math.max(0, Math.min(1, n));
// How likely it is that a place is still sore, going by what this one has seen or been told.
export function stillSore(pg, who) {
  const at = soreAt(pg, who);
  return Object.fromEntries(Object.entries(at).map(([k, s]) => [k, s.how === 'told' ? 0.8 : 0.9 * 0.72 ** (pg.day - s.day)]));
}
// How likely it is that somebody means to put them out.
export function threat(pg, mind, foe) {
  const m = mind[foe];
  if (!m) return 0;
  const next = BIG.includes(pg.day + 1) && topMen(pg, pg.day + 1).includes(pg.id);
  let p = 0.03 + m.signed * (next ? 0.4 : 0.06) - 0.04 * m.friend;
  for (const e of pg.log)
    if (e.k === 'claim' && e.day === pg.day && e.to === pg.id && e.c.k === 'means' && e.c.who === foe && e.c.v === pg.id && e.by !== foe) p += 0.34 * temper(pg).belief * (mind[e.by] ? 1.15 - mind[e.by].signed : 1);
  return chance(p);
}
const hurts = (pg, foe) => pg.me.favour?.kind === 'hurt' && pg.me.favour.day === pg.day && pg.me.favour.who === foe;
const slate = (pg) => 1 + pg.me.slate / 10;

function land(pg, mind, w, foe, m) {
  const t = temper(pg),
    me = pg.me,
    f = mind[foe],
    next = pg.day + 1,
    // Tonight's match, if it's on top, and tomorrow's, if he's in it. Hurt him properly and there won't be one.
    V = (BIG.includes(next) && topMen(pg, next).includes(foe) ? w.V[next] || 0 : 0) + (m.top && BIG.includes(pg.day) ? w.V[pg.day] || 0 : 0),
    at = stillSore(pg, foe),
    any = Object.values(at).reduce((a, b) => a + b, 0) / PARTS.length + 0.06,
    // Somebody who's leaving doesn't care as much what the front row thinks.
    over = (T.last - pg.day) * W.over * (me.over >= T.max ? 0 : 1) * (['wreck', 'go'].includes(w.phase) ? 0.6 : 1) + (me.aim === 'draw' ? W.tidy : 0),
    promised = pledged(pg, pg.id, foe, 'care'),
    wild = pledged(pg, pg.id, foe, 'wild');
  const dear = (0.4 + t.care) * (1 + 0.25 * f.friend) * (me.pick === foe && me.aim !== 'receipt' ? 1.8 : 1);
  const score = {
    safe: 0.75 * t.care + (promised ? W.deal * t.honest : 0) + 0.12 * f.friend + jitter(pg, 'safe'),
    big: over * (1 - 2 * T.wrong) - T.wrong * (W.hurtFriend * dear + any * V) - (promised ? W.deal * t.honest * 0.8 : 0) + (wild ? W.deal * t.honest : 0) + jitter(pg, 'big')
  };
  if (me.aim === 'lastrun' && !me.great && m.top && SHOWS[pg.day].big) score.big += W.great;
  const angry = pg.favours.some((x) => x.by === foe && x.to === pg.id && x.open && ['promise', 'word'].includes(x.why)) ? t.grudge : 0;
  for (const k of PARTS) {
    const out = at[k] || 0.08;
    const loud = V ? W.landed : W.landedSoft;
    const hired = pg.here.some((x) => x !== foe && pledged(pg, pg.id, x, 'hurt')) ? W.deal * (0.4 + t.honest) + W.foul * dear * 0.6 : 0;
    const gain = -V * out + (hurts(pg, foe) ? slate(pg) : 0) + angry * W.revenge * out + hired;
    if (gain > 0) score[k] = gain - blame(pg, loud + 0.2) - over - W.foul * dear + (promised ? -W.deal * t.honest : 0) + jitter(pg, k, 0.3);
  }
  return best(score);
}

// Stay down, or get up? What it's worth, against what it costs to be somebody who does that.
function getUp(pg, mind, w, m, foe) {
  const t = temper(pg),
    me = pg.me,
    ret = pg.board.find((r) => r.id === m.ret),
    owes = ret?.b === pg.id && ret.from;
  let gain = W.win + 0.12 * wage(me.over) * 0.4;
  // Whoever wins tonight has a say in who counts the next one.
  if (m.kind === 'tag') gain += W.choose * Math.abs(w.V[pg.day + 1] || 0);
  if (m.title) gain += me.aim === 'climber' ? W.climber : W.title;
  if (me.aim === 'outlaw' && me.robs < T.outlaw) gain += W.outlaw * (me.robs ? 1.2 : 1);
  if (me.aim === 'kingmaker' && me.pick === foe && m.title) gain -= W.king;
  if (me.aim === 'lastrun' && !me.great && m.top) gain -= W.great;
  let cost = (0.35 + t.honest) * (owes ? W.promise : pledged(pg, pg.id, foe, 'stay') ? W.deal : W.booked);
  if (owes) cost += -T.word.broken * W.word * 0.3;
  if (me.aim === 'company') cost += 1.5;
  // Somebody else has paid for this.
  for (const id of pg.here) {
    if (id === pg.id || id === foe) continue;
    if (pledged(pg, pg.id, id, 'up')) gain += W.deal * (0.5 + t.honest);
    if (pledged(pg, pg.id, id, 'stay')) cost += W.deal * (0.3 + t.honest);
  }
  // Somebody who owes you one back is worth being straight with.
  if (pg.board.some((r) => r.b === foe && r.a === pg.id && r.state === 'up' && r.day > pg.day)) cost += 1.1;
  if (pg.favours.some((x) => x.by === foe && x.to === pg.id && x.open && ['promise', 'word'].includes(x.why))) gain += W.revenge * t.grudge;
  if (w.phase === 'go' && w.leave === pg.day) cost *= 0.35;
  cost += 0.25 * mind[foe].friend;
  return gain * 0.8 - cost + jitter(pg, 'up', 1.4) > 0;
}
function holdDown(pg, mind, m, foe) {
  const t = temper(pg);
  let up = 1 - keeps(pg, mind, foe);
  if (m.title) up += 0.12;
  if (pledged(pg, foe, pg.id, 'stay')) up -= 0.1;
  const stake = W.win + (m.title ? (pg.me.aim === 'climber' || pg.belt === pg.id ? W.climber * 0.7 : W.title) : 0) + (m.ret != null ? 0.5 : 0);
  const cost = W.held + (T.last - pg.day) * W.over * 0.3 + (pledged(pg, pg.id, foe, 'light') ? W.deal * t.honest : 0) + (pg.me.aim === 'lastrun' && m.top ? W.great : 0);
  return up * stake * 2 - cost + jitter(pg, 'hold', 0.5) > 0;
}
export function willUp(pg, mind, w) {
  const m = matchOf(pg.tonight, pg.id),
    foe = foeOf(pg.tonight, pg.id);
  return !!m && m.l === pg.id && !sealedName(m) && getUp(pg, mind, w, m, foe);
}
// The barn and the last night. Whose name goes on the paper?
function whose(pg, mind, w, m, foe) {
  const t = temper(pg);
  if (m.kind === 'loser') return pledged(pg, pg.id, foe, 'name') && luck(pg, 'name') < t.honest ? 'other' : 'self';
  const ret = pg.board.find((r) => r.id === m.ret);
  if (ret?.a === pg.id) return 'self';
  if (!ret?.from && m.w === pg.id) return 'self';
  return getUp(pg, mind, w, m, foe) ? 'self' : 'other';
}
function goOn(pg, mind, w, foe) {
  const V = w.V[pg.day] ?? 0,
    pay = 0.15 * wage(pg.me.over);
  if (V < 0) {
    const said = sores(pg.me).length || pg.log.some((e) => e.k === 'claim' && e.by === pg.id && e.c.k === 'sore' && e.c.who === pg.id);
    return -V < blame(pg, W.off * (said ? 0.8 : 1.3)) + pay * 0.7 + jitter(pg, 'go', 0.9);
  }
  const n = sores(pg.me).length;
  if (!n) return true;
  const out = threat(pg, mind, foe) * 0.75 + (T.wrong * n) / PARTS.length;
  return out * (W.fear + (topMen(pg, pg.day + 1).includes(pg.id) ? Math.max(0, w.V[pg.day + 1] || 0) : 0)) < V * 0.55 + pay * 0.6;
}
function stop(pg, mind, w) {
  const V = w.V[pg.day] ?? 0,
    t = temper(pg);
  const told = pg.me.favour?.kind === 'stop' && pg.me.favour.day === pg.day ? slate(pg) : 0;
  const both = 0.24;
  if (-V + told - blame(pg, W.stop) + jitter(pg, 'stop', 0.4) > Math.max(0, -V * both)) return 'stop';
  if (V < 0) return 'safe';
  return V < 1.5 && luck(pg, 'mercy') < 0.35 * t.care ? 'safe' : 'let';
}
function lean(pg, mind) {
  const me = pg.me,
    t = temper(pg);
  for (const m of pg.tonight.matches) {
    const [a, b] = [m.w, m.l];
    if (me.aim === 'kingmaker' && [a, b].includes(me.pick) && (m.title || m.kind === 'loser')) return me.pick;
    if (m.kind === 'loser' && me.aim === 'receipt' && [a, b].includes(me.pick)) return a === me.pick ? b : a;
    if ([a, b].some((x) => pledged(pg, pg.id, x, 'straight'))) continue;
    const close = [a, b].filter((x) => mind[x]?.friend > 1.4);
    if (close.length === 1 && luck(pg, 'lean|' + close[0]) < 0.3 * (1 - t.honest) + 0.05) return close[0];
  }
  return null;
}
function drive(pg, w) {
  const told = pg.me.favour?.kind === 'long' && pg.me.favour.day === pg.day ? slate(pg) : 0;
  const lid = pg.has.tin === pg.id ? pg.tin : pg.lid,
    empty = lid < T.ring ? 1 : lid < T.ring + 25 ? 0.2 : 0.04,
    V = w.V[pg.day] || 0;
  // Sixty dollars out of the tin tonight can be what stops the next one.
  const drain = w.phase === 'wreck' && !SHOWS[pg.day].big && pg.lid < T.ring * 2 ? W.drain : 0;
  return -V * empty + drain + told - blame(pg, empty > 0.5 ? W.truck : W.truckPaid) - 0.35 + jitter(pg, 'drive', 0.4) > 0 ? 'long' : 'straight';
}
export function card(pg, mind, w) {
  const allowed = cardFor(pg),
    t = pg.tonight,
    m = matchOf(t, pg.id),
    foe = foeOf(t, pg.id),
    out = {};
  if (allowed.go) out.go = goOn(pg, mind, w, foe);
  // Not having the money looks better than having a bad back.
  if (allowed.door) {
    const V = w.V[pg.day] ?? 0;
    if (V < 0 && -V > blame(pg, W.door) + jitter(pg, 'door', 0.9)) Object.assign(out, { door: 'short', go: true });
  }
  if (allowed.land) out.land = land(pg, mind, w, foe, m);
  if (allowed.finish) {
    if (sealedName(m)) out.finish = whose(pg, mind, w, m, foe);
    else if (m.w === pg.id) out.finish = holdDown(pg, mind, m, foe) ? 'hold' : 'light';
    else out.finish = getUp(pg, mind, w, m, foe) ? 'up' : 'stay';
  }
  if (allowed.tag) {
    const mate = partnerOf(t, pg.id),
      V = topMen(pg, pg.day + 1).includes(mate) ? w.V[pg.day + 1] || 0 : 0;
    out.tag = -V * 0.35 - blame(pg, W.tag) - 0.15 * (mind[mate]?.friend || 0) - 0.5 + jitter(pg, 'tag') > 0 ? 'let' : 'take';
  }
  if (allowed.colour) out.colour = pg.day >= 4 && sores(pg.me).length < 2 && luck(pg, 'razor') < 0.5;
  if (allowed.stop) out.stop = stop(pg, mind, w);
  if (allowed.lean) out.lean = lean(pg, mind);
  if (allowed.drive) out.drive = drive(pg, w);
  if (allowed.camera) out.camera = Object.keys(mind).filter((id) => pg.here.includes(id)).sort((a, b) => mind[b].signed - mind[a].signed)[0] || null;
  return out;
}
export { best, jitter };
