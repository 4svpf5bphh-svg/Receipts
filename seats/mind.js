import { T } from '../rules/table.js';
import { later, hurts, matchOf, foeOf } from '../rules/state.js';
import { promises } from '../rules/deals.js';
import { haul } from '../rules/cars.js';
import { W, TEMPER } from './temper.js';
import { lastName, tagHand } from './season.js';
import { roll, chooseVote, witnessed, suspicion, wearing } from './worth.js';

export function card(pg, t) {
  const p = pg.me,
    id = p.id,
    board = pg.tonight;
  const die = (k) => roll(pg, 'card|' + k),
    terms = promises(pg, id);
  const keeps = die('keep') < t.honest;
  const duties = {};
  if (board.tin === id)
    duties.take = p.aim !== 'company' && die('tin') < t.skim + (p.cash < T.due[pg.day] ? W.hungry : 0) ? T.take[1] : 0;
  if (board.ref === id) {
    for (const { w, l, kind } of board.matches) {
      if (kind === 'cage') continue;
      const deal = terms.find((x) => ['bend', 'straight'].includes(x.k) && [w, l].includes(x.to));
      duties[w] = deal && keeps ? (deal.k === 'bend' ? deal.to : null) : die('bend|' + w) < W.bend ? l : null;
    }
  }
  const m = matchOf(board, id),
    foe = foeOf(board, id);
  if (!m) return duties;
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
  const learned = p.body.back && die('learned') < W.learned * (1 + trust * W.brave) ? p.learned[0] : null;
  const big = p.body.back && die('big') < W.big + W.brave * trust + (p.aim === 'lastrun' ? W.last : 0) - (p.body.neck ? 0 : W.neck);
  const promised = (k) => keeps && terms.some((x) => x.k === k);
  const care = promised('care') || die('care') < t.care + W.caution + W.protect * trust;
  const hurt = trust < W.angry && die('grudge') < t.grudge;
  const told = pg.log.some((e) => e.day === pg.day && e.k === 'claim' && e.c.k === 'plan' && e.c.who === foe && e.c.v === 'up');
  const hold = p.body.hands && !promised('light') && die('hold') < t.tight + need * W.force - W.nice * trust + (told ? W.bait : 0);
  const orderedUp = pg.log.some((e) => e.day === pg.day && e.k === 'officeUp');
  const up = p.body.knee && (orderedUp || (!promised('stay') || need >= W.need) && die('up') < t.nerve + need);
  const receipt = pg.receipts.some((r) => r.by === id && r.on === foe && r.open);
  const colour = !!p.bag.razor && !!p.body.neck &&
    die('colour') < W.razor + (receipt && wearing(pg, foe, 'robe') ? W.robeGrudge : 0);
  return {
    ...duties,
    ...(p.bag.razor && p.body.neck ? { colour } : {}),
    neck: learned || (big ? 'big' : 'small'),
    treat: m.kind === 'collar' ? (receipt || hurt ? 'hurt' : 'pull') : hurt ? 'hurt' : care ? 'care' : 'liberty',
    ...(m.kind === 'tag' ? { tag: tagHand(pg, t, keeps) } : {}),
    finish: m.kind === 'loser' ? lastName(pg, keeps)
      : m.kind === 'barn' ? (promised('name') || die('barn') >= W.barnSelf ? 'other' : 'self')
      : win ? (hold ? 'hold' : 'light') : up ? 'up' : 'stay'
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
  const officeLook = 'half' in q.prices ? pg.log.some((e) => e.k === 'officeLook' && e.day === pg.day) : false;
  const receipts = pg.receipts.filter((r) => r.by === p.id && r.open);
  const pin = receipts.findIndex(
    (r) =>
      !terms.some((x) => x.k === 'quiet' && x.to === r.on) && die('pin|' + r.on) < (r.why === 'case' ? t.honest : t.grudge) * W.pin
  );
  const candidates = pg.seats.filter((x) => x.id !== p.id && !x.caught);
  const target =
    candidates.find((x) => witnessed(pg, x.id)) || candidates.sort((a, b) => suspicion(pg, b.id) - suspicion(pg, a.id))[0];
  const frame = ['silk', 'vic'].includes(p.id) && die('frame') < W.frame;
  const office = frame
    ? candidates.sort((a, b) => b.word - a.word)[0]?.id
    : target && die('office') < t.honest * W.name * (witnessed(pg, target.id) ? 1 : suspicion(pg, target.id) >= W.danger ? W.cargo : 0)
      ? target.id
      : null;
  const out = 'out' in q.prices && hurts(p) < W.hurtBed && spare >= q.prices.out && die('out') < (p.packed ? W.out * W.outPacked : W.out);
  const letter = pg.log.some((e) => e.k === 'letter' && e.who === p.id && e.day === pg.day);
  return {
    office: q.office && (!p.packed || die('reluctant') < W.reluctant) ? office : null,
    bed: officeLook ? 'half' : want ? bed : out ? 'out' : 'car',
    look: officeLook || die('look') < t.nosy,
    pack:
      !!q.pack &&
      (!!p.packed ||
        die('pack') <
          (pg.day <= T.phone ? t.early : 0) +
            t.itch * (W.itchPack + (haul(pg, p.id).cargo.length ? W.cargo : 0)) +
            (p.arrears ? W.behind : 0) +
            (letter ? W.letter * t.honest : 0)),
    pin: pin < 0 ? null : pin,
    vote: chooseVote(pg, q.names, terms, die('keep') < t.honest, read) ?? false
  };
}
export function call(q, t) {
  const p = q.page.me;
  const chance =
    q.can && q.clear
      ? Math.min(W.cap, t.itch * (q.good ? W.ring : W.impatient + W.later * q.page.day) * (1 - W.nice * p.trust[q.mate]))
      : 0;
  const margin = roll(q.page, 'ring') - chance;
  if (margin < 0) return { ring: true, margin };
  const loyal = p.aim === 'company';
  if (q.bank && !p.packed && q.page.tin >= W.enough && roll(q.page, 'bank') < (loyal ? W.loyalBank : t.honest * W.bank)) return 'bank';
  if (q.sit && roll(q.page, 'sit') < W.watch * TEMPER[q.mate].itch - W.friendlyWatch * p.trust[q.mate] + (loyal ? W.guard : 0))
    return 'sit';
  return { ring: false, margin };
}
