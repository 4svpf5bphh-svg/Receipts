// Wild night pages registry. Sections 2–7 populate PAGES.
import { clamp } from './dice.js';
import { WILD } from './table.js';

export const PAGES = {};

export const brawlOdds = (S, id) =>
  clamp(WILD.brawl.base + S.people[id].body * WILD.brawl.body, WILD.brawl.min, WILD.brawl.max);
