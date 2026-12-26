// Wrestlers' court. Whoever has the most Word sits in judgement, and one night that can be you.
import { chance, clamp, pick, roll } from './dice.js';
import { npcs, seats, T } from './table.js';
import { change, favour, grudge, log, me, spend, warm } from './state.js';
import { dismissed } from './lots.js';
import { vote } from '../seats/mind.js';

export const judgeOf = (S, who, not) => seats(S).filter((x) => x !== who && x !== not).sort((a, b) => S.people[b].word - S.people[a].word)[0];
export function session(S) {
  const list = S.charges.filter((c) => c.show >= S.show - 1);
  const c = list.sort((a, b) => b.weight - a.weight || (b.who === 'you') - (a.who === 'you'))[0];
  const last = S.lastCourt || 0;
  if (c && c.weight >= 2 && (S.show - last > 1 || c.who === 'you')) {
    S.charges = [];
    S.lastCourt = S.show;
    // Whoever's complaining can't be the judge.
    return { ...c, judge: judgeOf(S, c.who, c.by), step: 'charge' };
  }
  // On a quiet night they try somebody for something else.
  if (S.show - last > 2 && chance(S, 0.6)) {
    S.lastCourt = S.show;
    return { silly: 1, who: pick(S, npcs(S)), judge: judgeOf(S, null), step: 'charge', n: Math.floor(roll(S) * 1000) };
  }
  return null;
}
export function pleas(S) {
  const c = S.court;
  if (c.silly) return ['guilty', 'not'];
  if (c.who === 'you') return ['own', 'deny', me(S).items.card ? 'card' : null, me(S).cash >= T.drinks ? 'drinks' : null, favour(S, c.judge, 'you') ? 'favour' : null].filter(Boolean).slice(0, 4);
  if (c.judge === 'you') return ['fine', 'crew', 'let'];
  return ['against', 'for', 'quiet'];
}
function sentence(S, who, hard) {
  const p = S.people[who];
  if (hard) {
    change(S, who, 'cash', -T.fine * 2);
    change(S, who, 'word', -8);
    p.crew = Math.max(p.crew, 2);
  } else {
    change(S, who, 'cash', -T.fine);
    change(S, who, 'word', 2);
  }
}
export function plead(S, a) {
  const c = S.court, by = c.by, who = c.who;
  c.step = 'done';
  c.answer = a;
  if (c.silly) {
    c.guilty = a === 'guilty';
    change(S, 'you', 'word', 1);
    change(S, 'you', 'burn', -5);
    warm(S, who, 'you', a === 'guilty' ? 0 : 1);
    return;
  }
  log(S, { k: 'court', who, by, what: c.k, said: a });
  const poll = (push) => {
    const yes = npcs(S).filter((x) => x !== c.judge && vote(S, x, who, by, push));
    const all = npcs(S).filter((x) => x !== c.judge && x !== who).length;
    c.yes = yes;
    c.guilty = yes.length > all / 2;
  };
  if (who === 'you') {
    if (a === 'own') {
      c.guilty = true;
      sentence(S, 'you', false);
      warm(S, by, 'you', 1);
    } else if (a === 'drinks') {
      c.guilty = true;
      change(S, 'you', 'cash', -T.drinks);
      change(S, 'you', 'word', 3);
      change(S, 'you', 'burn', -8);
      for (const x of npcs(S)) if (chance(S, 0.4)) warm(S, x, 'you', 1);
    } else if (a === 'card') {
      c.guilty = false;
      dismissed(S, who, by);
    } else if (a === 'favour') {
      spend(S, c.judge, 'you');
      c.guilty = false;
    } else {
      poll(0.06);
      if (c.guilty) sentence(S, 'you', true);
      else {
        change(S, 'you', 'word', 3);
        warm(S, by, 'you', -1);
      }
    }
    return;
  }
  if (c.judge === 'you') {
    c.guilty = a !== 'let';
    if (a === 'let') {
      warm(S, who, 'you', 2);
      warm(S, by, 'you', -2);
    } else {
      sentence(S, who, a === 'crew');
      warm(S, by, 'you', 1);
      warm(S, who, 'you', a === 'crew' ? -2 : -1);
      if (a === 'crew') S.people[who].crew = 2;
    }
    change(S, 'you', 'word', 2);
    return;
  }
  const pull = clamp(me(S).word / 280, 0.08, 0.3);
  poll(a === 'against' ? pull : a === 'for' ? -pull : 0);
  if (a === 'against') {
    warm(S, who, 'you', -2);
    warm(S, by, 'you', 2);
    if (c.guilty) change(S, 'you', 'word', 2);
    else grudge(S, who, 'you', 'court');
  }
  if (a === 'for') {
    warm(S, who, 'you', 2);
    warm(S, by, 'you', -1);
    if (!c.guilty) change(S, 'you', 'word', 2);
  }
  if (c.guilty) sentence(S, who, c.weight > 2);
}
