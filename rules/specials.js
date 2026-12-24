import { T, PARTS } from './table.js';
import { change, tick, note, sealed, secret, seatOf, shuffle, throwFor } from './state.js';
import { open, owes } from './receipts.js';
import { use } from './cupboard.js';
import { settle, sides } from './deals.js';

export function bookSpecial(S) {
  const deals = S.deals.filter((d) => !d.row && d.day === S.day && d.give.some((k) => T.specials.includes(k)));
  const matches = S.tonight.matches;
  const bids = deals.flatMap((d) => {
    const kind = d.give.find((k) => T.specials.includes(k));
    const m = matches.find((x) => [x.w, x.l].includes(d.a) && [x.w, x.l].includes(d.b));
    return m && !m.kind ? [{ d, m, kind, over: seatOf(S, m.w).over + seatOf(S, m.l).over }] : [];
  });
  const winner = shuffle(bids, S.seed + '|' + S.day + '|special').sort((a, b) => b.over - a.over)[0];
  if (winner) {
    winner.m.kind = winner.kind;
    note(S, 'all', 'special', { kind: winner.kind, a: winner.m.w, b: winner.m.l });
  }
  for (const { d, m, kind } of bids)
    for (const [a, b] of sides(d)) settle(S, d, a, b, kind, m === winner?.m && kind === winner.kind ? 'kept' : 'lapsed');
}

export function collar(S, p, q, answer) {
  const hard = answer === 'hurt';
  const lost = hard || throwFor(S, 'chain|' + q.id) < T.wrong ? T.collarHurt : 1;
  const injury = Math.min(lost, p.body.neck);
  p.body.neck -= injury;
  if (injury) p.changes.push({ day: S.day, k: 'body', why: 'neck', n: -injury });
  if (!use(p, 'boots')) tick(S, p, 'back');
  change(S, p, 'over', 1, 'collar');
  if (hard) {
    const receipt = open(S, q.id, p.id)[0];
    if (receipt) {
      receipt.open = false;
      receipt.folded = true;
    }
  }
}

export function barn(S, r, w, l, cards, lean) {
  const a = cards[w.id].finish === 'other' ? l.id : w.id;
  const b = cards[l.id].finish === 'other' ? w.id : l.id;
  secret(S, 'barn', { kind: r.kind, names: { [w.id]: a, [l.id]: b } });
  if (a === b) {
    r.win = a;
    r.points += T.barnAgree + T.finish;
    const winner = seatOf(S, a), loser = a === w.id ? l : w;
    change(S, winner, 'over', 1, 'win');
    change(S, loser, 'office', 1, 'booked');
    winner.lost = 0;
    if (++loser.lost >= T.losses) {
      change(S, loser, 'over', -1, 'twice');
      loser.lost = 0;
    }
  } else if (a === w.id) {
    const boxes = (p) => PARTS.reduce((n, k) => n + p.body[k], 0);
    const sorted = shuffle([w, l], S.seed + '|' + S.day + '|fight|' + w.id).sort((p, q) => boxes(q) - boxes(p));
    r.win = lean || sorted[0].id;
    r.lean = lean;
    r.fight = true;
    for (const p of [w, l]) {
      tick(S, p, 'hands');
      tick(S, p, 'knee');
      change(S, p, 'over', p.id === r.win ? T.barnWin : -1, 'barn');
    }
  } else if (r.kind === 'loser') {
    r.win = shuffle([w.id, l.id], S.seed + '|coin')[0];
    r.coin = true;
  } else r.win = null;
  if (r.kind !== 'loser') return;
  S.loser = r.win === w.id ? l.id : w.id;
  if (r.title) S.belt = r.win;
}

export function colour(S, r, w, l, cards) {
  const used = [w, l].filter((p) => cards[p.id].colour === true && p.body.neck && use(p, 'razor'));
  if (!used.length) return;
  r.colour = used.map((p) => p.id);
  for (const p of used) {
    tick(S, p, 'neck');
    r.points += T.colour;
    note(S, 'all', 'colour', { who: p.id });
  }
}

export function colourResult(S, r, w, l) {
  if (!r.colour) return;
  for (const p of [w, l]) {
    const held = !sealed(r) && p.id === r.l && (r.hold || r.lean === r.w);
    if (r.colour.includes(p.id) && !held) change(S, p, 'over', 1, 'colour');
    const other = r.colour.find((id) => id !== p.id);
    if (!use(p, 'robe')) continue;
    if (p.over > 1) change(S, p, 'over', -1, 'robe');
    note(S, 'all', 'gearLost', { who: p.id, item: 'robe' });
    if (other) owes(S, p.id, other, 'robe');
  }
}
