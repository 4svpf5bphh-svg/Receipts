// Who they go and see, and what about. They think of everything that would help them today, and do the best of it first.
import { BIG, GOODS, SHOWS, T } from '../rules/table.js';
import { foeOf, matchOf, sores } from '../rules/state.js';
import { valid } from '../rules/deals.js';
import { excuse, lastStory, packedSeen, stories, topMen } from '../rules/record.js';
import { W } from './temper.js';
import { luck, temper } from './read.js';
import { card, threat } from './card.js';
import { balance, banking, greatTonight, guess } from './worth.js';
import { signs } from './office.js';
import { alibi, soreTo, suspect } from './say.js';
import { boot, dueDay, fare, short } from './want.js';

const today = (pg, test) => pg.log.some((e) => e.day === pg.day && test(e));
// Have they already been into this with somebody today?
const asked = (pg, to, k, who = to) =>
  today(pg, (e) => (e.k === 'claim' && e.by === to && e.to === pg.id && e.c.k === k && e.c.who === who) || (['silent', 'unanswered'].includes(e.k) && e.by === to && e.to === pg.id)) ||
  pg.today.waiting.some((q) => q.to === to);
const told = (pg, to, k, who) => today(pg, (e) => e.k === 'claim' && e.by === pg.id && e.to === to && e.c.k === k && e.c.who === who);
// How many people have already been to see them. Nobody likes to be fourth in a queue.
const queue = (pg, id) => pg.log.filter((e) => e.day === pg.day && e.k === 'met' && [e.a, e.b].includes(id) && ![e.a, e.b].includes(pg.id)).length;
const offered = (pg, to) => today(pg, (e) => e.k === 'offer' && e.a === pg.id && e.b === to) || pg.today.waiting.some((q) => q.to === to);

