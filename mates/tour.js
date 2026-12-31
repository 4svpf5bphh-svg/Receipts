// Pure deterministic state machine for six shows: begin(setup) and close(tour, sheets, roll).
import { pick, shuffle } from '../rules/dice.js';
import { adjust, beginChanges } from './changes.js';
import { start, T } from '../rules/table.js';
import { LIKES, TEMPER } from '../seats/temper.js';
import { bookCard, rankLine } from './booker.js';
import { fillVisit2 } from './bots.js';
import { validateSheet } from './choices.js';
import { auditFakes, auditStories, resolveEnvelopes } from './deals.js';
import { DEFAULT_PLAN, npcPlan, runMatch } from './match.js';
import { resolveNights } from './night.js';
import { resolveCourt, resolvePayAndBills, resolveTin, settleEnd } from './side.js';
import { BURDEN_KEYS, COACH, DEFAULT_MATES, boutOf, boutSeats, isHuman, MT, npcRoster, rival, rngOf, CLOSER_RULES, SORTS, tourLength, winterBills } from './table.js';
import { publicFinish } from './public.js';
import { lieChoice, pairKey } from './three-match.js';
import { refusedRecently } from './three-booker.js';
import { setRoads } from './road.js';
import { checkBoughtVotes } from './offers.js';
import { resolveRingside } from './ringside.js';
import { resolveVisit1 } from './visit-one.js';
import { settleTheft } from './bag.js';
import { closeAims, recordAimNight } from './aims.js';
import { view } from './view.js';
import { hasFriends } from './plus.js';
import { settleFavours, settleRingsideFriends } from './friends.js';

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

  const pals = settleFavours(S, eff);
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
    if (pals.length) settleRingsideFriends(S, b, res, pals);
    showResults.push(res); S.results.push(res);
  }
  recordAimNight(S, courtRes, showResults);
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
  const { pay, billsPaid } = resolvePayAndBills(S, showResults, eff, plansUsed);
  settleTheft(S, eff, roll);
  const tinRes = resolveTin(S, rng);
  const nights = resolveNights(S, eff, rides, rngOf(roll, 'cars', S.show), declinedRides);
  setRoads(S, nights, roll);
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
  if (S.show >= tourLength(S)) {
    S.line = rankLine(S, rng);
    settleEnd(S);
    closeAims(S);
    if (hasFriends(S)) S.end.bags = S.bagAudit || [];
    if (hasFriends(S)) S.end.friendAudit = S.friendHistory.filter(pal => ['dutch', 'silk'].includes(pal.who));
    return;
  }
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
