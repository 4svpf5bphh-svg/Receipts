import { warm } from '../rules/state.js';
import { adjust } from './changes.js';
import { FRIENDS, hasFriends } from './plus.js';
import { boutOf, isFit, opponents, tourLength } from './table.js';

// Ownership is a snapshot taken after all first visits have been settled.
export function closeFriendVisit(S) {
  if (!hasFriends(S)) return;
  const previous = S.friends || {};
  S.friends = {};
  S.friendChanges = [];
  for (const who of S.npcs) {
    const likes = S.like[who];
    const highest = Math.max(...S.humans.map(seat => likes[seat] || 0));
    const tied = S.humans.filter(seat => (likes[seat] || 0) === highest);
    const was = previous[who] || null;
    const withSeat = highest < FRIENDS.threshold ? null
      : tied.length === 1 ? tied[0]
      : tied.includes(was) ? was : null;
    S.friends[who] = withSeat;
    if (was !== withSeat) S.friendChanges.push({ who, was, with: withSeat });
  }
  (S.friendChangeHistory ??= []).push(...S.friendChanges.map(change => ({ ...change, show: S.show })));
}

export function favourFor(S, seat, who) {
  if (!hasFriends(S) || S.visit !== 2 || S.friends?.[who] !== seat || S.people[seat].out) return null;
  const bout = boutOf(S, seat);
  if (opponents(bout, seat).includes(who)) return { why: 'opponent' };
  if (!isFit(S, who)) return { why: 'unfit' };
  if (who === 'silk' && !S.aims) return null;
  if ((who === 'vic' || who === 'silk') && S.show >= tourLength(S)) return { why: 'last' };
  if ((who === 'ox' || who === 'presidente') && !bout) return { why: 'match' };
  const p = S.people[seat];
  if (who === 'birdie' && p.body === 100 && !Object.values(p.hurt).some(Boolean)) return { why: 'well' };
  if (who === 'dutch' || who === 'silk') {
    const targets = S.humans.filter(id => id !== seat && (who !== 'dutch' || !S.ribbed?.includes(id)));
    return targets.length ? { targets } : { why: 'targets' };
  }
  return { targets: [] };
}

export function canAskFavour(S, seat, pal) {
  if (!pal || typeof pal.who !== 'string') return false;
  const targets = favourFor(S, seat, pal.who)?.targets;
  return !!targets && (targets.length ? targets.includes(pal.on) : pal.on === null);
}

// Select first, then apply. A favour cannot affect another person's eligibility.
export function settleFavours(S, sheets) {
  if (!hasFriends(S)) return [];
  const applied = S.humans.flatMap(seat => {
    const pal = sheets[seat]?.pal;
    return canAskFavour(S, seat, pal) ? [{ by: seat, who: pal.who, on: pal.on, show: S.show }] : [];
  });
  for (const pal of applied) {
    const { who, by, on } = pal;
    pal.times = (S.friendHistory || []).filter(entry => entry.who === who && entry.by === by).length;
    pal.publicTimes = (S.friendHistory || []).filter(entry => entry.who === who).length;
    warm(S, who, by, -FRIENDS.askCost);
    if (who === 'vic') {
      S.people[by].marks.friendLine = FRIENDS.vic.line;
      adjust(S, by, 'office', FRIENDS.vic.office, 'vicFriend');
    } else if (who === 'dutch') {
      (S.ribbed ??= []).push(on);
      adjust(S, on, 'burn', FRIENDS.dutch.burn, 'dutchFriend');
      adjust(S, on, 'over', FRIENDS.dutch.over, 'dutchFriend');
    } else if (who === 'presidente') {
      adjust(S, by, 'over', FRIENDS.presidente.over, 'presidenteFriend');
    } else if (who === 'birdie') {
      adjust(S, by, 'body', FRIENDS.birdie.body, 'birdieFriend');
      const hurt = S.people[by].hurt;
      for (const part of Object.keys(hurt)) {
        hurt[part] -= FRIENDS.birdie.healing;
        if (hurt[part] <= 0) delete hurt[part];
      }
    }
  }
  (S.friendHistory ??= []).push(...applied);
  return applied;
}

