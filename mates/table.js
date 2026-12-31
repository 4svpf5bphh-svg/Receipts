// Numbers, roster and pure helpers for six shows with your mates.
import { clamp } from '../rules/dice.js';
import { DEBTS, PERK } from '../rules/debts.js';
import { ASK, DIRT, LINE, SHOWS, T } from '../rules/table.js';
import { COACH, GOODS } from '../rules/shop.js';
import { TEMPER } from '../seats/temper.js';

export const SHOW_COUNT = 6;
export const CLOSER_RULES = 2;
export const tourLength = tour => tour.length ?? SHOW_COUNT;
export const SHEET_MAX_BYTES = 4096;
export const SHEET_MAX_DEPTH = 8;

export const DEFAULT_MATES = [
  { name: 'Walt Pickering', face: 'you1' },
  { name: 'Dora Flint', face: 'you4' },
  { name: 'Gil Rooker', face: 'you7' },
  { name: 'Moth Delaney', face: 'you8' }
];

export const SORTS = ['straight', 'dealer', 'snake'];
export const BURDEN_KEYS = ['family', 'parents', 'ex', 'pills', 'drink', 'business'];

export const MT = {
  moves: { pop: 0.25, town: 3 },
  rope: { show: 5, noise: { clean: 5, stiff: -3, dirty: 0 }, dragCost: 3, bellCost: 9, lastPower: 6 },
  jacks: { show: 3, help: 3, hurt: 5, receipt: 9, odds: 0.03, max: 0.12 },
  three: { show: 4, behind: 3, first: 2, outside: 0.5, lineScale: 0.03, lineLimit: 60 },
  // Booker & title booking
  npcBeat: 0.67,          // person booked over NPC champion (~60% with line/mic/finish)
  npcBeatShow3: 0.84,     // person booked over NPC champ on show 3+ if no person has held it yet
  nightsLean: 0.23,       // gentle lean per night difference between two people
  runLean: 0.30,          // extra lean toward challenger per consecutive title night
  leadChase: 0.30,        // booker lean against sole leader on nights to keep chase alive
  lineLean: 0.023,        // lean from line score difference (rewards active play over idle)
  diveSour: 0.50,         // booker pushback on a champion who won the belt via a spotted dive
  bookedReady: 7,         // booked winner readiness edge in a real shoot fight (shown on button)
  maxBookP: 0.93,
  minBookP: 0.07,
  winterBillScale: 2.05,
  overdueScale: 1.15,
  botPartBill: 0.35,
  matchNoise: 14,
  alloutNoise: 26,
  // Match work styles
  work: {
    easy: { wear: 0.6, noise: -10, hurt: 0.7, over: -2, office: -2 },
    crowd: { wear: 1, noise: 0, hurt: 1, over: 0, office: 0 },
    allout: { wear: 1.4, noise: 16, hurt: 2, over: 3, office: 2 }
  },
  agree: { noise: 10, wear: 0.9, breakPower: 10 },
  // Roughness
  stiff: { body: 8 },
  dirty: { power: 6, heelOver: 3, faceOver: -4, seenOffice: -4 },
  // Crossing response
  cross: {
    hit: { power: 8, body: -6, hurtChance: 0.12, word: -3 },
    fight: { power: 0 },
    take: { power: -6, word: 3, courtWeight: 100 }
  },
  // Finish penalties & bonuses
  kickOfficeTitle: -12,
  kickOfficeOther: -7,
  kickWord: -4,
  chairFaceOver: -8,
  chairOffice: -9,
  lieOffice: -6,
  lieCaught: 0.6,
  lieWord: -3,
  lieBreakOffice: -5,
  lessonPower: 6,
  businessOffice: 1,      // "In love with the business" gives +1 Office per match in one tour
  // NPC asking surcharge (+8 over solo ASK)
  npcSurcharge: 8,
  // Booker & ref actions in Visit 1
  bookerBeltLine: 18,
  bookerBeltOffice: 3,
  bookerFinishBase: 0.30,
  bookerFinishTitle: 0.10,
  bookerFinishOffice: 0.0025,
  bookerFinishWatch: 0.85,
  bookerErrandOffice: 6,
  bookerErrandBody: -6,
  refEffects: { dot: { burn: -4, body: 5 }, norris: { word: 2 } },
  refCost: 15,
  refPower: 8,
  bribeRef: 'teddy',
  micOver: 4,
  micCallLine: 22,
  // Stir It Up against NPC
  stirBookerOffice: -8,
  // Mrs Lamb's tin
  tinItems: ['watch', 'coach', 'photo', 'lesson', 'diary'],
  strapPrice: 12,
  strapWear: 12,
  tinBid: { wanted: 26, other: 16, npcWanted: 26, npcOther: 15, otherChance: 0.5 },
  // Beds & cars with a mate
  mateMotel: 6,
  matePetrol: 2,
  // Base injury chance per match
  hurtBase: 0.05,
  // Winner Over / Office deltas
  winOver: 4,
  loseOver: -2,
  starsHigh: 4,
  starsOver: 3,
  starsOffice: 3
};

