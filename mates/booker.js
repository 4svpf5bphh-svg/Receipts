// The booker for six shows: rankings, title match fairness, winner booking and real reasons.
import { chance, clamp, shuffle } from '../rules/dice.js';
import { LINE } from '../rules/table.js';
import { allSeats, humanLeaders, isHuman, MT, showInfo, tourLength } from './table.js';

export function lineScore(S, id) {
  const p = S.people[id];
  let score = p.over * LINE.over + p.office * LINE.office;
  if (p.marks?.belt) score += MT.bookerBeltLine;
  if (p.marks?.called) score += MT.micCallLine;
  const recent = S.results.filter(r => r.a === id || r.b === id).slice(-2);
  for (const r of recent) score += r.winner === id ? 5 : -2;
  if (p.refusedAt && S.show - p.refusedAt <= 2) score -= 24;
  return Math.round(score * 10) / 10;
}

export function rankLine(S, rng) {
  // Break exact ties with rng so seat order never biases rankings.
  const ids = allSeats(S).filter(id => id !== S.champ);
  const order = rng ? shuffle(rng, ids) : ids.slice();
  const idx = Object.fromEntries(order.map((id, i) => [id, i]));
  return order
    .map(id => ({ id, score: lineScore(S, id), tie: idx[id] }))
    .sort((a, b) => b.score - a.score || a.tie - b.tie)
    .map(({ id, score }) => ({ id, score }));
}

const isFit = (S, id) => !S.people[id].out;

function samePair(p1, p2) {
  return !!p1 && !!p2 && ((p1[0] === p2[0] && p1[1] === p2[1]) || (p1[0] === p2[1] && p1[1] === p2[0]));
}

function blockedThird(S, a, b) {
  const lastTwo = S.titleHistory.slice(-2);
  return lastTwo.length === 2 && samePair(lastTwo[0], [a, b]) && samePair(lastTwo[1], [a, b]);
}

function eligibleHuman(S, id) {
  const p = S.people[id];
  if (!isFit(S, id) || id === S.champ) return false;
  if (p.refusedAt && S.show - p.refusedAt <= 2) return false;
  return true;
}

function pickFrom(S, pool, line, rng) {
  const pos = Object.fromEntries(line.map((q, i) => [q.id, i]));
  const order = shuffle(rng, pool);
  return order.sort((a, b) => (pos[a] ?? 99) - (pos[b] ?? 99))[0];
}

function pickChallenger(S, champ, line, rng) {
  const maxWait = S.humans.length >= 4 ? 3 : 2;
  const fitHumans = S.humans.filter(id => id !== champ && isFit(S, id));
  const nonBlocked = fitHumans.filter(id => !blockedThird(S, champ, id));
  const elig = nonBlocked.filter(id => eligibleHuman(S, id));
  const pool = elig.length ? elig : nonBlocked;

  // 1. Wait cap: nobody goes longer than maxWait eligible shows running without a title match.
  const overdue = elig.filter(id => (S.people[id].wait || 0) >= maxWait);
  if (overdue.length) {
    const maxW = Math.max(...overdue.map(id => S.people[id].wait || 0));
    const top = overdue.filter(id => (S.people[id].wait || 0) === maxW);
    const id = pickFrom(S, top, line, rng);
    return { id, why: 'wait', detail: S.people[id].lastTitleShow || 0 };
  }
  // Pre-cap guard: if 2+ eligible humans are one show away from maxWait, book one now so they can't collide next show.
  const nearCap = elig.filter(id => (S.people[id].wait || 0) >= maxWait - 1);
  if (nearCap.length >= 2) {
    const id = pickFrom(S, nearCap, line, rng);
    return { id, why: 'wait', detail: S.people[id].lastTitleShow || 0 };
  }

  // 2. If champion is human and the only other fit human would make 3 in a row, an NPC steps in.
  if (isHuman(S, champ) && !nonBlocked.length) {
    const fitNpcs = S.npcs.filter(id => isFit(S, id));
    if (fitNpcs.length) return { id: pickFrom(S, fitNpcs, line, rng), why: 'third', detail: 0 };
  }

  // 3. Promised shot from current champion (ignored if booker spotted a dive).
  if (S.shotPromise && S.shotPromise.by === champ && S.diveChamp !== champ && pool.includes(S.shotPromise.to)) {
    return { id: S.shotPromise.to, why: 'promised', detail: champ };
  }

  // 3b. After a spotted dive, put a third wrestler in against the dive-champ if one is fit.
  if (S.diveChamp === champ && S.diveLier) {
    const others = pool.filter(id => id !== S.diveLier);
    if (others.length) {
      const id = pickFrom(S, others, line, rng);
      return { id, why: 'spotted', detail: 0 };
    }
  }

  // 4. Fewest title matches so far (helps ensure >=90% get at least 2 title matches).
  if (pool.length) {
    const minShots = Math.min(...pool.map(id => S.people[id].shots || 0));
    const least = pool.filter(id => (S.people[id].shots || 0) === minShots);
    const maxShots = Math.max(...pool.map(id => S.people[id].shots || 0));
    if (least.length < pool.length && (minShots < 2 || maxShots - minShots >= 1)) {
      const id = pickFrom(S, least, line, rng);
      return { id, why: 'fewest', detail: minShots };
    }
    const id = pickFrom(S, pool, line, rng);
    return { id, why: 'line', detail: line.findIndex(q => q.id === id) + 1 };
  }

  // Fallback if all humans are out/unfit: highest fit wrestler.
  const any = allSeats(S).filter(id => id !== champ && isFit(S, id));
  const id = pickFrom(S, any.length ? any : allSeats(S).filter(x => x !== champ), line, rng);
  return { id, why: 'line', detail: 1 };
}

