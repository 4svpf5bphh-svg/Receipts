import { birdie } from './greet-birdie.js';
import { dutch } from './greet-dutch.js';
import { ox } from './greet-ox.js';
import { presidente } from './greet-presidente.js';
import { silk } from './greet-silk.js';
import { vic } from './greet-vic.js';
import { boutSeats, opponents } from '../../mates/table.js';
import { name, TOWNS } from './words.js';

export const VOICES = { vic, silk, ox, dutch, presidente, birdie };

const lastTogether = (v, id) => v.last?.results.find(r => boutSeats(r).includes(v.seat) && boutSeats(r).includes(id));
const against = (r, by, on) => r?.events.some(e => e.k === 'kick' && e.by === by) && (!r.c || [by, on].includes(r.win));

// Everything that's true between the two of you, the biggest first.
export function reasons(v, id) {
  const r = lastTogether(v, id);
  const swapped = r?.beltChanged && [v.seat, id].includes(r.winner) && [v.seat, id].includes(v.last.champBefore);
  return [
    [against(r, v.seat, id), 'refused'], [against(r, id, v.seat), 'stayed'],
    [swapped && r.winner === v.seat, 'took'], [swapped && r.winner === id, 'lost'],
    [v.receipts.some(row => row.by === id && row.on === v.seat) || v.notices.some(n => n.k === 'asked' && n.by === id) ||
      v.last?.myVote?.who === id && v.last.myVote.vote === 'guilty', 'receipt'],
    [v.money.some(m => m.from === v.seat && m.to === id), 'owe'], [v.money.some(m => m.from === id && m.to === v.seat), 'owed'],
    [opponents(v.myBout, v.seat).includes(id), 'match'],
    [v.champ === v.seat, 'champion'], [v.champ === id, 'challenger'],
    [true, v.roster[id].likeMe >= 1 ? 'warm' : v.roster[id].likeMe <= -1 ? 'cold' : 'cool']
  ].filter(([is]) => is).map(([, key]) => key);
}

// The first line that you haven't heard on this tour, as a key that the phone can keep.
export function nextGreeting(v, id, heard = []) {
  for (const reason of reasons(v, id)) {
    const half = VOICES[id][reason].length / 2;
    for (let i = 0; i < half; i++) {
      const key = `${id}.${reason}.${(v.shelf || 0) * half + i}`;
      if (!heard.includes(key)) return key;
    }
  }
  return '';
}

export function greeting(key) {
  const [id, reason, i] = (key || '').split('.');
  return VOICES[id]?.[reason]?.[i] || '';
}

export function remember(v, id) {
  const lines = [];
  const r = lastTogether(v, id);
  const place = v.last && TOWNS[v.last.town].n;
  if (against(r, v.seat, id)) lines.push(`You wouldn’t stay down for ${name(v, id)} at ${place}.`);
  if (against(r, id, v.seat)) lines.push(`${name(v, id)} wouldn’t stay down for you at ${place}.`);
  for (const cash of v.money) {
    if (cash.from === v.seat && cash.to === id) lines.push(`You owe ${name(v, id)} $${cash.n}.`);
    if (cash.from === id && cash.to === v.seat) lines.push(`${name(v, id)} owes you $${cash.n}.`);
  }
  if (v.last?.myVote?.who === id && v.last.myVote.vote === 'guilty') lines.push('You voted guilty.');
  return lines.slice(0, 2);
}
