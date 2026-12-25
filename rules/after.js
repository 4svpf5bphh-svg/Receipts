// When everybody has been paid. Dates, hands in the air, who has what tomorrow, and anybody who wants a word.
import { T } from './table.js';
import { here, lot, note, seatOf, sealed, staying, transfer } from './state.js';
import { canHold, count, dates, giveJobs, level, nextCard } from './week.js';
import { canBank } from './tin.js';
import { pending, cashOf, neverMind, settle, settleWhere } from './deals.js';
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
    able = canHold(S),
    bank = canBank(S);
  // It's only now that everybody knows who could have been given what.
  const can = { tin: (a, b) => canHold(S).includes(b), shirt: (a, b) => n.free.includes(b) && !!top && [top.w, top.l].includes(a) };
  for (const { d, a, b, k } of pending(S)) if (can[k] && !can[k](a, b)) settle(S, d, a, b, k, 'lapsed');
  neverMind(S);
  const owed = Object.fromEntries(people.map((id) => [id, pending(S).filter((x) => x.a === id && x.k.startsWith('after'))]));
  const got = yield* sealed(
    S,
    'count',
    Object.fromEntries(
      people.map((id) => [
        id,
        {
          ask: 'count', bank, able,
          shirt: top && [top.w, top.l].includes(id) ? able : null,
          owes: owed[id].map((x) => ({ to: x.b, n: cashOf(x.k) })),
          sue: canCall(S, id)
        }
      ])
    )
  );
  if (bank) vote(S, people, got);
  const chose = (k) => Object.fromEntries(people.map((id) => [id, got[id]?.[k]]));
  giveJobs(S, chose('tin'), Object.fromEntries(top ? [top.w, top.l].map((id) => [id, got[id]?.shirt]) : []));
  settleWhere(S, ['tin'], (a, b) => got[a]?.tin === b);
  settleWhere(S, ['shirt'], (a, b) => got[a]?.shirt === b);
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
  const people = here(S),
    first = S.log.filter(({ event }) => event.k === 'ownedUp').map(({ event }) => event.who);
  const own = first.length >= 2 ? {} : yield* sealed(S, 'own', Object.fromEntries(people.filter((id) => seatOf(S, id).signed && !seatOf(S, id).owned).map((id) => [id, { ask: 'own' }])));
  // Keep the places already promised. Draw lots if the last hands go up together.
  const hands = people.filter((id) => own[id]?.own && ownUp(S, id));
  const full = first.length + hands.length > 2;
  const sure = [...first, ...(full ? lot(S, hands, 'last places') : hands)].slice(0, 2);
  if (sure.length < 2) {
    // The people at home miss the vote, but they'll be back for the match.
    const pairs = sure.length ? [] : level(S),
      eligible = staying(S).filter((x) => !sure.includes(x)),
      asks = Object.fromEntries(people.map((id) => [id, { ask: 'names', pairs, sure, free: eligible.filter((x) => x !== id) }]));
    const got = yield* sealed(S, 'names', asks);
    const ballot = {};
    const votes = {};
    for (const id of people) {
      const a = got[id] || {};
      const pair = Number.isInteger(a.pair) && pairs[a.pair];
      const said = pair || (asks[id].free.includes(a.who) ? [a.who] : []);
      votes[id] = said;
      for (const who of said) ballot[id + '|' + who] = who;
    }
    const order = count(S, ballot, 'names', { eligible, worst: true }),
      hands = (x) => Object.values(ballot).filter((y) => y === x).length,
      [last, next] = order.slice(1 - sure.length);
    S.pair = [...sure, ...order].slice(0, 2);
    S.pairVotes = votes;
    note(S, 'all', 'names', { votes, pair: S.pair, sure, order, level: !!next && hands(last) === hands(next) });
  } else {
    S.pair = sure;
    S.pairVotes = {};
    note(S, 'all', 'names', { votes: {}, pair: S.pair, sure, draw: full && hands.length > 1 });
  }
}

