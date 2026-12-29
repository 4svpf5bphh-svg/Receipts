// Section 8 resolvers for six shows: court, Mrs Lamb's tin, pay & bills, beds/cars, and tour end.
import { chance, pick, shuffle } from '../rules/dice.js';
import { PERK } from '../rules/debts.js';
import { change, heal, injure, receipt } from '../rules/state.js';
import { SHOWS, T } from '../rules/table.js';
import { envKey } from './choices.js';
import { allSeats, hasPerk, isHuman, lostPerk, MT } from './table.js';

export function resolveCourt(S, eff, rng) {
  if (!S.court) return null;
  const c = S.court;
  const accused = c.who;
  const plea = isHuman(S, accused)
    ? (eff[accused]?.vote || 'deny')
    : (S.people[accused].cash >= T.drinks && chance(rng, 0.3) ? 'drinks' : 'deny');
  if (plea === 'drinks') {
    change(S, accused, 'cash', -T.drinks);
    change(S, accused, 'word', 2);
    return { who: accused, k: c.k, plea, guilty: false, forGuilty: 0, forNot: 0 };
  }
  if (plea === 'own') {
    change(S, accused, 'word', -2);
    change(S, accused, 'cash', -Math.min(S.people[accused].cash, T.fine));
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
    change(S, accused, 'word', -8);
    change(S, accused, 'cash', -Math.min(S.people[accused].cash, T.fine));
  }
  return { who: accused, k: c.k, plea, guilty, forGuilty, forNot };
}

function shareableLie(lie) {
  return lie.kind !== 'env' || envKey(lie).k !== 'vote';
}

export function resolveTin(S, rng) {
  if (!S.tin) return null;
  const item = S.tin.item;
  const bids = Object.entries(S.bids).map(([who, n]) => ({ who, n }));
  const bidders = shuffle(rng, S.npcs).slice(0, 2);
  const hot = item === 'watch' || item === 'lesson';
  for (const npc of bidders) {
    const max = Math.min(S.people[npc].cash, hot ? 34 : 28);
    const floor = hot ? 14 : 10;
    if (max >= floor) bids.push({ who: npc, n: floor + (chance(rng, 0.5) ? 6 : 0) + Math.floor((max - floor) * 0.4) });
  }
  if (!bids.length) return { item, sold: false, price: 0, winner: null, diaryFact: null };
  const top = Math.max(...bids.map(b => b.n));
  const tied = bids.filter(b => b.n === top);
  const win = pick(rng, shuffle(rng, tied));
  for (const b of bids) {
    if (isHuman(S, b.who)) S.audit.bids.push({ show: S.show, who: b.who, item, n: b.n, won: b.who === win.who });
    if (b.who !== win.who && isHuman(S, b.who)) change(S, b.who, 'cash', b.n);
  }
  if (!isHuman(S, win.who)) change(S, win.who, 'cash', -win.n);
  let diaryFact = null;
  if (isHuman(S, win.who)) {
    if (item === 'photo') {
      S.people[win.who].items.photo = S.tin.target || pick(rng, S.npcs);
    } else if (item === 'diary') {
      const secret = S.audit.lies.filter(l => l.by !== win.who && shareableLie(l)).at(-1)
        || S.audit.changes.filter(c => c.by !== win.who).at(-1)
        || S.audit.bids.filter(b => b.who !== win.who && b.won).at(-1);
      diaryFact = secret ? { ...secret } : { kind: 'quiet', show: S.show };
      const about = secret?.by || secret?.who;
      if (about) S.facts[win.who].push({ show: S.show, about, k: 'diary', detail: secret });
    } else {
      S.people[win.who].items[item] = 1;
    }
  }
  return { item, sold: true, price: win.n, winner: win.who, diaryFact };
}

