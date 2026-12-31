// Computer mates (straight, dealer, snake) and check bots. Every bot reads ONLY view(tour, seat).
import { botFriend } from './friends.js';
import { chance, pick } from '../rules/dice.js';
import { T } from '../rules/table.js';
import { envelopeConflicts, envKey, finishOptions, optionsForReply } from './choices.js';
import { roadChoice, roadOutcome } from './road.js';
import { offerOptions, projectVisit } from './offers.js';
import { botMoves } from './moves.js';
import { lieChoice } from './three-match.js';
import { hasFriends } from './plus.js';
import { claimOf, fakeStories } from './facts.js';
import { tourLength, bookedLoss, CLOSER_RULES, MT, rival, rngOf, showInfo } from './table.js';

function botRng(v, tag) {
  return rngOf(v.prevRoll, 'bot', v.turn, v.seat, tag);
}

function leaderId(v) {
  const max = Math.max(0, ...v.humans.map(id => v.roster[id].nights));
  if (!max) return null;
  const top = v.humans.filter(id => v.roster[id].nights === max);
  return top.includes(v.seat) ? null : top[0];
}

export function fillVisit1(v, style = 'mate', opts = {}) {
  if (v.me.out || v.me.terms.funeral) return { visit: 1, ...(v.me.terms.funeral ? { funeral: 'go' } : {}) };
  if (style === 'idle') return { visit: 1, doctor: v.me.needsDoctor ? (v.me.cash >= T.pill.cost ? 'pill' : 'out') : null, things: [], stir: null, bid: 0, strap: false };
  const rng = botRng(v, style);
  const sort = style === 'mate' ? (opts.sort || 'straight') : style;
  const answer = v.offer && style !== 'offerNo' && (style === 'offerYes' || chance(rng, sort === 'snake' ? 0.35 : 0.75))
    ? offerOptions(v.offer)[0] : null;
  const road = roadChoice(v.road, v.me.cash, style, sort, rng);
  const me = projectVisit(v.me, v.offer, answer, roadOutcome(v.road, road, v.prevRoll, v.seat).changes);
  let cash = me.cash;
  let doctor = null;
  if (me.needsDoctor) {
    doctor = cash >= T.pill.cost ? 'pill' : 'out';
    if (doctor === 'out') return { visit: 1, doctor, ...(answer ? { offer: answer } : {}), ...(road !== undefined ? { road } : {}) };
    if (doctor === 'pill') cash -= T.pill.cost;
  }
  const strap = Object.values(me.hurt || {}).some(Boolean) && cash >= MT.strapPrice && style !== 'casual';
  if (strap) cash -= MT.strapPrice;

  const things = [];
  const mates = v.humans.filter(id => id !== v.seat);
  const b = v.myBout;
  const opp = rival(b, v.seat);
  const used = new Set();

  // Give the friend as much as possible through an offer they can use.
  const kingmaker = style === 'kingmaker' && mates.includes(opts.target);
  const enemy = kingmaker ? mates.find(id => id !== opts.target) : null;
  if (kingmaker && cash >= 10) {
    const ask = [30, 20, 10].find(n => cash >= n);
    things.push({ do: 'env', to: opts.target, ask: 'ride', give: { k: 'cash', n: ask } });
    cash -= ask;
    used.add(opts.target);
  }

  // Send an envelope to a mate (mates send at least half the nights, often every night!).
  const sendChance = style === 'casual' ? 0.35 : style === 'climber' ? 0.75 : 0.85;
  for (const m of mates) {
    if (things.length >= T.things || used.has(m) || kingmaker) continue;
    if (!chance(rng, sendChance)) continue;
    const asks = (v.envelopeChoices[m] || []).filter(o => !o.blocked);
    const pref = [
      asks.find(o => o.ask === 'lie'),
      asks.find(o => o.ask === 'stay'),
      asks.find(o => o.ask === 'shot'),
      asks.find(o => o.ask === 'kick'),
      asks.find(o => o.ask === 'ringside'),
      asks.find(o => o.ask === 'work'),
      asks.find(o => o.ask === 'vote'),
      asks.find(o => o.ask === 'ride')
    ].filter(Boolean)[0];
    if (!pref) continue;
    const val = pref.ask === 'work' ? (style === 'workEasy' ? 'easy' : style === 'workAllout' ? 'allout' : 'crowd')
      : pref.ask === 'vote' ? (v.court?.who === v.seat ? 'not' : 'guilty')
      : pref.vals ? pref.vals[0] : null;
    let give = { k: 'none', n: 0 };
    if (['lie', 'kick', 'shot', 'stay'].includes(pref.ask)) {
      if (cash >= 20 && (sort === 'dealer' || sort === 'snake' || chance(rng, 0.55))) {
        give = { k: 'cash', n: 20 }; cash -= 20;
      } else if (cash >= 10 && chance(rng, 0.5)) {
        give = { k: 'cash', n: 10 }; cash -= 10;
      } else {
        give = { k: 'favour', n: 0 };
      }
    }
    things.push({ do: 'env', to: m, ask: pref.ask, val, give });
    used.add(m);
  }

  // A friend is worth more than a chat about work, a vote or a lift, and less than a word with the booker.
  const friend = style === 'mate' ? botFriend(v, sort, true) : null;
  const spare = things.findIndex(t => ['work', 'vote', 'ride'].includes(t.ask));
  if (friend && spare >= 0) things.splice(spare, 1, { do: 'npc', who: friend, k: 'hang' });

  // Remaining things: booker finish/belt, mic callout, ref, or NPC hang/shot.
  if (things.length < T.things && bookedLoss(b, v.seat) && (b.title || style !== 'casual') && (style !== 'kingmaker' || opp !== opts.target)) {
    things.push({ do: 'booker', k: 'finish' });
  }
  if (!kingmaker && things.length < T.things && v.champ !== v.seat && style !== 'casual') {
    things.push({ do: 'booker', k: 'belt' });
  }
  if (things.length < T.things && v.champ !== v.seat) {
    things.push({ do: 'mic', k: kingmaker ? 'sell' : 'call' });
  }
  if (v.canBuyRef && things.length < T.things && cash >= MT.refCost + 20 && b?.title && bookedLoss(b, v.seat) && style !== 'casual') {
    things.push({ do: 'ref' });
    cash -= MT.refCost;
  }
  if (friend && things.length < T.things && !things.some(t => t.k === 'hang')) things.push({ do: 'npc', who: friend, k: 'hang' });
  const usedNpc = new Set(friend ? [`${friend}:hang`] : []);
  if (v.rules >= CLOSER_RULES && v.card.ref !== MT.bribeRef && things.length < T.things &&
      !kingmaker && style !== 'casual' && (v.card.ref === 'norris' || me.body < 75 || me.burn >= 45)) {
    things.push({ do: 'ref' });
  }
  while (things.length < T.things && style !== 'casual') {
    const freeNpcs = v.npcs.filter(n => !usedNpc.has(`${n}:hang`));
    const npc = pick(rng, freeNpcs.length ? freeNpcs : v.npcs);
    if (v.show < tourLength(v) && v.myNpcDoors?.shot === npc && !usedNpc.has(`${npc}:shot`)) {
      things.push({ do: 'npc', who: npc, k: 'shot' });
      usedNpc.add(`${npc}:shot`);
    } else if (things.every(t => !(t.do === 'booker' && t.k === 'errand')) && me.body > 60) {
      things.push({ do: 'booker', k: 'errand' });
    } else if (!usedNpc.has(`${npc}:hang`)) {
      things.push({ do: 'npc', who: npc, k: 'hang' });
      usedNpc.add(`${npc}:hang`);
    } else {
      break;
    }
    if (things.length >= T.things) break;
  }

  // Stir It Up (free): snakes/liars spread false stories; honest/straight only tell truth if known.
  let stir = null;
  const talkable = hasFriends(v) ? v.facts.find(fact => claimOf(fact)) : v.facts[0];
  const lead = leaderId(v);
  if (enemy) {
    const rivalBout = v.card.bouts.find(m => m.a === enemy || m.b === enemy);
    const listener = rivalBout && (rivalBout.a === enemy ? rivalBout.b : rivalBout.a);
    const who = listener && listener !== v.seat && listener !== opts.target ? listener : pick(rng, v.npcs);
    stir = { who, about: enemy, k: pick(rng, fakeStories(v, v.seat, who, enemy)).k };
  } else if (talkable && chance(rng, 0.5)) {
    const f = talkable;
    const target = pick(rng, [...v.humans, ...v.npcs].filter(id => id !== v.seat && id !== f.about));
    if (target) stir = { who: target, about: f.about, k: 'truth' };
  } else if ((sort === 'snake' || style === 'liar') && chance(rng, 0.55)) {
    const about = lead || pick(rng, mates);
    const who = pick(rng, [...mates, ...v.npcs].filter(id => id !== about));
    if (who && about) stir = { who, about, k: pick(rng, fakeStories(v, v.seat, who, about)).k };
  }

  if (style === 'mate' && v.cards && !v.cards.opponent && cash >= v.cards.stake &&
      (v.aim?.key === 'unseen' || chance(rng, sort === 'snake' ? 0.55 : 0.25))) {
    const k = sort === 'snake' || v.aim?.key === 'unseen' ? 'cheat' : v.cards.hand === 'poor' ? 'fold' : 'straight';
    const swap = things.length < T.things ? things.length
      : things.findIndex(t => ['work', 'vote', 'ride'].includes(t.ask) || t.k === 'errand' || t.do === 'mic');
    if (swap >= 0) {
      things.splice(swap, 1, { do: 'cards', k });
      cash -= v.cards.stake;
    }
  }

  // Mrs Lamb's tin bid (from show 2)
  let bid = 0;
  if (!kingmaker && v.show >= 2 && v.tin && style !== 'casual' && cash >= 25) {
    const hot = v.tin.item === 'watch' || v.tin.item === 'lesson';
    if (chance(rng, hot ? 0.7 : MT.tinBid.otherChance)) {
      bid = Math.min(cash - 10, hot ? MT.tinBid.wanted : MT.tinBid.other);
      if (bid < 10) bid = 0;
    }
  }
  if (style === 'mate' && sort === 'dealer' && v.bagOdds != null && v.bagOdds >= 50 && things.length < T.things) {
    things.push({ do: 'booker', k: 'bag' });
  }
  const aim = style === 'mate' && v.aimOptions?.length
    ? v.aimOptions.findIndex(({ key }) => (sort === 'snake' ? ['silver', 'unseen'] : sort === 'dealer' ? ['money', 'receipt'] : ['clean', 'friends']).includes(key))
    : -1;
  const studio = style === 'mate' && v.studio && !v.studio.forced
    ? sort === 'snake' && lead ? { k: 'attack', on: lead }
      : sort === 'straight' && me.burn >= 50 ? { k: 'bed', on: null } : { k: 'sell', on: null }
    : null;
  return { visit: 1, doctor, ...(studio ? { studio } : {}), ...(aim >= 0 ? { aim } : {}), ...(answer ? { offer: answer } : {}), ...(road !== undefined ? { road } : {}), things: things.slice(0, T.things), stir, bid, strap };
}

