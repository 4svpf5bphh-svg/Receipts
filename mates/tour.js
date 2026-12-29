// Pure deterministic state machine for six shows: begin(setup) and close(tour, sheets, roll).
import { pick, shuffle } from '../rules/dice.js';
import { change, debt, owe, settle, warm } from '../rules/state.js';
import { start, T } from '../rules/table.js';
import { LIKES, TEMPER } from '../seats/temper.js';
import { bookCard, rankLine } from './booker.js';
import { fillVisit1, fillVisit2 } from './bots.js';
import { npcInstantAnswer, validateSheet } from './choices.js';
import { applyStir, auditFakes, resolveContested, resolveEnvelopes } from './deals.js';
import { DEFAULT_PLAN, npcPlan, runMatch } from './match.js';
import { resolveCourt, resolveNights, resolvePayAndBills, resolveTin, settleEnd } from './side.js';
import { BURDEN_KEYS, DEFAULT_MATES, isHuman, MT, npcRoster, rngOf, SHOW_COUNT, SORTS, winterBills } from './table.js';
import { publicFinish } from './public.js';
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

  const people = {};
  players.forEach((pl, i) => {
    const id = humans[i];
    const fallback = freeMates[i] || DEFAULT_MATES[i % DEFAULT_MATES.length];
    const burden = pl.burden || pick(rng, BURDEN_KEYS);
    people[id] = {
      ...start, id, seat: i + 1,
      name: (pl.name || fallback.name).slice(0, 24),
      face: pl.face || fallback.face,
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

function applyNpcThing(S, seat, act) {
  const p = S.people[seat];
  const res = npcInstantAnswer(S, seat, act);
  if (act.k === 'hang') {
    warm(S, act.who, seat, 1);
    const other = pick(rngOf(S.prevRoll, 'gossip', S.show, seat, act.who), S.humans.filter(h => h !== seat));
    S.facts[seat].push({ show: S.show, about: other, k: 'gossip', from: act.who });
  } else if (act.k === 'repay') {
    const d = debt(S, seat, act.who);
    change(S, seat, 'cash', -d); change(S, act.who, 'cash', d); settle(S, seat, act.who);
  } else if (act.k === 'borrow' && res.ok) {
    change(S, seat, 'cash', T.borrow); change(S, act.who, 'cash', -T.borrow); owe(S, seat, act.who, T.borrow);
  } else if (act.k === 'shot' && res.ok) {
    S.shotPromise = { by: act.who, to: seat, show: S.show };
    if (p.items?.photo === act.who) delete p.items.photo;
  } else if ((act.k === 'stay' || act.k === 'lie') && res.ok) {
    S.npcPromises[act.who] = act.k;
    if (p.items?.photo === act.who) delete p.items.photo;
  } else if (act.k === 'learn' && res.ok) {
    change(S, seat, 'over', 3);
  }
}

function resolveVisit1(S, sheets, roll) {
  const rng = rngOf(roll, 'v1', S.show);
  S.envelopes = []; S.npcPromises = {}; S.bids = {}; S.refBought = null;
  for (const id of S.humans) S.notices[id] = [];

  const finishReqs = [], refReqs = [], beltReqs = [];
  let envSeq = 1;
  for (const seat of S.humans) {
    let sh = sheets[seat];
    if (!sh) {
      (S.missedByShow[S.show] ??= {})[seat] = (S.missedByShow[S.show]?.[seat] || 0) + 1;
      if ((S.people[seat].missedShows || 0) >= 2) sh = fillVisit1(view(S, seat), 'honest');
      else continue;
    } else {
      S.people[seat].missedShows = 0;
    }
    const p = S.people[seat];
    if (sh.doctor === 'pill') {
      change(S, seat, 'cash', -T.pill.cost); p.pilled = 1; p.pills++;
      change(S, seat, 'body', Math.max(12, T.pill.lift - p.pills * 4));
    } else if (sh.doctor === 'strap') {
      p.strapped = S.show;
    } else if (sh.doctor === 'out') {
      p.out = 1; if (S.champ === seat) { S.champ = null; S.run = 0; } continue;
    }
    if (sh.strap) { change(S, seat, 'cash', -MT.strapPrice); p.strapped = S.show; }
    if (sh.bid > 0 && S.tin) { change(S, seat, 'cash', -sh.bid); S.bids[seat] = sh.bid; }

    for (const act of sh.things || []) {
      if (act.do === 'env') {
        const give = act.give || { k: 'none', n: 0 };
        if (give.k === 'cash' && give.n > 0) change(S, seat, 'cash', -give.n);
        if (act.ask === 'repay') change(S, seat, 'cash', -debt(S, seat, act.to));
        S.envelopes.push({ id: `e${S.show}_${envSeq++}`, show: S.show, from: seat, to: act.to, ask: act.ask, val: act.val, give });
      } else if (act.do === 'npc') {
        applyNpcThing(S, seat, act);
      } else if (act.do === 'mic') {
        const res = npcInstantAnswer(S, seat, act);
        change(S, seat, 'over', res.ok ? MT.micOver : -2);
        if (res.ok && act.k === 'call') p.marks.called = S.show;
      } else if (act.do === 'booker') {
        if (act.k === 'errand') { change(S, seat, 'office', MT.bookerErrandOffice); change(S, seat, 'body', MT.bookerErrandBody); }
        else if (act.k === 'belt') beltReqs.push(seat);
        else if (act.k === 'finish') finishReqs.push(seat);
      } else if (act.do === 'ref') {
        refReqs.push(seat);
      }
    }
    if (sh.stir) applyStir(S, seat, sh.stir, rng);
  }
  resolveContested(S, beltReqs, refReqs, finishReqs, rng);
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

  const { replyFeed, agreedWorkByBout, fakeEnvs } = resolveEnvelopes(S, eff);
  const courtRes = resolveCourt(S, eff, rng);
  S.court = null;

  const showResults = [], plansUsed = {};
  for (const b of S.card.bouts) {
    const agreed = { work: agreedWorkByBout[`${b.a}|${b.b}`] || agreedWorkByBout[`${b.b}|${b.a}`] || null };
    const plans = {};
    for (const id of [b.a, b.b]) {
      plans[id] = isHuman(S, id) ? (eff[id].plan || DEFAULT_PLAN) : npcPlan(S, id, b, rng, agreed.work, S.npcPromises?.[id]);
      plansUsed[id] = plans[id];
    }
    const res = runMatch(S, b, plans, rng, agreed);
    showResults.push(res); S.results.push(res);
  }
  auditFakes(S, fakeEnvs, plansUsed, eff);

  const titleBout = S.card.bouts.find(b => b.title);
  if (S.show >= 2 && titleBout) {
    for (const id of S.humans) {
      const p = S.people[id];
      const inTitle = titleBout.a === id || titleBout.b === id;
      const inelig = p.out || p.body < 22 || (p.refusedAt && S.show - p.refusedAt <= 2) || (S.missedByShow[S.show]?.[id] >= 2);
      if (inTitle) { p.shots++; p.wait = 0; p.lastTitleShow = S.show; }
      else if (inelig) { p.wait = 0; }
      else { p.wait++; }
    }
    if (S.shotPromise && (titleBout.a === S.shotPromise.to || titleBout.b === S.shotPromise.to)) S.shotPromise = null;
    if (S.diveChamp && S.diveChamp !== S.champ) { S.diveChamp = null; S.diveLier = null; }
  }

  const { pay, billsPaid } = resolvePayAndBills(S, showResults, eff);
  const tinRes = resolveTin(S, rng);
  const nights = resolveNights(S, eff);

  const tonightCharges = S.charges.filter(c => c.show === S.show).sort((a, b) => b.weight - a.weight);
  const nextCourt = tonightCharges[0] ? { who: tonightCharges[0].who, by: tonightCharges[0].by, k: tonightCharges[0].k, show: S.show } : null;
  const main = showResults.find(r => r.title);
  const finish = main && publicFinish(main);
  S.lastShow = {
    show: S.show, town: S.card.town, date: S.card.date, ref: S.card.ref,
    results: showResults, court: courtRes, tin: tinRes, pay, billsPaid, nights, replyFeed, champAfter: S.champ,
    publicReport: {
      show: S.show, town: S.card.town,
      main: main ? { winner: main.winner, loser: main.loser, title: true, how: finish.how, gave: finish.gave } : null,
      tinPrice: tinRes?.sold ? tinRes.price : 0,
      nextCourtWho: nextCourt?.who || null,
      nights: S.humans.map(id => ({ id, name: S.people[id].name, nights: S.people[id].nights }))
    }
  };

  S.envelopes = []; S.npcPromises = {}; S.bids = {}; S.prevRoll = roll;
  if (S.show >= SHOW_COUNT) { S.line = rankLine(S, rng); settleEnd(S); return; }
  S.show++; S.visit = 1; S.turn++; S.court = nextCourt;
  S.tin = { item: S.tinOrder[(S.show - 2) % S.tinOrder.length], target: pick(rng, S.npcs) };
  S.card = bookCard(S, rngOf(roll, 'card', S.show));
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
  if (next.visit === 1) resolveVisit1(next, sheets, roll);
  else resolveVisit2(next, sheets, roll);
  return next;
}
