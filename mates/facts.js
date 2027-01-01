import { pick, shuffle } from '../rules/dice.js';
import { allSeats, rngOf } from './table.js';

export function backstageFact(S, seat, who, subject = null) {
  const facts = [];
  for (const about of allSeats(S).filter(id => subject ? id === subject : id !== seat && id !== who)) {
    const p = S.people[about];
    if (p.marks?.belt || p.lastBooker === S.show - 1) facts.push({ about, k: 'booker' });
    if (p.cash < 15) facts.push({ about, k: 'short' });
    if (p.body < 35) facts.push({ about, k: 'hurt' });
    for (const r of S.receipts) {
      if (r.by === about) facts.push({ about, k: 'receipt', on: r.on });
    }
  }
  const unheard = facts.filter(f => !S.facts[seat].some(known => known.about === f.about && known.k === f.k && known.on === f.on));
  const fact = pick(rngOf(S.prevRoll, 'gossip', S.show, seat, who), unheard);
  return fact ? { ...fact, show: S.show, from: who } : null;
}

// Draw three made-up stories each night from the same kinds as true stories, using only public state.
export function fakeStories(S, seat, who, about) {
  const others = allSeats(S).filter(id => id !== seat && id !== who && id !== about);
  const rng = rngOf(S.prevRoll, 'fake-stir', S.show, seat, who, about);
  const third = others.length ? pick(rng, others) : who;
  const pool = [
    { k: 'booker' },
    { k: 'short' },
    { k: 'hurt' },
    { k: 'receipt', on: who }
  ];
  if (S.show >= 2) {
    pool.push({ k: 'ref' }, { k: 'finish' });
    if (S.humans.includes(about) && third !== who) {
      pool.push({ k: 'promised', on: third }, { k: 'told', on: third });
    }
  }
  const tin = S.lastShow?.tin || S.last?.tin;
  if (S.show >= 3 && tin?.sold && S.humans.includes(about)) {
    pool.push({ k: 'bid', item: tin.item, n: tin.price });
  }
  return shuffle(rng, pool).slice(0, 3);
}

// Turn private records into claims that can be said aloud.
export function claimOf(fact) {
  if (!fact) return null;
  if (fact.k === 'card') return { story: 'card', on: fact.on };
  const detail = fact.detail;
  if (!detail) return { story: fact.k, ...(fact.on ? { on: fact.on } : {}) };
  if (detail.kind === 'stir') return { story: 'told', on: detail.to, subject: detail.about, said: detail.story };
  if (detail.kind === 'env') return { story: 'promised', on: detail.to, ask: detail.ask, val: detail.val };
  if (detail.kind === 'ref') return { story: 'ref' };
  if (detail.win) return { story: 'finish', on: detail.win };
  if (detail.item) return { story: 'bid', item: detail.item, n: detail.n };
  return null;
}
