import { GOODS, T, TAPES, SEATS, PARTS, LESSONS } from './table.js';
import { ask, change, note, secret, seatOf, shuffle, trust } from './state.js';
import { borrowable, lend } from './office.js';
import { apart } from './rows.js';
import { exposeCase, owes } from './receipts.js';

const lot = (S, xs, label) => shuffle(xs, S.seed + '|' + S.day + '|' + label);
export function* cupboard(S) {
  if (!T.shop.includes(S.day)) return;
  const tapeCount = S.log.filter(({ event: e }) => e.k === 'gear' && e.item === 'tape').length;
  const stock = Object.keys(GOODS).filter((k) => !T.always.includes(k) && (k !== 'tape' || tapeCount < T.tapes));
  const shelf = [...lot(S, stock, 'shelf').slice(0, T.shelf), ...T.always];
  const requests = new Map();
  for (const p of S.seats) {
    const state = () => {
      const blocked = Object.fromEntries(shelf.map((k) => [
        k, p.bag[k] ? 'owned' : Object.keys(p.bag).length >= T.bag ? 'full' : p.cash < GOODS[k].price ? 'cash' : null
      ]));
      return { shelf, blocked, loan: borrowable(S, p, Object.values(blocked).includes('cash')) };
    };
    let stock = state();
    let a = yield ask(S, p.id, 'cupboard', stock);
    while (a?.borrow && stock.loan) {
      lend(S, p);
      stock = state();
      a = yield ask(S, p.id, 'cupboard', stock);
    }
    const { blocked } = stock;
    const forThem = giftable(S, p.id, a?.to, a?.item) && blocked[a.item] !== 'cash';
    if (a?.to && !forThem) continue;
    if (!shelf.includes(a?.item) || (blocked[a.item] && !forThem) || (a.item === 'tape' && !TAPES.includes(a.tape))) continue;
    requests.set(p.id, a);
    secret(S, 'wanted', { who: p.id, item: a.item });
  }
  const bought = new Set();
  for (const item of shelf) {
    const g = GOODS[item];
    const bidders = lot(S, SEATS.filter((id) => requests.get(id)?.item === item), 'shelf|' + item)
      .sort((a, b) => seatOf(S, b).office - seatOf(S, a).office);
    const winners = T.always.includes(item) ? bidders : bidders.slice(0, 1);
    for (const id of winners) {
      const p = seatOf(S, id);
      const { tape, to: receiver } = requests.get(id);
      if (receiver && !giftable(S, id, receiver, item)) continue;
      const to = receiver ? seatOf(S, receiver) : p;
      change(S, p, 'cash', -g.price, item);
      if (item === 'cigars') change(S, p, 'office', T.giftOffice, item);
      else to.bag[item] = item === 'tape' ? tape : g.uses || 1;
      if (['tape', 'robe'].includes(item)) change(S, to, 'over', 1, item);
      if (to !== p) {
        if (p.pick === to.id) p.gave += g.price;
        trust(to, id, T.gift);
        note(S, [id, to.id], 'gift', { by: id, who: to.id, item });
        secret(S, 'gift', { by: id, who: to.id, item });
      }
      if (g.public) note(S, 'all', 'gear', { who: to.id, item, ...(item === 'tape' ? { tape } : {}) });
      if (g.anonymous) note(S, 'all', 'shelfGone', { item });
      secret(S, 'purchase', { who: id, item, ...(item === 'tape' ? { tape } : {}) });
      bought.add(id);
    }
  }
  for (const [id, a] of requests)
    yield ask(S, id, 'purchase', { item: a.item, bought: bought.has(id), ...(a.to ? { to: a.to } : {}) });
}

