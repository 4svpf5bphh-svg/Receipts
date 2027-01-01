import { tourLength } from '../../mates/table.js';
// Rich own-match playback prose for six shows, importing solo lists from story/.
import { SHOWS } from '../../rules/table.js';
import { MOVE } from '../moves.js';
import { OPEN } from '../openings.js';
import { ARRIVAL, BELL_EXTRA, HALL_EXTRA, HOLD_EXTRA, OPPONENT_EXTRA, STRETCH } from './ring-lines.js';
import { BELL, ENTRANCE, LIKED, THEIRS } from '../ring.js';
import { KEPT } from '../work-lines.js';
import { crossingPage, fillX } from './crossings.js';
import { coverPage, resultPage } from './finish.js';
import { matchMoveLines } from './moves.js';
import { name, proseIndex } from './words.js';

const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
const CORNER_PUNCHES = {
  ...OPEN.punches,
  hit: ['You throw the punches where they can see them. They count them for you, and lose their place at seven. You start again to be fair.']
};
const OPEN_LIST = [CORNER_PUNCHES, OPEN.spin, OPEN.wishbone, OPEN.sidestep, OPEN.trade, OPEN.package, ...STRETCH];
const KEPT_EASY = KEPT.safe.map((line, i) => ({
  3: 'You open your hands at the same time. Neither of you has to shake the feeling back into them.',
  5: '{X} cushions your fall. When it’s your turn to take the weight, you do.'
}[i] || line));
const KEPT_LONG = [...KEPT.long, 'You go back to the wrist and {X} gives you the same opening as before. The room’s still with you.'];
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
    'You both keep it well inside the speed limit: neat wristlocks, careful bumps, and no need to trouble the ice bucket.',
    'Easy does it from bell to middle, giving the seats honest holds without asking too much of either back.',
    'You work at a comfortable trot, leaning on the ropes to buy a breath while the hall waits for a spark.',
    'You give each other room to land. Even the referee has time to straighten his shirt.',
    'You show {X} the mat a little at a time. {He} goes the whole way without a thump.',
    'The hold gives you both somewhere to stand. You stay there long enough to get your breath.',
    '{X} takes the arm without taking the rest of you. It draws a little hand from the side.',
    'You let a wristlock go slack. {X} puts the slack back in at the other end.',
    'You could hurry the next hold. You can see that {X} could too. Neither of you does.',
    'You trade grips at walking pace. The canvas hardly moves.',
  ],
  crowd: [
    'You work the seats from the first rope run, pausing just long enough for row two to tell you what they think.',
    'It’s proper hall wrestling: crisp holds, big selling, and both of you playing straight to the balcony.',
    'You give the room what it paid for: a clean pace, loud slaps on the mat, and eyes on the far row.',
    'Every exchange lands with a pause for the noise to catch up while you and {X} steer the room.',
    'You pace it cleanly across all four corners so nobody in the cheap seats misses a beat.',
    'Honest graft in front of a paying house, feeding into {X}’s shots so the hall climbs with you.',
    'You wait for a man in the stalls to finish shouting, then give him the throw he asked for.',
    '{X} takes one fall for the people by the rail and another for the ones who missed it.',
    'You turn the hold slowly enough for row four to see who got there first.',
    '{X} backs into the corner and leaves just enough space for the audience to see your hand.',
    'You give them a loose wrist to watch. By the time you turn it, they’re all watching the same thing.',
    'The front row starts to clap a reversal before you’ve finished it. You let the others catch up.',
  ],
  allout: [
    'Nobody’s saving a stitch tonight; you hit the ropes at full tilt and take every fall on the bare boards.',
    'The pace jumps straight into the red with hard landings, breathless chases, and sweat flying under the lamps.',
    'You and {X} hit the corners hard enough to shake the water out of the sponge.',
    'Full speed from the second minute: high drops, heavy thuds, and the ring apron rattling with every slam.',
    'Neither of you takes a breather, pulling the crowd out of its chairs while your lungs burn for air.',
    'You lay it all out on the canvas, taking the hard angles and daring {X} to match every inch.',
    '{X} only gets one foot back under {him} before you come off the ropes again.',
    'You hit the boards with {X} and meet in the middle before either of you can get a breath.',
    'The corners go by at a run. There’s a different person shouting at each one.',
    'You put {X} down hard. {He} gets up as if you’ve just started.',
    'There’s no gap between the fall and the next set of boots coming at you.',
    'The ropes throw you back harder than you went in. You use all of it.',
  ]
};

