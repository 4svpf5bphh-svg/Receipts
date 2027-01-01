// What the computer's mates do with a card game, their two reasons, and a minute of television.
import { chance } from '../rules/dice.js';
import { T } from '../rules/table.js';

// Only ever in place of something that matters less. Says what it cost.
export function botCards(v, sort, rng, things, cash) {
  if (!v.cards || v.cards.opponent || cash < v.cards.stake) return 0;
  const sly = v.aim?.key === 'unseen';
  if (!sly && !chance(rng, sort === 'snake' ? 0.55 : 0.25)) return 0;
  const k = sort === 'snake' || sly ? 'cheat' : v.cards.hand === 'poor' ? 'fold' : 'straight';
  const at = things.length < T.things ? things.length
    : things.findIndex(t => ['work', 'vote', 'ride'].includes(t.ask) || t.k === 'errand' || t.do === 'mic');
  if (at < 0) return 0;
  things.splice(at, 1, { do: 'cards', k });
  return v.cards.stake;
}

const LEANS = { snake: ['silver', 'unseen'], dealer: ['money', 'receipt'], straight: ['clean', 'friends'] };

export function botExtras(v, sort, me, lead) {
  const aim = v.aimOptions?.findIndex(({ key }) => (LEANS[sort] || LEANS.straight).includes(key)) ?? -1;
  const studio = !v.studio || v.studio.forced ? null
    : sort === 'snake' && lead ? { k: 'attack', on: lead }
    : { k: sort === 'straight' && me.burn >= 50 ? 'bed' : 'sell', on: null };
  return { ...(studio ? { studio } : {}), ...(aim >= 0 ? { aim } : {}) };
}
