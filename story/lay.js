// Words for lying down in the triple threat, the sums, and the year's memory.
import { WORK } from '../rules/table.js';
import { laySum } from '../rules/lay.js';
import { cap, fill, N, num, obj, v, WHO } from './people.js';

export function laySumText(sum) {
  if (!sum) return '';
  const { kind, leader, target, other, gap } = sum;
  const holder = id => `${obj(id)} ${v(id, 'has', 'have')} it`;
  if (kind === 'safe') {
    const ahead = leader === 'you'
      ? `You’re ${num(gap)} nights ahead.`
      : `${N(leader)}’s ${num(gap)} nights ahead.`;
    const whom = leader === 'you' ? 'you' : WHO[leader].him;
    return `${ahead} If ${holder(target)} after tonight, ${obj(other)} can’t catch ${whom}.`;
  }
  const needs = `${obj(other)} ${v(other, 'needs', 'need')} the last night`;
  const level = v(other, `${WHO[other].he}’s`, 'you’re');
  return `If ${holder(target)}, ${needs}. If ${holder(other)}, ${level} level tonight.`;
}

export function layLabel(S, o) {
  const p = Math.round(o.pVisible * 100);
  const office = o.bookedThis ? '' : `Office down ${-WORK.lay.office}, `;
  const court = Math.round(WORK.lay.court * 100);
  const stakes = `${p}%. If it works${o.bookedThis ? ' as booked' : ''}, ${office}Noise down ${-WORK.lay.noise} and ${court}% for court.`;
  const debts = `${N(o.other)} gets a receipt, and ${obj(o.target)} owes you one on a pin.`;
  return [`Lie down for ${obj(o.target)}`, stakes, debts];
}

export function layNote(S, o) {
  if (!o || o.k !== 'lay' || !S.match?.title) return '';
  return laySumText(laySum(S, S.match.id, o.target, o.other));
}

function fillTrio(t, x, y) {
  const fy = WHO[y] || { he: 'they', him: 'them', his: 'their' };
  return fill(t, { X: x, T: y })
    .replace(/\{The\}/g, cap(fy.he))
    .replace(/\{the\}/g, fy.he)
    .replace(/\{thim\}/g, fy.him)
    .replace(/\{their\}/g, fy.his)
    .replace(/^./, c => c.toUpperCase());
}

export function layBeat(S, e) {
  const x = e.about, y = e.and;
  if (e.k === 'layDown') return fillTrio('You lie down. There’s no other way to put it. You get on your back in the middle of the ring, and look at the lights.', x, y);
  if (e.k === 'layLook') return fillTrio('{X} looks at the referee. The referee looks at {X}.', x, y);
  if (e.k === 'layCover') return fillTrio('{He} lies across you as if you might be hot. “Is this it?” {he} says. “This is it,” you say.', x, y);
  if (e.k === 'layRefuse') return fillTrio('{X} stays where {he} is. “What’s the catch?” {he} says. {He}’s got {his} hands up.', x, y);
  if (e.k === 'laySaved') return fillTrio('One. Two. {T} has {him} by the boot. {The} pulls {him} off you the way that {the}’d pull up a carpet.', x, y);
  if (e.k === 'laySaw') return fillTrio('Then {the} looks down at you. {The}’s worked it out.' + (e.warned ? ' {X} had tipped {thim} off.' : ''), x, y);
  if (e.k === 'layWarned') return fillTrio('{X} had tipped {T} off before the bell.', x, y);
  if (e.k === 'layNear') return fillTrio('{T} was a second away from getting {him} off you.', x, y);
  if (e.k === 'layWon') {
    const prize = e.title ? 'the belt' : 'the shot at Halloway';
    return fillTrio(`One. Two. Three. {X}’s got ${prize}, and no idea why. {T}’s got {their} arms folded. {The}’s doing the sum.`, x, y);
  }
  if (e.k === 'npcLayDown') return fillTrio('{X} gets on {his} back in the middle of the ring and waves {T} over. {He}’d rather {T} had it than you.', x, y);
  return null;
}

export function layMemory(S) {
  const e = S.log?.findLast(q => q.k === 'layDown' && q.by === 'you');
  if (!e) return null;
  return {
    who: e.to,
    text: `At Kettle Point, you lay down for ${obj(e.to)}.${e.close ? ` ${N(e.other)} was one second away.` : ''}`
  };
}
