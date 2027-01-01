import { chance } from '../rules/dice.js';
import { BASICS, first, MOVES, taughtBy } from '../rules/moves.js';
import { burnout } from '../rules/table.js';
import { hurt } from './changes.js';
import { boutSeats, CLOSER_RULES, MT, opponents, rngOf, showInfo } from './table.js';

export const MOVE_SLOTS = ['work', 'spot', 'fin'];
const DEFAULT = { work: first.work, spot: first.spot, fin: first.fin };

export function signature(id) {
  return id === 'silk' ? 'sleeper' : taughtBy(id);
}

export function knownMoves(person) {
  return person.kit || [...BASICS, 'backslide', ...Object.values(DEFAULT), ...(!person.seat && signature(person.id) ? [signature(person.id)] : [])];
}

export function learnMove(person, move) {
  person.kit = [...knownMoves(person).filter(k => k !== move), move];
}

export function moveBar(person, slot) {
  return knownMoves(person).filter(key => MOVES[key].slot === slot).slice(-4);
}

export function setMoves(person) {
  return Object.fromEntries(MOVE_SLOTS.map(slot => {
    const pool = moveBar(person, slot);
    const want = person.setMoves?.[slot] || DEFAULT[slot];
    return [slot, pool.includes(want) ? want : pool.at(-1)];
  }));
}

export function validMoves(person, moves) {
  return moves === undefined || (!!moves && MOVE_SLOTS.every(slot => moveBar(person, slot).includes(moves[slot])) &&
    Object.keys(moves).length === MOVE_SLOTS.length);
}

export function botMoves(person, style, rng) {
  const defaults = setMoves(person);
  return Object.fromEntries(MOVE_SLOTS.map(slot => {
    const options = moveBar(person, slot);
    const best = options.slice().sort((a, b) => (MOVES[b].style === style ? 8 : 0) + MOVES[b].pop -
      (MOVES[a].style === style ? 8 : 0) - MOVES[a].pop);
    const fresh = best.find(move => move !== person.setMoves?.[slot]);
    return [slot, chance(rng, 0.76) ? fresh || best[0] : defaults[slot]];
  }));
}

export function prepareMoves(S, bout, plans) {
  if (!(S.rules >= CLOSER_RULES)) return null;
  const style = showInfo(S.show).style;
  const ids = boutSeats(bout);
  const rng = rngOf(S.prevRoll, 'move plans', S.show, bout.pos);
  const picks = {}, risk = {};
  let noise = 0;
  for (const id of ids) {
    const p = S.people[id];
    picks[id] = plans[id]?.moves || (p.seat ? setMoves(p) : botMoves(p, style, rng));
    risk[id] = burnout(p.burn).risk;
    for (const slot of MOVE_SLOTS) {
      const key = picks[id][slot], move = MOVES[key];
      const points = MT.moves.pop * (move.pop - 11) + (move.style === style ? MT.moves.town : 0);
      noise += key === p.setMoves?.[slot] && p.movesAt === S.show - 1 ? points / 2 : points;
    }
  }
  return { picks, noise: noise / ids.length, risk, rng };
}

// Who a wrestler does it to. In a three-way they take turns.
export const moveTarget = (bout, id, slot) => {
  const others = opponents(bout, id);
  return others[MOVE_SLOTS.indexOf(slot) % others.length];
};

// How often this seat has seen each move before, so that the words don't come round again.
export function moveTimes(results, seat, now) {
  const times = {}, count = {};
  const next = key => { count[key] = (count[key] || 0) + 1; return count[key] - 1; };
  for (const r of results) {
    if (!r.movePicks || r.show > now.show || !boutSeats(r).includes(seat)) continue;
    for (const slot of MOVE_SLOTS) for (const id of boutSeats(r)) {
      const on = moveTarget(r, id, slot);
      const side = id === seat ? 'mine' : on === seat ? 'theirs' : 'beside';
      const n = side === 'beside' ? next(side) : next(`${side}:${r.movePicks[id][slot]}`);
      const again = side !== 'beside' && n >= 2 ? next(`${side}:again`) : 0;
      if (r.show === now.show) times[`${id}:${slot}`] = { side, on, n, again };
    }
  }
  return times;
}

export function playMoves(S, bout, prepared, injuries) {
  if (!prepared) return;
  const { picks, risk, rng } = prepared;
  for (const id of boutSeats(bout)) {
    for (const slot of MOVE_SLOTS) {
      const move = MOVES[picks[id][slot]];
      const target = moveTarget(bout, id, slot);
      const injured = (who, chanceOf) => {
        if (!chanceOf || !chance(rng, chanceOf)) return;
        hurt(S, who, move.part, 2);
        injuries.push({ who, part: move.part });
      };
      injured(id, move.risk * risk[id]);
      injured(target, move.bad);
      learnMove(S.people[id], picks[id][slot]);
    }
    S.people[id].setMoves = { ...picks[id] };
    S.people[id].movesAt = S.show;
  }
}
