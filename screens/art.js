// Which pictures there are. When a new one is painted, put it in art/ and add its name here, and the stand-in goes.
const FACES = ['vic', 'silk', 'colt', 'birdie', 'ox', 'presidente', 'rev', 'dutch', 'office'];
const LOOKS = ['vic', 'silk', 'colt', 'birdie', 'ox', 'presidente'];
const PLACES = ['alley', 'balcony', 'bar', 'barn', 'belt-up', 'board', 'breakdown', 'cage', 'carnight', 'collar', 'collector', 'corridor', 'count', 'court', 'cupboard', 'curtain', 'diner', 'drive', 'driveday', 'firealarm', 'hall-armoury', 'hall-ballroom', 'hall-barn', 'hall-big', 'hall-gym', 'hall-harbour', 'hospital', 'locker', 'microphone', 'mirror', 'motel', 'motelroom', 'office', 'phonebox', 'police', 'ring', 'roadblock', 'stagedoor', 'town', 'truck'];
export const faceArt = (id, look) => {
  if (id === 'pills') return 'art/stand-ins/shadow.svg';
  if (!FACES.includes(id)) return `art/stand-ins/${id}.svg`;
  return `art/faces/${id}${look && LOOKS.includes(id) ? '-' + look : ''}.jpg`;
};
export const placeArt = (k) => {
  const base = PLACES.includes(k) ? k : 'locker';
  return { base, src: `art/places/${base}.jpg` };
};
export const itemArt = (k) => (k === 'strapping' ? 'art/stand-ins/strapping.svg' : `art/items/${k}.jpg`);
