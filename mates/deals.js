// Envelopes, Stir It Up, contested Visit 1 draws, and fake-promise auditing.
import { chance, pick, shuffle } from '../rules/dice.js';
import { accuse, change, debt, grudge, owe, oweFavour, settle, spend } from '../rules/state.js';
import { STIR } from '../rules/table.js';
import { TEMPER } from '../seats/temper.js';
import { envKey } from './choices.js';
import { claimOf, fakeStories } from './facts.js';
import { DEFAULT_PLAN } from './match.js';
import { boutOf, isHuman, MT, rival } from './table.js';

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
    const way = TEMPER[st.who]?.way || 'ask';
    if (way === 'ask' && isHuman(S, st.about)) S.notices[st.about].push({ k: 'asked', by: st.who, from: seat });
    else if (way === 'booker') change(S, st.about, 'office', MT.stirBookerOffice);
    else grudge(S, st.who, st.about, 'stir');
  } else if (!truthful && chance(rng, STIR.checks)) {
    // Unbelieved false story gets checked and backfires (solo STIR rules).
    change(S, seat, 'word', -STIR.word);
    change(S, seat, 'office', -STIR.fuss);
    if (isHuman(S, st.about)) grudge(S, st.about, seat, 'stir');
  }
}

export function resolveContested(S, beltReqs, refReqs, finishReqs, rng) {
  for (const seat of shuffle(rng, beltReqs)) {
    S.people[seat].marks.belt = S.show;
    change(S, seat, 'office', MT.bookerBeltOffice);
    S.notices[seat].push({ k: 'bookerBelt', ok: true });
  }
  if (refReqs.length) {
    const winner = pick(rng, shuffle(rng, refReqs));
    change(S, winner, 'cash', -MT.refCost);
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
      [b.win, b.lose] = [b.lose, b.win];
      b.changed = true;
      S.audit.changes.push({ show: S.show, by: picked, a: b.a, b: b.b, win: b.win });
      // Any stay/kick/lie envelope on the flipped bout is now moot: refund cash and drop it.
      S.envelopes = S.envelopes.filter(e => {
        const { k } = envKey(e);
        const onBout = e.to === b.a || e.to === b.b;
        if (onBout && (k === 'stay' || k === 'kick' || k === 'lie')) {
          if (e.give.k === 'cash' && e.give.n > 0) change(S, e.from, 'cash', e.give.n);
          return false;
        }
        return true;
      });
      for (const s of winners) S.notices[s].push({ k: 'finish', ok: s === picked });
    }
  }
  for (const seat of S.humans) {
    if (!S.envelopes.some(e => e.to === seat)) {
      const b = boutOf(S, seat);
      const speaker = b && S.npcs.includes(rival(b, seat)) ? rival(b, seat) : pick(rng, S.npcs);
      S.notices[seat].push({ k: 'npcWord', who: speaker });
    }
  }
}

export function resolveEnvelopes(S, eff) {
  const replyFeed = Object.fromEntries(S.humans.map(id => [id, []]));
  const agreedWorkByBout = {}, fakeEnvs = [], rides = [];
  S.paidToFace = [];
  for (const env of S.envelopes) {
    const r = eff[env.to].replies?.[env.id] || 'no';
    replyFeed[env.from].push({ id: env.id, to: env.to, ask: env.ask, val: env.val, answer: r === 'no' ? 'no' : 'yes' });
    if (r === 'no') {
      if (env.give.k === 'cash' && env.give.n > 0) change(S, env.from, 'cash', env.give.n);
      if (env.ask === 'repay') change(S, env.from, 'cash', debt(S, env.from, env.to));
      continue;
    }
    if (env.give.k === 'cash' && env.give.n > 0) {
      change(S, env.to, 'cash', env.give.n);
      if (envKey(env).k === 'kick') S.paidToFace.push(env.to);
      S.audit.stats[env.from].cash += env.give.n;
      S.audit.stats[env.to].cash += env.give.n;
    }
    if (env.give.k === 'favour') oweFavour(S, env.from, env.to, env.ask);
    if (env.ask === 'favour') spend(S, env.to, env.from);
    const { k, val } = envKey(env);
    if (k === 'lend') {
      const amt = val;
      change(S, env.to, 'cash', -amt); change(S, env.from, 'cash', amt); owe(S, env.from, env.to, amt);
    } else if (k === 'repay') {
      const d = debt(S, env.from, env.to);
      change(S, env.to, 'cash', d); settle(S, env.from, env.to);
    } else if (k === 'ride' && r === 'yes') {
      rides.push([env.from, env.to]);
    } else if (k === 'work') {
      const b = boutOf(S, env.from);
      if (b && rival(b, env.from) === env.to) agreedWorkByBout[`${b.a}|${b.b}`] = val || 'crowd';
    } else if (k === 'shot' && r === 'yes' && S.champ === env.to) {
      S.shotPromise = { by: env.to, to: env.from, show: S.show };
    }
    if (r === 'yes') S.audit.stats[env.to].kept++;
    if (r === 'fake') fakeEnvs.push(env);
  }
  return { replyFeed, agreedWorkByBout, fakeEnvs, rides };
}

export function markStoryTruth(S, source) {
  for (const entry of S.stories || []) {
    const { about, story, on, item, n } = entry;
    const p = S.people[about], before = source.people[about];
    entry.wasTrue = story === 'booker' ? !!(p.marks?.belt || p.marks?.toldBooker || p.lastBooker === S.show - 1)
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

export function auditFakes(S, fakeEnvs, plansUsed) {
  for (const env of fakeEnvs) {
    const pl = plansUsed[env.to] || DEFAULT_PLAN;
    const { k, val } = envKey(env);
    const keptAnyway = k === 'stay' ? pl.finish === 'booked'
      : k === 'kick' ? pl.finish === 'kick'
      : k === 'lie' ? pl.finish === 'lie'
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
      change(S, env.to, 'word', MT.lieWord);
      change(S, env.to, 'office', MT.lieBreakOffice);
      accuse(S, env.to, 'lie', env.from, env.give.k === 'cash' ? 65 : 45);
    }
  }
}
