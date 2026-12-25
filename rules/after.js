// When everybody has been paid. Dates, hands in the air, who has what tomorrow, and anybody who wants a word.
import { T } from './table.js';
import { here, note, seatOf, sealed, transfer } from './state.js';
import { canHold, count, dates, giveJobs, level, nextCard } from './week.js';
import { canBank } from './tin.js';
import { pending, cashOf, settle, settleWhere } from './deals.js';
import { rename } from './office.js';
import { canCall, court, ownUp } from './court.js';

// Why somebody wants it left where it is, and why somebody wants it in the bank.
export const WHY = { no: ['need', 'trouble', 'who', 'quiet'], yes: ['safe', 'share', 'light'] };
export function* after(S) {
  rename(S);
  if (S.day === T.last) return;
  yield* dates(S);
  if (S.day === T.last - 1) yield* names(S);
  nextCard(S);
  yield* hands(S);
}
function* hands(S) {
  const people = here(S),
    n = S.next,
    top = n.matches.find((m) => m.top),
    bank = canBank(S);
  const owed = Object.fromEntries(people.map((id) => [id, pending(S).filter((x) => x.a === id && x.k.startsWith('after'))]));
  const got = yield* sealed(
    S,
    'count',
    Object.fromEntries(
      people.map((id) => [
        id,
        {
          ask: 'count', bank, able: canHold(S),
          shirt: top && [top.w, top.l].includes(id) ? n.free.filter((x) => x !== id) : null,
          owes: owed[id].map((x) => ({ to: x.b, n: cashOf(x.k) })),
          sue: canCall(S, id)
        }
      ])
    )
  );
  if (bank) vote(S, people, got);
  const chose = (k) => Object.fromEntries(people.map((id) => [id, got[id]?.[k]]));
  giveJobs(S, chose('tin'), Object.fromEntries(top ? [top.w, top.l].map((id) => [id, got[id]?.shirt]) : []));
  settleWhere(S, ['tin'], (a, b) => (canHold(S).includes(b) ? got[a]?.tin === b : 'lapsed'));
  settleWhere(S, ['shirt'], (a, b) => (n.free.includes(b) ? got[a]?.shirt === b : 'lapsed'));
  for (const id of people)
    owed[id].forEach(({ d, b, k }, i) => {
      const sum = cashOf(k),
        pays = !!got[id]?.pay?.[i] && seatOf(S, id).cash >= sum && b !== S.gone;
      if (pays) transfer(S, id, b, sum, 'promised');
      settle(S, d, id, b, k, pays ? 'kept' : 'broken');
    });
  yield* court(S, Object.fromEntries(people.filter((id) => got[id]?.sue).map((id) => [id, got[id].sue])));
}
// Most hands wins. Everybody has to say why, and the game remembers it.
function vote(S, people, got) {
  const up = Object.fromEntries(people.map((id) => [id, !!got[id]?.bank])),
    why = {};
  for (const id of people) {
    const list = WHY[up[id] ? 'yes' : 'no'];
    why[id] = list.includes(got[id]?.why) ? got[id].why : list[0];
  }
  S.banking = people.filter((id) => up[id]).length > people.length / 2;
  note(S, 'all', 'bankVote', { up, why, passed: S.banking, lid: S.lid });
  settleWhere(S, ['bank'], (a) => up[a]);
  settleWhere(S, ['keep'], (a) => !up[a]);
}
// The night before the last show. Two of them go in the ring, and one of those two goes home.
function* names(S) {
  const people = here(S);
  const own = yield* sealed(S, 'own', Object.fromEntries(people.filter((id) => seatOf(S, id).signed && !seatOf(S, id).owned).map((id) => [id, { ask: 'own' }])));
  for (const id of people) if (own[id]?.own) ownUp(S, id);
  const pairs = level(S).filter((p) => p.every((id) => id !== S.gone)),
    sure = S.seats.filter((p) => p.owned && p.id !== S.gone).map((p) => p.id).slice(0, 2);
  if (sure.length < 2) {
    const got = yield* sealed(S, 'names', Object.fromEntries(people.map((id) => [id, { ask: 'names', pairs, sure }])));
    const ballot = {};
    const votes = {};
    for (const id of people) {
      const a = got[id] || {};
      const pair = pairs[a.pair];
      const said = pair && !sure.length ? pair : S.cast.includes(a.who) && a.who !== S.gone && !sure.includes(a.who) ? [a.who] : pair ? pair.filter((x) => !sure.includes(x)).slice(0, 1) : [];
      votes[id] = said;
      for (const who of said) ballot[id + '|' + who] = who;
    }
    S.pair = [...sure, ...count(S, ballot, 'names').filter((x) => !sure.includes(x))].slice(0, 2);
    S.pairVotes = votes;
    if (S.pair.length < 2) S.pair = [...S.pair, ...people.filter((x) => !S.pair.includes(x))].slice(0, 2);
    note(S, 'all', 'names', { votes, pair: S.pair, sure });
  } else {
    S.pair = sure;
    S.pairVotes = {};
    note(S, 'all', 'names', { votes: {}, pair: S.pair, sure });
  }
}

