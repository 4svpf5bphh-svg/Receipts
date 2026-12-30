// Rich own-match playback prose for six shows, importing solo lists from story/.
import { SHOWS } from '../../rules/table.js';
import { MOVE } from '../moves.js';
import { OPEN } from '../openings.js';
import { BELL, ENTRANCE, LIKED, THEIRS } from '../ring.js';
import { KEPT } from '../work-lines.js';
import { crossingPage, fillX } from './crossings.js';
import { coverPage, resultPage } from './finish.js';
import { name, seatHash } from './words.js';

const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
const OPEN_KEYS = new Set(Object.keys(OPEN));
const OPEN_LIST = Object.values(OPEN);
const KEPT_EASY = KEPT.safe.map((line, i) => ({
  3: 'You open your hands at the same time. Neither of you has to shake the feeling back into them.',
  5: '{X} cushions your fall. When it’s your turn to take the weight, you do.'
}[i] || line));
const planKey = w => (w === 'easy' ? 'safe' : w === 'allout' ? 'house' : 'long');
const stripBell = s => s.replace(/^The bell goes\.\s*/, '');

const EXTRA_THEIRS = {
  vic: 'Vic guides you into the corner with two fingers on your sleeve and makes it look effortless.',
  silk: 'Silk catches your wrist, checks his profile in the glass by the door, and sweeps your boots away.',
  ox: 'Ox plants both feet like gateposts and lets you bounce straight off his shoulder.',
  dutch: 'Dutch grins through your headlock and turns it over with a heave that shakes the bell.',
  presidente: 'El Presidente salutes the balcony mid-hold before snapping you cleanly across the mat.',
  birdie: 'Birdie slips behind your knee and puts you flat on the canvas before you hear her move.'
};

const LOCKUP = [
  'You circle once in the centre before locking collar and elbow.',
  'The boards give a half-inch under both pairs of boots as you tie up.',
  'Neither of you hurries the first grip; the room settles to watch.',
  'You test {X}’s shoulder on the lock-up and feel the weight behind it.',
  '{X} takes the centre first and forces you back into the near ropes.',
  'A clean break on the referee’s count, and the first real murmur runs round the seats.',
  'You catch {X}’s wrist in mid-ring and steer {him} towards the far corner.',
  'The ropes creak twice as you lean into each other under the lamps.',
  'You trade side headlocks until the front row starts picking a favourite.',
  '{X} pushes you off with a nod that tells you the pace is set.',
  'Both of you find your footing on the worn canvas and go straight to work.',
  'The warm air under the lights smells of liniment and wet wool as you lock up.'
];

const PACE_BOTH = {
  easy: [
    'You keep the holds long. When one of you goes down, the other keeps a hand under the shoulder.',
    'You take your time on the first grip. There’s room for a breath before either of you pulls.',
    'You both keep it well inside the speed limit — neat wristlocks, careful bumps, and no need to trouble the ice bucket.',
    'Easy does it from bell to middle, giving the seats honest holds without asking too much of either back.',
    'You work at a comfortable trot, leaning on the ropes to buy a breath while the hall waits for a spark.',
    'You give each other room to land. Even the referee has time to straighten his shirt.'
  ],
  crowd: [
    'You work the seats from the first rope run, pausing just long enough for row two to tell you what they think.',
    'It’s proper hall wrestling — crisp holds, big selling, and both of you playing straight to the balcony.',
    'You give the room what it paid for: a clean pace, loud slaps on the mat, and eyes on the far row.',
    'Every exchange lands with a pause for the noise to catch up while you and {X} steer the room.',
    'You pace it cleanly across all four corners so nobody in the cheap seats misses a beat.',
    'Honest graft in front of a paying house, feeding into {X}’s shots so the hall climbs with you.'
  ],
  allout: [
    'Nobody’s saving a stitch tonight; you hit the ropes at full tilt and take every fall on the bare boards.',
    'The pace jumps straight into the red with hard landings, breathless chases, and sweat flying under the lamps.',
    'You and {X} hit the corners hard enough to shake the water out of the sponge.',
    'Full speed from the second minute — high drops, heavy thuds, and the ring apron rattling with every slam.',
    'Neither of you takes a breather, pulling the crowd out of its chairs while your lungs burn for air.',
    'You lay it all out on the canvas, taking the hard angles and daring {X} to match every inch.'
  ]
};

