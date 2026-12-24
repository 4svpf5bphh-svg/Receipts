import { T } from './table.js';
import { sealed, seatOf, throwFor, tick, change, trust, note, secret, matchOf } from './state.js';
import { incident } from './incidents.js';
import { open, owes } from './receipts.js';
import { barn, collar, colour, colourResult } from './specials.js';
import { use } from './cupboard.js';
import { verdict, ringTerms, sides, settle } from './deals.js';

export function options(pg) {
  const p = pg.me,
    t = pg.tonight;
  const extra = p.bag.camera ? { camera: [null, ...pg.seats.filter((x) => x.id !== p.id).map((x) => x.id)] } : {};
  const duties = t.tin === p.id ? { take: T.take } : {};
  if (t.ref === p.id)
    for (const m of t.matches) if (m.kind !== 'cage') duties[m.w] = [null, m.w, m.l];
  const m = matchOf(t, p.id);
  if (!m) return { ...duties, ...extra };
  const finish = sealed(m) ? ['self', 'other'] : m.w === p.id
    ? (p.body.hands ? ['light', 'hold'] : ['light']) : p.body.knee ? ['stay', 'up'] : ['stay'];
  const fall = m.kind === 'collar' ? { treat: ['pull', 'hurt'] } : {
    neck: p.body.back ? ['small', 'big', ...p.learned] : ['small'],
    treat: ['care', 'liberty', 'hurt']
  };
  return { ...duties, ...fall, finish, ...(m.kind === 'tag' ? { tag: ['take', 'let'] } : {}), ...(p.bag.razor && p.body.neck ? { colour: [false, true] } : {}), ...extra };
}
function catchFall(S, p, q, move, treat, r) {
  const big = move !== 'small';
  const learned = ['top', 'lift'].includes(move);
  const risk = !q.body.shoulder ? T.shoulder : big ? T.wrong : 0;
  if (learned) tick(S, q, 'shoulder');
  if (treat === 'care' && throwFor(S, 'catch|' + p.id) >= risk) {
    if (big) {
      if (!learned) tick(S, q, 'shoulder');
      change(S, p, 'over', move === 'top' ? T.topOver : 1, move);
      if (move === 'lift') change(S, q, 'over', 1, 'lift');
    }
    trust(p, q.id, big ? T.trust.big : T.trust.small);
    r.points += learned ? T[move] : big ? T.big : T.small;
    return big ? 'big' : 'small';
  }
  incident(S, 'drop', [q.id], treat === 'care' ? null : q.id, { victim: p.id });
  tick(S, p, 'neck');
  const boots = use(p, 'boots');
  if (big && boots) (r.boots ??= []).push(p.id);
  if (move === 'top') p.out = S.day + 1;
  if (big) change(S, p, 'over', -T.fell, 'fell');
  if (move === 'lift') tick(S, q, 'back');
  if (big && !boots) tick(S, p, 'back');
  if (treat === 'hurt') {
    const receipt = open(S, q.id, p.id)[0];
    if (receipt) receipt.open = false;
    else owes(S, p.id, q.id, 'hurt');
    trust(p, q.id, T.trust.hurt);
    return big ? 'bigHurt' : 'hurt';
  }
  change(S, q, 'over', 1, 'danger');
  trust(p, q.id, big ? T.trust.wrong : T.trust.dropped);
  return big ? 'wrong' : 'dropped';
}
export function fight(S, m, cards, lean = null, protectedByOffice = false) {
  const w = seatOf(S, m.w),
    l = seatOf(S, m.l);
  if (m.kind === 'cage') lean = null;
  const up = cards[l.id].finish === 'up';
  const coins = up && cards[w.id].finish === 'hold' && !lean && use(l, 'coins');
  const hold = cards[w.id].finish === 'hold' && !coins;
  const robbed = up && (lean ? lean === l.id : !hold);
  const win = robbed ? l : w,
    lose = robbed ? w : l;
  const r = { ...m, win: win.id, lean, hold, robbed, necks: {}, points: m.title ? T.title : 0 };
  colour(S, r, w, l, cards);
  const deal = S.deals.find((d) => !d.row && d.day === S.day && [d.a, d.b].includes(w.id) && [d.a, d.b].includes(l.id));
  for (const [p, q] of [[w, l], [l, w]]) {
    if (m.kind === 'collar') {
      collar(S, p, q, cards[q.id].treat);
      r.necks[p.id] = 'collar';
    } else {
      if (m.kind === 'cage') tick(S, p, 'knee');
      r.necks[p.id] = catchFall(S, p, q, cards[p.id].neck || 'small', cards[q.id].treat, r);
    }
  }
  if (T.specials.includes(m.kind)) r.points += T.specialGate;
  const learned = [w, l].filter((p) => ['top', 'lift'].includes(cards[p.id].neck));
  if (learned.length && m.kind !== 'collar') r.moves = Object.fromEntries(learned.map((p) => [p.id, cards[p.id].neck]));
  if (sealed(m)) {
    r.lean = null;
    barn(S, r, w, l, cards, lean);
  } else ordinaryFinish(S, { m, r, w, l, win, lose, hold, up, lean, robbed, deal, protectedByOffice });
  colourResult(S, r, w, l);
  for (const p of [w, l]) {
    const safe = !m.kind && ['small', 'dropped', 'hurt'].includes(r.necks[p.id]) && !r.colour?.includes(p.id);
    p.dull = safe ? p.dull + 1 : 0;
    if (p.dull < T.quiet) continue;
    change(S, p, 'over', -1, 'quiet');
    p.dull = 0;
  }
  for (const d of S.deals)
    if (!d.row && d.day === S.day)
      for (const [a, b, terms] of sides(d)) {
        for (const k of terms) {
          if (!ringTerms.includes(k) || ![m.w, m.l].includes(['bend', 'straight'].includes(k) ? b : a)) continue;
          const fate = m.kind === 'collar' || ((m.kind === 'cage' || (sealed(m) && !r.fight)) && ['straight', 'bend'].includes(k))
            ? 'lapsed' : k === 'name' ? (cards[a]?.finish === 'other' ? 'kept' : 'broken') : verdict(k, r, b);
          settle(S, d, a, b, k, fate);
          if (k === 'care' && ['dropped', 'hurt'].includes(r.necks[b])) change(S, seatOf(S, a), 'word', -1, 'dropped');
        }
      }
  if (
    deal &&
    (!sealed(m) || (r.win && !r.fight && !r.coin)) &&
    !r.robbed &&
    !r.hold &&
    !r.lean &&
    Object.values(r.necks).every((x) => ['small', 'big'].includes(x)) &&
    sides(deal).every(([a, , terms]) => terms.some((k) => ringTerms.includes(k)) && terms.every((k) => deal.fate[a + k] === 'kept'))
  ) {
    r.bonus = true;
    r.points += T.bonus;
    for (const [p, q] of [[w, l], [l, w]]) {
      change(S, p, 'word', 1, 'deal');
      trust(p, q.id, T.trust.kept);
    }
  }
  note(S, 'all', 'match', r);
  secret(S, 'cards', { w: m.w, l: m.l, up, hold, ...(coins ? { coins } : {}), necks: r.necks, first: cards[m.w], second: cards[m.l] });
  return r;
}

