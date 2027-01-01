// The battle royal: everybody in the ring at once, except for the champion, and the last one left gets the next shot at the belt.
// The booker has somebody in mind. Who comes for you, and who doesn't, is down to what you've done to them all year.
import { chance, clamp, roll, shuffle, weighted } from './dice.js';
import { change, even, fit, fond, grudge, log, odds, oweFavour, power, receipt, spend } from './state.js';
import { TEMPER } from '../seats/temper.js';
import { ROYAL, seats, SHOWS } from './table.js';
import { standing } from './booker.js';

export const royalTonight = (S) => !!SHOWS[S.show - 1].royal && !S.log.some((e) => e.k === 'royal' && e.show === S.show);
const add = (S, k, more = {}) => S.royal.log.push({ k, r: Math.floor(roll(S) * 1000), ...more });
// He goes by the line, more or less.
const choose = (S, list) => weighted(S, list.slice().sort((a, b) => standing(S, b) - standing(S, a)).slice(0, 4).map((x, i) => [x, ROYAL.want[i]]));
export function startRoyal(S, id) {
  const list = shuffle(S, seats(S).filter((x) => x !== S.champ && fit(S, x)));
  S.royal = { id, in: list, out: [], ally: null, round: 1, log: [], pick: choose(S, list), watching: !list.includes(id) };
  add(S, 'bell', { n: list.length });
}
const shove = (S, a, b, more = 0) => clamp(ROYAL.shove + odds(power(S, a), power(S, b)) * 0.5 + more, 0.1, 0.92);
const friend = (S, id, not) => S.royal.in.filter((x) => x !== id && x !== not && fond(S, x, id) >= 1).sort((a, b) => fond(S, b, id) - fond(S, a, id))[0];
// Whoever you'd most like to see go: somebody with a receipt for you, or whoever it's meant to be.
const target = (S, id) => {
  const R = S.royal, l = R.in.filter((x) => x !== id && x !== R.ally);
  return l.find((x) => receipt(S, x, id)) || (l.includes(R.pick) ? R.pick : l.slice().sort((a, b) => standing(S, b) - standing(S, a))[0]);
};
export function royalChoices(S, id) {
  const R = S.royal, t = target(S, id);
  if (R.watching) {
    const pal = friend(S, id, R.pick);
    return [{ k: 'trip', who: R.pick, p: ROYAL.trip }, ...(pal ? [{ k: 'help', who: pal, p: ROYAL.help }] : []), { k: 'sit' }];
  }
  if (R.round > 2) {
    const pal = R.in.includes(R.ally) ? R.ally : friend(S, id) || R.in.find((x) => x !== id);
    if (R.pick === id) return [{ k: 'win' }, { k: 'give', who: pal }];
    return [{ k: 'go', who: R.pick }, { k: 'hold', who: R.pick, p: shove(S, id, R.pick, (R.in.includes(R.ally) && R.ally !== R.pick ? ROYAL.two / 2 : 0) + ROYAL.last + (R.hid || 0) * ROYAL.hid + (R.threw || 0) * ROYAL.threw) }];
  }
  const pal = friend(S, id);
  if (R.ally) return [{ k: 'both', who: t, p: shove(S, id, t, ROYAL.two) }, { k: 'turn', who: R.ally, p: ROYAL.turn }, { k: 'hide' }];
  return [...(pal ? [{ k: 'ally', who: pal }] : []), { k: 'hunt', who: t, p: shove(S, id, t) }, { k: 'hide' }];
}
// Over the top, and both feet on the floor. If it was the one he'd picked, he has to pick somebody else.
function over(S, who, by, k = 'over') {
  const R = S.royal;
  R.in = R.in.filter((x) => x !== who);
  R.out.push({ who, by });
  add(S, k, { who, by });
  if (R.ally === who) R.ally = null;
  if (R.pick === who && R.in.length > 1) {
    R.pick = choose(S, R.in);
    add(S, 'point', { who: R.pick });
  }
}
// Everybody else, until there are this many left. They settle things with each other first.
function clear(S, id, left) {
  const R = S.royal;
  while (R.in.length > left) {
    const l = R.in.filter((x) => x !== id && x !== R.pick), who = weighted(S, (l.length ? l : R.in.filter((x) => x !== id)).map((x) => [x, (x === R.ally ? 0.4 : 1) + R.in.filter((y) => receipt(S, y, x)).length]));
    const foes = R.in.filter((x) => x !== who && x !== id), by = foes.find((x) => receipt(S, x, who)) || shuffle(S, foes)[0] || null;
    if (by && !S.did.receipt && receipt(S, by, who)) { even(S, by, who); S.did.receipt = true; }
    over(S, who, by);
  }
}
// How likely it is that somebody gets you from behind.
export function danger(S, id, hide) {
  const R = S.royal, foes = R.in.filter((x) => x !== id && (receipt(S, x, id) || S.like[x][id] <= -2)).length;
  return clamp((ROYAL.risk * R.round + Math.min(2, foes) * ROYAL.foe) * (R.ally ? 0.55 : 1) * (hide ? 0.4 : 1) * (R.pick === id ? 0.3 : 1), 0, 0.7);
}
function win(S, who) {
  const R = S.royal;
  R.winner = who;
  R.done = 1;
  S.people[who].marks.royal = S.show;
  change(S, who, 'over', ROYAL.over);
  add(S, 'won', { who });
  log(S, { k: 'royal', who });
}
// The rest of it happens without you.
function settle(S, id) {
  const R = S.royal, last = chance(S, ROYAL.asBooked) ? R.pick : choose(S, R.in);
  if (R.in.includes(id)) throw new Error('You’re still in it');
  R.pick = last;
  clear(S, id, 1);
  win(S, R.in[0]);
}
export const silentRoyal = (S, id) => {
  startRoyal(S, id);
  S.royal.in = S.royal.in.filter((x) => x !== id);
  if (S.royal.pick === id) S.royal.pick = choose(S, S.royal.in);
  settle(S, id);
};
export function royal(S, id, k) {
  const R = S.royal, o = royalChoices(S, id).find((q) => q.k === k), good = !o?.p || chance(S, o.p);
  if (!o || R.done) throw new Error('Not that');
  const x = o.who;
  if (R.watching) {
    add(S, k + (good ? '' : 'no'), { who: x });
    if (k === 'trip' && good) over(S, x, id, 'tripped');
    if (k === 'trip' && chance(S, 0.5)) {
      grudge(S, x, id, 'royal');
      add(S, 'seen', { who: x });
    }
    if (k === 'help' && good) {
      R.pick = x;
      oweFavour(S, x, id, 'royal');
    }
    if (k !== 'sit') change(S, id, 'office', ROYAL.meddle);
    return settle(S, id);
  }
  if (R.round > 2) return final(S, id, k, x, good);
  if (k === 'ally') {
    spend(S, x, id);
    R.ally = x;
  }
  add(S, k + (good ? '' : 'no'), { who: x, by: R.ally });
  if (['hunt', 'both', 'turn'].includes(k)) {
    if (good) {
      if (x === R.pick) change(S, id, 'office', ROYAL.meddle);
      R.threw = (R.threw || 0) + 1;
      over(S, x, id);
    } else change(S, id, 'body', -5);
    if (k === 'turn') {
      grudge(S, x, id, 'royal');
      R.ally = null;
    }
  }
  if (k === 'hide') {
    // Nobody minds you hiding until there's nobody left to hide behind.
    R.hid = (R.hid || 0) + 1;
    change(S, id, 'over', -1);
  }
  // A friend's a friend until it's worth more not to be.
  if (R.ally && R.round === 2 && chance(S, TEMPER[R.ally].scheme * ROYAL.cross * (S.like[R.ally][id] > 3 ? 0.4 : 1))) {
    const by = R.ally;
    over(S, id, by, 'crossed');
    grudge(S, id, by, 'royal');
    return settle(S, id);
  }
  if (chance(S, danger(S, id, k === 'hide'))) {
    const l = R.in.filter((y) => y !== id && y !== R.ally), by = l.find((y) => receipt(S, y, id)) || l.sort((a, b) => S.like[a][id] - S.like[b][id])[0];
    add(S, !S.did.receipt && receipt(S, by, id) ? 'paid' : 'behind', { who: by });
    if (!S.did.receipt && receipt(S, by, id)) { even(S, by, id); S.did.receipt = true; }
    over(S, id, by, 'youout');
    return settle(S, id);
  }
  clear(S, id, ROYAL.left[R.round - 1]);
  R.round++;
}
// Down to the last few, and somebody's meant to win it.
function final(S, id, k, x, good) {
  const R = S.royal;
  if (k === 'win') {
    clear(S, id, 1);
    change(S, id, 'office', 2);
    return win(S, id);
  }
  add(S, k + (good ? '' : 'no'), { who: x });
  if (k === 'give') {
    R.pick = x;
    oweFavour(S, x, id, 'royal');
    change(S, id, 'office', ROYAL.meddle);
  }
  if (k === 'go') {
    change(S, id, 'office', 3);
    change(S, id, 'word', 1);
  }
  if (k === 'hold') {
    change(S, id, 'office', good ? ROYAL.against : ROYAL.meddle);
    change(S, id, 'body', -6);
    if (good) {
      grudge(S, x, id, 'royal');
      R.pick = id;
      over(S, x, id);
      clear(S, id, 1);
      return win(S, id);
    }
  }
  over(S, id, x, 'youout');
  settle(S, id);
}
