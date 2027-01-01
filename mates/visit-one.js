import { debt } from '../rules/state.js';
import { adjust } from './changes.js';
import { fillVisit1 } from './bots.js';
import { envelopeAsksFor, envKey, npcInstantAnswer } from './choices.js';
import { applyNpcThing, applyStir, markStoryTruth, resolveContested } from './deals.js';
import { applyOffer, offerFor } from './offers.js';
import { refEffects } from './referee.js';
import { repairCard } from './repair.js';
import { applyRoad, applySharedRoad } from './road.js';
import { boutOf, doctorThreshold, MT, rival, rngOf, T } from './table.js';
import { view } from './view.js';
import { holdItUp, recoverBelt } from './bag.js';
import { settleStudio } from './studio.js';
import { settleCards } from './cards.js';
import { chooseAims } from './aims.js';
import { closeFriendVisit, tellSilkNews } from './friends.js';

export function resolveVisit1(S, sheets, roll, source) {
  const rng = rngOf(roll, 'v1', S.show);
  S.envelopes = []; S.npcPromises = {}; S.bids = {}; S.refBought = null;
  for (const id of S.humans) S.notices[id] = [];
  chooseAims(S, sheets);
  tellSilkNews(S);
  settleStudio(S, sheets);
  recoverBelt(S, sheets);
  const decisions = {};

  const cardSeats = [];
  const finishReqs = [], refReqs = [], beltReqs = [];
  for (const seat of S.humans) {
    let sh = sheets[seat];
    if (!sh) {
      (S.missedByShow[S.show] ??= {})[seat] = (S.missedByShow[S.show]?.[seat] || 0) + 1;
      if ((S.people[seat].missedShows || 0) >= 2) sh = fillVisit1(view(S, seat), 'honest');
      else if (S.people[seat].terms.funeral) sh = { funeral: 'go' };
      else { applyRoad(S, seat, undefined, source.prevRoll); applyOffer(S, seat, offerFor(source, seat)); continue; }
    } else S.people[seat].missedShows = 0;
    decisions[seat] = sh;
    applyRoad(S, seat, sh.road, source.prevRoll);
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
        else if (act.k === 'bag') holdItUp(S, source, seat);
        else if (act.k === 'finish') { finishReqs.push(seat); p.marks.toldBooker = rival(boutOf(S, seat), seat); p.marks.askedFinish = S.show; }
      } else if (act.do === 'cards') {
        cardSeats.push({ id: seat, action: act.k });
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
  settleCards(S, cardSeats, source);
  applySharedRoad(S, decisions);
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
  closeFriendVisit(S);
  S.visit = 2; S.turn++; S.prevRoll = roll;
}
