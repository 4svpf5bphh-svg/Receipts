// Pure deterministic state machine for six shows: begin(setup) and close(tour, sheets, roll).
import { pick, shuffle } from '../rules/dice.js';
import { debt } from '../rules/state.js';
import { adjust, beginChanges } from './changes.js';
import { start, T } from '../rules/table.js';
import { LIKES, TEMPER } from '../seats/temper.js';
import { bookCard, rankLine } from './booker.js';
import { repairCard } from './repair.js';
import { fillVisit1, fillVisit2 } from './bots.js';
import { envelopeAsksFor, envKey, npcInstantAnswer, validateSheet } from './choices.js';
import { applyNpcThing, applyStir, auditFakes, auditStories, markStoryTruth, resolveContested, resolveEnvelopes } from './deals.js';
import { DEFAULT_PLAN, npcPlan, runMatch } from './match.js';
import { refEffects } from './referee.js';
import { resolveNights } from './night.js';
import { resolveCourt, resolvePayAndBills, resolveTin, settleEnd } from './side.js';
import { BURDEN_KEYS, COACH, DEFAULT_MATES, boutOf, boutSeats, doctorThreshold, isHuman, MT, npcRoster, rival, rngOf, CLOSER_RULES, SORTS, tourLength, winterBills } from './table.js';
import { publicFinish } from './public.js';
import { lieChoice, pairKey } from './three-match.js';
import { refusedRecently } from './three-booker.js';
import { applyOffer, checkBoughtVotes, offerFor } from './offers.js';
import { resolveRingside } from './ringside.js';
import { view } from './view.js';

function drawDoors(S, hex) {
  const rng = rngOf(hex, 'doors', S.show);
  const lend = {};
  for (const npc of S.npcs) lend[npc] = pick(rng, S.humans);
  const shot = {};
  if (S.champ && S.npcs.includes(S.champ)) shot[S.champ] = pick(rng, S.humans);
  return { lend, shot };
}

function makeBillsFor(burden) {
  return winterBills(burden).map(([at, n], i) => ({ who: 'burden', n, due: at, i }));
}

export function begin(setup) {
  const { seed, players } = setup;
  if (!/^[0-9a-f]{16}$/.test(seed)) throw new Error('Seed must be 16 hex chars');
  if (!players || players.length < 2 || players.length > 4) throw new Error('Need 2 to 4 players');
  const rng = rngOf(seed, 'begin');
  const humans = players.map((_, i) => `p${i + 1}`);
  const npcs = npcRoster(humans.length);
  const usedFaces = new Set(players.map(p => p.face).filter(Boolean));
  const freeMates = DEFAULT_MATES.filter(m => !usedFaces.has(m.face));
  const sorts = shuffle(rng, SORTS);
  let faceIndex = 0;

  const people = {};
  players.forEach((pl, i) => {
    const id = humans[i];
    const fallback = pl.face ? DEFAULT_MATES.find(m => m.face === pl.face) : freeMates[faceIndex++];
    const burden = pl.burden || pick(rng, BURDEN_KEYS);
    people[id] = {
      ...start, id, seat: i + 1,
      name: String(pl.name || fallback?.name || 'Wrestler'),
      face: pl.face || fallback?.face,
      side: pl.side || (i % 2 ? 'heel' : 'face'),
      burden, fin: pl.fin || 'The Elbow Drop',
      bot: !!pl.bot, sort: pl.sort || sorts[i % sorts.length],
      hurt: {}, nights: 0, shots: 0, wait: 0, lastTitleShow: 0,
      items: burden === 'ex' ? { card: 1 } : {},
      terms: { warned: 0, lost: 0 },
      out: 0, pilled: 0, pills: 0, refusals: 0, refusedAt: 0, usedChair: false, marks: {}, missedShows: 0
    };
  });
  for (const id of npcs) {
    const t = TEMPER[id];
    people[id] = {
      over: t.over, office: t.office, word: t.word, body: t.body, burn: 20, cash: t.cash,
      id, name: id, face: id, side: t.side, bot: true,
      hurt: {}, nights: 0, shots: 0, wait: 0, lastTitleShow: 0,
      items: {}, out: 0, pilled: 0, pills: 0, refusals: 0, refusedAt: 0, usedChair: false, marks: {}
    };
  }
  const like = {};
  for (const a of [...humans, ...npcs]) {
    like[a] = {};
    for (const b of [...humans, ...npcs]) like[a][b] = LIKES[a]?.[b] || 0;
  }

  const S = {
    v: 1, seed, prevRoll: seed, show: 1, visit: 1, turn: 1, done: false,
    ...(setup.rules >= CLOSER_RULES ? { rules: setup.rules, length: tourLength(setup), shelf: setup.shelf ?? 0 } : {}),
    humans, npcs, people, like,
    champ: 'vic', run: 0, mustDefend: null, shotPromise: null, titleHistory: [], line: [], card: null,
    envelopes: [], npcPromises: {}, court: null, charges: [],
    tinOrder: shuffle(rng, MT.tinItems), tin: null, bids: {}, refBought: null,
    money: [], favours: [], receipts: [],
    bills: Object.fromEntries(humans.map(id => [id, makeBillsFor(people[id].burden)])),
    facts: Object.fromEntries(humans.map(id => [id, []])),
    notices: Object.fromEntries(humans.map(id => [id, []])),
    results: [], lastShow: null, missedByShow: {}, log: [],
    audit: { lies: [], votes: [], bids: [], changes: [], stats: Object.fromEntries(humans.map(id => [id, { lies: 0, kept: 0, cash: 0 }])) },
    end: null
  };
  S.card = bookCard(S, rngOf(seed, 'card', 1));
  S.doors = drawDoors(S, seed);
  return S;
}

