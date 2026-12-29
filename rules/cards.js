import { boutOf } from './booker.js';
import { chance, clamp, pick, roll, shuffle, weighted } from './dice.js';
import { change, debt, fit, grudge, log, owe, warm } from './state.js';
import { firstOf, seats, tourOf } from './table.js';
import { PLUS, plusDraw, plusOn, plusState, tourDay } from './plus.js';
import { learn } from './stir.js';

const C = PLUS.cardGame;
const game = (S, id) => S.plus?.tables?.[id];
const stream = (S, salt, show) => plusDraw(S, C.salt ^ salt, show);

function table(S, id) {
  const tables = (plusState(S).tables ??= {});
  if (!tables[id]) {
    const rng = stream(S, C.habitsSalt, 0);
    const habits = Object.fromEntries(Object.keys(C.cheat).map(x => [x, Math.floor(roll(rng) * C.habits)]));
    tables[id] = { habits, knows: {}, read: {}, seen: 0 };
  }
  return tables[id];
}

export function prepareCards(S, id) {
  if (!plusOn('cards')) return;
  const g = table(S, id), tour = tourOf(S.show), first = firstOf(S.show);
  if (g.tour !== tour) {
    const rng = stream(S, C.nightsSalt, first);
    g.tour = tour;
    g.nights = C.nights.map(pair => pick(rng, pair));
    g.targets = [];
  }
  if (S.stage !== 'town' || !g.nights.includes(tourDay(S)) || g.hand?.show === S.show) return;
  const b = boutOf(S, id), rng = stream(S, C.handSalt);
  const free = seats(S).filter(x => ![id, b.a, b.b, b.third, ...C.out].includes(x) && fit(S, x));
  if (free.length < C.tableSize) return;
  const x = pick(rng, free.filter(x => !g.targets.includes(x)));
  if (!x) return;
  const others = shuffle(rng, free.filter(y => x !== y)).slice(0, C.tableSize - 1);
  const players = shuffle(rng, [x, ...others]);
  const cheat = chance(rng, C.cheat[x] || 0), rank = weighted(rng, C.rank.map((w, i) => [i, w]));
  if (S.seen.includes('cards')) {
    g.habits.birdie = 0;
    g.knows.birdie = true;
  }
  const habit = C.cheat[x] ? (cheat ? g.habits[x] : 1 - g.habits[x]) : Math.floor(roll(rng) * C.habits);
  const key = x + '-' + habit;
  const version = g.read[key] || 0;
  const winner = pick(rng, players.filter(y => !(x === 'colt' && habit === 1 && x === y)));
  g.targets.push(x);
  g.hand = { show: S.show, tour, players, x, habit, key, version, cheat, rank,
    winner, stake: C.stakes[tour - 1], index: (tour - 1) * C.nights.length + C.nights.findIndex(pair => pair.includes(tourDay(S))), playedBefore: g.seen, win: roll(rng), fold: roll(rng) };
}

export function cardOffer(S, id) {
  const q = game(S, id)?.hand, b = boutOf(S, id);
  return plusOn('cards') && q?.show === S.show && !q.played && S.time > 0 && S.people[id].cash >= q.stake &&
    !q.players.some(x => [b?.a, b?.b, b?.third].includes(x)) ? q : null;
}
export function cardKnow(S, id, x) {
  const g = game(S, id);
  return g?.knows[x] ? g.habits[x] : null;
}
export const cardFoldOdds = (S, id) => clamp(C.fold + S.people[id].word * C.word, C.foldMin, C.foldMax);
export const canRaise = (S, id, q) => !q.players.some(x => debt(S, id, x));
export const cardChoices = (S, id, q) => ['straight', 'call', ...(canRaise(S, id, q) ? ['credit'] : []), 'listen'];
const winOdds = (q, cheat) => C.win[q.rank] * (cheat ? C.cheatFactor : 1);
export function cardBest(S, id, q) {
  const known = cardKnow(S, id, q.x);
  const cheat = known === null ? C.cheat[q.x] || 0 : Number(known === q.habit);
  const win = winOdds(q, false) * (1 - cheat) + winOdds(q, true) * cheat;
  const fold = cardFoldOdds(S, id);
  const estimates = {
    straight: win * C.winPot,
    call: cheat * C.calledPot,
    credit: fold * C.winPot + (1 - fold) * (win * C.raisePot - (1 - win) * C.debt),
    listen: 0
  };
  return cardChoices(S, id, q).sort((a, b) => estimates[b] - estimates[a])[0];
}

