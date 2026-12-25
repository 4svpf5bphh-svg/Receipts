// After the show: which night they pick, whose hand goes up, who gets what, and what they do last thing.
import { BIG, SHOWS, T } from '../rules/table.js';
import { sores } from '../rules/state.js';
import { grievance } from '../rules/court.js';
import { excuse, packedSeen, topMen, troubles } from '../rules/record.js';
import { W } from './temper.js';
import { always, luck, room, temper } from './read.js';
import { best, jitter, pledged } from './card.js';
import { alibi } from './say.js';
import { boot, dueDay, fare, short } from './want.js';

const top = (list, score) => list.reduce((a, b) => (a == null || score(b) > score(a) ? b : a), null);
export function date(pg, mind, w, q) {
  const early = mind[q.by].signed > 0.35 ? -0.12 : 0.02;
  return { day: +best(Object.fromEntries(q.nights.map((d) => [d, (w.phase === 'wreck' && d === pg.me.night ? 2 : 0) + ([5, 8].includes(d) ? 0.5 : 0) + early * d + 1.6 * luck(pg, 'date' + d)]))) };
}

// How much somebody can be left holding something.
export const safe = (pg, m) => -3 * m.signed + 0.45 * m.friend;
function banks(pg, mind, w) {
  const me = pg.me,
    t = temper(pg),
    next = pg.day + 1,
    risky = !!SHOWS[next].big,
    need = me.slate || me.arrears ? 0 : short(pg);
  const no = {
    need: need > 0 && dueDay(pg) && pg.has.tin !== pg.id ? W.need * Math.min(1.6, need / 20) : 0,
    trouble: risky ? W.trouble * (0.4 + Math.max(0, w.V[next] || 0) * 0.35) : 0,
    who: pg.has.tin && pg.has.tin !== pg.id ? Math.max(0, W.who * (mind[pg.has.tin].signed - 0.4)) : 0,
    quiet: me.dipped > 0 ? W.quiet : 0
  };
  let yes = W.bank + (pg.lid > 90 ? W.share : 0) + (pg.gone ? 0.4 : 0) + 0.35 * Math.max(...Object.values(mind).map((m) => m.signed));
  let against = Math.max(...Object.values(no)) + 0.25 * Object.values(no).filter((x) => x > 0).length;
  // It's worth more in a car than it is in a bank. But a truck that's late costs more when there's nothing in the tin.
  if (w.leave) against += w.phase === 'go' ? W.fare : W.fare * 0.8;
  if (w.phase === 'wreck' && w.V[next] < 0) yes += W.dry;
  if (w.phase === 'stuck' && w.V[next] < 0) yes += 0.8;
  const promise = pg.deals.some((d) => d.day === pg.day && [[d.a, d.give], [d.b, d.want]].some(([a, terms]) => a === pg.id && terms.includes('bank')))
    ? 1 : pg.deals.some((d) => d.day === pg.day && [[d.a, d.give], [d.b, d.want]].some(([a, terms]) => a === pg.id && terms.includes('keep'))) ? -1 : 0;
  const bank = yes - against + promise * W.deal * t.honest * 1.5 + jitter(pg, 'bank', 1.7) > 0;
  if (bank) {
    const odd = pg.log.some((e) => e.k === 'light' && pg.day - e.day < 3) || (pg.has.tin && pg.has.tin !== pg.id && mind[pg.has.tin].signed > 0.5);
    return { bank, why: best({ light: (odd ? 0.3 : -0.2) + luck(pg, 'light'), share: pg.lid > 90 ? 0.2 + luck(pg, 'share') : 0, safe: 0.2 + luck(pg, 'safe') }) };
  }
  // Whoever doesn't want to say why says something else. It's usually something that could be so. Everybody can say that the road's bad, so they say it last.
  const said = {
    ...no, need: Math.max(no.need, dueDay(pg) && pg.has.tin !== pg.id ? 0.2 : 0),
    who: Math.max(no.who, pg.has.tin && pg.has.tin !== pg.id ? 0.5 * (1 - t.honest) + Math.max(0, -0.3 * mind[pg.has.tin].friend) : 0)
  };
  const so = best(Object.fromEntries(Object.entries(said).map(([k, n]) => [k, n && Math.min(n, k === 'trouble' ? 0.2 : 0.7) + luck(pg, 'why' + k) * 1.4]))),
    shy = so === 'quiet' || said[so] <= 0 || (so === 'who' && t.honest < 0.7);
  if (!shy) return { bank, why: so };
  const cover = [risky && 'trouble', dueDay(pg) && 'need', 'who'].filter(Boolean);
  return { bank, why: luck(pg, 'cover') < t.nerve ? cover[Math.floor(luck(pg, 'which') * cover.length)] : 'quiet' };
}
function complaint(pg, mind) {
  const t = temper(pg),
    score = {};
  for (const id of pg.here) {
    if (id === pg.id) continue;
    const m = mind[id],
      cool = -0.3 * m.friend;
    if (grievance(pg, id, pg.id)) score[id + '|word'] = 0.45 + 0.8 * t.grudge + cool;
    const hurt = troubles(pg).filter((e) => e.near.includes(id) && e.victim === pg.id && pg.day - e.day < 3 && e.out);
    if (hurt.length) score[id + '|hurt'] = 0.35 + t.grudge * 0.8 + m.signed + cool;
    // You only get one. It's no good being sure, if nobody else is.
    score[id + '|signed'] = m.signed * 2.2 - 0.35 + cool * 0.5 + W.room * (room(m) - 0.4) * (pg.day > 7 ? 0.5 : 1);
    const lost = pg.log.findLast((e) => e.k === 'counted' && e.short && pg.day - e.day < 2);
    if (lost && lost.held.length < 3 && lost.held.some((h) => h.id === id)) score[id + '|tin'] = 0.5 + m.signed + 0.3 * t.grudge + cool;
    if (pg.me.aim === 'receipt' && pg.me.pick === id) for (const k in score) if (k.startsWith(id + '|')) score[k] += 0.55;
  }
  const k = Object.keys(score).length && best(score);
  if (!k || score[k] + (luck(pg, 'sue') - 0.5) * 0.8 < W.sue) return null;
  const [who, charge] = k.split('|');
  return { who, charge };
}
export function count(pg, mind, w, q) {
  const t = temper(pg),
    tomorrow = pg.day + 1,
    V = w.V[tomorrow] || 0;
  const names = q.able.filter((x) => x !== pg.id);
  const kind = (id) => mind[id].friend * 0.3 + (pledged(pg, pg.id, id, 'tin') ? 3 * t.honest : 0) + luck(pg, 'tin|' + id) * 0.8;
  const tin = top(names, (id) => kind(id) + (w.phase === 'stay' ? safe(pg, mind[id]) : w.phase === 'go' ? 0.6 * mind[id].friend : 0));
  const shirt = q.shirt && top(q.shirt, (id) => (pledged(pg, pg.id, id, 'shirt') ? 3 * t.honest : 0) + mind[id].friend * 0.4 + (V < 0 ? 2 : -3) * mind[id].signed + luck(pg, 'shirt|' + id) * 0.7);
  const cash = pg.me.cash;
  const pay = q.owes.map((o, i) => cash >= o.n && (w.phase === 'go' && w.leave === pg.day ? 0.4 : 1) * (0.5 + t.honest) + 0.2 * mind[o.to].friend - (short(pg) > 0 ? 0.6 : 0) + jitter(pg, 'pay' + i, 0.5) > 0.55);
  const sue = q.sue ? complaint(pg, mind) : null;
  return { ...(q.bank ? banks(pg, mind, w) : {}), tin, shirt, pay, sue };
}