const PACE_SPLIT = {
  harder: [
    'You try to lift the tempo, running the ropes hard, while {X} keeps pulling you back into slow holds.',
    'You’re pushing flat out, only {X} is clearly saving {his} legs tonight and won’t meet you halfway.',
    'You throw yourself into the corners to wake the hall up while {X} coasts through the lock-ups.',
    'Every time you speed it up, {X} slows it right back down with a long headlock and a breath.',
    'You’re working twice as hard as {X} in this stretch, carrying the noise on your own boots.',
    'You want a firecracker and {X} wants a quiet evening; the match pulls both ways at once.'
  ],
  softer: [
    'You try to keep it sensible, only {X} comes off the ropes like {he}’s got a train to catch.',
    '{X} pushes the pace hard while you look for a corner to catch your breath.',
    'You’re trying to save something for later, and {X} is throwing you into every post in the ring.',
    '{X} hits full tilt through the middle, dragging you faster than you planned to go tonight.',
    'While you keep your bumps light, {X} works flat out and pulls the whole room up behind {him}.',
    'You wanted an easy ten minutes; {X} has other ideas and keeps coming off the ropes.'
  ]
};

const MATE_RING = [
  '{X} ducks your clothesline and catches you cleanly with a snap mare that turns the hall loud.',
  '{X} whips you hard across the canvas and meets you coming back with a crisp shoulder block.',
  'You trade reversals in the centre until {X} hooks your arm and takes you over with a neat hip toss.',
  '{X} slips out of your grip by the ropes and drops you flat with a sharp arm drag.',
  'A swift exchange off the turnbuckle ends with {X} driving a forearm across your chest.',
  '{X} catches your boot mid-swing, spins you round, and puts you down on the far seam.',
  '{X} rolls through your wristlock and answers with a heavy scoop slam that shakes the apron.',
  'You both run the ropes twice before {X} cuts you off with a clean dropkick to the ribs.',
  '{X} climbs to the middle turnbuckle, steadies once, and comes down with a flying shoulder.',
  '{X} traps your arm in the corner and works it with dry, practised precision.',
  '{X} steps neatly under your swing and folds you over with a crisp back body drop.',
  '{X} beats you to the lock-up and walks you back into the far post with a grin.'
];

const HOLD_FALLBACK = [
  'You work {X} into a tight side headlock and steer {him} cleanly across the centre seam.',
  'You take {X} over with a brisk hip toss that rattles the front-row chairs.',
  'You catch {X} coming off the ropes and plant {him} flat with a heavy body slam.',
  'You twist {X}’s wrist round behind {his} back and march {him} into the far corner.',
  'You send {X} high over your shoulder with a back body drop that draws a gasp from row two.',
  'You clip {X} cleanly off the rebound with a dropkick that sends {him} sliding under the bottom rope.'
];

const KEPT_TAIL = [
  'The timing is dead right, and the noise rises a notch without costing either of you an extra bruise.',
  'Neither of you misses a cue; the front row buys every second of it.',
  'A quiet nod in the ropes says it all — both of you held up your end.',
  'From the seats it looks effortless, which only happens when neither corner gets greedy.',
  'You catch {X}’s eye on the break — a clean deal still buys a better match.',
  'The referee barely has to move as the two of you hit every beat right on time.'
];

