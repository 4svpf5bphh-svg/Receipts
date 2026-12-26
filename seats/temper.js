// What each of them is like. Numbers for the ones that the computer plays, and nowhere else.
// work: how good they are with a crowd. tough: how good they are when it stops being a show.
// loyal: how often they keep their word. shoot: how often they'd refuse a finish for no reason at all.
// scheme: how much they talk to the booker about other people. temper: how fast a wrong becomes a receipt.
// way: what they do when they're told that somebody has done them wrong. Always the same thing, so that you can learn it.
export const STRAIN = { colt: 'knees', chip: 'knees', ox: 'back', dutch: 'knees', presidente: 'back' };
export const TEMPER = {
  vic: { over: 62, office: 68, word: 70, body: 64, cash: 60, side: 'face', work: 17, tough: 14, loyal: 0.85, shoot: 0.02, scheme: 0.15, temper: 0.4, way: 'ask', wears: 1.25, bar: 0.5, agendas: ['hold', 'shepherd'] },
  silk: { over: 62, office: 48, word: 32, body: 84, cash: 25, side: 'heel', work: 15, tough: 10, loyal: 0.45, shoot: 0.12, scheme: 0.75, temper: 0.6, way: 'booker', wears: 0.9, bar: 0.6, agendas: ['belt', 'draw', 'scout'] },
  colt: { over: 42, office: 46, word: 50, body: 92, cash: 20, side: 'face', work: 12, tough: 9, loyal: 0.95, shoot: 0.02, scheme: 0.05, temper: 0.3, way: 'ask', wears: 0.8, bar: 0.4, agendas: ['scout', 'belt', 'steal'] },
  birdie: { over: 54, office: 38, word: 64, body: 78, cash: 50, side: 'face', work: 20, tough: 21, loyal: 0.97, shoot: 0.08, scheme: 0.1, temper: 0.8, way: 'ring', wears: 1, bar: 0.3, agendas: ['belt', 'stop', 'receipt'] },
  ox: { over: 48, office: 52, word: 68, body: 58, cash: 35, side: 'heel', work: 11, tough: 25, loyal: 0.92, shoot: 0.03, scheme: 0.05, temper: 0.4, way: 'ring', wears: 1.15, bar: 0.4, agendas: ['shepherd', 'steal', 'receipt'] },
  presidente: { over: 58, office: 52, word: 56, body: 76, cash: 40, side: 'face', work: 14, tough: 13, loyal: 0.65, shoot: 0.07, scheme: 0.4, temper: 0.5, way: 'booker', wears: 1, bar: 0.6, agendas: ['draw', 'belt', 'stop'] },
  rev: { over: 42, office: 54, word: 80, body: 70, cash: 30, side: 'heel', work: 13, tough: 21, loyal: 0.9, shoot: 0.03, scheme: 0.2, temper: 0.5, way: 'ask', wears: 1, bar: 0.2, agendas: ['shepherd', 'stop', 'receipt'] },
  dutch: { over: 46, office: 56, word: 60, body: 78, cash: 35, side: 'heel', work: 11, tough: 17, loyal: 0.7, shoot: 0.06, scheme: 0.35, temper: 0.35, way: 'ring', wears: 1, bar: 0.8, agendas: ['draw', 'receipt', 'steal'] },
  apollo: { over: 91, office: 74, word: 88, body: 90, cash: 95, side: 'face', work: 19, tough: 30, loyal: 1, shoot: 0, scheme: 0, temper: 0.2, way: 'ask', wears: 0.8, bar: 0.1, agendas: ['draw', 'stars', 'shepherd'], push: 16 },
  matron: { over: 50, office: 58, word: 42, body: 90, cash: 45, side: 'heel', work: 14, tough: 20, loyal: 0.85, shoot: 0.05, scheme: 0.35, temper: 0.6, way: 'ring', wears: 0.9, bar: 0.2, agendas: ['belt', 'receipt', 'draw'], push: 5 },
  chip: { over: 34, office: 76, word: 14, body: 96, cash: 90, side: 'face', work: 3, tough: 4, loyal: 0.5, shoot: 0.05, scheme: 0.6, temper: 0.5, way: 'booker', wears: 0.8, bar: 0.6, agendas: ['belt', 'draw'], reckless: 0.16, push: 8 }
};
// What they think of each other when the tour starts, where it isn't nothing.
export const LIKES = {
  vic: { apollo: 3, colt: 2, birdie: 1, chip: -1, ox: 2 },
  silk: { colt: -1, vic: -1, chip: 1 },
  colt: { vic: 3, birdie: 2, ox: 1, chip: 1 },
  birdie: { vic: 1, silk: -2, chip: -3, colt: 1 },
  ox: { vic: 2, silk: -1, colt: 1 },
  presidente: { dutch: 1, silk: -1, chip: -1 },
  rev: { ox: 2, silk: -1, dutch: -1, chip: -2 },
  dutch: { presidente: 1, rev: -1, colt: 1, chip: -1 },
  apollo: { vic: 3, birdie: 2, colt: 2, chip: -1 },
  matron: { ox: 2, chip: -2, silk: -1 },
  chip: { silk: 2, birdie: -2, ox: -1 }
};