export function openCards(S, id) {
  const q = cardOffer(S, id);
  if (!q) throw new Error('The game has moved on');
  S.plus.page = { ...q, kind: 'cards', step: 'table', back: 'back' };
  S.stage = 'plus';
}

function reveal(S, id, q) {
  if (C.cheat[q.x]) game(S, id).knows[q.x] = true;
  if (!q.cheat) return;
  const other = q.players.find(x => x !== q.x);
  S.known = (S.known || []).filter(o => !(o.to === id && o.on === other && o.by === q.x));
  S.known.push({ to: id, on: other, by: q.x, from: id, k: 'cards', fact: true, show: S.show });
}
function finishCards(S, id, q, k) {
  if (!cardChoices(S, id, q).includes(k)) throw new Error('You can’t do that with this hand');
  let take = 0, owed = 0;
  const won = q.win < winOdds(q, q.cheat);
  if (k === 'call') {
    reveal(S, id, q);
    if (q.cheat) {
      take = q.stake * C.calledPot;
      change(S, q.x, 'cash', -q.stake);
      warm(S, q.x, id, -C.likeCost);
    } else {
      change(S, id, 'word', -C.wordCost);
      grudge(S, q.x, id, 'cardsCall');
    }
    q.answer = q.cheat ? 'caught' : 'wrong';
  } else if (k === 'listen') {
    reveal(S, id, q);
    const x = q.players.find(x => x !== q.x);
    q.fact = { k: 'agenda', who: x, agenda: { ...S.people[x].agenda } };
    learn(S, id, q.fact, q.x);
    q.answer = 'listen';
  } else if (k === 'credit' && q.fold < cardFoldOdds(S, id)) {
    take = q.stake * C.winPot;
    q.answer = 'folded';
  } else {
    q.answer = won ? k === 'credit' ? 'raised' : 'won' : k === 'credit' ? 'debt' : q.cheat ? 'lostCheat' : 'lost';
    if (won) take = q.stake * (k === 'credit' ? C.raisePot : C.winPot);
    if (!won && k === 'credit') {
      q.creditor = q.players.slice().sort((a, b) => S.people[b].cash - S.people[a].cash)[0];
      owed = q.stake * C.debt;
      owe(S, id, q.creditor, owed);
    }
  }
  change(S, id, 'cash', take);
  q.take = take;
  const outcomes = (game(S, id).outcomes ??= {});
  q.repeat = outcomes[q.answer] || 0;
  outcomes[q.answer] = q.repeat + 1;
  if (q.answer === 'caught') {
    const seen = (game(S, id).caught ??= {});
    q.caught = seen[q.x] || 0;
    seen[q.x] = q.caught + 1;
    if (q.caught) {
      q.caughtRepeat = game(S, id).caughtRepeat || 0;
      game(S, id).caughtRepeat = q.caughtRepeat + 1;
    }
  }
  if (q.answer === 'wrong' && q.x === 'presidente') {
    q.presWrong = game(S, id).presWrong || 0;
    game(S, id).presWrong = q.presWrong + 1;
  }
  if (q.answer === 'listen') {
    const kind = q.cheat ? 'cheat' : q.x === 'presidente' ? 'pres' : 'honest';
    const seen = (game(S, id).listens ??= {});
    q.listenN = seen[kind] || 0;
    seen[kind] = q.listenN + 1;
  }
  log(S, { k: 'cards', by: id, answer: k, outcome: q.answer, cash: take - q.stake, owed });
}
export function cardsAct(S, id, a, close) {
  const q = S.plus.page;
  if (q.step === 'table') {
    if (a.k === 'past') return close();
    if (a.k !== 'sit' || !cardOffer(S, id)) throw new Error('You can’t sit in');
    const g = game(S, id);
    q.step = 'hand';
    S.time--;
    change(S, id, 'cash', -q.stake);
    g.hand.played = true;
    g.read[q.key] = q.version + 1;
    g.seen++;
  } else if (q.step === 'hand') finishCards(S, id, q, a.k);
}