const TURN_PACE = {
  easy: [
    'Both of you still have wind left as the timekeeper glances at the clock.',
    'Neither pair of legs is heavy yet, and the finish comes cleanly into view.',
    'There’s enough wind left to lift the pace. You use just enough of it.',
    'The hall leans in for the finish while both of you stay comfortably on your feet.',
    'With energy still in reserve, you both pick up the pace for the last two minutes.',
    'A quiet word in the lock-up signals it’s time to take it home.'
  ],
  crowd: [
    'The room is warm now, every row leaning forward as the closing holds come round.',
    'Sweat beads on your forehead while the seats start chanting for the finish.',
    'Both of you feel the pace in your shoulders, just enough to sell the final turn.',
    'The noise climbs from the aisle to the balcony as you line up the last exchange.',
    'You steady your breath against the corner pad; the hall knows the end is close.',
    'A ripple runs through the front three rows as you both stagger back to the middle.'
  ],
  allout: [
    'Your chest heaves and {X}’s knees are trembling — every seat in the building is on its feet.',
    'Neither of you can hide the breathlessness now; the whole hall roars for whatever’s left.',
    'Your ribs ache with every step, and the rafters ring as you drag yourselves up for the finish.',
    'Sweat darkens the canvas between you while the balcony stamps in time.',
    'Both of you are running on fumes and pride as the closing move lines up.',
    'The lights glare overhead while the crowd screams for the pin.'
  ]
};

export function ownPage(v, r, step) {
  const opp = r.a === v.seat ? r.b : r.a;
  const showNum = v.last.show;
  const base = seatHash(v) + showNum - 1;
  const show = SHOWS[showNum - 1];
  const me = v.me;
  const fill = (s, extra) => fillX(s, v, opp, extra);

  if (step.kind === 'opening') {
    const tier = me.over < 35 ? 0 : me.over < 65 ? 1 : 2;
    const ent = pick(ENTRANCE[me.side][tier], base);
    const bell = showNum === 6 && r.title
      ? 'The iron cage door clangs shut and the padlock clicks before the first bell.'
      : r.title ? stripBell(pick([...BELL.belt, 'The announcer holds the belt high above the ropes until the hall hushes.'], base))
      : stripBell(pick(BELL.new, base));
    return { title: `${name(v, r.a)} v ${name(v, r.b)}`, lines: [ent, fill(bell), fill(pick(LOCKUP, base))] };
  }
  if (step.kind === 'middle') {
    const myW = r.work?.[v.seat] || 'crowd';
    const oppW = r.work?.[opp] || 'crowd';
    const order = { easy: 0, crowd: 1, allout: 2 };
    const pace = myW === oppW ? pick(PACE_BOTH[myW], base)
      : order[myW] > order[oppW] ? pick(PACE_SPLIT.harder, base) : pick(PACE_SPLIT.softer, base);
    const goodMove = r.moves.find(k => !OPEN_KEYS.has(k) && MOVE[k]?.hit?.length >= 6);
    const moveLine = goodMove ? fill(pick(MOVE[goodMove].hit, base)) : fill(pick(HOLD_FALLBACK, base));
    const oppPool = THEIRS[opp] ? [...THEIRS[opp], ...(EXTRA_THEIRS[opp] ? [EXTRA_THEIRS[opp]] : [])] : MATE_RING;
    const oppLine = fill(pick(oppPool, base));
    const crowd = pick(LIKED[show.style] || LIKED.ground, base);
    return { title: `${name(v, r.a)} v ${name(v, r.b)}`, lines: [fill(pace), moveLine, oppLine, crowd] };
  }
  if (step.kind === 'agreement') {
    return { title: 'What you agreed', lines: [fill(pick(r.agreedWork === 'easy' ? KEPT_EASY : KEPT[planKey(r.agreedWork)], base)), fill(pick(KEPT_TAIL, base))] };
  }
  if (step.kind === 'turn') {
    const spot = pick(OPEN_LIST, base);
    const myW = r.work?.[v.seat] || 'crowd';
    return { title: 'The stretch', lines: [fill(spot.t), fill(spot.hit[0]), fill(pick(TURN_PACE[myW], base))] };
  }
  if (step.kind === 'cover' || step.kind === 'cover-final') return coverPage(v, r, step.kind);
  if (step.kind === 'result') return resultPage(v, r);
  return crossingPage(v, r, step);
}
