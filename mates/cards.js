import { chance, pick, roll, shuffle } from '../rules/dice.js';
import { grudge } from '../rules/state.js';
import { markUnseen } from './aims.js';
import { adjust } from './changes.js';
import { CARDS, hasFriends } from './plus.js';
import { boutOf, opponents, rngOf } from './table.js';

export const CARD_ANSWERS = ['straight', 'cheat', 'call', 'fold'];

function table(S) {
  const stake = CARDS.stakes[S.show];
  if (!hasFriends(S) || S.visit !== 1 || !stake) return null;
  const rng = rngOf(S.prevRoll, 'cards', S.show);
  const rivals = S.humans.flatMap(seat => opponents(boutOf(S, seat), seat));
  const opposed = id => rivals.filter(rival => rival === id).length;
  const players = shuffle(rng, S.npcs).sort((a, b) => opposed(a) - opposed(b)).slice(0, 3);
  const entries = players.map(id => {
    const cheats = chance(rng, CARDS.cheat[id] || 0);
    return { id, rank: roll(rng), cheats, action: cheats ? 'cheat' : 'straight' };
  });
  const caller = pick(rng, entries.filter(entry => !entry.cheats));
  if (caller && chance(rng, CARDS.call)) caller.action = 'call';
  const watched = pick(rng, entries);
  const tell = who => Number(chance(rngOf(S.seed, 'card habit', who), 0.5));
  const habit = (tell(watched.id) + Number(!watched.cheats)) % 2;
  return { stake, entries, players, watched, habit, tell };
}

const rankOf = (S, seat) => roll(rngOf(S.prevRoll, 'hand', S.show, seat));
const quality = rank => rank < CARDS.poor ? 'poor' : rank < CARDS.fair ? 'fair' : 'good';

export function cardOption(S, seat) {
  const game = table(S);
  if (!game) return null;
  const { stake, players, watched, habit } = game;
  return {
    stake, players,
    opponent: opponents(boutOf(S, seat), seat).some(id => players.includes(id)),
    hand: quality(rankOf(S, seat)),
    watched: watched.id, habit,
    known: Object.entries(S.cardKnowledge?.[seat] || {}).map(([who, tell]) => ({ who, tell }))
  };
}

export function cardView(S, seat) {
  if (!hasFriends(S)) return {};
  return {
    cards: cardOption(S, seat),
    cardNews: S.cardResult?.show === S.show && S.cardResult.players.includes(seat)
      ? { ...structuredClone(S.cardResult.public), ...structuredClone(S.cardResult.private[seat] || {}) } : null
  };
}

function take(S, id, stake, amount) {
  if (!S.humans.includes(id)) return;
  const paid = adjust(S, id, 'cash', amount - stake, 'cards');
  if (paid !== amount - stake) {
    const due = Math.max(0, paid - (amount - stake));
    S.bills[id].push({ who: 'cards', due: S.show, n: due });
  }
}

export function settleCards(S, seats, source) {
  if (!seats.length) return;
  const game = table(source);
  const { stake, entries, tell } = game;
  // Whole dollars only: half of $15 back is $7.
  const back = Math.floor(stake * CARDS.foldBack);
  const humans = seats.map(({ id, action }) => ({ id, action, rank: rankOf(source, id), cheats: action === 'cheat' }));
  const all = [...entries, ...humans];
  const cheats = all.filter(p => p.cheats);
  const calls = all.filter(p => p.action === 'call');
  const folded = all.filter(p => p.action === 'fold');
  const publicNews = { dealer: game.players[0], winner: null, prize: 0, called: calls.map(p => p.id), caught: [] };
  const privateNews = {};
  for (const p of folded) {
    privateNews[p.id] = { saw: cheats.map(ch => ch.id) };
    const know = ((S.cardKnowledge ??= {})[p.id] ??= {});
    for (const npc of entries) know[npc.id] = tell(npc.id);
  }
  if (calls.length && cheats.length) {
    publicNews.caught = cheats.map(p => p.id);
    const prize = Math.floor(stake * cheats.length * 2 / calls.length);
    for (const p of all) {
      if (p.cheats) {
        take(S, p.id, stake, -stake);
        adjust(S, p.id, 'word', CARDS.caughtWord, 'cards');
        for (const mate of humans.filter(h => !h.cheats)) grudge(S, mate.id, p.id, 'cards');
      } else {
        take(S, p.id, stake, stake + (p.action === 'call' ? prize : 0));
      }
    }
  } else {
    for (const p of calls) adjust(S, p.id, 'word', CARDS.wrongWord, 'cards');
    const eligible = cheats.length ? cheats : all.filter(p => p.action === 'straight');
    const winner = eligible.slice().sort((a, b) => b.rank - a.rank)[0];
    const prize = all.length * stake - folded.length * back;
    if (winner) { publicNews.winner = winner.id; publicNews.prize = prize; }
    for (const p of all) {
      take(S, p.id, stake, p === winner ? prize : p.action === 'fold' ? back : 0);
    }
    for (const p of humans.filter(h => h.cheats)) {
      privateNews[p.id] = { gotAway: true };
      markUnseen(S, p.id, 'cards');
      S.audit.lies.push({ kind: 'cards', by: p.id, show: S.show });
      S.audit.stats[p.id].lies++;
    }
  }
  S.cardResult = { show: S.show, players: humans.map(h => h.id), public: publicNews, private: privateNews };
  for (const p of folded) {
    for (const { id } of cheats) S.facts[p.id].push({ k: 'cards', about: id, show: S.show });
  }
}
