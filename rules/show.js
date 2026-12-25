// Tonight. The man in the door, who isn't here, the matches, and what's left when everybody has been paid.
import { SHOWS, T } from './table.js';
import { change, fell, here, missing, note, seatOf, secret, sores, throwFor, topOf, trouble } from './state.js';
import { fight, tags } from './match.js';
import { owe } from './week.js';
import { door, put, spend } from './tin.js';
import { use } from './cupboard.js';
import { shelf } from './shop.js';

export function morningCard(S) {
  S.tonight = { ...S.next, cars: {}, ...(S.astray ? { stolen: true } : {}) };
  S.shelf = shelf(S);
}
// Trouble with the ring costs money out of the tin. If it isn't there, there's no ring for the main event.
export function theRing(S) {
  if (!S.astray) return;
  const by = S.astray.by,
    meant = S.secret.findLast((e) => e.k === 'truck')?.meant && by !== S.gone;
  S.astray = null;
  S.tonight.noRing = !spend(S, T.ring, 'ring');
  trouble(S, 'truck', [by], meant ? by : null, { paid: !S.tonight.noRing, n: T.ring, ...(by === S.gone ? { stolen: true } : {}) });
}
function fall(S, why, who, extra = {}) {
  // Leaving for the National already took this poster down.
  if (fell(S, S.day)) return;
  S.fell.push({ day: S.day, why, who, ...extra });
  const x = topOf(S, S.day);
  if (x) x.state = 'fell';
  note(S, 'all', 'fell', { night: S.day, n: S.fell.length, why, who, a: x?.a, b: x?.b, ...extra });
}
export function runShow(S, cards) {
  const t = S.tonight,
    show = SHOWS[S.day];
  // A lorry, a milk float, or a man who was going that way anyway.
  for (const id of here(S)) {
    if (seatOf(S, id).late !== S.day || throwFor(S, 'madeit|' + id) >= T.madeIt) continue;
    seatOf(S, id).late = 0;
    note(S, 'all', 'madeIt', { who: id });
  }
  door(S, cards);
  // Nobody can tell a back that has really gone from one that hasn't.
  const wrestling = (id) => t.matches.some((m) => [m.w, m.l].includes(id));
  // Not in the first week, because that's when everybody gets to owe somebody.
  const seized = S.cast.filter((id) => S.day > T.week && wrestling(id) && throwFor(S, 'seize|' + id) < T.seize * sores(seatOf(S, id)).length);
  const why = (id) => missing(S, id) || (seatOf(S, id).door === S.day ? 'door' : null) || (cards[id]?.go === false || seized.includes(id) ? 'off' : null);
  const away = Object.fromEntries(S.cast.map((id) => [id, why(id)]).filter(([, x]) => x));
  t.away = away;
  for (const [id, x] of Object.entries(away)) if (x === 'off') {
    note(S, 'all', 'off', { who: id });
    secret(S, 'off', { who: id, meant: cards[id]?.go === false });
    if (seized.includes(id) && cards[id]?.go !== false) note(S, [id], 'seized', { part: sores(seatOf(S, id))[0] });
  }
  // If whoever had the shirt can't be here, somebody else puts it on, and counts what they see.
  let shirt = cards[t.ref] || {};
  if (!t.ref || away[t.ref]) {
    const old = t.ref;
    t.ref = [t.keys, t.tin, ...S.cast].find((id) => id && !away[id] && id !== S.gone && !wrestling(id)) || null;
    shirt = {};
    note(S, 'all', 'newShirt', { was: old, now: t.ref });
  }
  const results = [];
  let gate = 0;
  for (const m of t.matches) {
    const out = [m.w, m.l].filter((id) => away[id]);
    const top = m.top && show.big;
    if (out.length || (top && t.noRing)) {
      if (top) fall(S, out.length ? away[out[0]] : 'ring', out.length ? out : [t.keys]);
      results.push({ ...m, off: true, why: out.length ? away[out[0]] : 'ring', who: out });
      continue;
    }
    const r = fight(S, m, Object.fromEntries([m.w, m.l].map((id) => [id, cards[id]])), shirt);
    results.push(r);
    if (top && r.stopped) fall(S, r.carried ? 'hurt' : 'stopped', r.carried || [t.ref], { hurt: Object.keys(r.falls).filter((id) => r.falls[id].how === 'wrong') });
    gate += T.gate * (seatOf(S, m.w).over + seatOf(S, m.l).over);
    gate += Object.values(r.falls).filter((f) => f.how === 'big').length * T.bigMove - (r.hold ? T.dull : 0);
  }
  const last = results.find((r) => r.kind === 'loser' && r.off);
  if (last?.who.length === 1) {
    S.loser = last.who[0];
    note(S, 'all', 'forfeit', { who: S.loser, to: [last.w, last.l].find((id) => id !== S.loser) });
  }
  // Somebody left standing in the ring on their own on tag night has no partner.
  if (show.tag && t.matches.filter((m) => m.kind === 'tag').every((m) => !results.find((r) => r.w === m.w).off)) tags(S, cards);
  photographs(S, cards, away);
  if (S.day <= T.week) for (const r of results) if (!r.off && r.win) owe(S, r);
  const top = results.find((r) => r.top && show.big);
  const fallen = !!top && (top.off || top.stopped);
  if (top && !fallen) gate += T.bigGate;
  settle(S, results, gate, away, fallen);
}
// One picture. It's the only thing in the season that can show that somebody meant it.
function photographs(S, cards, away) {
  for (const id of here(S)) {
    const who = cards[id]?.camera;
    if (!who || away[id] || !use(seatOf(S, id), 'camera')) continue;
    const e = S.secret.findLast((x) => x.k === 'cause' && x.day === S.day && x.culprit === who && ['ring', 'tag', 'shirt', 'count'].includes(x.job));
    note(S, [id], 'picture', { who, ...(e ? { key: e.key, job: e.job } : {}) });
  }
}
function settle(S, results, gate, away, fallen) {
  const t = S.tonight,
    show = SHOWS[S.day],
    before = S.lid;
  let poor = false;
  const net = gate - show.hall;
  if (net >= 0) {
    put(S, net);
    if (net && throwFor(S, 'miscount') < T.miscount) {
      const n = Math.min(S.tin, T.miscounts[Math.floor(throwFor(S, 'miscounted') * T.miscounts.length)]);
      S.tin -= n;
      secret(S, 'miscount', { who: S.has.tin, n });
    }
  } else poor = !spend(S, -net, 'hall');
  if (fallen) poor = !spend(S, T.refund, 'refund') || poor;
  const job = (id) => [t.tin, t.keys, t.ref].includes(id) || t.matches.some((m) => [m.w, m.l].includes(id));
  const pay = {};
  for (const id of here(S)) {
    const p = seatOf(S, id);
    if (away[id] || !job(id)) continue;
    const r = results.find((x) => [x.w, x.l].includes(id));
    let n = T.pay + T.payOver * p.over + (r?.win === id ? T.payWin : 0);
    if (r?.top && show.big) n = r.off || r.stopped ? n / 2 : n * T.topPay;
    else if (r?.off) n /= 2;
    if (show.christmas) n *= T.holiday;
    if (poor) n /= 2;
    pay[id] = Math.round(n);
    change(S, p, 'cash', pay[id], 'pay');
    if (p.bag.pictures && r && !r.off) {
      change(S, p, 'cash', T.photo * p.over, 'pictures');
      use(p, 'pictures');
    }
  }
  S.nights.push({ day: S.day, tin: t.tin, keys: t.keys, ref: t.ref, matches: t.matches.map((m) => ({ ...m })), results, away, poor, fallen, before, lid: S.lid, bank: S.bank, belt: S.belt, cars: {} });
  // The envelope comes before the owner shares anything out, even on the last night.
  for (const p of S.seats) if (p.id !== S.gone) note(S, [p.id], 'pay', { n: pay[p.id] || 0, poor, pocket: p.cash });
  if (S.fell.length >= T.fold) S.end = 'folded';
}
