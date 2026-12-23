import { T } from '../rules/table.js';
import { later, hurts, matchOf, foeOf } from '../rules/state.js';
import { promises } from '../rules/deals.js';
import { W } from './temper.js';
import { roll, chooseVote } from './worth.js';

export function card(pg, t) {
  const p = pg.me,
    id = p.id,
    board = pg.tonight;
  const die = (k) => roll(pg, 'card|' + k),
    terms = promises(pg, id);
  const keeps = die('keep') < t.honest;
  if (board.tin === id)
    return { take: p.aim !== 'company' && die('tin') < t.skim + (p.cash < T.due[pg.day] ? W.hungry : 0) ? T.take[1] : 0 };
  if (board.ref === id) {
    const lean = {};
    for (const { w, l } of board.matches) {
      const deal = terms.find((x) => ['bend', 'straight'].includes(x.k) && [w, l].includes(x.to));
      lean[w] = deal && keeps ? (deal.k === 'bend' ? deal.to : null) : die('bend|' + w) < W.bend ? l : null;
    }
    return lean;
  }
  const m = matchOf(board, id),
    foe = foeOf(board, id);
  if (!m) return {};
  const trust = p.trust[foe],
    win = m.w === id;
  const need =
    p.aim === 'outlaw' && p.robs < T.outlaw && !win
      ? W.outlaw
      : p.aim === 'climber' && m.title
        ? W.title
        : p.aim === 'draw'
          ? W.draw
          : p.pick !== foe
            ? 0
            : p.aim === 'receipt'
              ? W.receipt
              : p.aim === 'kingmaker'
                ? W.king
                : 0;
  const big =
    p.body.back && die('big') < W.big + W.brave * trust + (p.aim === 'lastrun' ? W.last : 0) - (p.body.neck ? 0 : W.neck);
  const promised = (k) => keeps && terms.some((x) => x.k === k);
  const care = promised('care') || die('care') < t.care + W.protect * trust;
  const hurt = trust < W.angry && die('grudge') < t.grudge;
  const told = pg.log.some(
    (e) => e.day === pg.day && e.k === 'claim' && e.c.k === 'plan' && e.c.who === foe && e.c.v === 'up'
  );
  const hold =
    p.body.hands && !promised('light') && die('hold') < t.tight + need * W.force - W.nice * trust + (told ? W.bait : 0);
  const up = p.body.knee && (!promised('stay') || need >= W.need) && die('up') < t.nerve + need;
  return {
    neck: big ? 'big' : 'small',
    treat: hurt ? 'hurt' : care ? 'care' : 'liberty',
    finish: win ? (hold ? 'hold' : 'light') : up ? 'up' : 'stay'
  };
}
export function bedtime(q, t, read) {
  const pg = q.page,
    p = pg.me,
    die = (k) => roll(pg, 'night|' + k),
    terms = promises(pg, p.id);
  const bed = 'half' in q.prices ? 'half' : 'bed',
    price = q.prices[bed];
  const spare = p.cash - (later(pg.day)[0] || 0) * W.reserve;
  const want = price === 0 || (price != null && (hurts(p) >= W.desperate || (hurts(p) >= W.hurtBed && spare >= price)));
  const receipts = pg.receipts.filter((r) => r.by === p.id && r.open);
  const pin = receipts.findIndex(
    (r) =>
      !terms.some((x) => x.k === 'quiet' && x.to === r.on) &&
      die('pin|' + r.on) < (r.why === 'case' ? t.honest : t.grudge) * W.pin
  );
  return {
    bed: want ? bed : 'car',
    look: die('look') < t.nosy,
    pack: !!q.pack && (!!p.packed || die('pack') < t.itch * W.itchPack + (p.arrears ? W.behind : 0)),
    pin: pin < 0 ? null : pin,
    vote: chooseVote(pg, q.names, terms, die('keep') < t.honest, read) ?? false
  };
}
export function call(q, t) {
  const p = q.page.me;
  const chance = q.clear
    ? Math.min(W.cap, t.itch * (q.good ? W.ring : W.impatient + W.later * q.page.day) * (1 - W.nice * p.trust[q.mate]))
    : 0;
  const margin = roll(q.page, 'ring') - chance;
  return { ring: margin < 0, margin };
}
