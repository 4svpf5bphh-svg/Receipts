// Envelopes, Stir It Up, contested Visit 1 draws, and fake-promise auditing.
import { chance, pick, shuffle } from '../rules/dice.js';
import { accuse, debt, grudge, owe, oweFavour, settle, spend, warm } from '../rules/state.js';
import { adjust } from './changes.js';
import { STIR, T } from '../rules/table.js';
import { TEMPER } from '../seats/temper.js';
import { envKey, npcInstantAnswer } from './choices.js';
import { claimOf, fakeStories } from './facts.js';
import { lieChoice, pairKey } from './three-match.js';
import { DEFAULT_PLAN } from './match.js';
import { FRIENDS, hasFriends } from './plus.js';
import { learnMove, signature } from './moves.js';
import { boutOf, boutSeats, CLOSER_RULES, isHuman, MT, opponents, rival } from './table.js';

export function applyStir(S, seat, st, rng, source = S) {
  const truthful = st.k === 'truth';
  const fact = truthful && S.facts[seat].find(f => f.about === st.about && claimOf(f));
  const fake = !truthful && fakeStories(source, seat, st.who, st.about).find(f => f.k === st.k);
  const extra = fake ? { ...(fake.on ? { on: fake.on } : {}), ...(fake.item ? { item: fake.item, n: fake.n } : {}) } : {};
  const claim = truthful ? claimOf(fact) : { story: st.k, ...extra };
  S.people[seat].marks.told = st.who;
  if (!truthful) {
    (S.stories ??= []).push({ show: S.show, kind: 'stir', by: seat, to: st.who, about: st.about, story: st.k, ...extra });
  }
  if (isHuman(S, st.who)) {
    S.notices[st.who].push({ k: 'stir', from: seat, about: st.about, ...claim });
  } else if (chance(rng, truthful ? STIR.believe + STIR.truth : STIR.believe)) {
    if (hasFriends(S)) warm(S, st.who, st.about, FRIENDS.believedStory);
    const way = TEMPER[st.who]?.way || 'ask';
    if (way === 'ask' && isHuman(S, st.about)) S.notices[st.about].push({ k: 'asked', by: st.who, from: seat });
    else if (way === 'booker') adjust(S, st.about, 'office', MT.stirBookerOffice, 'story');
    else grudge(S, st.who, st.about, 'stir');
  } else if (!truthful && chance(rng, STIR.checks)) {
    // Unbelieved false story gets checked and backfires (solo STIR rules).
    adjust(S, seat, 'word', -STIR.word, 'story');
    adjust(S, seat, 'office', -STIR.fuss, 'story');
    if (isHuman(S, st.about)) grudge(S, st.about, seat, 'stir');
  }
}

export function resolveContested(S, beltReqs, refReqs, finishReqs, rng) {
  for (const seat of shuffle(rng, beltReqs)) {
    S.people[seat].marks.belt = S.show;
    adjust(S, seat, 'office', MT.bookerBeltOffice, 'booker');
    S.notices[seat].push({ k: 'bookerBelt', ok: true });
  }
  if (refReqs.length) {
    const winner = pick(rng, shuffle(rng, refReqs));
    adjust(S, winner, 'cash', -MT.refCost, 'ref');
    S.refBought = winner;
    for (const s of refReqs) S.notices[s].push({ k: 'ref', ok: s === winner });
  }
  if (finishReqs.length) {
    const winners = [];
    for (const seat of shuffle(rng, finishReqs)) {
      const b = boutOf(S, seat);
      if (!b || b.win === seat) { S.notices[seat].push({ k: 'finish', ok: false }); continue; }
      const hasWatch = !!S.people[seat].items?.watch;
      const baseP = b.title ? MT.bookerFinishTitle : MT.bookerFinishBase;
      const p = hasWatch ? MT.bookerFinishWatch : baseP + S.people[seat].office * MT.bookerFinishOffice;
      if (hasWatch) delete S.people[seat].items.watch;
      if (chance(rng, p)) winners.push(seat);
      else S.notices[seat].push({ k: 'finish', ok: false });
    }
    if (winners.length) {
      const picked = pick(rng, winners);
      const b = boutOf(S, picked);
      [b.win, b.lose] = [picked, b.win];
      b.changed = true;
      S.audit.changes.push({ show: S.show, by: picked, a: b.a, b: b.b, ...(b.c ? { c: b.c } : {}), win: b.win });
      // Any stay/kick/lie envelope on the flipped bout is now moot: refund cash and drop it.
      S.envelopes = S.envelopes.filter(e => {
        const { k } = envKey(e);
        const onBout = boutSeats(b).includes(e.to);
        if (onBout && (k === 'stay' || k === 'kick' || k === 'lie')) {
          if (e.give.k === 'cash' && e.give.n > 0) adjust(S, e.from, 'cash', e.give.n, 'envelope');
          return false;
        }
        return true;
      });
      for (const s of winners) S.notices[s].push({ k: 'finish', ok: s === picked });
    }
  }
  for (const seat of S.humans) {
    if (!(S.rules >= CLOSER_RULES) && !S.envelopes.some(e => e.to === seat)) {
      const b = boutOf(S, seat);
      const speaker = b && S.npcs.includes(rival(b, seat)) ? rival(b, seat) : pick(rng, S.npcs);
      S.notices[seat].push({ k: 'npcWord', who: speaker });
    }
  }
}