function ideas(pg, mind, w) {
  const me = pg.me,
    t = temper(pg),
    next = pg.day + 1,
    out = [];
  const near = pg.here.filter((x) => x !== pg.id && pg.seats.find((p) => p.id === x).missing !== 'late');
  const add = (n, a) => {
    if (a.to && (!near.includes(a.to) || (pg.today.said[a.to] == null && !pg.today.left) || (pg.today.said[a.to] ?? 0) >= T.words)) return;
    // It's easier to say one more thing to somebody than to go and find somebody else.
    out.push([n + (a.to && pg.today.said[a.to] ? 0.35 : 0) + (luck(pg, JSON.stringify(a)) - 0.5) * 0.7, a]);
  };
  const deal = (to, give, want, n = 1) => {
    if (offered(pg, to) || !valid(pg, pg.id, to, give, want)) return;
    const mine = balance(pg, mind, w, to, give, want);
    if (mine > 0.15) add(n * Math.min(1.6, mine) + 0.25 * Math.min(0.6, guess(pg, mind, to, give, want)), { to, offer: { give, want } });
  };
  money(pg, mind, w, add, deal, near);

  const foe = foeOf(pg.tonight, pg.id);
  if (foe && near.includes(foe)) {
    const soft = sores(me).length || (BIG.includes(next) && topMen(pg, next).includes(pg.id)) ? 1.25 : 0.9;
    const m = matchOf(pg.tonight, pg.id);
    deal(foe, ['care'], ['care'], soft);
    if (m.w === pg.id && !['barn', 'loser'].includes(m.kind)) deal(foe, ['light', 'care'].slice(0, me.cash > 30 ? 1 : 2), ['stay'], 0.9);
    const great = greatTonight(pg, m);
    if (great || me.aim === 'draw' || (!sores(me).length && temper(pg).care < 0.6)) {
      deal(foe, ['wild'], ['wild'], great ? 1.8 : 0.9);
      if (great && me.cash >= 20) deal(foe, ['wild', 'now10'], ['wild'], 1.7);
    }
    if (m.kind === 'barn') deal(foe, ['care'], ['name'], 0.9);
    if (m.kind === 'loser' && me.cash >= 30) deal(foe, ['now30'], ['name'], 1.2);
    if (sores(me).length && !told(pg, foe, 'sore', pg.id)) {
      const v = soreTo(pg, mind, foe);
      if (v) add(0.75 + threat(pg, mind, foe), { to: foe, tell: { k: 'sore', who: pg.id, v } });
    }
  }
  hire(pg, mind, w, deal, near);
  // Which night did he ask you about? It's the only question that matters.
  if (pg.day >= 3)
    for (const id of near) {
      const last = lastStory(pg, id),
        stale = last ? pg.day - last.day : 9;
      if (!asked(pg, id, 'night')) add((0.35 + 0.75 * t.nosy) * (stale > 3 ? 1 : 0.35) + 0.5 * mind[id].signed - (stories(pg, id).some((s) => s.to === pg.id) ? 0.35 : 0) - W.queue * queue(pg, id), { to: id, ask: { k: 'night', who: id } });
      // There could be a good reason for it. There's only one person who'd know.
      if (packedSeen(pg, id)?.packed && !excuse(pg, id).said && !asked(pg, id, 'case') && w.phase === 'stay') add(0.5 + 0.8 * mind[id].signed + 0.3 * t.nosy, { to: id, ask: { k: 'case', who: id } });
      // What did he say to you? Two people comparing notes is how anybody is ever caught.
      const about = suspect(pg, mind, [id]);
      if (about && about !== id && !asked(pg, id, 'night', about)) add(0.3 + 0.6 * t.nosy * mind[about].signed + 0.1 * mind[id].friend, { to: id, ask: { k: 'night', who: about } });
    }
  // It's a big one, they can't stand up, and there's hardly any season left to pay for it with.
  if (me.out >= pg.day && !me.patched && pg.day >= T.lastGo && me.cash >= T.alley + (T.due[pg.day] || 0) && matchOf(pg.tonight, pg.id)?.top && (w.V[pg.day] ?? 1) > 0 && luck(pg, 'alley') < W.alley) add(1.4, { alley: true });
  gossip(pg, mind, w, add, near);
  rides(pg, mind, w, add, deal, near);
  return out;
}
function money(pg, mind, w, add, deal, near) {
  const me = pg.me,
    t = temper(pg),
    need = short(pg),
    due = dueDay(pg) || (T.due[pg.day] ? pg.day : 0),
    close = due && due - pg.day <= 2,
    now = T.due[pg.day] ? Math.max(0, T.due[pg.day] + me.arrears - me.cash) : 0,
    holder = pg.has.tin;
  const n = now || (close ? Math.min(50, Math.ceil(need / 10) * 10) : 0);
  if (n > 0) {
    const want = T.borrow.find((x) => x >= n) || 50;
    if (holder === pg.id) {
      const d = T.dip.filter((x) => pg.tin >= x);
      const x = d.find((v) => v >= n) || d.at(-1);
      if (x) add(W.dipShort + (now ? 0.8 : 0) - 0.4 * t.honest, { dip: x });
    } else if (near.includes(holder) && !today(pg, (e) => e.k === 'noLoan' && e.to === pg.id) && !pg.today.waiting.some((q) => q.to === holder && q.ask === 'loan')) add(1.1 + (now ? 1 : 0), { to: holder, loan: want });
    if (me.slate < 60 && !me.favour && me.lentOn !== pg.day) add((now ? 1.3 : 0.55) - 0.35 * t.honest, { office: 'borrow' });
    if (signs(pg, true)) add(1.5, { office: 'sign', why: signs(pg, true) });
    for (const id of near) if (pg.favours.some((f) => f.by === id && f.to === pg.id && f.open && f.why !== 'promise')) deal(id, ['callin'], ['now20'], 1.2);
  } else {
    if (signs(pg, true) && !me.signed) add(0.9, { office: 'sign', why: signs(pg, true) });
    const spare = me.cash - (T.due[due] || 0) - me.arrears;
    if (me.slate && me.lentOn !== pg.day && me.cash >= me.slate + 25 + (close ? T.due[due] : 0)) add(0.9, { office: 'pay' });
    if (me.tinDebt && spare >= 15 && holder) {
      const back = Math.min(me.tinDebt, Math.floor(spare / 10) * 10);
      if (back > 0) holder === pg.id ? add(0.6 * t.honest, { dip: -back }) : add(0.7 * t.honest, { to: holder, back });
    }
  }
  // Nobody has counted it since. Some people can't leave a thing like that alone.
  if (holder === pg.id && !n && me.aim !== 'company' && me.dipped <= 0 && pg.tin >= 40 && luck(pg, 'skim') < W.dipSkim * (1.3 - t.honest) * 2) add(0.8, { dip: 20 });
  if (holder === pg.id && !today(pg, (e) => e.k === 'light')) {
    const gone = pg.lid - pg.tin - Math.max(0, me.dipped);
    if (gone >= 10) add(1.4 * t.honest, { light: gone });
    else if (me.dipped >= 20 && luck(pg, 'cover') < 0.35 * t.nerve) add(0.8, { light: me.dipped });
  }
  if (me.aim === 'shepherd' && me.gave < T.fund && near.includes(me.pick)) {
    const give = T.now.filter((x) => me.cash - x >= (close ? T.due[due] : 25) && me.gave + x <= T.fund + 10).at(-1);
    if (give && !offeredTo(pg, me.pick)) add(1.1, { to: me.pick, offer: { give: ['now' + give], want: ['care', 'light', 'stay', 'tin'].filter((k) => valid(pg, pg.id, me.pick, ['now' + give], [k])).slice(0, 1) } });
  }
  const useful = { boots: sores(me).length ? 0.6 : 0.35, tape: 0.55, robe: 0.45, pictures: pg.day < 7 ? 0.6 : 0, razor: 0.05, padlock: me.packed && !me.locks ? 0.8 : 0.05, case: me.packed && !me.locks ? 0.7 : 0, camera: 0.3, coins: me.aim === 'outlaw' ? 0.5 : 0.1, cigars: 0.05 };
  const rich = me.cash - (T.due[due] || 0) - me.arrears + (due - pg.day) * 14;
  for (const item of pg.shelf) if (rich >= GOODS[item].price + 12 && !me.bag[item]) add(useful[item] + 0.1, { buy: item });
}
const offeredTo = (pg, to) => offered(pg, to);
// Getting somebody else to do it. It's safer, until they tell somebody who asked them.
function hire(pg, mind, w, deal, near) {
  const me = pg.me,
    next = pg.day + 1,
    pay = (n) => (me.cash >= n + 10 ? ['now' + n] : ['favour']);
  for (const m of pg.tonight.matches) {
    if ([m.w, m.l].includes(pg.id) || ['barn', 'loser'].includes(m.kind)) continue;
    if (me.aim === 'kingmaker' && m.title && m.l === me.pick && near.includes(m.l)) deal(m.l, pay(20), ['up'], 1.3);
    if (me.aim === 'kingmaker' && m.title && m.w === me.pick && near.includes(m.l)) deal(m.l, pay(10), ['stay'], 1.3);
    if ((w.V[next] || 0) < 0) for (const [a, b] of [[m.w, m.l], [m.l, m.w]]) if (topMen(pg, next).includes(b) && !topMen(pg, next).includes(a) && near.includes(a) && mind[a].friend > 0.3) deal(a, pay(20), ['hurt'], 0.8);
  }
}
function gossip(pg, mind, w, add, near) {
  const me = pg.me,
    t = temper(pg),
    next = pg.day + 1;
  if (me.favour?.kind === 'tell' && me.favour.day === pg.day && !today(pg, (e) => e.k === 'claim' && e.by === pg.id && e.c.k === 'means')) add(2.5, { to: me.favour.who, tell: { k: 'means', who: me.favour.about, v: me.favour.who } });
  for (const d of [pg.day, next]) {
    const top = topMen(pg, d);
    if (!BIG.includes(d) || top.length < 2 || top.includes(pg.id) || (w.V[d] || 0) >= 0) continue;
    // If one of them thinks that the other is going to hurt him, he might not go on.
    if (d === pg.day) for (const [a, b] of [top, top.slice().reverse()]) if (!told(pg, a, 'means', b) && luck(pg, 'poison|' + a) < 0.3 + 0.4 * t.nerve) add(W.poison, { to: a, tell: { k: 'means', who: b, v: a } });
  }
  const foe = foeOf(pg.tonight, pg.id);
  for (const id of near) {
    if (id === foe) continue;
    const his = foeOf(pg.tonight, id);
    if (his && his !== pg.id && mind[his].signed > 0.5 && BIG.includes(next) && topMen(pg, next).includes(id) && w.phase === 'stay' && !told(pg, id, 'means', his)) add(0.7 + 0.2 * mind[id].friend, { to: id, tell: { k: 'means', who: his, v: id } });
    if (mind[id].signed > 0.5 && w.phase === 'stay') continue;
    const about = Object.keys(mind).filter((x) => x !== id && stories(pg, x).some((s) => s.to === pg.id)).sort((a, b) => mind[b].signed - mind[a].signed)[0];
    if (about && !told(pg, id, 'night', about) && !stories(pg, about).some((s) => s.to === id)) {
      const s = stories(pg, about).findLast((x) => x.to === pg.id);
      add((0.2 + 0.5 * t.nosy + 0.5 * mind[about].signed) * W.tell - 0.3 * t.quiet, { to: id, tell: { k: 'night', who: about, v: s.v, from: pg.id } });
    }
    const bad = suspect(pg, mind, [id]);
    // Tomorrow they choose who drives them, and tonight they choose who has the shirt.
    if (bad && BIG.includes(next) && topMen(pg, next).includes(id) && !told(pg, id, 'signed', bad)) {
      if (w.phase === 'stay' && mind[bad].signed > 0.42) add(0.8 + mind[bad].signed - 0.4 * t.quiet, { to: id, tell: { k: 'signed', who: bad, v: true } });
      if ((w.V[next] || 0) < 0 && luck(pg, 'steer|' + id) < t.nerve) add(1, { to: id, tell: { k: 'signed', who: bad, v: true } });
    }
    if (bad && (mind[bad].signed > 0.6 || (w.phase !== 'stay' && mind[bad].signed > 0.35 && pg.fell.length)) && !told(pg, id, 'signed', bad)) add(0.55 + 0.35 * t.nosy - 0.3 * t.quiet, { to: id, tell: { k: 'signed', who: bad, v: true } });
  }
  if ((me.locks || alibi(pg, w)) && pg.day >= 3) for (const id of near) if (!pg.log.some((e) => e.k === 'claim' && e.by === pg.id && e.to === id && e.c.k === 'locks')) add(0.25 + 0.1 * mind[id].friend, { to: id, tell: { k: 'locks', who: pg.id, v: true } });
  if (pg.id === 'presidente' && pg.day >= 3) for (const id of near) if (!pg.log.some((e) => e.k === 'claim' && e.by === pg.id && e.to === id && e.c.k === 'signed')) add(0.55, { to: id, tell: { k: 'signed', who: pg.id, v: true } });
  // Getting ready to have a bad back.
  if (w.phase === 'wreck' && topMen(pg, me.night).includes(pg.id) && me.night - pg.day <= 2) for (const id of near) if (!told(pg, id, 'sore', pg.id)) add(0.55, { to: id, tell: { k: 'sore', who: pg.id, v: sores(me)[0] || 'back' } });
}
function rides(pg, mind, w, add, deal, near) {
  const next = pg.day + 1,
    me = pg.me;
  if (pg.day >= T.cars && pg.day < T.last) {
    const go = w.phase === 'go' && w.leave === pg.day,
      target = (w.V[next] || 0) < 0 ? topMen(pg, next).filter((x) => x !== pg.id) : [];
    for (const id of near) {
      const much = go && boot(pg, pg.id, id) >= fare(pg) ? 1.5 : target.includes(id) ? 1.4 : BIG.includes(next) && topMen(pg, next).includes(pg.id) ? 1 : 0.65;
      deal(id, ['ride'], ['ride'], much);
      if (much > 1.3) deal(id, ['ride', 'now10'], ['ride'], much);
    }
  }
  if (pg.day < T.last && SHOWS[pg.day].bank && Math.abs(banking(pg, mind, w)) > 1)
    for (const id of near) deal(id, ['care', 'favour', 'now10'].filter((k) => valid(pg, pg.id, id, [k], [banking(pg, mind, w) > 0 ? 'bank' : 'keep'])).slice(-1), [banking(pg, mind, w) > 0 ? 'bank' : 'keep'], 0.8);
  if ((w.V[next] || 0) < 0 && !topMen(pg, next).includes(pg.id)) for (const id of topMen(pg, next)) if (near.includes(id)) deal(id, ['favour'], ['shirt'], 1);
  if (me.aim === 'company' && me.clean < T.loyal) for (const id of near) deal(id, ['light', 'straight', 'favour'].filter((k) => valid(pg, pg.id, id, [k], ['tin'])).slice(0, 1), ['tin'], 0.9);
}
export function day(pg, mind, w, q) {
  const t = temper(pg);
  if (q.late) return { card: card(pg, mind, w) };
  const list = ideas(pg, mind, w).sort((a, b) => b[0] - a[0]);
  if (list.length && list[0][0] > 0.35 + 0.35 * t.quiet) return list[0][1];
  return { card: card(pg, mind, w) };
}

