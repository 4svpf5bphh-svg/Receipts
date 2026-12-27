import { attempt, tonightOnly } from './tricks.js';
// Somebody's underneath, and it's up to you. What each of the things that you could do about it comes to.
import { eye } from './guest.js';
import { chance } from './dice.js';
import { fightOdds, SEES } from './endings.js';
import { add, noDQ, end, hurtMe } from './match.js';
import { climbOdds } from './special.js';
import { dash, ROPED } from './rope.js';
import { handOver, trust, walkOut } from './tag.js';
import { tourOf, DIRT, CAGE, COUNT } from './table.js';
import { accuse, both, change, log, oweFavour, promised, warm } from './state.js';

export function last(S, k, id) {
  const m = S.match, x = m.x, p = S.people[id], say = (e) => add(S, (m.kind === 'rope' && ROPED[e]) || e);
  const mine = ['frame','ankle'].includes(k);
  const trap = S.trick?.by === x && tonightOnly(S,id) && ![S.trick.k,'safe'].includes(S.guard);
  if (mine || trap) {
    const by = mine ? id : x, trick = mine ? k : S.trick.k;
    const r = attempt(S,by,S.champ,trick);
    add(S,trick,{by});
    if (trick==='ankle') add(S,'nine');
    if (r.how==='pin') {
      add(S,'missTrick',{by});
      say(mine?'mythree':'three');
    } else add(S,trick==='ankle'?'outTen':'outChair');
    return end(S,r);
  }
  if (k === 'hand') return handOver(S, id);
  if (k === 'walk') return walkOut(S, id);
  const fightIt = (starter, extra = 0) => {
    if (m.kind === 'rope') return dash(S, id, starter);
    m.odds = fightOdds(S, extra);
    let win = chance(S, m.odds);
    m.meter += 6;
    // Sometimes you're just too late, and it's over before it's started.
    if (starter === id && !win && !extra && chance(S, COUNT.late)) {
      add(S, 'late');
      m.late = true;
      change(S, id, 'body', -4);
      return end(S, { winner: x, how: 'shoot', shooter: id });
    }
    if (!extra || starter !== id) add(S, starter === id ? 'ikick' : 'theykick');
    add(S, 'fight');
    for (const about of m.hands || []) add(S, 'helping', { about });
    if (m.against) add(S, 'blocked', { about: m.against });
    change(S, id, 'body', win ? -7 : -12);
    change(S, x, 'body', win ? -12 : -7);
    // Whoever's on top first isn't always whoever stays there, so that nobody knows until three.
    const partner = win ? m.foe : m.mate;
    if (m.kind === 'tag' && chance(S, trust(S, partner, win ? x : id))) {
      add(S, win ? 'mypin' : 'theirpin');
      add(S, 'savepin', { about: partner });
      win = chance(S, fightOdds(S, extra));
    } else if (chance(S, m.title ? COUNT.belt : COUNT.near)) {
      add(S, win ? 'theirpin' : 'mypin');
      add(S, win ? 'myout' : 'theirout');
    }
    add(S, win ? 'mypin' : 'theirpin');
    add(S, win ? 'fightwon' : 'fightlost');
    return end(S, { winner: win ? id : x, how: 'shoot', shooter: starter });
  };
  if (k === 'cover' || k === 'hold') {
    if (k === 'hold') {
      m.meter -= 4;
      warm(S, x, id, -1);
    }
    if (m.kind === 'rope') add(S, 'reach');
    if (m.plan === 'shoot') return fightIt(x, k === 'hold' ? 12 : 0);
    say('three');
    return end(S, { winner: id, how: 'pin' });
  }
  if (k === 'give') {
    if (m.kind === 'rope') add(S, 'reverse');
    say('gave');
    both(S, id, x, 2);
    if (!promised(S, id, x, 'lie')) oweFavour(S, x, id, 'gave');
    return end(S, { winner: x, how: 'shoot', shooter: id, gave: 1 });
  }
  if (k === 'take') {
    if (m.kind === 'rope' && !m.sly) add(S, 'restart');
    say('three');
    m.lay = 1;
    oweFavour(S, id, x, 'lie');
    log(S, { k: 'lay', by: x, to: id });
    return end(S, { winner: id, how: 'shoot', shooter: x, gave: 1 });
  }
  if (k === 'refuse') {
    say('refused');
    warm(S, x, id, 1);
    return end(S, { winner: x, how: 'pin' });
  }
  if (k === 'stay' || k === 'bleed') {
    if (k === 'bleed') {
      add(S, 'bled');
      m.meter += 13;
      change(S, id, 'body', -8);
      if (--p.items.razor < 1) delete p.items.razor;
    }
    say('mythree');
    return end(S, { winner: x, how: 'pin' });
  }
  if (k === 'climb') {
    const over = chance(S, climbOdds(S, id, x));
    add(S, 'climb');
    add(S, over ? 'over' : 'fell');
    m.meter += over ? 8 : 3;
    if (over) return end(S, { winner: id, how: 'climb', shooter: id });
    change(S, id, 'body', CAGE.fall);
    hurtMe(S, 'knees');
    return end(S, { winner: x, how: 'climb', shooter: id });
  }
  if (k === 'count') {
    add(S, 'ten');
    return end(S, { winner: x, how: 'count', shooter: id });
  }
  if (k === 'dq') {
    p.marks.chair = tourOf(S.show);
    if (chance(S, m.title && S.card.guest ? eye(S) : SEES[S.card.ref])) {
      add(S, 'thrown');
      m.meter -= 8;
      return end(S, { winner: x, how: 'dq', shooter: id, chair: true });
    }
    add(S, 'unseen');
    say('mythree');
    return end(S, { winner: x, how: 'pin' });
  }
  if (k === 'coins') {
    delete p.items.coins;
    add(S, 'coins');
    if (!noDQ(S) && S.bribe !== id && chance(S, m.title && S.card.guest ? eye(S) : DIRT.coins[S.card.ref])) {
      accuse(S, id, 'coins', x, 2);
      add(S, 'caught');
      return end(S, { winner: x, how: 'dq', shooter: id });
    }
    return fightIt(id, 18);
  }
  return fightIt(id);
}
