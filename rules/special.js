// The matches that aren't like the others. Only the main event's ever one of these.
// The cage: there's a way out over the top, and it doesn't matter who's stronger. The collars: nobody can get away, so it's whoever's got the most left.
import { clamp } from './dice.js';
import { CAGE, COLLAR } from './table.js';

export const shut = (S, title) => !!S.card.cage && !!title; // nobody's thrown out of either
export const collared = (S, title) => shut(S, title) && !!S.card.collar;
export const roofless = (S, title) => shut(S, title) && !S.card.collar;
const left = (S, id, x) => S.people[id].body - S.people[x].body;
// Over the top, before they've got up. It goes by how much each of them has left, and bad knees don't help.
export const climbOdds = (S, id, x) => clamp(CAGE.climb + left(S, id, x) / CAGE.by - (S.people[id].hurt.knees ? CAGE.knees : 0) - (S.people[id].lasting?.knees ? CAGE.knees / 2 : 0), 0.08, 0.85);
// With a chain on, whatever's happened to somebody's body counts for more.
export const weight = (S, id, x, title) => (collared(S, title) ? clamp(left(S, id, x) * COLLAR.counts, -COLLAR.most, COLLAR.most) : 0);
