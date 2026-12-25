// Which pictures there are. When a new one is painted, put it in art/ and add its name here, and the stand-in goes.
const FACES = ['vic', 'silk', 'colt', 'birdie', 'ox', 'presidente', 'rev', 'dutch', 'office'];
const LOOKS = ['vic', 'silk', 'colt', 'birdie', 'ox', 'presidente'];
const PLACES = ['alley', 'bar', 'barn', 'belt-up', 'board', 'cage', 'carnight', 'collar', 'collector', 'count', 'court', 'cupboard', 'curtain', 'drive', 'driveday', 'firealarm', 'hospital', 'locker', 'mirror', 'motel', 'motelroom', 'office', 'phonebox', 'police', 'ring', 'town'];
// What to show until the real one arrives.
const INSTEAD = {
  'hall-gym': 'town', 'hall-harbour': 'motel', 'hall-ballroom': 'driveday', 'hall-barn': 'barn', 'hall-armoury': 'police', 'hall-big': 'cage',
  microphone: 'ring', truck: 'town', diner: 'bar', stagedoor: 'alley', corridor: 'motelroom', breakdown: 'drive', roadblock: 'drive', balcony: 'ring'
};
export const faceArt = (id, look) => {
  if (id === 'pills') return 'art/stand-ins/shadow.svg';
  if (!FACES.includes(id)) return `art/stand-ins/${id}.svg`;
  return `art/faces/${id}${look && LOOKS.includes(id) ? '-' + look : ''}.jpg`;
};
export const placeArt = (k) => {
  const base = PLACES.includes(k) ? k : INSTEAD[k] || 'locker';
  return { base, src: `art/places/${base}.jpg` };
};
export const itemArt = (k) => (k === 'strapping' ? 'art/stand-ins/strapping.svg' : `art/items/${k}.jpg`);
