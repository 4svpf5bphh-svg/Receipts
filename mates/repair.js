import { chance, shuffle } from '../rules/dice.js';
import { allSeats, boutSeats, CLOSER_RULES, isHuman, MT } from './table.js';
import { blockedThird, chooseWinner, lineScore, pairOutsideTitle, pickFrom, rankLine } from './booker.js';
import { bookThree, threeWhy } from './three-booker.js';

// Keep the surviving bookings. The title match gets first call on an available replacement.
const isRope = (S, a, b) => S.rules >= CLOSER_RULES && S.show === MT.rope.show && (isHuman(S, a) || isHuman(S, b));
const isFit = (S, id) => !S.people[id].out;

export function repairCard(S, rng) {
  const old = S.card.bouts;
  const removed = old.filter(b => boutSeats(b).some(id => S.people[id].out));
  S.card.withdrawals = removed.flatMap(b => boutSeats(b).filter(id => S.people[id].out));
  if (!removed.length) return;
  const triple = removed.find(b => b.c);
  if (triple) {
    if (S.champ && S.people[S.champ].out) { S.champ = null; S.run = 0; }
    const line = rankLine(S, rng);
    const replacement = bookThree(S, line, rng, lineScore, triple);
    if (replacement) {
      const bouts = [replacement];
      pairOutsideTitle(S, bouts, rng);
      S.card.bouts = bouts.sort((a, b) => a.pos - b.pos);
      S.card.why = threeWhy(replacement);
      return;
    }
  }
  const intact = old.filter(b => !removed.includes(b));
  const free = allSeats(S).filter(id => !S.people[id].out && !intact.some(b => boutSeats(b).includes(id)));
  const title = removed.find(b => b.title);
  const replacements = [];
  if (title) {
    if (S.champ && S.people[S.champ].out) { S.champ = null; S.run = 0; }
    const allFit = allSeats(S).filter(id => !S.people[id].out);
    const inLine = ids => ids.length ? pickFrom(S, ids, S.line, rng) : null;
    const survivor = boutSeats(title).find(id => free.includes(id));
    const hasSide = !!(S.champ || survivor);
    const a = S.champ || survivor || inLine(allFit.filter(id => isHuman(S, id))) || inLine(allFit);
    const available = allFit.filter(id => id !== a);
    const priority = candidates => a === S.champ && isHuman(S, a) ? candidates.filter(id => !blockedThird(S, a, id)) : candidates;
    const b = hasSide
      ? inLine(priority(free.filter(id => id !== a && isHuman(S, id))))
        || inLine(priority(available.filter(id => isHuman(S, id))))
        || inLine(free.filter(id => id !== a)) || inLine(available)
      : inLine(available.filter(id => isHuman(S, id))) || inLine(available);
    if (a && b) {
      for (const id of [a, b]) {
        const moved = intact.findIndex(m => m.a === id || m.b === id);
        if (moved >= 0) {
          const [bout] = intact.splice(moved, 1);
          const left = bout.a === id ? bout.b : bout.a;
          if (left !== a && left !== b && !free.includes(left)) free.push(left);
        }
      }
      for (const id of [a, b]) if (free.includes(id)) free.splice(free.indexOf(id), 1);
      const decided = chooseWinner(S, a, b, S.champ, S.line, rng);
      replacements.push({ a, b, win: decided.win, lose: decided.lose, title: true, pos: title.pos, changed: true, ...(title.kind === 'jacks' ? { kind: 'jacks' } : isRope(S, a, b) ? { kind: 'rope' } : {}) });
      S.card.why = { challenger: b, challengerWhy: S.champ ? 'replacement' : 'vacant', winner: decided.win, winnerWhy: decided.why };
    }
  }
  const positions = old.filter(b => !b.title && !intact.includes(b)).map(b => b.pos);
  const order = shuffle(rng, free);
  while (order.length >= 2 && positions.length) {
    const [a, b] = order.splice(0, 2);
    const win = chance(rng, 0.5) ? a : b;
    replacements.push({ a, b, win, lose: win === a ? b : a, title: false, pos: positions.shift(), changed: true, ...(isRope(S, a, b) ? { kind: 'rope' } : {}) });
  }
  S.card.bouts = [...intact, ...replacements].sort((a, b) => a.pos - b.pos);
}
