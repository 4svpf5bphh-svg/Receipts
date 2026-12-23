// One match. Two sealed cards and the referee's go in, and what happened comes out.
import { T } from './table.js';
import { seatOf, tick, lift, note, owes, secret } from './state.js';

/* A card: { give: 'safe'|'fall'|'colour', treat: 'care'|'sandbag'|'potato', back: true|false, finish: 'stay'|'up' or 'light'|'hold' } */
export function fixCard(p, card, printed) {
  const c = { give: 'safe', treat: 'care', back: false, finish: printed === 'w' ? 'light' : 'stay', ...card };
  if (c.give === 'colour' && !p.bag.razor) c.give = 'safe';
  if (c.treat === 'care' && p.body.shoulder <= 0) c.treat = 'sandbag';
  if (c.finish === 'up' && p.body.knee <= 0) c.finish = 'stay';
  if (c.finish === 'hold' && p.body.hands <= 0) c.finish = 'light';
  return c;
}

export function fight(S, m, cards, lean) {
  const w = seatOf(S, m.w), l = seatOf(S, m.l), card = { [w.id]: fixCard(w, cards[w.id], 'w'), [l.id]: fixCard(l, cards[l.id], 'l') };
  let pts = 0, down = null; const hurt = (p, part) => { if (tick(p, part)) down ??= p; };
  const squared = [];
  for (const [p, q] of [[w, l], [l, w]]) {
    const mine = card[p.id], his = card[q.id];
    if (mine.give === 'fall') { if (p.bag.boots) { p.bag.boots--; if (!p.bag.boots) delete p.bag.boots; } else hurt(p, 'back'); }
    if (mine.give === 'colour') { if (!--p.bag.razor) delete p.bag.razor; p.cut = true; hurt(p, 'neck'); }
    if (his.treat !== 'sandbag') pts += T.give[mine.give];                     // dead weight makes whatever you gave look like nothing
    if (mine.treat === 'care') { pts += T.care; tick(p, 'shoulder'); }
    if (mine.treat === 'potato') {
      pts += T.potato; hurt(q, 'neck');
      const old = S.receipts.find(r => r.by === p.id && r.on === q.id && r.open);
      if (old) { old.open = false; squared.push(p.id); }                       // that was for last time
      else if (his.back || his.treat === 'potato') { pts += his.treat === 'potato' ? 0 : T.backAtYou; if (his.treat !== 'potato') hurt(p, 'neck'); squared.push(q.id); }
      else owes(S, q.id, p.id, { k: 'potato' });
    }
  }
  const up = card[l.id].finish === 'up', hold = card[w.id].finish === 'hold';
  let win = w, robbed = false, half = false;
  if (down) {
    const p = down, q = p === w ? l : w;
    if (card[q.id].treat !== 'care') { win = q; half = true; }
  } else {
    if (up) tick(l, 'knee');
    if (hold) { tick(w, 'hands'); tick(l, 'neck'); }
    if (up && (lean === l.id || !hold && lean !== w.id)) { win = l; robbed = true; }
    if (lean) pts += T.bent;
    if (robbed) pts += T.robbed; else if (!lean && !hold) pts += T.finish;
  }
  if (half) pts = Math.floor(pts / 20) * 10;
  const lose = win === w ? l : w;
  if (robbed) { l.robs++; lift(l, 1); lift(w, -T.fall); }
  else if (!lean && !hold && !half) lift(win, 1);
  if (hold && win === w && !down) lift(l, -1);
  win.lost = 0; if (++lose.lost >= 2) { lose.lost = 0; lift(lose, -1); }
  if (card[w.id].give !== 'safe' && card[l.id].give !== 'safe' && card[w.id].treat === 'care' && card[l.id].treat === 'care' && !hold && !lean && !down) w.great = l.great = true;
  const r = { w: w.id, l: l.id, win: win.id, robbed, hold: hold && !down, up, lean, down: down?.id || null, half, pts, card, squared };
  note(S, 'all', 'match', { w: r.w, l: r.l, win: r.win, robbed, hold: r.hold, lean, down: r.down, half, pts, gives: { [w.id]: card[w.id].give, [l.id]: card[l.id].give }, great: !!(w.great && l.great && card[w.id].give !== 'safe' && card[l.id].give !== 'safe' && !hold && !lean && !down && card[w.id].treat === 'care' && card[l.id].treat === 'care') });
  note(S, [w.id, l.id], 'ring', { w: r.w, l: r.l, treat: { [w.id]: card[w.id].treat, [l.id]: card[l.id].treat }, squared, up: null });
  secret(S, 'finish', { w: r.w, l: r.l, up, hold: r.hold });
  return r;
}