export function own(pg, mind, w) {
  // This is the last night that anybody can go. Whoever still might, keeps quiet.
  const could = w.phase === 'go' && w.leave === pg.day && pg.here.some((x) => x !== pg.id && boot(pg, pg.id, x) >= fare(pg));
  return { own: could ? luck(pg, 'own') < 0.4 : luck(pg, 'own') < 0.95 - 0.25 * temper(pg).nerve };
}
export function names(pg, mind, w, q) {
  const me = pg.me;
  const dislike = (id) => (id === pg.id ? -4 : 2 * mind[id].signed - 0.5 * mind[id].friend + (me.aim === 'receipt' && me.pick === id ? 3 : 0) - (['kingmaker', 'shepherd'].includes(me.aim) && me.pick === id ? 2 : 0) + luck(pg, 'names|' + id));
  const pair = top(q.pairs.map((_, i) => i), (i) => q.pairs[i].filter((x) => !q.sure.includes(x)).reduce((n, id) => n + dislike(id), 0));
  const who = top(q.free, dislike);
  return { pair, who };
}

// Who will still be here in the spring? Nobody gets to change their mind after this one.
export function sheet(pg, mind, w, q) {
  const sure = (id) => -4 * mind[id].signed + 0.15 * mind[id].friend + 0.1 * luck(pg, 'sheet|' + id);
  return { who: q.free.slice().sort((a, b) => sure(b) - sure(a)).slice(0, T.sheet) };
}

