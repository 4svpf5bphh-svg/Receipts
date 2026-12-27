// Which pictures there are. When a new place is painted, put it in art/places and add its name here. Faces and items go by their file names.
const LOOKS = ['vic', 'silk', 'colt', 'birdie', 'ox', 'presidente', 'rev', 'dutch', 'chip', 'matron', 'apollo'];
const PLACES = ['glovebox', 'record', 'lambs-table', 'alley', 'balcony', 'bar', 'barn', 'belt-up', 'board', 'breakdown', 'cage', 'carnight', 'collar', 'collector', 'corridor', 'count', 'court', 'cupboard', 'curtain', 'diner', 'drive', 'driveday', 'firealarm', 'hall-armoury', 'hall-ballroom', 'hall-barn', 'hall-big', 'hall-gym', 'hall-harbour', 'hospital', 'locker', 'microphone', 'mirror', 'motel', 'motelroom', 'office', 'phonebox', 'police', 'ring', 'ring-blood', 'roadblock', 'stagedoor', 'town', 'truck'];
// The ones that have been painted again without the snow, as <name>-spring.jpg. Anywhere that isn’t here looks the same all year.
const SPRING = ['alley', 'breakdown', 'carnight', 'diner', 'drive', 'driveday', 'hall-armoury', 'hall-ballroom', 'hall-barn', 'hall-big', 'hall-gym', 'hall-harbour', 'roadblock', 'stagedoor', 'town', 'truck'];
let tour = 1;
export const summer = () => tour === 3;
export const season = (n) => { tour = n; };
export const faceArt = (id, look) => {
  if (id === 'pills') return 'art/stand-ins/shadow.svg';
  return `art/faces/${id}${look && LOOKS.includes(id) ? '-' + look : ''}.jpg`;
};
export const placeArt = (k) => {
  const base = PLACES.includes(k) ? k : 'locker';
  const again = tour >= 2 && SPRING.includes(base);
  return { base, again, src: `art/places/${base}${again ? '-spring' : ''}.jpg` };
};
export const itemArt = (k) => `art/items/${k}.jpg`;
