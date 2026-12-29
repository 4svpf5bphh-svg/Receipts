import { burnout, PLAYER, T, WORK } from './table.js';
import { BASICS, MOVES, SLOTS } from './moves.js';
import { me, isHurt, numb } from './state.js';

export const mishapRisk = m => !m?.clean ? 1 : m.work && !m.work.pre ? WORK.safe.risk : 0;

// How likely it is to hurt you, and how much worse it looks if that part of you is hurt already.
export function danger(S, mv) {
  const id = PLAYER, p = S.people[id], hurt = p.strapped !== S.show && !!mv.part && isHurt(S, id, mv.part);
  const m = S.match, house = m?.work?.agreed && m.work.plan === 'house' && (!m.work.done || m.work.kept);
  const risk = (mv.risk || 0) * (p.hung ? 1.6 : 1) * burnout(p.burn).risk * (house ? WORK.house.risk : mishapRisk(m) || 0.5);
  return { hurt, risk: hurt ? Math.min(0.75, risk * 3 + T.lasting.risk * (p.treated === mv.part ? 0.5 : 1)) : risk, less: hurt && (p.lasting?.[mv.part] || !p.pilled && !numb(S, id)) ? T.lasting.less : 1 };
}
// The better a crowd knows you, the more it takes to get them on their feet.
export const known = (S) => T.loud * (1 - Math.max(0, me(S).over - 45) / T.known);
export const dirt = (S, pop, liked) => pop * (me(S).side === 'heel' ? 1.3 : liked ? 0.8 : 0.4);
// What a move would do for you tonight, before you choose it. The screen shows all of this.
export function preview(S, id) {
  const mv = MOVES[id], p = me(S);
  const seen = T.seen[Math.min(2, p.used[id] || 0)];
  const liked = mv.style === S.card.style;
  const again = S.match?.used.includes(id) ? 0.5 : 1;
  let pop = mv.pop * seen * again * (liked ? T.taste : 1);
  if (mv.style === 'dirty') pop = dirt(S, pop, liked);
  const { hurt, risk, less } = danger(S, mv);
  return { pop: Math.round(pop * less), risk, liked, seen: seen < 1, hurt, part: mv.part };
}
// What you've got for tonight: out of everything you know, whatever this crowd would like best. Your finisher's always the one you chose.
export function kit(S) {
  const p = me(S), all = [...new Set([...p.moves, ...BASICS])], used = [...(S.match?.used || []), ...(S.match?.offered || [])];
  const worth = (id) => preview(S, id).pop * (1 - preview(S, id).risk * 1.8);
  const best = (slot) => {
    const own = all.filter((id) => MOVES[id].slot === slot), fresh = own.filter((id) => !used.includes(id));
    return (fresh.length ? fresh : own).sort((a, b) => worth(b) - worth(a))[0];
  };
  const open = S.match?.phase === 'two' && S.match.open;
  return { ...Object.fromEntries(SLOTS.slice(0, 3).map((k) => [k, best(k)])), ...(open ? { [MOVES[open].slot]: open } : {}), fin: p.slots.fin };
}