function defaultVisit2(S, seat) {
  const incoming = S.envelopes.filter(e => e.to === seat);
  const replies = Object.fromEntries(incoming.map(e => [e.id, 'no']));
  const p = S.people[seat];
  const vote = S.court && S.court.who === seat ? 'deny' : null;
  return {
    visit: 2, replies, vote, plan: { ...DEFAULT_PLAN },
    bed: p.cash >= T.cost.motel ? 'motel' : 'car', ride: null, bill: 'cannot'
  };
}

function resolveVisit1(S, sheets, roll, source) {
  const rng = rngOf(roll, 'v1', S.show);
  S.envelopes = []; S.npcPromises = {}; S.bids = {}; S.refBought = null;
  for (const id of S.humans) S.notices[id] = [];

  const finishReqs = [], refReqs = [], beltReqs = [];
  for (const seat of S.humans) {
    let sh = sheets[seat];
    if (!sh) {
      (S.missedByShow[S.show] ??= {})[seat] = (S.missedByShow[S.show]?.[seat] || 0) + 1;
      if ((S.people[seat].missedShows || 0) >= 2) sh = fillVisit1(view(S, seat), 'honest');
      else if (S.people[seat].terms.funeral) sh = { funeral: 'go' };
      else { applyOffer(S, seat, offerFor(source, seat)); continue; }
    } else S.people[seat].missedShows = 0;
    applyOffer(S, seat, offerFor(source, seat), sh.offer);
    const p = S.people[seat];
    if (p.terms.funeral) {
      delete p.terms.funeral;
      adjust(S, seat, 'burn', sh.funeral === 'stay' ? 20 : -10, 'funeral');
      if (sh.funeral !== 'stay') { p.out = 1; p.away = 'funeral'; }
    }
    if (p.out) continue;
    if (sh.doctor === 'pill') {
      adjust(S, seat, 'cash', -T.pill.cost, 'medicine'); p.pilled = 1; p.pills++;
      adjust(S, seat, 'body', Math.max(12, T.pill.lift - p.pills * 4), 'medicine');
    } else if (sh.doctor === 'out') {
      p.out = 1; p.away = 'hurt'; continue;
    }
    if (sh.strap) { adjust(S, seat, 'cash', -MT.strapPrice, 'strapping'); p.strapped = S.show; }
    if (sh.bid > 0 && S.tin) { adjust(S, seat, 'cash', -sh.bid, 'tin'); S.bids[seat] = sh.bid; }

    for (const act of sh.things || []) {
      if (act.do === 'env') {
        const give = { ...(act.give || { k: 'none', n: 0 }) };
        if (give.k === 'cash' && give.n > 0) adjust(S, seat, 'cash', -give.n, 'envelope');
        if (act.ask === 'repay') adjust(S, seat, 'cash', -debt(S, seat, act.to), 'loan');
        S.envelopes.push({ id: `e${S.show}_${seat}_${act.to}`, show: S.show, from: seat, to: act.to, ask: act.ask, val: act.val, give });
      } else if (act.do === 'npc') {
        applyNpcThing(S, seat, act, source);
      } else if (act.do === 'mic') {
        const res = npcInstantAnswer(source, seat, act);
        adjust(S, seat, 'over', res.ok ? MT.micOver : -2, 'microphone');
        if (res.ok && act.k === 'call') p.marks.called = S.show;
      } else if (act.do === 'booker') {
        if (act.k === 'errand') { adjust(S, seat, 'office', MT.bookerErrandOffice, 'errand'); adjust(S, seat, 'body', MT.bookerErrandBody, 'errand'); }
        else if (act.k === 'belt') { beltReqs.push(seat); p.marks.toldBooker = S.champ; }
        else if (act.k === 'finish') { finishReqs.push(seat); p.marks.toldBooker = rival(boutOf(S, seat), seat); p.marks.askedFinish = S.show; }
      } else if (act.do === 'ref') {
        if (S.card.ref === MT.bribeRef) refReqs.push(seat);
        else for (const [stat, amount] of Object.entries(refEffects(S.card.ref))) adjust(S, seat, stat, amount, 'ref');
      }
    }
  }
  for (const seat of S.humans) {
    const p = S.people[seat];
    if (!sheets[seat] && !p.pilled && p.body < doctorThreshold(S, seat)) { p.out = 1; p.away ||= 'hurt'; }
  }
  for (const seat of S.humans) {
    const story = sheets[seat]?.stir;
    if (!S.people[seat].out && story) applyStir(S, seat, story, rng, source);
  }
  repairCard(S, rng);
  S.envelopes = S.envelopes.filter(e => {
    const { k } = envKey(e);
    const gone = S.people[e.to].out || (['work', 'stay', 'lie', 'kick', 'shot', 'ringside'].includes(k) &&
      !envelopeAsksFor(S, e.from, e.to).some(a => a.ask === k && !a.blocked));
    if (gone && e.give.k === 'cash') adjust(S, e.from, 'cash', e.give.n, 'envelope');
    if (gone && k === 'repay') adjust(S, e.from, 'cash', debt(S, e.from, e.to), 'loan');
    return !gone;
  });
  resolveContested(S, beltReqs, refReqs.filter(id => boutOf(S, id)), finishReqs, rng);
  markStoryTruth(S, source);
  S.visit = 2; S.turn++; S.prevRoll = roll;
}