// Deterministic 32-bit hash (FNV-1a + avalanche) for salted RNG streams.
export function hash32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

export function rngOf(hex, ...tags) {
  return { rng: hash32(`${hex}|${tags.join('|')}`) | 0 };
}

export function hexRoll(hex, ...tags) {
  if (hex && typeof hex === 'object') throw new Error('hexRoll expects a string or primitive seed, not an rng object');
  const a = hash32(`${hex}|a|${tags.join('|')}`).toString(16).padStart(8, '0');
  const b = hash32(`${hex}|b|${tags.join('|')}`).toString(16).padStart(8, '0');
  return a + b;
}

export function npcRoster(humanCount) {
  if (humanCount === 2) return ['vic', 'silk', 'ox', 'dutch', 'presidente', 'birdie'];
  if (humanCount === 4) return ['vic', 'silk', 'ox', 'presidente'];
  return ['vic', 'silk', 'ox', 'dutch', 'presidente'];
}

export const isHuman = (S, id) => S.humans.includes(id);
export const allSeats = S => [...S.humans, ...S.npcs];
export const boutSeats = bout => !bout ? [] : bout.c ? [bout.a, bout.b, bout.c] : [bout.a, bout.b];
export const opponents = (bout, seat) => boutSeats(bout).filter(id => id !== seat);
export const bookedLoss = (bout, seat) => !!bout && (bout.c ? bout.win !== seat && boutSeats(bout).includes(seat) : bout.lose === seat);
export const boutOf = (S, id) => S.card?.bouts?.find(b => boutSeats(b).includes(id)) || null;
export function rival(b, id) {
  if (!b || !boutSeats(b).includes(id)) return null;
  if (b.c) return b.win === id ? b.lose : b.win;
  return b.a === id ? b.b : b.a;
}

export const hasPerk = (S, id, k) => {
  const p = S.people[id];
  return p?.burden === k && !p.terms?.lost;
};
export const lostPerk = (S, id, k) => {
  const p = S.people[id];
  return p?.burden === k && !!p.terms?.lost;
};
export const doctorThreshold = (S, id) => (hasPerk(S, id, 'pills') ? PERK.pills.doctor : T.doctor);
export const isFit = (S, id) => {
  const p = S.people[id];
  return !!p && !p.out && p.body >= doctorThreshold(S, id);
};

// Per-seat fighting power (uses per-seat burden, never a single global one).
export function seatPower(S, id, extra = 0) {
  const p = S.people[id];
  const numb = hasPerk(S, id, 'pills');
  const tough = TEMPER[id]?.tough ?? T.tough;
  const hurts = Object.keys(p.hurt || {}).filter(k => p.hurt[k] && !numb && p.strapped !== S.show).length;
  return Math.max(p.body, numb ? T.numb : 0) * 0.45 + tough * 1.3 - hurts * T.lasting.pain +
    (p.pilled ? 6 : 0) + (p.items?.lesson ? MT.lessonPower : 0) + extra;
}

// Leader(s) on nights among humans before tonight's show.
export function humanLeaders(S) {
  const max = Math.max(0, ...S.humans.map(id => S.people[id].nights));
  if (!max) return [];
  return S.humans.filter(id => S.people[id].nights === max);
}

// Whether `by` (booked to win) is allowed to lie down for `to` tonight (rule §7).
export function canLieDownRule(S, by, to, bout) {
  if (!bout || bout.win !== by || !bookedLoss(bout, to)) return { ok: false, why: 'not-booked' };
  if (!isHuman(S, to)) return { ok: false, why: 'not-person' };
  if (S.show >= 4 && bout.title) {
    const leaders = humanLeaders(S);
    if (leaders.includes(to)) return { ok: false, why: 'leader' };
  }
  return { ok: true };
}

export const showInfo = show => SHOWS[clamp(show, 1, SHOWS.length) - 1];
export const winterBills = burden => DEBTS[burden][0].map(([show, amount]) => [show, Math.round(amount * MT.winterBillScale)]);
export { ASK, COACH, DIRT, GOODS, LINE, PERK, T };
