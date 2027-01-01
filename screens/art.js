// Which pictures there are. When a new place is painted, put it in art/places and add its name here. Faces and items go by their file names.
import { SHOWS, isFace } from '../rules/table.js';
const LOOKS = ['vic', 'silk', 'colt', 'birdie', 'ox', 'presidente', 'rev', 'dutch', 'chip', 'matron', 'apollo'];
const PLACES = ['afternoon', 'beltbag', 'bullrope', 'cards', 'chair', 'dressing', 'eve', 'fair', 'funeral', 'iquit', 'jacks', 'lights', 'market', 'royal', 'stable', 'studio', 'tagmatch', 'threecount', 'glovebox', 'record', 'lambs-table', 'alley', 'balcony', 'bar', 'barn', 'belt-up', 'board', 'breakdown', 'cage', 'carcrowd', 'carnight', 'coach', 'collar', 'collector', 'connies', 'corridor', 'count', 'court', 'cupboard', 'curtain', 'diner', 'drive', 'driveday', 'firealarm', 'hall-armoury', 'hall-ballroom', 'hall-barn', 'hall-big', 'hall-gym', 'hall-harbour', 'hospital', 'locker', 'microphone', 'mirror', 'motel', 'motelroom', 'office', 'party', 'phonebox', 'police', 'ring', 'ring-blood', 'roadblock', 'stagedoor', 'town', 'truck'];
// The ones that have been painted again without the snow, as <name>-spring.jpg. Anywhere that isn’t here looks the same all year.
const SPRING = ['alley', 'breakdown', 'carnight', 'diner', 'drive', 'driveday', 'hall-armoury', 'hall-ballroom', 'hall-barn', 'hall-big', 'hall-gym', 'hall-harbour', 'roadblock', 'stagedoor', 'town', 'truck'];
const SUMMER = ['carnight', 'drive', 'driveday', 'hall-armoury', 'hall-ballroom', 'hall-barn', 'hall-big', 'hall-gym', 'hall-harbour', 'town', 'truck'];
let tour = 1, own = '';
export function lockerArt(S) {
  const town = SHOWS[S.show - 1].town;
  return town === 'halloway' ? 'dressing' : town === 'fork' ? 'stable' : 'locker';
}
export function bagArt(S, q) {
  if (q.kind === 'beltMoney') return 'office';
  if (q.kind === 'beltHold') return 'beltbag';
  if (q.answer === 'booker') return 'office';
  return q.answer && q.answer !== 'without' ? 'beltbag' : lockerArt(S);
}
export const summer = () => tour === 3;
export const season = (n) => { tour = n; };
// The player's own face, once they've picked one. go() keeps this right. Without one, they're a plain square with You on it.
export const wear = (k) => { own = isFace(k) ? k : ''; };
export const ownArt = (k) => `art/faces/${k}.jpg`;
export const hasFace = (id) => id === 'connie' || LOOKS.includes(id);
export const faceArt = (id, look) => {
  if (id === 'you') return own && ownArt(own);
  if (id === 'pills') return 'art/stand-ins/shadow.svg';
  return `art/faces/${id}${look && LOOKS.includes(id) ? '-' + look : ''}.jpg`;
};
const FALLBACK = { party: 'corridor', carcrowd: 'carnight', coach: 'carnight', connies: 'diner' };
export const placeArt = (k) => {
  const base = PLACES.includes(k) ? k : FALLBACK[k] || 'locker';
  const warm = summer() && SUMMER.includes(base), again = tour >= 2 && SPRING.includes(base);
  const cut = warm && base === 'drive';
  return { base, again, cut, src: `art/places/${base}${warm ? '-summer' : again ? '-spring' : ''}.jpg` };
};
export const itemArt = (k) => `art/items/${k}.jpg`;