function resolveVisit2(S, sheets, roll) {
  const rng = rngOf(roll, 'v2', S.show);
  const eff = {};
  for (const seat of S.humans) {
    if (!sheets[seat]) {
      (S.missedByShow[S.show] ??= {})[seat] = (S.missedByShow[S.show]?.[seat] || 0) + 1;
      eff[seat] = (S.people[seat].missedShows || 0) >= 2 ? fillVisit2(view(S, seat), 'honest') : defaultVisit2(S, seat);
    } else {
      eff[seat] = sheets[seat];
      S.people[seat].missedShows = 0;
    }
    if ((S.missedByShow[S.show]?.[seat] || 0) >= 2) S.people[seat].missedShows = (S.people[seat].missedShows || 0) + 1;
  }

  const { replyFeed, agreedWorkByBout, fakeEnvs, rides, declinedRides } = resolveEnvelopes(S, eff);
  const courtRes = resolveCourt(S, eff, rng);
  checkBoughtVotes(S, eff);
  S.court = null;

  const showResults = [], plansUsed = {}, champBefore = S.champ;
  for (const b of S.card.bouts) {
    const ids = boutSeats(b);
    const promise = [b.a, b.b].map(id => S.npcPromises[id]).find(p => p && [b.a, b.b].includes(p.from));
    const agreed = { work: agreedWorkByBout[`${b.a}|${b.b}`] || (promise?.k === 'work' ? promise.val : null) };
    if (b.c) {
      agreed.pairs = { ...agreedWorkByBout };
      for (const [key, proposal] of Object.entries(S.npcPromises)) {
        if (proposal.k === 'work' && proposal.who && ids.includes(proposal.who) && ids.includes(proposal.from)) agreed.pairs[key] = proposal.val;
      }
    }
    const plans = {};
    for (const id of ids) {
      const deal = b.c && ids.map(other => S.npcPromises[pairKey(id, other)]).find(p => p?.who === id && p.k === 'lie');
      const npcDeal = b.c ? (deal || S.npcPromises[pairKey(id, rival(b, id))])?.k : S.npcPromises[id] === promise ? promise?.k : null;
      const work = b.c ? agreed.pairs[pairKey(id, rival(b, id))] : agreed.work;
      plans[id] = isHuman(S, id) ? (eff[id].plan || DEFAULT_PLAN) : npcPlan(S, id, b, rng, work, npcDeal);
      if (deal && plans[id].finish.startsWith('lie/')) plans[id].finish = lieChoice(b, deal.from);
      plansUsed[id] = plans[id];
    }
    if (b.kind === 'jacks') agreed.ringside = resolveRingside(S, b, eff);
    const res = runMatch(S, b, plans, rng, agreed);
    showResults.push(res); S.results.push(res);
  }
  auditStories(S);
  auditFakes(S, fakeEnvs, plansUsed, eff);

  const titleBout = S.card.bouts.find(b => b.title);
  if (S.show >= 2 && titleBout) {
    for (const id of S.humans) {
      const p = S.people[id];
      const inTitle = boutSeats(titleBout).includes(id);
      const inelig = p.out || p.body < 22 || refusedRecently(S, id) || (S.missedByShow[S.show]?.[id] >= 2);
      if (inTitle) { p.shots++; p.wait = 0; p.lastTitleShow = S.show; }
      else if (inelig) { if (!(S.rules >= CLOSER_RULES) || !refusedRecently(S, id)) p.wait = 0; }
      else { p.wait++; }
    }
    if (S.shotPromise && boutSeats(titleBout).includes(S.shotPromise.to)) S.shotPromise = null;
    if (S.diveChamp && S.diveChamp !== S.champ) { S.diveChamp = null; S.diveLier = null; }
  }

  if (titleBout?.c) for (const id of boutSeats(titleBout).filter(id => !isHuman(S, id))) S.people[id].shots++;
  const { pay, billsPaid } = resolvePayAndBills(S, showResults, eff);
  const tinRes = resolveTin(S, rng);
  const nights = resolveNights(S, eff, rides, rngOf(roll, 'cars', S.show), declinedRides);
  const tonightCharges = S.charges.filter(c => c.show === S.show).sort((a, b) => b.weight - a.weight);
  const nextCourt = S.show < tourLength(S) && tonightCharges[0] ? { who: tonightCharges[0].who, by: tonightCharges[0].by, k: tonightCharges[0].k, show: S.show } : null;
  const main = showResults.find(r => r.title);
  const finish = main && publicFinish(main);
  S.lastShow = {
    show: S.show, town: S.card.town, date: S.card.date, ref: S.card.ref,
    ...(S.changes ? { changes: S.changes, champBefore } : {}),
    results: showResults, court: courtRes, tin: tinRes, pay, billsPaid, nights, replyFeed, champAfter: S.champ,
    publicReport: {
      show: S.show, town: S.card.town,
      main: main ? { ...(main.c ? { wrestlers: boutSeats(main) } : {}), winner: main.winner, loser: main.loser, title: true, how: finish.how, gave: finish.gave } : null,
      ...(main?.kind === 'jacks' ? { ringside: main.events.filter(e => e.k === 'ringside').map(({ by, on }) => ({ by, on })) } : {}),
      tinPrice: tinRes?.sold ? tinRes.price : 0,
      nextCourtWho: nextCourt?.who || null,
      nights: S.humans.map(id => ({ id, name: S.people[id].name, nights: S.people[id].nights }))
    }
  };

  S.envelopes = []; S.npcPromises = {}; S.bids = {}; S.prevRoll = roll;
  if (S.show >= tourLength(S)) { S.line = rankLine(S, rng); settleEnd(S); return; }
  S.show++; S.visit = 1; S.turn++; S.court = nextCourt;
  S.tin = { item: S.tinOrder[(S.show - 2) % S.tinOrder.length], target: pick(rng, S.npcs) };
  S.coach = S.coachNext || null;
  S.coachNext = null;
  if (S.coach) adjust(S, S.coach, 'over', COACH.over, 'coach');
  S.card = bookCard(S, rngOf(roll, 'card', S.show));
  for (const id of S.humans) {
    const person = S.people[id];
    if (person.marks?.belt) person.lastBooker = S.show - 1;
    person.marks = {};
  }
  S.doors = drawDoors(S, roll);
}

export function close(tour, sheets, roll) {
  if (tour.done) throw new Error('Tour already finished');
  if (!/^[0-9a-f]{16}$/.test(roll)) throw new Error('Roll must be 16 hex chars');
  for (const seat of tour.humans) {
    const sh = Object.prototype.hasOwnProperty.call(sheets, seat) ? sheets[seat] : null;
    validateSheet(tour, seat, sh);
  }
  const next = structuredClone(tour);
  beginChanges(next);
  if (next.visit === 1) resolveVisit1(next, sheets, roll, tour);
  else resolveVisit2(next, sheets, roll);
  return next;
}