const targetedCross = new Set(['workBreak', 'stiff', 'stiffSettle', 'dirty', 'cowbell', 'hitBack']);

export function settleRingsideFriends(S, bout, result, favours) {
  for (const { who, by, publicTimes } of favours) {
    const others = opponents(bout, by);
    if (!others.length || ![bout.a, bout.b, bout.c].includes(by)) continue;
    if (who === 'ox') {
      const on = others.filter(id => result.events.some(e => e.by === id &&
        (e.k === 'kick' && bout.win === by || targetedCross.has(e.k) && e.on === by ||
         e.k === 'chair' && id === bout.lose && bout.win === by)));
      for (const id of on) adjust(S, id, 'body', FRIENDS.ox.body, 'oxFriend');
      result.events.push({ k: 'friendEntrance', who, by, times: publicTimes }, { k: 'oxAfter', by, on, times: publicTimes });
    }
    if (who === 'presidente') result.events.push({ k: 'friendEntrance', who, by, times: publicTimes });
  }
}

export function friendView(S, seat) {
  if (!hasFriends(S)) return {};
  return {
    friends: { ...S.friends },
    friendTimes: Object.fromEntries(S.npcs.map(who => [who,
      (S.friendHistory || []).filter(pal => pal.who === who && pal.by === seat).length])),
    friendChanges: visibleFriendChanges(S, seat),
    silkNews: (S.silkNews?.[seat] || []).filter(news => news.show === S.show).map(news => structuredClone(news)),
    myFriendNews: (S.friendHistory || []).filter(pal => pal.show === S.show - 1 &&
      (pal.who === 'vic' && pal.by === seat || pal.who === 'dutch' && [pal.by, pal.on].includes(seat)))
      .map(({ who, by, on, times }) => who === 'dutch' && on === seat ? { who, on } : { who, by, on, times }),
    friendOffers: Object.fromEntries(S.npcs.flatMap(who => {
      const offer = favourFor(S, seat, who);
      return offer ? [[who, offer]] : [];
    }))
  };
}

const preference = {
  straight: ['vic', 'birdie', 'presidente', 'ox'],
  dealer: ['vic', 'presidente', 'birdie', 'dutch', 'silk', 'ox'],
  snake: ['dutch', 'silk', 'presidente', 'ox']
};

export function botFriend(v, sort, hang = false) {
  if (!hasFriends(v)) return null;
  const picks = (preference[sort] || preference.dealer).filter(who => v.npcs.includes(who));
  if (hang) {
    return picks.find(who => v.friends[who] !== v.seat && !v.roster[who].out &&
      !opponents(v.myBout, v.seat).includes(who)) || null;
  }
  const who = picks.find(who => v.friendOffers[who]?.targets);
  if (!who) return null;
  const on = v.friendOffers[who].targets.slice().sort((a, b) => v.roster[b].nights - v.roster[a].nights)[0] || null;
  return { who, on };
}

export function tellSilkNews(S) {
  if (!hasFriends(S) || !S.aims) return;
  for (const { by, on, times } of (S.friendHistory || []).filter(pal => pal.who === 'silk' && pal.show === S.show - 1)) {
    const known = ((S.silkNews ??= {})[by] ??= []);
    const seen = known.some(news => news.on === on);
    const detail = seen
      ? { walletTimes: known.filter(news => Object.hasOwn(news, 'cash')).length, cash: S.people[on].cash, owing: S.money.filter(loan => loan.from === on).map(({ to, n }) => ({ to, n })) }
      : { aim: { ...S.aims[on] } };
    known.push({ show: S.show, on, times, ...detail });
  }
}

function visibleFriendChanges(S, seat) {
  const used = new Set();
  return (S.friendChangeHistory || []).flatMap(({ show, ...change }) => {
    const tag = change.with === seat ? 'joined' : change.was === seat && change.with ? 'left'
      : change.with ? 'other' : 'nobody';
    const repeated = used.has(tag);
    used.add(tag);
    return show === S.show ? [{ ...change, repeated }] : [];
  });
}