// Nobody buys for themselves this way, for somebody who won't speak to them, or for somebody with no room for it.
export const giftable = (S, id, to, item) => {
  if (!to || to === id || !T.gifts.includes(item) || apart(S, id, to)) return false;
  const bag = S.seats.find((x) => x.id === to)?.bag;
  return !!bag && !bag[item] && Object.keys(bag).length < T.bag;
};
// What each reason for coming can use from the shelf.
export function helps(p, item) {
  const wants = {
    climber: ['robe', 'tape'],
    draw: ['robe', 'tape'],
    kingmaker: ['robe', 'tape'],
    shepherd: T.gifts,
    outlaw: p.robs < T.outlaw ? ['coins'] : [],
    company: p.office < T.loyal ? ['cigars'] : [],
    receipt: ['camera'],
    lastrun: p.great ? [] : ['boots']
  };
  return wants[p.aim].includes(item);
}
export function use(p, item) {
  if (!p.bag[item]) return false;
  if (p.bag[item] > 1) p.bag[item]--;
  else delete p.bag[item];
  return true;
}

export function caseContents(S, p, place, viewers) {
  if (p.bag.padlock) {
    if (place === 'room') return null;
    use(p, 'padlock');
    note(S, 'all', 'gearLost', { who: p.id, item: 'padlock' });
  }
  const decoy = use(p, 'case');
  const packed = !decoy && !!p.packed;
  secret(S, 'caseOpened', { who: p.id, place, packed, decoy, actual: !!p.packed });
  if (decoy) note(S, [p.id], 'decoyUsed', { place });
  if (place !== 'office') exposeCase(S, p.id, packed, viewers);
  return packed;
}

export function* photos(S, cards) {
  for (const p of S.seats) {
    const who = cards[p.id]?.camera;
    if (!who || !use(p, 'camera')) continue;
    const cause = S.secret.find((e) => e.day === S.day && e.k === 'cause' && e.culprit === who &&
      S.log.some(({ event: x }) => x.k === 'trouble' && x.key === e.key && x.job !== 'rib'));
    const problem = cause && S.log.find(({ event: e }) => e.k === 'trouble' && e.key === cause.key).event;
    const job = problem?.job || (S.tonight.tin === who ? 'tin' : S.tonight.ref === who ? 'shirt' : S.tonight.keys === who ? 'truck' : 'ring');
    const picture = { who, job, ...(problem ? { key: cause.key } : {}) };
    if (problem) owes(S, p.id, who, 'photo', false, { ...picture, day: S.day });
    note(S, [p.id], 'photo', picture);
    secret(S, 'picture', { by: p.id, ...picture });
    yield ask(S, p.id, 'picture', { picture });
  }
}

export const lessons = (pg) => T.lessons.includes(pg.day) ? Object.keys(LESSONS).filter((k) => !pg.me.learned.includes(k)) : [];
export const alley = (pg) => pg.me.id === 'presidente' || pg.me.patched || pg.me.cash < T.alley
  ? [] : PARTS.filter((k) => !pg.me.body[k] && (pg.me.treatment[k] || 0) < T.lastTreatment);

export function* morningChoice(S, id, action) {
  const p = seatOf(S, id);
  if (action === 'mattress') {
    const choices = lessons({ day: S.day, me: p });
    if (!choices.length) return;
    const k = yield ask(S, id, 'mattress', { choices });
    if (!choices.includes(k) || p.cash < LESSONS[k]) return;
    p.learned.push(k);
    change(S, p, 'cash', -LESSONS[k], k);
    note(S, 'all', 'learned', { who: id, move: k });
  } else if (action === 'alley') {
    const choices = alley({ me: p });
    if (!choices.length) return;
    const k = yield ask(S, id, 'alley', { choices });
    if (!choices.includes(k)) return;
    change(S, p, 'cash', -T.alley, 'alley');
    p.treatment[k] = (p.treatment[k] || 0) + 1;
    p.body[k] = 1;
    p.patched = k;
    note(S, [id], 'alley', { who: id, part: k });
  }
}

export function finishTreatment(S) {
  for (const p of S.seats) {
    if (!p.patched) continue;
    const mate = S.tonight.cars[p.id] || S.nights.at(-1)?.cars[p.id];
    if (mate) {
      note(S, [mate], 'alley', { who: p.id });
      trust(seatOf(S, mate), p.id, T.trust.alley);
    }
    p.body[p.patched] = 0;
    p.patched = null;
  }
}