const PACE_SPLIT = {
  harder: [
    'You try to lift the tempo, running the ropes hard, while {X} keeps pulling you back into slow holds.',
    'You’re pushing flat out, only {X} is clearly saving {his} legs tonight and won’t meet you halfway.',
    'You throw yourself into the corners to wake the hall up while {X} coasts through the lock-ups.',
    'Every time you speed it up, {X} slows it right back down with a long headlock and a breath.',
    'You’re working twice as hard as {X} in this stretch, carrying the noise on your own boots.',
    'You want a firecracker and {X} wants a quiet evening; the match pulls both ways at once.',
    'You run for the return. {X} is still coming out of the corner.',
    '{X} puts a hand out for another quiet hold. You take it at a run.',
    'You try to bring the hall in. {X} brings you down to the mat and stays there.',
    'You get the first fall out of the way quickly. {X} takes {his} time getting back up.',
    'You make for the far rope. Halfway there, {X} takes you by the arm and walks.',
    'You’re ready for the next exchange before {X} has finished with the last one.',
  ],
  softer: [
    'You try to keep it sensible, only {X} comes off the ropes like {he}’s got a train to catch.',
    '{X} pushes the pace hard while you look for a corner to catch your breath.',
    'You’re trying to save something for later, and {X} is throwing you into every post in the ring.',
    '{X} hits full tilt through the middle, dragging you faster than you planned to go tonight.',
    'While you keep your bumps light, {X} works flat out and pulls the whole room up behind {him}.',
    'You wanted an easy ten minutes; {X} has other ideas and keeps coming off the ropes.',
    'You leave a gap to get your breath. {X} takes it for a run at you.',
    'You try to sit in a hold. {X} takes you over before you’ve found a place to sit.',
    '{X} shoots across the middle again. You stop planning the quiet part.',
    'You want the ropes to stay where they are. {X} is already on the way back from them.',
    'Your hands are down for half a second. That’s enough time for {X} to start something else.',
    'You put a palm out for the slower hold. {X} goes past it.',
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
  'You clip {X} cleanly off the rebound with a dropkick that sends {him} sliding under the bottom rope.',
  'You pull {X} over by the elbow. {He} lands with one boot still pointing at the lights.',
  'You lean on the lock until {X} gives you a corner to work in.',
  'You turn {X} round by the wrist. {He} goes with it, which is sensible.',
  'You get under {X}’s arm and leave {him} sitting neatly on the seam.',
  'You hook an ankle. {X} has enough time to look down and see which one.',
  'You take the arm with both hands. {X} puts a foot out but there’s nothing there to brace on.',
];

const KEPT_TAIL = [
  'The timing is dead right, and the noise rises a notch without costing either of you an extra bruise.',
  'Neither of you misses a cue; the front row buys every second of it.',
  'A quiet nod in the ropes says it all. Both of you held up your end.',
  'From the seats it looks effortless, which only happens when neither corner gets greedy.',
  'You catch {X}’s eye on the break. A clean deal still buys a better match.',
  'The referee barely has to move as the two of you hit every beat right on time.',
  '{X} gives you the same little nod {he} gave you behind the curtain.',
  'Both of you get to the place you said you would. It never looks that simple on the card.',
  'You feel {X} take {his} share of the weight. Anyone looking would have missed it.',
  'There’s a second to check that {X} is still with you. {He} is.',
  'The next grip is right where you left it in the dressing room.',
  'You can hear {X} breathe out. That was the bit you’d both had doubts about.',
];

const TURN_PACE = {
  easy: [
    'Both of you still have wind left as the timekeeper glances at the clock.',
    'Neither pair of legs is heavy yet, and the finish comes cleanly into view.',
    'There’s enough wind left to lift the pace. You use just enough of it.',
    'The hall leans in for the finish while both of you stay comfortably on your feet.',
    'With energy still in reserve, you both pick up the pace for the last two minutes.',
    'A quiet word in the lock-up signals it’s time to take it home.',
    'You stay low while {X} gets upright. There’s no sense doing it twice.',
    'You put a foot out and test it before you give it the rest of your weight.',
    'You lean into the ropes until the ache in your back settles.',
    'You come away from the corner with your hands up and your breath still in you.',
    'Nothing needs to land hard now. You’re close enough to the end to see it.',
    'You let {X} come to you. It saves both of you the walk.',
  ],
  crowd: [
    'The room is warm now, every row leaning forward as the closing holds come round.',
    'Sweat beads on your forehead while the seats start chanting for the finish.',
    'Both of you feel the pace in your shoulders, just enough to sell the final turn.',
    'The noise climbs from the aisle to the balcony as you line up the last exchange.',
    'You steady your breath against the corner pad; the hall knows the end is close.',
    'A ripple runs through the front three rows as you both stagger back to the middle.',
    'You take one step towards the ropes. It’s all the front row needs to get up.',
    'You hold it for the last person to see the arm come free.',
    '{X} looks towards the bell. The people with their hands up haven’t had enough yet.',
    'You bring {X} back to the middle, where the ones at the back can see both of you.',
    'The timekeeper stops watching his watch and starts watching your feet.',
    'You give the hall one more look at the hold from the other side.',
  ],
  allout: [
    'Your chest heaves and {X}’s knees are trembling. Every seat in the building is on its feet.',
    'Neither of you can hide the breathlessness now; the whole hall roars for whatever’s left.',
    'Your ribs ache with every step, and the rafters ring as you drag yourselves up for the finish.',
    'Sweat darkens the canvas between you while the balcony stamps in time.',
    'Both of you are running on fumes and pride as the closing move lines up.',
    'The lights glare overhead while the crowd screams for the pin.',
    'You miss the rope with one hand and take it with the other. There’s no time to look.',
    'You get up too quickly and the lights follow you round.',
    '{X} is breathing through {his} teeth. You can hear it over the boards.',
    'You run into the turn and come out with nothing soft left in your legs.',
    'Your hands slip on the next grip. You get them back before {X} notices.',
    'One last rush takes you from the ropes to the middle. You don’t remember the steps.',
  ]
};

export function ownPage(v, r, step) {
  const opp = r.a === v.seat ? r.b : r.a;
  const showNum = v.last.show;
  const base = proseIndex(v, showNum);
  const show = SHOWS[showNum - 1];
  const me = v.me;
  const fill = (s, extra) => fillX(s, v, opp, extra);

  if (step.kind === 'opening') {
    const tier = me.over < 35 ? 0 : me.over < 65 ? 1 : 2;
    const ent = pick([...ENTRANCE[me.side][tier], ...ARRIVAL[me.side][tier]], base);
    const bell = showNum === tourLength(v) && r.title
      ? pick(BELL_EXTRA.cage, base)
      : r.title ? stripBell(pick([...BELL.belt, 'The announcer holds the belt high above the ropes until the hall hushes.', ...BELL_EXTRA.belt], base))
      : stripBell(pick([...BELL.new, ...BELL_EXTRA.ordinary], base));
    return { title: `${name(v, r.a)} v ${name(v, r.b)}`, lines: [ent, fill(bell), ...(r.movePicks ? matchMoveLines(v, r, 'opening') : [fill(pick(LOCKUP, base))])] };
  }
  if (step.kind === 'middle') {
    const myW = r.work?.[v.seat] || 'crowd';
    const oppW = r.work?.[opp] || 'crowd';
    const order = { easy: 0, crowd: 1, allout: 2 };
    const pace = myW === oppW ? pick(PACE_BOTH[myW], base)
      : order[myW] > order[oppW] ? pick(PACE_SPLIT.harder, base) : pick(PACE_SPLIT.softer, base);
    if (r.movePicks) return { title: `${name(v, r.a)} v ${name(v, r.b)}`, lines: [fill(pace), ...matchMoveLines(v, r, 'middle'),
      pick([...LIKED[show.style], ...HALL_EXTRA[show.style]], base)] };
    const goodMove = r.moves.find(k => HOLD_EXTRA[k]);
    const moveLine = goodMove ? fill(pick([...MOVE[goodMove].hit, ...HOLD_EXTRA[goodMove]], base)) : fill(pick(HOLD_FALLBACK, base));
    const oppPool = THEIRS[opp] ? [...THEIRS[opp], EXTRA_THEIRS[opp], ...OPPONENT_EXTRA[opp]] : MATE_RING;
    const oppLine = fill(pick(oppPool, base));
    const crowd = pick([...LIKED[show.style], ...HALL_EXTRA[show.style]], base);
    return { title: `${name(v, r.a)} v ${name(v, r.b)}`, lines: [fill(pace), moveLine, oppLine, crowd] };
  }
  if (step.kind === 'agreement') {
    return { title: 'What you agreed', lines: [fill(pick(r.agreedWork === 'easy' ? KEPT_EASY : r.agreedWork === 'allout' ? KEPT.house : KEPT_LONG, base)), fill(pick(KEPT_TAIL, base))] };
  }
  if (step.kind === 'turn') {
    const spot = pick(OPEN_LIST, base);
    const myW = r.work?.[v.seat] || 'crowd';
    if (r.movePicks) return { title: 'The stretch', lines: [fill(pick(TURN_PACE[myW], base)), ...matchMoveLines(v, r, 'turn')] };
    return { title: 'The stretch', lines: [fill(spot.t), fill(spot.hit[0]), fill(pick(TURN_PACE[myW], base))] };
  }
  if (step.kind === 'cover' || step.kind === 'cover-final') return coverPage(v, r, step.kind);
  if (step.kind === 'result') return resultPage(v, r);
  return crossingPage(v, r, step);
}
