import { T } from './table.js';
import { seatOf, throwFor, tick, change, trust, note, secret, matchOf } from './state.js';
import { incident } from './incidents.js';
import { open, owes } from './receipts.js';
import { use } from './cupboard.js';
import { verdict, ringTerms, sides, settle } from './deals.js';

export function options(pg) {
  const p = pg.me,
    t = pg.tonight;
  const extra = p.bag.camera ? { camera: [null, ...pg.seats.filter((x) => x.id !== p.id).map((x) => x.id)] } : {};
  if (t.tin === p.id) return { take: T.take, ...extra };
  if (t.ref === p.id) return { ...Object.fromEntries(t.matches.map((m) => [m.w, [null, m.w, m.l]])), ...extra };
  const m = matchOf(t, p.id);
  if (!m) return extra;
  return {
    neck: p.body.back ? ['small', 'big', ...p.learned] : ['small'],
    treat: ['care', 'liberty', 'hurt'],
    finish: m.w === p.id ? (p.body.hands ? ['light', 'hold'] : ['light']) : p.body.knee ? ['stay', 'up'] : ['stay'],
    ...extra
  };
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
  if (move === 'top') p.out = S.day + 1;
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
export function fight(S, m, cards, lean = null) {
  const w = seatOf(S, m.w),
    l = seatOf(S, m.l);
  const hold = cards[w.id].finish === 'hold',
    up = cards[l.id].finish === 'up';
  const robbed = up && (lean ? lean === l.id : !hold);
  const win = robbed ? l : w,
    lose = robbed ? w : l;
  const r = { ...m, win: win.id, lean, hold, robbed, necks: {}, points: m.title ? T.title : 0 };
  const deal = S.deals.find((d) => d.day === S.day && [d.a, d.b].includes(w.id) && [d.a, d.b].includes(l.id));
  for (const [p, q] of [
    [w, l],
    [l, w]
  ])
    r.necks[p.id] = catchFall(S, p, q, cards[p.id].neck || 'small', cards[q.id].treat, r);
  const learned = [w, l].filter((p) => ['top', 'lift'].includes(cards[p.id].neck));
  if (learned.length) r.moves = Object.fromEntries(learned.map((p) => [p.id, cards[p.id].neck]));
  if (hold) {
    tick(S, w, 'hands');
    l.held = true;
  }
  if (lean === w.id) l.held = true;
  if (up) tick(S, l, 'knee');
  if (robbed) {
    l.robs++;
    change(S, l, 'office', -T.robbedOffice, 'robbed');
    change(S, w, 'over', -1, 'robbed');
    if (deal) change(S, l, 'word', -T.robbedWord, 'robbed');
    trust(w, l.id, deal ? T.trust.betrayed : T.trust.robbed);
  } else change(S, l, 'office', 1, 'booked');
  r.points += robbed ? T.robbed : hold ? 0 : T.finish;
  if (lean) {
    r.points -= T.bent;
  } else if (!hold) change(S, win, 'over', 1, 'win');
  win.lost = 0;
  if (++lose.lost >= T.losses) {
    change(S, lose, 'over', -1, 'twice');
    lose.lost = 0;
  }
  if (m.title) S.belt = win.id;
  if (S.day >= T.great && !robbed && Object.values(r.necks).every((x) => x === 'big')) w.great = l.great = true;

  for (const d of S.deals)
    if (d.day === S.day)
      for (const [a, b, terms] of sides(d)) {
        for (const k of terms) {
          if (!ringTerms.includes(k) || ![m.w, m.l].includes(['bend', 'straight'].includes(k) ? b : a)) continue;
          settle(S, d, a, b, k, verdict(k, r, b));
          if (k === 'care' && ['dropped', 'hurt'].includes(r.necks[b])) change(S, seatOf(S, a), 'word', -1, 'dropped');
        }
      }
  if (
    deal &&
    !robbed &&
    !hold &&
    !lean &&
    Object.values(r.necks).every((x) => ['small', 'big'].includes(x)) &&
    sides(deal).every(([a, , terms]) => terms.some((k) => ringTerms.includes(k)) && terms.every((k) => deal.fate[a + k] === 'kept'))
  ) {
    r.bonus = true;
    r.points += T.bonus;
    for (const [p, q] of [
      [w, l],
      [l, w]
    ]) {
      change(S, p, 'word', 1, 'deal');
      trust(p, q.id, T.trust.kept);
    }
  }
  note(S, 'all', 'match', r);
  secret(S, 'cards', { w: m.w, l: m.l, up, hold, necks: r.necks, first: cards[m.w], second: cards[m.l] });
  return r;
}