export function resolveEnvelopes(S, eff) {
  const replyFeed = Object.fromEntries(S.humans.map(id => [id, []]));
  const agreedWorkByBout = {}, fakeEnvs = [], rides = [], declinedRides = [];
  S.paidToFace = [];
  for (const env of S.envelopes) {
    const r = eff[env.to].replies?.[env.id] || 'no';
    replyFeed[env.from].push({ id: env.id, to: env.to, ask: env.ask, val: env.val, answer: r === 'no' ? 'no' : 'yes' });
    if (r === 'no') {
      if (envKey(env).k === 'ride') declinedRides.push([env.to, env.from]);
      if (env.give.k === 'cash' && env.give.n > 0) adjust(S, env.from, 'cash', env.give.n, 'envelope');
      if (env.ask === 'repay') adjust(S, env.from, 'cash', debt(S, env.from, env.to), 'loan');
      continue;
    }
    if (env.give.k === 'cash' && env.give.n > 0) {
      adjust(S, env.to, 'cash', env.give.n, 'envelope');
      if (envKey(env).k === 'kick') S.paidToFace.push(env.to);
      S.audit.stats[env.from].cash += env.give.n;
      S.audit.stats[env.to].cash += env.give.n;
    }
    if (env.give.k === 'favour') oweFavour(S, env.from, env.to, env.ask);
    if (env.ask === 'favour') spend(S, env.to, env.from);
    const { k, val } = envKey(env);
    if (k === 'lend') {
      const amt = val;
      adjust(S, env.to, 'cash', -amt, 'loan'); adjust(S, env.from, 'cash', amt, 'loan'); owe(S, env.from, env.to, amt);
    } else if (k === 'repay') {
      const d = debt(S, env.from, env.to);
      adjust(S, env.to, 'cash', d, 'loan'); settle(S, env.from, env.to);
    } else if (k === 'ride' && r === 'yes') {
      rides.push([env.from, env.to]);
    } else if (k === 'work') {
      const b = boutOf(S, env.from);
      if (opponents(b, env.from).includes(env.to)) agreedWorkByBout[b.c ? pairKey(env.from, env.to) : `${b.a}|${b.b}`] = val || 'crowd';
    } else if (k === 'shot' && r === 'yes' && S.champ === env.to) {
      S.shotPromise = { by: env.to, to: env.from, show: S.show };
    }
    if (r === 'yes') S.audit.stats[env.to].kept++;
    if (r === 'fake') fakeEnvs.push(env);
  }
  return { replyFeed, agreedWorkByBout, fakeEnvs, rides, declinedRides };
}