// When a case has to be packed, if they're going to be ready. Too early, and somebody sees it.
function packs(pg, w) {
  const me = pg.me;
  if (me.locks) return undefined;
  if (!w.leave || me.known) return me.packed ? false : undefined;
  if (alibi(pg, w)) return true; // they've said that it always is
  const from = Math.max(T.go, w.phase === 'go' ? pg.day : me.night) - T.packed;
  if (pg.day >= from - (always(pg, 'early') < W.packEarly ? 1 : 0)) return true;
  return me.packed ? false : undefined;
}
// How sure they are that somebody would be caught, if it was opened in front of everybody. One of them might really have been locked out.
function caught(pg, m, id) {
  const seen = packedSeen(pg, id),
    { said, letter } = excuse(pg, id);
  if (letter === id) return 0;
  if (!seen?.packed || pg.day - seen.day >= 4) return m.signed * (pg.day < 5 ? 0.3 : pg.day >= 7 && pg.fell.length ? 0.85 : 0.62);
  if (letter || pg.me.locks || said === 'open') return 1;
  const s = m.signed * (said ? 0.25 : 0.45);
  return s / (0.17 + s);
}
function ring(pg, mind, w, q) {
  if (!q.call.length || (w.phase !== 'stay' && !(w.phase === 'stuck' && !pg.gone))) return null;
  const me = pg.me;
  let who = null,
    most = 0;
  for (const id of q.call) {
    let p = caught(pg, mind[id], id);
    const mine = me.aim === 'receipt' && me.pick === id;
    if (mine && p) p += p > 0.5 ? 0.2 : 0.1;
    if (pg.gone && !(mine && p > 0.5)) p = 0;
    p -= 0.05 * mind[id].friend;
    if (p > most) [who, most] = [id, p];
  }
  return most + (luck(pg, 'ring') - 0.5) * 0.25 > W.call ? who : null;
}
export function motel(pg, mind, w, q) {
  const me = pg.me,
    n = sores(me).length,
    tight = short(pg) > 0,
    pack = packs(pg, w),
    hides = (pack === true || (me.packed && pack !== false)) && !me.locks && !me.bag.padlock,
    soon = topMen(pg, pg.day + 1).includes(pg.id) && BIG.includes(pg.day + 1);
  const want = hides ? 1 : n && q.rested ? (tight && !soon ? 0.4 : soon ? 1 : 0.8) : 0.05;
  let bed = want > luck(pg, 'bed') ? 'bed' : soon || !tight ? 'half' : luck(pg, 'half') < 0.6 ? 'half' : 'car';
  if (hides && !q.beds.includes('bed')) bed = 'car';
  if (!q.beds.includes(bed)) bed = q.beds.includes('half') ? 'half' : 'car';
  const xmas = topMen(pg, pg.day + 1).includes(pg.id);
  const home = q.home && (w.V[pg.day + 1] < 0 && xmas ? luck(pg, 'home') < 0.75 : !xmas && (pg.seats.find((p) => p.id === pg.id).next === 'hurt' || (n > 1 && w.phase === 'stay' && luck(pg, 'home') < 0.4) || (me.burden === 'family' && w.phase === 'stay' && luck(pg, 'home') < 0.3)));
  return { bed, pack, call: ring(pg, mind, w, q), home };
}