export function resolvePayAndBills(S, showResults, eff) {
  const pay = {}, billsPaid = {};
  const big = SHOWS[S.show - 1].big ? T.big : 1;
  for (const id of allSeats(S)) {
    const r = showResults.find(x => x.a === id || x.b === id);
    if (!r) { if (isHuman(S, id)) pay[id] = { total: 0 }; continue; }
    const base = Math.round(T.pay[r.pos] * big);
    const starsPay = Math.round(r.stars * T.star * big);
    const champPay = S.champ === id ? T.champ : 0;
    const dock = r.shooter === id && !r.gave ? -Math.round(base / 2) : 0;
    let total = Math.max(0, base + starsPay + champPay + dock);
    const half = lostPerk(S, id, 'ex') ? -Math.round(total * PERK.ex.half) : 0;
    total = Math.max(0, total + half);
    change(S, id, 'cash', total);
    if (isHuman(S, id)) pay[id] = { base, stars: starsPay, champ: champPay, dock, half, total };
  }
  for (const seat of S.humans) {
    billsPaid[seat] = [];
    const p = S.people[seat];
    for (const b of (S.bills[seat] || []).filter(x => x.due <= S.show)) {
      if (p.cash >= b.n) {
        change(S, seat, 'cash', -b.n);
        S.bills[seat] = S.bills[seat].filter(x => x !== b);
        billsPaid[seat].push({ who: b.who, n: b.n, how: 'paid' });
      } else {
        const fb = eff[seat].bill || 'cannot';
        if (fb === 'part' && p.cash >= Math.ceil(b.n / 3) && !b.part) {
          const paid = p.cash;
          change(S, seat, 'cash', -paid);
          b.n = Math.round((b.n - paid) * 1.2); b.due = S.show + 1; b.part = 1;
          billsPaid[seat].push({ who: b.who, n: paid, how: 'part' });
        } else if (fb === 'booker' && b.who !== 'booker' && !p.terms.lent) {
          p.terms.lent = 1;
          change(S, seat, 'office', -5);
          S.bills[seat] = S.bills[seat].filter(x => x !== b);
          S.bills[seat].push({ who: 'booker', n: T.owed, due: S.show + 2 });
          billsPaid[seat].push({ who: b.who, n: b.n, how: 'booker' });
        } else {
          b.n = Math.round(b.n * 1.15); b.due = S.show + 2;
          if (b.who === 'burden') {
            if (!p.terms.warned) {
              p.terms.warned = S.show;
              change(S, seat, 'burn', 6);
              billsPaid[seat].push({ who: b.who, n: b.n, how: 'warn' });
            } else {
              p.terms.lost = S.show;
              S.bills[seat] = S.bills[seat].filter(x => x.who !== 'burden');
              if (p.burden === 'pills') { injure(S, seat, 'knees', 3); p.out = 1; }
              if (p.burden === 'family') change(S, seat, 'burn', 25);
              if (p.burden === 'drink') { change(S, seat, 'word', -10); change(S, seat, 'body', -10); }
              if (p.burden === 'business') { change(S, seat, 'word', -10); change(S, seat, 'office', -10); }
              billsPaid[seat].push({ who: b.who, n: b.n, how: 'lost' });
            }
          } else {
            change(S, seat, 'office', -12);
            billsPaid[seat].push({ who: b.who, n: b.n, how: 'missed' });
          }
        }
      }
    }
  }
  return { pay, billsPaid };
}

export function resolveNights(S, eff) {
  const nights = {};
  for (const seat of S.humans) {
    const p = S.people[seat];
    const ride = eff[seat].ride;
    const mutual = ride && isHuman(S, ride) && eff[ride].ride === seat;
    let bed = eff[seat].bed || 'car';
    const roomCost = bed === 'motel' ? (mutual ? MT.mateMotel : T.cost.motel) : T.cost[bed];
    const petrol = mutual ? MT.matePetrol : ride ? T.petrol : T.petrol * 2;
    if (p.cash < roomCost) bed = 'car';
    const paidRoom = bed === 'motel' ? (mutual ? MT.mateMotel : T.cost.motel) : T.cost[bed];
    change(S, seat, 'cash', -Math.min(p.cash, paidRoom + petrol));
    const pillAfter = p.pilled ? T.pill.after : 0;
    const strapLoss = p.strapped === S.show ? 12 : 0;
    const drinkBody = hasPerk(S, seat, 'drink') ? PERK.drink.heal : lostPerk(S, seat, 'drink') ? PERK.drink.gone : 0;
    const famBurn = hasPerk(S, seat, 'family') ? PERK.family.ease : lostPerk(S, seat, 'family') ? PERK.family.gone : 0;
    change(S, seat, 'body', T.heal[bed] + pillAfter - strapLoss + drinkBody);
    change(S, seat, 'burn', T.ease[bed] + famBurn + (mutual ? -4 : 0));
    heal(p, 1);
    p.pilled = 0; p.out = 0; p.marks = {};
    if (p.items?.coach) delete p.items.coach;
    let learned = null;
    if (mutual) {
      const secret = S.audit.lies.filter(l => l.show === S.show && l.by === ride && shareableLie(l) && (l.to === seat || l.about === seat)).at(-1)
        || S.audit.lies.filter(l => l.show === S.show && l.by === ride && shareableLie(l)).at(-1)
        || S.audit.changes.filter(c => c.show === S.show && c.by === ride).at(-1)
        || (S.refBought === ride ? { show: S.show, kind: 'ref', by: ride } : null);
      if (secret) {
        learned = { kind: 'secret', about: ride, detail: secret };
        S.facts[seat].push({ show: S.show, about: ride, k: 'car', detail: secret });
      } else {
        learned = { kind: 'asleep', about: ride };
      }
    }
    nights[seat] = { bed, ride: mutual ? ride : null, cost: paidRoom + petrol, learned };
  }
  for (const npc of S.npcs) {
    change(S, npc, 'body', T.heal.motel);
    change(S, npc, 'burn', T.ease.motel);
    heal(S.people[npc], 1);
    S.people[npc].out = 0;
  }
  return nights;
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