function ordinaryFinish(S, { m, r, w, l, win, lose, hold, up, lean, robbed, deal, protectedByOffice }) {
  if (hold) {
    tick(S, w, 'hands');
    l.held = true;
  }
  if (lean === w.id) l.held = true;
  if (up) tick(S, l, 'knee');
  if (robbed) {
    l.robs++;
    if (!protectedByOffice) change(S, l, 'office', -T.robbedOffice, 'robbed');
    if (w.alignment !== 'good') change(S, w, 'over', -1, 'robbed');
    if (deal) change(S, l, 'word', -T.robbedWord, 'robbed');
    trust(w, l.id, deal ? T.trust.betrayed : T.trust.robbed);
  } else change(S, l, 'office', 1, 'booked');
  r.points += robbed ? T.robbed : hold ? 0 : T.finish;
  if (lean) {
    r.points -= T.bent;
  }
  if (robbed && win.alignment === 'bad') change(S, win, 'over', T.badOver, 'robbed');
  else if (!lean && !hold) change(S, win, 'over', 1, 'win');
  win.lost = 0;
  if (++lose.lost >= T.losses) {
    if (!robbed || lose.alignment !== 'good') change(S, lose, 'over', -1, 'twice');
    lose.lost = 0;
  }
  if (m.title) S.belt = win.id;
  if (S.day >= T.great && !robbed && Object.values(r.necks).every((x) => x === 'big')) w.great = l.great = true;

}
