import { adjust } from './changes.js';
import { hasFriends, STUDIO } from './plus.js';
import { isFit } from './table.js';

export const isStudio = (S, show = S.show) => hasFriends(S) && show === STUDIO.show;

function inBed(S, seat) {
  const p = S.people[seat];
  return !!(!isFit(S, seat) || p.away || p.terms.funeral || Object.values(p.hurt).some(Boolean));
}

export function validateStudio(S, seat, choice) {
  if (choice === undefined) return;
  if (!isStudio(S) || inBed(S, seat) || !choice ||
      !['sell', 'attack', 'bed'].includes(choice.k) ||
      (choice.k === 'attack' ? !S.humans.includes(choice.on) || choice.on === seat : choice.on !== null)) {
    throw new Error('Bad studio choice');
  }
}

export function settleStudio(S, sheets) {
  if (!isStudio(S)) return;
  const news = Object.fromEntries(S.humans.map(seat => {
    const forced = inBed(S, seat);
    const choice = !forced && sheets[seat]?.studio;
    return [seat, { who: seat, k: forced ? 'bed' : choice?.k || 'sell', on: choice?.on || null, forced }];
  }));
  const apply = (seat, effects) => {
    for (const [stat, amount] of Object.entries(effects)) adjust(S, seat, stat, amount, 'studio');
  };
  const losses = {};
  S.studioRivals = [];
  for (const seat of S.humans) {
    const visit = news[seat];
    if (visit.forced) continue;
    if (visit.k === 'attack') {
      const reply = news[visit.on];
      if (reply.on === seat) {
        visit.k = 'mutual';
        reply.k = 'mutual';
        apply(seat, { over: STUDIO.mutual.over });
        apply(reply.who, { over: STUDIO.mutual.over });
        S.studioRivals.push([seat, reply.who]);
      } else {
        const { over, word, target, sleeping } = STUDIO.attack;
        apply(seat, { over, word });
        losses[visit.on] = (losses[visit.on] || 0) + (reply.k === 'bed' ? sleeping : target);
      }
    } else if (visit.k === 'sell' || visit.k === 'bed') apply(seat, STUDIO[visit.k]);
  }
  for (const [seat, loss] of Object.entries(losses)) adjust(S, seat, 'over', loss, 'studio');
  S.studioNews = Object.values(news);
}

export function studioView(S, seat) {
  if (!hasFriends(S)) return {};
  return {
    studio: isStudio(S) && S.visit === 1 ? { forced: inBed(S, seat) } : null,
    studioNews: isStudio(S) && S.visit === 2 ? (S.studioNews || []).map(({ who, k, on }) => ({ who, k, on })) : []
  };
}

export function studioNoise(S, ids) {
  if (!hasFriends(S) || S.show !== S.length) return 0;
  return S.studioRivals?.some(pair => pair.every(id => ids.includes(id))) ? STUDIO.mutual.noise : 0;
}
