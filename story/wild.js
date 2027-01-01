// Words and button cost summaries for wild night pages.
import { SHOWS } from '../rules/table.js';
import { nextScore } from '../rules/state.js';
import { cap, fill, N, obj } from './people.js';
import { TOWNS } from './start.js';
import { ROOM_PAGES } from './wild-room.js';
import { NIGHT_PAGES } from './wild-nights.js';
import { MORE_PAGES, wildMemory } from './wild-more.js';

export const WILD_PAGES = { ...ROOM_PAGES, ...NIGHT_PAGES, ...MORE_PAGES };
export { wildMemory };

export const townName = (show) => (TOWNS[SHOWS[show - 1]?.town]?.n || '').replace(/^The /, 'the ');
export const nextName = (S) => townName(S.show + 1);
export const missLine = (S, pct) => {
  const next = nextName(S);
  const lose = S.champ === 'you' ? ', and lose the belt' : '';
  return `${Math.round(pct * 100)}% that you don’t wake up, and you’d miss ${next}${lose}.`;
};
export const wildFill = (S, text, w = {}) => {
  if (!text) return '';
  const town = (w.town ? TOWNS[w.town]?.n || '' : townName(S.show)).replace(/^The /, 'the ');
  const next = nextName(S);
  return cap(fill(text.replaceAll('{town}', town).replaceAll('{next}', next), { X: w.who, T: w.other, n: w.n })
    .replace(/(^["“]?|[.?!]["”]? ["“]?)(the Lakes)/g, (_, a, b) => a + cap(b)));
};
export function statText(fx = {}) {
  const parts = [];
  if (fx.cash < 0) parts.push(`$${-fx.cash}`);
  if (fx.cash > 0) parts.push(`+$${fx.cash}`);
  for (const [k, label] of [['over', 'Over'], ['office', 'Office'], ['word', 'Word'], ['body', 'Body'], ['burn', 'Burnout']]) {
    if (fx[k] > 0) parts.push(`${label} up ${fx[k]}`);
    if (fx[k] < 0) parts.push(`${label} down ${-fx[k]}`);
  }
  return parts.length || !Object.keys(fx).length ? parts : ['Your scores stay the same'];
}
export function wildView(S, w) {
  const def = WILD_PAGES[w.k], v = def.view(S, w);
  return { h: v.h ? wildFill(S, v.h, w) : '', lines: v.lines.map(t => wildFill(S, t, w)) };
}
export function wildChoiceText(S, w, c) {
  const def = WILD_PAGES[w.k];
  const p = S.people.you;
  const shown = { ...c };
  if (!c.off) for (const key of ['cost', 'win', 'lose']) {
    if (c[key]) shown[key] = Object.fromEntries(Object.entries(c[key]).map(([stat, delta]) => [stat, nextScore(p, stat, delta) - p[stat]]));
  }
  const [label, note] = def.choice(S, w, shown);
  return [wildFill(S, label, w), note ? wildFill(S, note, w) : ''];
}
export function wildOutcomeText(S, w) {
  const def = WILD_PAGES[w.k];
  const lines = [].concat(def.outcome(S, w)).filter(Boolean);
  return lines.map(t => wildFill(S, t, w));
}
export const wildHead = (w) => w.when === 'yard' ? 'Outside' : 'That night';
export const wildPlace = (S, w) => WILD_PAGES[w.k].place(S, w);
export const wildFace = (S, w) => WILD_PAGES[w.k].face?.(S, w) || '';
export { cap, N, obj };
