import { studioNoise } from './studio.js';
import { chance, clamp, pick, weighted } from '../rules/dice.js';
import { DIRT, HALL, burnout } from '../rules/table.js';
import { accuse, even, grudge, receipt, warm, odds } from '../rules/state.js';
import { TEMPER } from '../seats/temper.js';
import { playMoves, prepareMoves } from './moves.js';
import { adjust, hurt } from './changes.js';
import { COACH, MT, PERK, T, boutSeats, canLieDownRule, hasPerk, isHuman, opponents, seatPower, showInfo } from './table.js';

const parts = ['knees', 'back', 'neck'];
export const lieChoice = (bout, to) => bout.c ? `lie/${to}` : 'lie';
export const lieRecipient = choice => choice?.startsWith('lie/') ? choice.slice(4) : null;
export const pairKey = (a, b) => [a, b].sort().join('|');

export function threeFinish(S, bout, plans, bonus, rng) {
  const { win, lose } = bout;
  const challengers = opponents(bout, win);
  const shooters = challengers.filter(id => plans[id].finish === 'kick');
  const target = lieRecipient(plans[win].finish);
  let winner = win, how = 'booked', caught = false;
  const events = [];
  if (target && canLieDownRule(S, win, target, bout).ok && !shooters.some(id => id !== target)) {
    winner = target;
    how = 'lie';
    caught = chance(rng, MT.lieCaught);
    if (caught) {
      for (const id of [win, target]) {
        adjust(S, id, 'office', MT.lieOffice, 'dive');
        adjust(S, id, 'over', -4, 'dive');
      }
      S.diveChamp = target;
      S.diveLier = win;
    }
    events.push({ k: 'lied', by: win, to: target, spotted: caught });
  } else if (shooters.length) {
    const winnerPower = seatPower(S, win, bonus[win]) + MT.bookedReady;
    const power = id => seatPower(S, id, bonus[id]) - S.people[id].refusals * T.ready;
    winner = shooters.length === 1
      ? (chance(rng, odds(power(shooters[0]), winnerPower)) ? shooters[0] : win)
      : weighted(rng, [[win, Math.exp(winnerPower / 11)], ...shooters.map(id => [id, Math.exp(power(id) / 11)])]);
    how = 'shoot';
    for (const id of shooters) {
      const p = S.people[id];
      p.refusals++;
      p.refusedAt = S.show;
      adjust(S, id, 'office', MT.kickOfficeTitle, 'refusal');
      adjust(S, id, 'word', MT.kickWord, 'refusal');
      grudge(S, win, id, 'shoot');
      accuse(S, id, 'shoot', win, 85);
      events.push({ k: 'kick', by: id, won: winner === id });
    }
  }
  const loser = winner === win ? (shooters.length === 1 ? shooters[0] : lose) : win;
  return { winner, loser, how, caught, events, shooter: shooters[0] || null };
}