function chooseWinner(S, a, b, champ, line, rng) {
  const scores = Object.fromEntries(line.map(q => [q.id, q.score]));
  if (champ) scores[champ] = lineScore(S, champ);

  if (S.mustDefend && S.mustDefend === champ && (a === champ || b === champ)) {
    const challenger = a === champ ? b : a;
    return { win: challenger, lose: champ, why: S.diveChamp === champ ? 'spotted' : 'mustDefend' };
  }

  const aH = isHuman(S, a), bH = isHuman(S, b);
  // Human challenger vs NPC champion
  if (aH !== bH) {
    const human = aH ? a : b, npc = aH ? b : a;
    const anyHumanHeld = S.humans.some(id => S.people[id].nights > 0);
    const base = !anyHumanHeld && S.show >= 3 ? MT.npcBeatShow3 : MT.npcBeat;
    const runBonus = champ === npc && S.run >= 2 ? (S.run - 1) * 0.06 : champ === human ? -0.1 : 0;
    const pHuman = clamp(base + runBonus + (scores[human] - scores[npc]) * 0.004, 0.25, 0.9);
    const humanWins = chance(rng, pHuman);
    return {
      win: humanWins ? human : npc,
      lose: humanWins ? npc : human,
      why: !anyHumanHeld && S.show >= 3 && humanWins ? 'breakthrough' : champ === npc && humanWins ? 'fresh' : 'line'
    };
  }

  // Two humans (or vacant between two humans)
  if (aH && bH) {
    const na = S.people[a].nights, nb = S.people[b].nights;
    const runA = champ === a && (S.run >= 2 || na >= nb) ? S.run : 0;
    const runB = champ === b && (S.run >= 2 || nb >= na) ? S.run : 0;
    const diveMod = S.diveChamp === a ? -MT.diveSour : S.diveChamp === b ? MT.diveSour : 0;
    const leaders = S.show >= 3 ? humanLeaders(S) : [];
    const soleLead = leaders.length === 1 ? leaders[0] : null;
    const chaseMod = soleLead === a ? -MT.leadChase : soleLead === b ? MT.leadChase : 0;
    const pA = clamp(
      0.5 + (nb - na) * MT.nightsLean + (runB - runA) * MT.runLean + (scores[a] - scores[b]) * MT.lineLean + diveMod + chaseMod,
      MT.minBookP, MT.maxBookP
    );
    const aWins = chance(rng, pA);
    const win = aWins ? a : b, lose = aWins ? b : a;
    const sign = aWins ? 1 : -1;
    const why = [
      ['nights', (nb - na) * MT.nightsLean],
      ['run', (runB - runA) * MT.runLean],
      ['line', (scores[a] - scores[b]) * MT.lineLean],
      ['spotted', diveMod],
      ['leader', chaseMod]
    ].sort(([, x], [, y]) => sign * (y - x))[0][0];
    return { win, lose, why };
  }

  // Two NPCs
  const aWins = chance(rng, clamp(0.5 + (scores[a] - scores[b]) * 0.005, 0.2, 0.8));
  return { win: aWins ? a : b, lose: aWins ? b : a, why: 'line' };
}