export function fillVisit2(v, style = 'mate', opts = {}) {
  const rng = botRng(v, style + '2');
  const sort = style === 'mate' ? (opts.sort || 'straight') : style;
  const me = v.me;
  const b = v.myBout;
  const opp = rival(b, v.seat);
  const lead = leaderId(v);

  if (style === 'idle') {
    const replies = Object.fromEntries(v.incoming.map(e => [e.id, e.options.includes('no') ? 'no' : e.options[0]]));
    const vote = v.court ? (v.court.who === v.seat ? 'deny' : v.court.by === v.seat ? null : 'not') : null;
    return { visit: 2, replies, vote, plan: { work: 'easy', rough: 'clean', finish: 'booked', cross: 'take' }, bed: me.cash >= T.cost.motel ? 'motel' : 'car', ride: null, bill: 'cannot', ...(v.ringside ? { ringside: 'fair' } : {}) };
  }

  // Reply to incoming envelopes
  const replies = {};
  const accepted = [];
  for (const e of v.incoming) {
    const optsList = optionsForReply(e, accepted, me.cash);
    const paid = e.give.k === 'cash' ? e.give.n : 0;
    const isImportant = b?.title || v.show >= 5 || e.ask === 'lie' || e.ask === 'stay';
    let pickR = 'no';
    if (v.rules >= CLOSER_RULES && e.ask === 'kick' && !b?.title && !me.shots &&
        (v.humans.length === 4 && v.show < tourLength(v) || v.humans.length === 3 && v.show >= 2 && v.show < MT.three.show) &&
        !['kicker', 'kingmaker'].includes(style) && optsList.includes('no')) {
      // A first shot is worth keeping the next card open, even for a paid request.
      pickR = 'no';
    } else if (style === 'kingmaker' && e.from === opts.target) {
      pickR = optsList.includes('yes') ? 'yes' : optsList[0];
    } else if (style === 'kingmaker') {
      pickR = optsList.includes('no') ? 'no' : optsList[0];
    } else if (style === 'honest' || sort === 'straight') {
      const want = e.ask === 'work' || e.ask === 'ringside' || e.ask === 'ride' || paid >= 20 || e.ask === 'favour';
      if (want && optsList.includes('yes') && (sort !== 'straight' || chance(rng, 0.9))) pickR = 'yes';
      else if (optsList.includes('no')) pickR = 'no';
      else pickR = optsList[0];
    } else if (style === 'liar' || sort === 'snake') {
      const breakProb = style === 'liar' ? 0.8 : isImportant ? 0.65 : 0.4;
      if (optsList.includes('fake') && (paid > 0 || isImportant) && chance(rng, breakProb)) pickR = 'fake';
      else if (optsList.includes('yes') && chance(rng, 0.6)) pickR = 'yes';
      else pickR = optsList.includes('no') ? 'no' : optsList[0];
    } else if (sort === 'dealer') {
      if (paid >= 20 && optsList.includes('yes')) pickR = 'yes';
      else if (paid >= 10 && optsList.includes('fake') && isImportant && chance(rng, 0.35)) pickR = 'fake';
      else if (e.ask === 'work' && optsList.includes('yes')) pickR = 'yes';
      else pickR = optsList.includes('no') ? 'no' : optsList[0];
    } else {
      // climber / casual / plan bots
      if ((e.ask === 'work' || e.ask === 'ringside' || e.ask === 'ride' || paid >= 20) && optsList.includes('yes') && e.ask !== 'lie') pickR = 'yes';
      else if (optsList.includes('fake') && paid >= 20 && chance(rng, 0.4)) pickR = 'fake';
      else pickR = optsList.includes('no') ? 'no' : optsList[0];
    }
    // Check conflicts with already-accepted
    if (pickR === 'yes' && accepted.some(prev => envelopeConflicts(prev, e))) {
      pickR = optsList.includes('no') ? 'no' : 'fake';
    }
    replies[e.id] = pickR;
    if (pickR === 'yes') accepted.push(e);
  }

  // Extract locks from accepted
  let lockWork = null, lockFinish = null, lockVote = null, lockRide = null, lockRingside = null;
  for (const e of accepted) {
    const { k, val } = envKey(e);
    if (k === 'work') lockWork = val || 'crowd';
    if (k === 'stay') lockFinish = 'booked';
    if (k === 'kick') lockFinish = 'kick';
    if (k === 'lie') lockFinish = lieChoice(b, e.from);
    if (k === 'vote') lockVote = val;
    if (k === 'ride') lockRide = e.from;
    if (k === 'ringside') lockRingside = e.from;
  }

  // Court vote
  let vote = null;
  if (v.court) {
    if (v.court.who === v.seat) vote = me.items.card ? 'card' : me.cash >= T.drinks + 20 && chance(rng, 0.4) ? 'drinks' : 'deny';
    else if (v.court.by !== v.seat) {
      vote = lockVote || (style === 'kingmaker' ? (v.court.who === opts.target ? 'not' : 'guilty') : v.court.who === lead || chance(rng, 0.55) ? 'guilty' : 'not');
    }
  }

  // Match plan
  let work = lockWork || v.npcWork || (style === 'workEasy' ? 'easy' : style === 'workCrowd' ? 'crowd' : style === 'workAllout' ? 'allout'
    : me.body < 55 ? 'easy' : b?.title || me.over < 35 ? 'allout' : 'crowd');
  const againstRival = style === 'kingmaker' && v.humans.includes(opp) && opp !== opts.target;
  let rough = againstRival ? 'stiff' : style === 'roughClean' ? 'clean' : style === 'roughStiff' ? 'stiff' : style === 'roughDirty' ? 'dirty'
    : v.receipts.some(r => r.by === v.seat && r.on === opp) ? 'stiff'
    : me.side === 'heel' && v.card.ref !== 'norris' && chance(rng, 0.45) ? 'dirty' : 'clean';
  const finishes = finishOptions(v, replies);
  let finish = lockFinish || 'booked';
  if (!lockFinish && b) {
    if (style === 'kingmaker' && b.win === v.seat && (b.c || opp === opts.target) && finishes.includes(lieChoice(b, opts.target))) {
      finish = lieChoice(b, opts.target);
    } else if (bookedLoss(b, v.seat)) {
      if (style === 'kicker' || againstRival) {
        finish = 'kick';
      } else if (b.title && style !== 'casual') {
        const threshold = v.show >= 5 ? 0.28 : 0.36;
        if (finishes.includes('chair') && v.card.ref !== 'teddy' && v.show >= 4 && chance(rng, 0.35)) finish = 'chair';
        else if (v.kickOdds >= threshold && chance(rng, sort === 'snake' || style === 'liar' ? 0.75 : 0.55)) finish = 'kick';
      }
    }
  }
  if (!finishes.includes(finish)) finish = 'booked';
  const cross = againstRival ? 'hit' : style === 'casual' ? 'take' : b?.title && me.body > 55 ? 'hit' : chance(rng, 0.5) ? 'fight' : 'take';

  const bed = me.burn > 55 && me.cash >= T.cost.bar ? 'bar' : me.cash >= T.cost.motel ? 'motel' : 'car';
  const ride = lockRide || (v.humans.filter(id => id !== v.seat)[0] && chance(rng, 0.4) ? pick(rng, v.humans.filter(id => id !== v.seat)) : null);
  const due = v.bills.find(b => b.due <= v.show);
  const bill = due && me.cash >= due.n * MT.botPartBill ? 'part'
    : due && me.cash < 15 && !me.terms.lent ? 'booker' : 'cannot';
  const moves = v.rules >= CLOSER_RULES && b ? botMoves(me, showInfo(v.show).style, rng) : null;
  const ringside = v.ringside && (lockRingside || (chance(rng, 0.5) ? 'fair' : pick(rng, v.ringside)));
  const pal = style === 'mate' ? botFriend(v, sort) : null;
  const bagTake = style === 'mate' && v.bagCanTake && (v.aim?.key === 'unseen' || (sort === 'snake' && chance(rng, 0.4)));
  return { visit: 2, replies, vote, plan: { work, rough, finish, cross, ...(moves ? { moves } : {}) },
    bed, ride, bill, ...(ringside ? { ringside } : {}), ...(pal ? { pal } : {}), ...(bagTake ? { bagTake } : {}) };
}
