// Strict per-seat projection: everything `seat` is allowed to know, and nothing else.
import { boutOf, canLieDownRule, doctorThreshold, MT, rival, bookedLoss, boutSeats, opponents, CLOSER_RULES, tourLength } from './table.js';
import { publicEvents, publicFinish } from './public.js';
import { knownMoves, moveTimes, setMoves } from './moves.js';
import { pairKey } from './three-match.js';
import { offerFor } from './offers.js';
import { ringsideFor } from './ringside.js';
import { kickOdds } from './match.js';
import { bagView } from './bag.js';
import { studioView } from './studio.js';
import { cardView } from './cards.js';
import { aimView } from './aims.js';
import { friendView } from './friends.js';
import { envelopeAsksFor, replyOptions, validFinishOptions } from './choices.js';

export function view(S, seat) {
  if (!S.humans.includes(seat)) throw new Error(`Unknown seat: ${seat}`);
  const myBout = boutOf(S, seat);
  const linePos = Object.fromEntries(S.line.map((q, i) => [q.id, i + 1]));

  // Public roster: Over, side, face, name, nights, hurt, out, place in line.
  // NEVER exposes another seat's Office, Word, Body, Burnout, cash, debts, sort, burden, or private items.
  const roster = {};
  for (const id of [...S.humans, ...S.npcs]) {
    const p = S.people[id];
    const base = {
      id,
      human: S.humans.includes(id),
      bot: !!p.bot,
      name: p.name,
      face: p.face,
      side: p.side,
      over: p.over,
      nights: p.nights,
      hurt: { ...(p.hurt || {}) },
      out: p.out,
      place: id === S.champ ? 0 : (linePos[id] || 99)
    };
    if (!base.human) base.likeMe = S.like[id]?.[seat] || 0;
    if (id === seat) {
      Object.assign(base, {
        ...(S.rules >= CLOSER_RULES ? { kit: [...knownMoves(p)], setMoves: setMoves(p), movesAt: p.movesAt || 0, doctorAt: doctorThreshold(S, seat), shots: p.shots } : {}),
        office: p.office,
        word: p.word,
        body: p.body,
        burn: p.burn,
        cash: p.cash,
        burden: p.burden,
        fin: p.fin,
        usedChair: !!p.usedChair,
        refusals: p.refusals || 0,
        items: { ...(p.items || {}) },
        coach: S.coach === seat ? 'tonight' : S.coachNext === seat ? 'next' : null,
        terms: { ...(p.terms || {}) },
        away: p.away || null,
        needsDoctor: p.body < doctorThreshold(S, seat)
      });
    }
    roster[id] = base;
  }

  const money = S.money.filter(m => m.from === seat || m.to === seat).map(m => ({ ...m }));
  const favours = S.favours.filter(f => f.from === seat || f.to === seat).map(f => ({ ...f }));
  const receipts = S.receipts.filter(r => r.by === seat || r.on === seat).map(r => ({ ...r }));
  const bills = (S.bills[seat] || []).map(b => ({ ...b }));
  const facts = (S.facts[seat] || []).map(f => ({ ...f }));

  const incoming = S.visit === 2
    ? S.envelopes.filter(e => e.to === seat).map(e => ({
        id: e.id, from: e.from, ask: e.ask, val: e.val, give: { ...e.give },
        options: replyOptions(S, seat, e, [])
      }))
    : [];
  const sent = S.envelopes.filter(e => e.from === seat).map(e => ({
    id: e.id, to: e.to, ask: e.ask, val: e.val, give: { ...e.give }
  }));

  const notices = (S.notices[seat] || []).map(n => ({ ...n }));

  const card = S.card ? {
    show: S.card.show,
    town: S.card.town,
    date: S.card.date,
    ref: S.card.ref,
    cage: S.card.cage,
    bouts: S.card.bouts.map(b => ({ a: b.a, b: b.b, ...(b.c ? { c: b.c } : {}), ...(b.kind ? { kind: b.kind } : {}), win: b.win, lose: b.lose, title: b.title, pos: b.pos, changed: !!b.changed })),
    why: { ...S.card.why },
    withdrawals: [...(S.card.withdrawals || [])]
  } : null;

  // Last show playback: public results + private work agreement details ONLY for own bout.
  const last = S.lastShow ? {
    show: S.lastShow.show,
    town: S.lastShow.town,
    date: S.lastShow.date,
    ref: S.lastShow.ref,
    results: S.lastShow.results.map(r => {
      const mine = boutSeats(r).includes(seat);
      const finish = mine ? r : publicFinish(r);
      return {
        a: r.a, b: r.b, ...(r.c ? { c: r.c } : {}), ...(r.kind ? { kind: r.kind } : {}), win: r.win, lose: r.lose, winner: r.winner, loser: r.loser,
        title: r.title, pos: r.pos, stars: r.stars, how: finish.how, shooter: finish.shooter,
        gave: finish.gave, chairSeen: finish.chairSeen, beltChanged: r.beltChanged, nearFall: r.nearFall,
        agreedWork: mine ? r.agreedWork : null,
        bothKeptWork: mine ? r.bothKeptWork : false,
        aBrokeWork: mine ? r.aBrokeWork : false,
        bBrokeWork: mine ? r.bBrokeWork : false,
        work: mine && r.work ? { ...r.work } : null,
        events: mine ? r.events.map(e => ({ ...e })) : publicEvents(r.events),
        injuries: r.injuries.map(i => ({ ...i })),
        moves: [...r.moves],
        ...(r.movePicks ? { movePicks: structuredClone(r.movePicks) } : {}),
        ...(r.movePicks && mine ? { moveTimes: moveTimes(S.results, seat, r) } : {})
      };
    }),
    court: S.lastShow.court ? { ...S.lastShow.court } : null,
    tin: S.lastShow.tin ? {
      item: S.lastShow.tin.item,
      price: S.lastShow.tin.price,
      sold: S.lastShow.tin.sold,
      wonByMe: S.lastShow.tin.winner === seat,
      diaryFact: S.lastShow.tin.winner === seat ? S.lastShow.tin.diaryFact : null
    } : null,
    myPay: S.lastShow.pay[seat] ? { ...S.lastShow.pay[seat] } : null,
    myBills: (S.lastShow.billsPaid[seat] || []).map(x => ({ ...x })),
    myNight: S.lastShow.nights[seat] ? { ...S.lastShow.nights[seat] } : null,
    myReplies: (S.lastShow.replyFeed[seat] || []).map(x => ({ ...x })),
    ...(S.lastShow.changes ? { changes: S.lastShow.changes[seat].map(item => ({ ...item })), champBefore: S.lastShow.champBefore, myVote: S.audit.votes.find(vote => vote.show === S.lastShow.show && vote.voter === seat) || null } : {}),
    ...('friendHistory' in S ? { myBirdie: S.friendHistory.find(pal => pal.who === 'birdie' &&
      pal.by === seat && pal.show === S.lastShow.show)?.times ?? null } : {}),
    champAfter: S.lastShow.champAfter,
    publicReport: structuredClone(S.lastShow.publicReport)
  } : null;

  const myRefBonus = S.refBought === seat ? MT.refPower : 0;
  const kickP = bookedLoss(myBout, seat) ? kickOdds(S, seat, myBout, myRefBonus) : 0;
  const envelopeChoices = S.visit === 1
    ? Object.fromEntries(S.humans.filter(id => id !== seat).map(id => [id, envelopeAsksFor(S, seat, id)]))
    : {};
  const finishOpts = S.visit === 2 ? validFinishOptions(S, seat) : [];
  const lieBlocked = myBout && myBout.win === seat ? canLieDownRule(S, seat, rival(myBout, seat), myBout) : { ok: false };

  const myNpcDoors = {
    lend: S.npcs.filter(npc => S.doors?.lend?.[npc] === seat),
    shot: S.show < tourLength(S) && S.champ && S.npcs.includes(S.champ) && S.doors?.shot?.[S.champ] === seat ? S.champ : null
  };

  return {
    ...(S.rules >= CLOSER_RULES ? { road: S.visit === 1 ? structuredClone(S.roads?.[seat] || null) : null, offer: offerFor(S, seat), rules: S.rules, length: S.length, shelf: S.shelf } : {}),
    ...friendView(S, seat),
    ...aimView(S, seat),
    ...cardView(S, seat),
    ...studioView(S, seat),
    ...bagView(S, seat),
    seat,
    show: S.show,
    visit: S.visit,
    turn: S.turn,
    done: S.done,
    prevRoll: S.prevRoll,
    humans: [...S.humans],
    npcs: [...S.npcs],
    champ: S.champ,
    run: S.run,
    roster,
    me: roster[seat],
    card,
    myBout: myBout ? { a: myBout.a, b: myBout.b, ...(myBout.c ? { c: myBout.c } : {}), ...(myBout.kind ? { kind: myBout.kind } : {}), win: myBout.win, lose: myBout.lose, title: myBout.title, pos: myBout.pos, changed: !!myBout.changed } : null,
    // Public place in line (no internal numeric score that could leak Office).
    line: S.line.map((q, i) => ({ id: q.id, place: i + 1 })),
    court: S.court ? { who: S.court.who, by: S.court.by, k: S.court.k, show: S.court.show } : null,
    tin: S.tin ? { item: S.tin.item, target: S.tin.target || null } : null,
    money,
    favours,
    receipts,
    bills,
    facts,
    incoming,
    sent,
    notices,
    ...(S.changes ? { changes: S.changes[seat].map(item => ({ ...item })) } : {}),
    last,
    kickOdds: kickP,
    ...(myBout?.kind === 'rope' && bookedLoss(myBout, seat) ? { ropeKickOdds: kickOdds(S, seat, myBout, myRefBonus, MT.rope.lastPower) } : {}),
    canBuyRef: S.visit === 1 && S.card.ref === MT.bribeRef && !!myBout,
    envelopeChoices,
    finishOpts,
    ...(S.visit === 2 && ringsideFor(S, seat) ? { ringside: ringsideFor(S, seat) } : {}),
    lieBlocked,
    ...(myBout?.c ? { lieTargets: opponents(myBout, seat).filter(id => canLieDownRule(S, seat, id, myBout).ok) } : {}),
    myNpcDoors,
    npcWork: (() => {
      const opp = rival(myBout, seat);
      const agreement = myBout?.c ? opponents(myBout, seat).map(id => S.npcPromises[pairKey(id, seat)]).find(a => a?.k === 'work') : S.npcPromises[opp];
      return agreement?.from === seat && agreement.k === 'work' ? agreement.val : null;
    })(),
    end: S.done ? structuredClone(S.end) : null
  };
}