export function bookCard(S, rng) {
  const show = showInfo(S.show);
  if (S.champ && S.people[S.champ].out) { S.champ = null; S.run = 0; }
  const line = rankLine(S, rng);
  S.line = line;
  const bouts = [];
  let titleWhy;

  if (S.show === 1) {
    // Show 1: Vic vs Silk, Vic keeps it. People meet NPCs (or each other if 4 people).
    bouts.push({ a: 'vic', b: 'silk', win: 'vic', lose: 'silk', title: true, pos: 4 });
    titleWhy = { challengerWhy: 'opener', winnerWhy: 'champ' };
    const restHumans = shuffle(rng, S.humans.slice());
    const restNpcs = shuffle(rng, S.npcs.filter(id => id !== 'vic' && id !== 'silk'));
    const pairs = [];
    while (restHumans.length && restNpcs.length) pairs.push([restHumans.shift(), restNpcs.shift()]);
    while (restHumans.length >= 2) pairs.push([restHumans.shift(), restHumans.shift()]);
    while (restNpcs.length >= 2) pairs.push([restNpcs.shift(), restNpcs.shift()]);
    pairs.forEach(([a, b], i) => {
      const aWins = chance(rng, 0.5);
      bouts.unshift({ a, b, win: aWins ? a : b, lose: aWins ? b : a, title: false, pos: i + 1 });
    });
  } else {
    let a, b, challengerWhy, challengerDetail;
    const champFit = S.champ && isFit(S, S.champ);
    if (!champFit) {
      // Vacant belt: honour wait cap first, then two highest fit humans (or fit wrestlers).
      const maxW = S.humans.length >= 4 ? 3 : 2;
      const fitH = S.humans.filter(id => isFit(S, id));
      const due = fitH.filter(id => eligibleHuman(S, id) && (S.people[id].wait || 0) >= maxW);
      const p1 = pickFrom(S, due.length ? due : fitH.length ? fitH : allSeats(S).filter(id => isFit(S, id)), line, rng);
      const restDue = due.filter(id => id !== p1);
      const restH = fitH.filter(id => id !== p1);
      const p2 = pickFrom(S, restDue.length ? restDue : restH.length ? restH : allSeats(S).filter(id => id !== p1 && isFit(S, id)), line, rng);
      a = p1; b = p2; challengerWhy = 'vacant'; challengerDetail = 0;
    } else {
      a = S.champ;
      const pick = pickChallenger(S, a, line, rng);
      b = pick.id; challengerWhy = pick.why; challengerDetail = pick.detail;
    }
    const decided = chooseWinner(S, a, b, S.champ, line, rng);
    bouts.push({ a, b, win: decided.win, lose: decided.lose, title: true, pos: 4 });
    titleWhy = { challenger: b, challengerWhy, challengerDetail, winner: decided.win, winnerWhy: decided.why };

    // Pair remaining fit wrestlers for bouts 1..3 (prefer human vs NPC or human vs human).
    const used = new Set([a, b]);
    const free = shuffle(rng, allSeats(S).filter(id => !used.has(id) && isFit(S, id)));
    const pairs = [];
    while (free.length >= 2) pairs.push([free.shift(), free.shift()]);
    pairs.forEach(([x, y], i) => {
      const sx = lineScore(S, x), sy = lineScore(S, y);
      const xWins = chance(rng, clamp(0.5 + (sx - sy) * 0.006, 0.25, 0.75));
      bouts.unshift({ a: x, b: y, win: xWins ? x : y, lose: xWins ? y : x, title: false, pos: i + 1 });
    });
  }

  return {
    show: S.show,
    town: show.town,
    date: show.date,
    ref: show.ref,
    cage: S.show === tourLength(S),
    bouts: bouts.sort((x, y) => x.pos - y.pos),
    why: titleWhy
  };
}

// Keep the surviving bookings. The title match gets first call on an available replacement.
export function repairCard(S, rng) {
  const old = S.card.bouts;
  const removed = old.filter(b => S.people[b.a].out || S.people[b.b].out);
  S.card.withdrawals = removed.flatMap(b => [b.a, b.b].filter(id => S.people[id].out));
  if (!removed.length) return;
  const intact = old.filter(b => !removed.includes(b));
  const free = allSeats(S).filter(id => !S.people[id].out && !intact.some(b => b.a === id || b.b === id));
  const title = removed.find(b => b.title);
  const replacements = [];
  if (title) {
    if (S.champ && S.people[S.champ].out) { S.champ = null; S.run = 0; }
    const allFit = allSeats(S).filter(id => !S.people[id].out);
    const inLine = ids => ids.length ? pickFrom(S, ids, S.line, rng) : null;
    const survivor = [title.a, title.b].find(id => free.includes(id));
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
      replacements.push({ a, b, win: decided.win, lose: decided.lose, title: true, pos: title.pos, changed: true });
      S.card.why = { challenger: b, challengerWhy: S.champ ? 'replacement' : 'vacant', winner: decided.win, winnerWhy: decided.why };
    }
  }
  const positions = old.filter(b => !b.title && !intact.includes(b)).map(b => b.pos);
  const order = shuffle(rng, free);
  while (order.length >= 2 && positions.length) {
    const [a, b] = order.splice(0, 2);
    const win = chance(rng, 0.5) ? a : b;
    replacements.push({ a, b, win, lose: win === a ? b : a, title: false, pos: positions.shift(), changed: true });
  }
  S.card.bouts = [...intact, ...replacements].sort((a, b) => a.pos - b.pos);
}
