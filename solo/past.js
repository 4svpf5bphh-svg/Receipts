// The seasons that have been finished on this phone, newest first, and the best that each reason has ended.
// They are kept as words, so that they can still be read when the rules have changed.
import { LEVELS } from '../rules/endings.js';

const KEY = 'receipts-seasons';
const LIMIT = 12;

export function past() {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY));
    return { seasons: kept?.seasons || [], best: kept?.best || {} };
  } catch {
    return { seasons: [], best: {} };
  }
}
export function addSeason(season) {
  const { seasons, best } = past();
  if (seasons.some((s) => s.seed === season.seed && s.text === season.text)) return;
  const higher = LEVELS.indexOf(season.level) > LEVELS.indexOf(best[season.aim]);
  const next = {
    seasons: [season, ...seasons].slice(0, LIMIT),
    best: higher ? { ...best, [season.aim]: season.level } : best
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* a private window, or a full phone. The season is still on the screen */
  }
}
