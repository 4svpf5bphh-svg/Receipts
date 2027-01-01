// Section 8 resolvers for six shows: court, Mrs Lamb's tin, pay & bills, beds/cars, and tour end.
import { reclaimBagMoney } from './bag.js';
import { chance, pick, roll, shuffle } from '../rules/dice.js';
import { PERK } from '../rules/debts.js';
import { receipt } from '../rules/state.js';
import { adjust, hurt } from './changes.js';
import { SHOWS, T } from '../rules/table.js';
import { envKey } from './choices.js';
import { tourLength, allSeats, boutSeats, GOODS, hasPerk, isHuman, lostPerk, MT } from './table.js';

export function resolveCourt(S, eff, rng) {
  if (!S.court) return null;
  const c = S.court;
  const accused = c.who;
  const plea = isHuman(S, accused)
    ? (eff[accused]?.vote || 'deny')
    : (S.people[accused].cash >= T.drinks && chance(rng, 0.3) ? 'drinks' : 'deny');
  if (plea === 'card') {
    delete S.people[accused].items.card;
    const paid = Math.min(S.people[c.by].cash, GOODS.card.costs);
    adjust(S, c.by, 'cash', -paid, 'court');
    adjust(S, accused, 'cash', paid, 'court');
    return { who: accused, k: c.k, plea, guilty: false, forGuilty: 0, forNot: 0 };
  }
  if (plea === 'drinks') {
    adjust(S, accused, 'cash', -T.drinks, 'court');
    adjust(S, accused, 'word', 2, 'court');
    return { who: accused, k: c.k, plea, guilty: false, forGuilty: 0, forNot: 0 };
  }
  if (plea === 'own') {
    adjust(S, accused, 'word', -2, 'court');
    adjust(S, accused, 'cash', -Math.min(S.people[accused].cash, T.fine), 'court');
    return { who: accused, k: c.k, plea, guilty: true, forGuilty: 0, forNot: 0 };
  }
  let forGuilty = 0, forNot = 0;
  const voters = allSeats(S).filter(id => id !== accused && id !== c.by && !S.people[id].out);
  for (const v of voters) {
    const w = isHuman(S, v) ? 2 : 1;
    let vote;
    if (isHuman(S, v)) {
      vote = eff[v]?.vote || null;
      if (!vote) continue;
      S.audit.votes.push({ show: S.show, voter: v, who: accused, vote });
    } else {
      const fond = (S.like[v]?.[accused] || 0) - (receipt(S, v, accused) ? 4 : 0);
      vote = chance(rng, fond >= 1 ? 0.25 : 0.65) ? 'guilty' : 'not';
    }
    if (vote === 'guilty') forGuilty += w;
    else forNot += w;
  }
  let guilty = forGuilty > forNot;
  if (forGuilty === forNot) {
    const tiePool = allSeats(S).filter(id => id !== accused && id !== c.by);
    const topWord = shuffle(rng, tiePool).sort((a, b) => S.people[b].word - S.people[a].word)[0];
    const tieVote = isHuman(S, topWord)
      ? (eff[topWord]?.vote || 'not')
      : ((S.like[topWord]?.[accused] || 0) < 0 ? 'guilty' : 'not');
    guilty = tieVote === 'guilty';
  }
  if (guilty) {
    adjust(S, accused, 'word', -8, 'court');
    adjust(S, accused, 'cash', -Math.min(S.people[accused].cash, T.fine), 'court');
  }
  return { who: accused, k: c.k, plea, guilty, forGuilty, forNot };
}

function shareableLie(lie) {
  return lie.kind !== 'cards' && (lie.kind !== 'env' || envKey(lie).k !== 'vote');
}

export function resolveTin(S, rng) {
  if (!S.tin) return null;
  const item = S.tin.item;
  const bids = Object.entries(S.bids).map(([who, n]) => ({ who, n }));
  const bidders = shuffle(rng, S.npcs).slice(0, 2);
  const hot = item === 'watch' || item === 'lesson';
  for (const npc of bidders) {
    const limit = hot ? MT.tinBid.npcWanted : MT.tinBid.npcOther;
    const maximum = Math.min(S.people[npc].cash, limit);
    if (maximum > 0) bids.push({ who: npc, n: 1 + Math.floor(roll(rng) * maximum) });
  }
  if (!bids.length) return { item, sold: false, price: 0, winner: null, diaryFact: null };
  const top = Math.max(...bids.map(b => b.n));
  const tied = bids.filter(b => b.n === top);
  const win = pick(rng, shuffle(rng, tied));
  for (const b of bids) {
    S.audit.bids.push({ show: S.show, who: b.who, item, n: b.n, won: b.who === win.who });
    if (b.who !== win.who && isHuman(S, b.who)) adjust(S, b.who, 'cash', b.n, 'tin');
  }
  if (!isHuman(S, win.who)) adjust(S, win.who, 'cash', -win.n, 'tin');
  let diaryFact = null;
  if (item === 'coach') S.coachNext = win.who;
  if (isHuman(S, win.who) && item !== 'coach') {
    if (item === 'photo') {
      S.people[win.who].items.photo = S.tin.target || pick(rng, S.npcs);
    } else if (item === 'diary') {
      const secret = S.audit.lies.filter(l => l.by !== win.who && shareableLie(l)).at(-1)
        || S.audit.changes.filter(c => c.by !== win.who).at(-1)
        || S.audit.bids.filter(b => isHuman(S, b.who) && b.who !== win.who && b.won).at(-1);
      diaryFact = secret ? { ...secret } : { kind: 'quiet', show: S.show };
      const about = secret?.by || secret?.who;
      if (about) S.facts[win.who].push({ show: S.show, about, k: 'diary', detail: secret });
    } else {
      S.people[win.who].items[item] = 1;
    }
  }
  return { item, sold: true, price: win.n, winner: win.who, diaryFact };
}

