import assert from 'node:assert/strict';
import { fakeStories } from '../mates/facts.js';
import { DEFAULT_PLAN } from '../mates/match.js';
import { hexRoll } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';

export function checkPublicShow(tour) {
  const last = tour.lastShow;
  const main = last.results.find(r => r.title);
  const privateFinish = r => r.how === 'chairMiss' || (r.gave && r.events.some(e => e.k === 'lied' && !e.spotted));
  const expected = {
    show: last.show,
    town: last.town,
    main: main ? {
      winner: main.winner, loser: main.loser, title: true,
      how: privateFinish(main) ? 'pin' : main.how,
      gave: !privateFinish(main) && main.gave
    } : null,
    tinPrice: last.tin?.sold ? last.tin.price : 0,
    nextCourtWho: last.show < 6 ? (tour.charges.filter(c => c.show === last.show).sort((a, b) => b.weight - a.weight)[0]?.who || null) : null,
    nights: tour.humans.map(id => ({ id, name: tour.people[id].name, nights: tour.people[id].nights }))
  };
  for (const seat of tour.humans) {
    const visible = view(tour, seat);
    assert.deepEqual(visible.last.publicReport, expected);
    for (const [i, r] of last.results.entries()) {
      if (r.a === seat || r.b === seat) continue;
      const replay = visible.last.results[i];
      assert.equal(replay.how, privateFinish(r) ? 'pin' : r.how);
      assert.equal(replay.gave, !privateFinish(r) && r.gave);
      for (const key of ['agreedWork', 'aBrokeWork', 'bBrokeWork']) assert.ok(!replay[key]);
      for (const e of r.events) {
        if ((['dirty', 'chair'].includes(e.k) && !e.seen) || (e.k === 'lied' && !e.spotted)) {
          assert.ok(!replay.events.some(x => x.k === e.k && x.by === e.by));
        }
      }
    }
  }
}

export function checkSealedVariants(seed) {
  const setup = { seed, players: Array.from({ length: 4 }, () => ({ burden: 'drink' })) };
  let a = begin(setup);
  let b = begin(setup);
  while (!a.done) {
    const roll = hexRoll(seed, a.turn);
    if (a.visit === 1) {
      // Compare choices while still sealed and bids before there is a public sale.
      const draft = structuredClone(a);
      draft.bids.p1 = 5;
      draft.like.p1.p2 = -4;
      for (const id of ['p2', 'p3', 'p4']) assert.deepEqual(view(a, id), view(draft, id));
      const stir = { who: 'p2', about: 'p3' };
      if (view(a, 'p1').me.needsDoctor || view(a, 'p1').me.out || view(a, 'p1').me.terms.funeral) {
        a = close(a, {}, roll);
        b = structuredClone(a);
        continue;
      }
      const [s1, s2] = fakeStories(a, 'p1', stir.who, stir.about);
      a = close(a, { p1: { visit: 1, stir: { ...stir, k: s1.k } } }, roll);
      b = close(b, { p1: { visit: 1, stir: { ...stir, k: s2.k }, bid: b.tin ? Math.min(5, b.people.p1.cash) : 0 } }, roll);
      for (const id of ['p2', 'p3', 'p4']) {
        const projection = tour => {
          const v = view(tour, id);
          // The addressee hears the claim at this turn's close.
          if (id === stir.who) v.notices = v.notices.filter(n => n.k !== 'stir');
          return v;
        };
        assert.deepEqual(projection(a), projection(b));
      }
    } else {
      // A wrestler off the card can sell a vote, but the accused can own up before the count.
      const trial = structuredClone(a);
      trial.card.bouts = trial.card.bouts.filter(r => r.a !== 'p1' && r.b !== 'p1');
      trial.court = { who: 'p4', by: 'p3', show: trial.show - 1, k: 'chair' };
      trial.envelopes = [{ id: 'vote', from: 'p2', to: 'p1', ask: 'vote', val: 'guilty', give: { k: 'none' } }];
      const sheet = (answer, vote, work) => ({ visit: 2, replies: { vote: answer }, vote, plan: { ...DEFAULT_PLAN, work } });
      const c = close(trial, { p1: sheet('yes', 'guilty', 'easy'), p4: { visit: 2, vote: 'own', plan: DEFAULT_PLAN } }, roll);
      const d = close(trial, { p1: sheet('fake', 'not', 'allout'), p4: { visit: 2, vote: 'own', plan: DEFAULT_PLAN } }, roll);
      for (const id of ['p2', 'p3', 'p4']) {
        const cv = view(c, id), dv = view(d, id);
        // The final page is where the lie becomes public.
        delete cv.end;
        delete dv.end;
        assert.deepEqual(cv, dv);
      }
      a = close(a, {}, roll);
      b = close(b, {}, roll);
      checkPublicShow(a);
      checkPublicShow(b);
      // The sale price and the buyer's goods may be revealed now. Start the next comparison from the same state.
      b = structuredClone(a);
    }
  }
}