export function markStoryTruth(S, source) {
  for (const entry of S.stories || []) {
    const { about, story, on, item, n } = entry;
    const p = S.people[about], before = source.people[about];
    entry.wasTrue = story === 'booker' ? !!(p.marks?.belt || p.marks?.toldBooker || p.lastBooker === S.show - 1)
      : story === 'card' ? (rival(boutOf(source, about), about) || null) === (on || null)
      : story === 'short' ? before.cash < 15
      : story === 'hurt' ? before.body < 35
      : story === 'receipt' ? source.receipts.some(r => r.by === about && (!on || r.on === on))
      : story === 'ref' ? S.refBought === about
      : story === 'finish' ? !!(p.marks?.askedFinish === S.show || S.audit.changes.some(c => c.by === about))
      : story === 'promised' ? S.envelopes.some(e => e.from === about && e.to === on) || S.audit.lies.some(l => l.kind === 'env' && l.by === about && l.to === on)
      : story === 'told' ? p.marks?.told === on || S.audit.lies.some(l => l.kind === 'stir' && l.by === about && l.to === on)
      : story === 'bid' ? S.audit.bids.some(b => b.show === S.show - 1 && b.who === about && b.item === item && b.n === n && b.won)
      : false;
  }
}

export function auditStories(S) {
  for (const entry of S.stories || []) {
    if (entry.wasTrue) continue;
    const { wasTrue: _, ...clean } = entry;
    S.audit.lies.push(clean);
    S.audit.stats[entry.by].lies++;
  }
  S.stories = [];
}

export function auditFakes(S, fakeEnvs, plansUsed, sheets) {
  for (const env of fakeEnvs) {
    const pl = plansUsed[env.to] || DEFAULT_PLAN;
    const { k, val } = envKey(env);
    const keptAnyway = k === 'stay' ? pl.finish === 'booked'
      : k === 'kick' ? pl.finish === 'kick'
      : k === 'lie' ? pl.finish === lieChoice(boutOf(S, env.to), env.from)
      : k === 'ringside' ? sheets[env.to].ringside === env.from
      : k === 'work' ? pl.work === (val || 'crowd')
      : k === 'vote' ? S.audit.votes.some(v => v.show === S.show && v.voter === env.to && v.vote === val)
      : k === 'shot' ? S.shotPromise?.show === S.show && S.shotPromise?.by === env.to && S.shotPromise?.to === env.from
      : false;
    S.audit.lies.push({
      show: S.show, kind: 'env', by: env.to, to: env.from,
      ask: env.ask, val: env.val, cash: env.give.k === 'cash' ? env.give.n : 0, keptAnyway
    });
    S.audit.stats[env.to].lies++;
    if (!keptAnyway && k !== 'vote' && k !== 'work') {
      grudge(S, env.from, env.to, 'lie');
      adjust(S, env.to, 'word', MT.lieWord, 'lie');
      adjust(S, env.to, 'office', MT.lieBreakOffice, 'lie');
      accuse(S, env.to, 'lie', env.from, env.give.k === 'cash' ? 65 : 45);
    }
  }
}
export function applyNpcThing(S, seat, act, source) {
  const p = S.people[seat];
  const res = npcInstantAnswer(source, seat, act);
  if (act.k === 'hang') {
    warm(S, act.who, seat, hasFriends(S) ? FRIENDS.word : 1);
    if (res.fact) S.facts[seat].push(res.fact);
    S.notices[seat].push({ k: 'hang', from: act.who, fact: res.fact });
  } else if (act.k === 'repay') {
    const d = debt(S, seat, act.who);
    adjust(S, seat, 'cash', -d, 'loan'); adjust(S, act.who, 'cash', d, 'loan'); settle(S, seat, act.who);
  } else if (act.k === 'borrow' && res.ok) {
    adjust(S, seat, 'cash', T.borrow, 'loan'); adjust(S, act.who, 'cash', -T.borrow, 'loan'); owe(S, seat, act.who, T.borrow);
  } else if (act.k === 'shot' && res.ok) {
    S.shotPromise = { by: act.who, to: seat, show: S.show };
    if (p.items?.photo === act.who) delete p.items.photo;
  } else if (['stay', 'lie', 'work'].includes(act.k) && res.ok) {
    const pair = boutOf(S, seat)?.c ? pairKey(act.who, seat) : act.who;
    S.npcPromises[pair] = { from: seat, who: act.who, k: act.k, val: act.val };
    if (pair === act.who) delete S.npcPromises[pair].who;
    if (p.items?.photo === act.who) delete p.items.photo;
  } else if (act.k === 'learn' && res.ok) {
    adjust(S, seat, 'over', 3, 'lesson');
    if (S.rules >= CLOSER_RULES) learnMove(p, signature(act.who));
  }
}