export function resolvePayAndBills(S, showResults, eff, plans = {}) {
  const pay = {}, billsPaid = {};
  const big = SHOWS[S.show - 1].big ? T.big : 1;
  for (const id of allSeats(S)) {
    const r = showResults.find(x => boutSeats(x).includes(id));
    if (!r) { if (isHuman(S, id)) pay[id] = { total: 0 }; continue; }
    const base = Math.round(T.pay[r.pos] * big);
    const starsPay = Math.round(r.stars * T.star * big);
    const champPay = S.champ === id ? T.champ : 0;
    const dock = (r.c ? r.events.some(e => e.k === 'kick' && e.by === id) : r.shooter === id) && !r.gave ? -Math.round(base / 2) : 0;
    let total = Math.max(0, base + starsPay + champPay + dock);
    const half = lostPerk(S, id, 'ex') ? -Math.round(total * PERK.ex.half) : 0;
    total = Math.max(0, total + half);
    adjust(S, id, 'cash', total, 'pay');
    if (isHuman(S, id)) pay[id] = { base, stars: starsPay, champ: champPay, dock, half, total };
  }
  reclaimBagMoney(S, plans);
  for (const seat of S.humans) {
    billsPaid[seat] = [];
    const p = S.people[seat];
    for (const b of (S.bills[seat] || []).filter(x => x.due <= S.show)) {
      if (!S.bills[seat].includes(b)) continue;
      if (p.cash >= b.n) {
        adjust(S, seat, 'cash', -b.n, 'bill');
        S.bills[seat] = S.bills[seat].filter(x => x !== b);
        billsPaid[seat].push({ who: b.who, n: b.n, how: 'paid' });
      } else {
        const due = b.n;
        const fb = eff[seat].bill || 'cannot';
        if (fb === 'part' && p.cash >= Math.ceil(b.n / 3) && !b.part) {
          const paid = p.cash;
          adjust(S, seat, 'cash', -paid, 'bill');
          b.n = Math.round((b.n - paid) * 1.2); b.due = S.show + 1; b.part = 1;
          billsPaid[seat].push({ who: b.who, n: paid, how: 'part' });
        } else if (fb === 'booker' && b.who !== 'booker' && !p.terms.lent) {
          p.terms.lent = 1;
          adjust(S, seat, 'office', -5, 'bill');
          S.bills[seat] = S.bills[seat].filter(x => x !== b);
          S.bills[seat].push({ who: 'booker', n: T.owed, due: S.show + 2 });
          billsPaid[seat].push({ who: b.who, n: b.n, how: 'booker' });
        } else {
          b.n = Math.round(b.n * MT.overdueScale); b.due = S.show + 2;
          if (b.who === 'burden') {
            if (!p.terms.warned) {
              p.terms.warned = S.show;
              adjust(S, seat, 'burn', 6, 'home');
              billsPaid[seat].push({ who: b.who, n: b.n, how: 'warn' });
            } else {
              p.terms.lost = S.show;
              S.bills[seat] = S.bills[seat].filter(x => x.who !== 'burden');
              if (p.burden === 'pills') {
                hurt(S, seat, 'knees', 4);
                adjust(S, seat, 'body', -20, 'home');
                p.awayUntil = S.show + 1;
                p.away = 'knees';
                S.bills[seat].push({ who: 'hammer', n: Math.round(due / 2), due: S.show + 3 });
              }
              if (p.burden === 'parents') {
                adjust(S, seat, 'burn', 15, 'home');
                if (S.show < tourLength(S)) p.terms.funeral = 1;
              }
              if (p.burden === 'family') adjust(S, seat, 'burn', 25, 'home');
              if (p.burden === 'drink') { adjust(S, seat, 'word', -10, 'home'); adjust(S, seat, 'body', -10, 'home'); }
              if (p.burden === 'business') { adjust(S, seat, 'word', -10, 'home'); adjust(S, seat, 'office', -10, 'home'); }
              billsPaid[seat].push({ who: b.who, n: b.n, how: 'lost' });
            }
          } else {
            adjust(S, seat, 'office', -12, 'bill');
            billsPaid[seat].push({ who: b.who, n: b.n, how: 'missed' });
          }
        }
      }
    }
  }
  return { pay, billsPaid };
}

export function settleEnd(S) {
  const ranked = S.humans.slice().sort((a, b) => {
    const na = S.people[a].nights, nb = S.people[b].nights;
    if (nb !== na) return nb - na;
    if (S.champ === a) return -1;
    if (S.champ === b) return 1;
    const la = S.results.findLastIndex(r => r.title && r.winner === a);
    const lb = S.results.findLastIndex(r => r.title && r.winner === b);
    if (lb !== la) return lb - la;
    const pa = S.line.findIndex(q => q.id === a), pb = S.line.findIndex(q => q.id === b);
    return (pa < 0 ? 99 : pa) - (pb < 0 ? 99 : pb);
  });
  const topNights = S.people[ranked[0]].nights;
  S.end = {
    winner: ranked[0],
    topNights,
    byLine: topNights === 0,
    table: ranked.map(id => ({ id, name: S.people[id].name, nights: S.people[id].nights, over: S.people[id].over })),
    lies: S.audit.lies,
    votes: S.audit.votes,
    bids: S.audit.bids,
    changes: S.audit.changes,
    stats: S.audit.stats,
    sorts: Object.fromEntries(S.humans.map(id => [id, S.people[id].sort]))
  };
  S.done = true;
}