export function runThree(S, bout, plans, rng, agreements, movesFor) {
  const ids = boutSeats(bout);
  const town = showInfo(S.show).town;
  const people = S.people, chosenMoves = prepareMoves(S, bout, plans);
  const kept = id => opponents(bout, id).some(other => {
    const wish = agreements[pairKey(id, other)];
    return wish && plans[id].work === wish && plans[other].work === wish;
  });
  const bothKeptWork = ids.some(kept);
  const bigWork = bothKeptWork || ids.every(id => plans[id].work === 'allout');
  const mean = f => ids.reduce((sum, id) => sum + f(id), 0) / ids.length;

  let noise = T.noise * 4 + mean(id => (TEMPER[id]?.work || 12) * 1.6 + MT.work[plans[id].work].noise) + MT.matchNoise;
  if (bothKeptWork) noise += MT.agree.noise;
  noise = bigWork ? noise + MT.alloutNoise : Math.min(noise, 74);
  noise += mean(id => HALL.side[town] === people[id].side ? HALL.noise * 2 : 0);
  if (ids.includes(S.coach)) noise += COACH.noise;
  noise -= mean(id => burnout(people[id].burn).noise);
  if (lieRecipient(plans[bout.win].finish)) noise -= 8;
  if (chosenMoves) {
    noise += chosenMoves.noise;
    if (!bigWork) noise = Math.min(noise, 74);
  }
  noise += studioNoise(S, ids);
  const stars = clamp(Math.round(noise / 10) / 2, 1, 5);

  const events = [], injuries = [], crossed = {}, work = {}, bonus = {};
  for (const id of ids) {
    const plan = plans[id];
    work[id] = plan.work;
    bonus[id] = S.refBought === id ? MT.refPower : 0;
    const wear = (T.wear[bout.pos] || 12) * MT.work[plan.work].wear * (kept(id) ? MT.agree.wear : 1) * (TEMPER[id]?.wears || 1);
    adjust(S, id, 'body', -Math.round(wear), 'match');
    adjust(S, id, 'burn', T.tired, 'match');
  }

  for (const id of ids) {
    const plan = plans[id];
    const others = opponents(bout, id);
    for (const other of others) {
      const agreement = agreements[pairKey(id, other)];
      if (agreement && plan.work !== agreement) {
        bonus[id] += MT.agree.breakPower / others.length;
        grudge(S, other, id, 'plan');
        accuse(S, id, 'plan', other, 45);
        events.push({ k: 'workBreak', by: id, on: other });
      } else if (agreement && plans[other].work === agreement) warm(S, id, other, 1);
    }
    if (plan.rough === 'stiff') {
      for (const other of others) {
        adjust(S, other, 'body', -MT.stiff.body, 'stiff');
        const held = receipt(S, id, other);
        if (held) even(S, id, other);
        else grudge(S, other, id, 'stiff');
        events.push({ k: held ? 'stiffSettle' : 'stiff', by: id, on: other });
      }
    } else if (plan.rough === 'dirty') {
      bonus[id] += MT.dirty.power;
      adjust(S, id, 'over', people[id].side === 'heel' ? MT.dirty.heelOver : MT.dirty.faceOver, 'dirty');
      const seen = chance(rng, DIRT.ref[S.card.ref] || 0.12);
      if (seen) adjust(S, id, 'office', MT.dirty.seenOffice, 'dirty');
      for (const other of others) events.push({ k: 'dirty', by: id, on: other, seen });
    }
  }

  for (const id of ids) {
    const plan = plans[id];
    const others = opponents(bout, id).filter(other => events.some(e => e.by === other && e.on === id &&
      (e.k === 'workBreak' || plan.rough === 'clean')) || id === bout.win && plans[other].finish === 'kick');
    crossed[id] = others.length > 0;
    if (!others.length) continue;
    bonus[id] += MT.cross[plan.cross].power;
    if (plan.cross === 'hit') {
      adjust(S, id, 'body', MT.cross.hit.body, 'cross');
      adjust(S, id, 'word', MT.cross.hit.word, 'cross');
      for (const other of others) {
        adjust(S, other, 'body', MT.cross.hit.body, 'cross');
        if (chance(rng, MT.cross.hit.hurtChance)) {
          const part = pick(rng, parts);
          hurt(S, other, part, 2);
          injuries.push({ who: other, part });
        }
        events.push({ k: 'hitBack', by: id, on: other });
      }
    } else if (plan.cross === 'take') {
      adjust(S, id, 'word', MT.cross.take.word, 'cross');
      for (const other of others) {
        accuse(S, other, 'cross', id, MT.cross.take.courtWeight);
        events.push({ k: 'tookIt', by: id, on: other });
      }
    }
  }

  const finish = threeFinish(S, bout, plans, bonus, rng);
  const { winner, loser, how, caught, shooter } = finish;
  events.push(...finish.events);
  playMoves(S, bout, chosenMoves, injuries);
  for (const id of ids) {
    if (chance(rng, MT.hurtBase * MT.work[work[id]].hurt * burnout(people[id].burn).risk)) {
      const part = pick(rng, parts);
      hurt(S, id, part, 2);
      injuries.push({ who: id, part });
    }
    if (id !== winner) adjust(S, id, 'over', MT.loseOver, 'loss');
    else if (!caught) adjust(S, id, 'over', MT.winOver, 'win');
    if (stars >= MT.starsHigh) {
      adjust(S, id, 'over', MT.starsOver, 'stars');
      adjust(S, id, 'office', MT.starsOffice, 'stars');
    }
    adjust(S, id, 'over', MT.work[work[id]].over, 'work');
    adjust(S, id, 'office', MT.work[work[id]].office, 'work');
    if (hasPerk(S, id, 'parents')) adjust(S, id, 'over', PERK.parents.over, 'parents');
    if (hasPerk(S, id, 'business')) adjust(S, id, 'office', MT.businessOffice, 'business');
  }
  const beltChanged = S.champ !== winner;
  S.champ = winner;
  S.run = beltChanged ? 1 : S.run + 1;
  people[winner].nights++;
  const goesAgainst = finish.events.some(e => e.k === 'kick' && e.by === winner);
  if (isHuman(S, winner) && (goesAgainst || caught)) S.mustDefend = winner;
  else if (ids.includes(S.mustDefend)) S.mustDefend = null;
  S.titleHistory.push(ids);
  return {
    ...bout, show: S.show, winner, loser, how, shooter, gave: how === 'lie', chairSeen: false,
    beltChanged, nearFall: true, stars, agreedWork: bothKeptWork ? work[winner] : null, bothKeptWork,
    aBrokeWork: events.some(e => e.k === 'workBreak' && e.by === bout.a),
    bBrokeWork: events.some(e => e.k === 'workBreak' && e.by === bout.b),
    events, injuries, moves: chosenMoves ? [chosenMoves.picks[bout.a].work, chosenMoves.picks[bout.b].spot] : movesFor(showInfo(S.show).style, rng),
    ...(chosenMoves ? { movePicks: chosenMoves.picks } : {}), bigWork, work, crossed
  };
}
