// Per-crossing match pages for six shows — distinct prose for actor and target, at the moment it happens.
import {
  BREAK_TAIL, STIFF_YOU, STIFF_THEM, SETTLE_YOU, SETTLE_THEM, DIRTY_YOU_SEEN, DIRTY_YOU_UNSEEN,
  DIRTY_THEM_SEEN, DIRTY_THEM_UNSEEN, HIT_BACK_YOU, HIT_BACK_THEM, TOOK_YOU, TOOK_THEM,
  RESP_HIT_YOU, RESP_HIT_THEM, RESP_TOOK_YOU, RESP_TOOK_THEM
} from './crossing-lines.js';
import { WHO } from '../people.js';
import { HIT } from '../ring.js';
import { THEY_BROKE, YOU_BROKE } from '../work-breaks.js';
import { cap, name, pronoun, REF, proseIndex } from './words.js';

export function fillX(template, v, opp, extra = {}) {
  const pr = pronoun(v, opp);
  const fields = {
    X: name(v, opp), ...pr, Him: cap(pr.him), ...extra,
    R: REF[v.last?.ref] || 'the referee',
    Rhe: WHO[v.last?.ref]?.he || 'he'
  };
  fields.RHe = cap(fields.Rhe);
  return template.replace(/\{(\w+)\}/g, (match, key) => Object.hasOwn(fields, key) ? fields[key] : match);
}

const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
const planKey = w => (w === 'easy' ? 'safe' : w === 'allout' ? 'house' : 'long');

const FIGHT_TAIL = [
  ...HIT.fight.slice(5, 10),
  'Nobody at ringside blinks as the two of you circle for keeps.',
  'There’s a little shuffling by the rail as the people nearest give you room.',
  'The referee says something about hands. Neither of you can spare a look.',
  'The note from the booker might as well be back in the drawer.',
  'The ropes have stopped moving. You can hear each other across the mat.',
  'The referee backs towards the corner. There’s room for everything but another count.',
  'There’s no one calling this one from the curtain.'
];

const BROKE_AGREEMENT = {
  you: [
    'You change the hold without waiting for {X} to agree. {He} knows exactly which part you left out.',
    'You take the grip somewhere it wasn’t meant to go. {X} feels the change straight away.',
    'You shorten the bit you promised to give {X}. {He} looks up when it stops.',
    'You take the turn early and leave {X} on the wrong foot.',
    'You leave out the thing you said you’d do. {X} is still waiting in the right place for it.',
    'You make a different choice in the middle of the hold. {X}’s face tells you {he} heard it.'
  ],
  them: [
    '{X} moves before you’ve got to the place you agreed on. There’s no catching up with it now.',
    '{X} takes you in the opposite direction. It’s a short trip, but nowhere you planned to go.',
    '{X} leaves you waiting for a grip {he} said you’d have.',
    '{X} cuts off the exchange while you’re still doing your part of it.',
    '{X} has changed {his} mind. You find out without a word being said.',
    '{X} pulls out of the part {he} agreed to and takes you down another way.'
  ]
};

const KICK_YOU = [
  'You were booked to stay down tonight. Your shoulder clears the boards anyway, and {X} stares down at you as the count dies at two.',
  'The sheet said {X}’s night, not yours. You roll a shoulder off the mat on two and hear the timekeeper set the hammer back down.',
  'You weren’t meant to move after two. You twist clean out from under {X}, leaving {him} holding an empty boot and a broken finish.',
  'You throw {X} off at two with everything left in your legs. The referee blinks once, then steps back because the script is gone.',
  'Two — and you’re up. {X} looks from the referee to you, realising you’ve decided to fight for the finish after all.',
  'Your shoulder comes up hard before the third slap. The front row roars while the curtain goes dead still.',
  'You leave {X} with your leg and turn everything else clear. The booking stops there.',
  'Your shoulder lifts while there’s still a gap under the referee’s palm. You put a knee under it.',
  'You come out of the cover hard. {X} doesn’t take it as part of the plan.',
  'You get what you need from the canvas. {X} looks at the other corner for an explanation.',
  'You break the pin and come up beside {X}. There’s no pretending you both expected it.',
  'You feel the second slap through the mat. The third one was supposed to be yours. It doesn’t come.',
];

const KICK_THEM = [
  'You were booked to win this. Nobody’s told {X}’s shoulder — {he} throws you off at two and isn’t acting a word of it.',
  'One, two — and {X} kicks out clean. That wasn’t the finish on the wall, and {he} isn’t looking remotely sorry.',
  'You hook the leg for three and suddenly there’s nobody under you. {X} is up on one knee, eyes hard, ready to take it for real.',
  '{X} bridges out right under your weight at two. The referee freezes a beat before stepping clear of what comes next.',
  'You had the booking in your pocket until {X} shoved your chest off at two. The whole front row feels the room turn cold.',
  'Two — and {X} rolls clear instead of taking the pin. The match you planned is over; now it’s a real fight.',
  '{X} gets clear on two and starts getting up. You were meant to get a bell here.',
  'There’s a gap under {X}’s shoulders and a gap in the booking now.',
  '{X} rolls you off sideways. You look at the referee because there’s nobody else to ask.',
  'The referee raises two fingers. {X} has made sure he won’t need a third.',
  '{X} kicks free with the second slap still ringing. {He}’s already turning to face you.',
  'The leg comes loose. {X} stays close enough to make it clear why {he} got out.',
];

const CHAIR_SEEN = {
  you: [
    'You slide under the bottom rope, snatch a folding chair from the apron, and swing it straight into {X}’s ribs. {R} sees every inch of it and calls for the bell.',
    'You grab the steel chair from the timekeeper’s side and bring it down across {X}’s back. {R} waves both arms at once — disqualification.',
    'You reach for a chair. {R} sees you bring it level with the ropes and calls for the bell.',
    'You put a folding chair across {X}’s shoulders right in front of {R}. That’s the bout gone.',
    'You bring the chair round in full view of the official. {R} signals before you’ve let it go.',
    'You lift the chair past the middle rope. {R} points straight at it and sends you out.',
    'You catch {X} on the arm with the chair. {R} has seen enough to stop it.',
    'You get the chair out of its place by the bell. {R} makes sure the timekeeper has noticed.',
    'You take steel into the ring. The official stops the match while it’s still in your hands.',
    'You swing once with the chair. {R} holds out both arms for the bell.',
    'You catch {X} with the back of the chair. {R} puts an end to it on the spot.',
    'You haven’t found a way to hide what you’re holding. {R} calls for the bell.',
  ],
  them: [
    '{X} rolls out, snatches a folding chair by the steps, and cracks it squarely across your back. {R} sees the lot and rings the bell immediately.',
    'Steel hits your ribs before you can turn round. {X} drops the chair as {R} waves the match off on a disqualification.',
    '{X} brings a folding chair into the ring and lays it across your shoulder. {R} steps straight in and calls for the bell.',
    '{X} fetches a folding chair from the front row and swings it clean into your side. {R} grabs it away and calls for the bell.',
    'The flat of a steel chair catches your collarbone while {R} is looking straight at you. Disqualification on the spot.',
    '{X} hauls a chair under the ropes and swings it in plain view of {R}, ending the bout at once.',
    '{X} brings a chair past the rope. {R} can see the whole thing from the middle.',
    '{X} catches you with the side of a chair. The official shows the bell which one did it.',
    '{X} takes a chair off the floor and uses it in front of {R}. The bell answers.',
    'The chair is still in {X}’s hands when the official puts an end to the bout.',
    '{X} drops the chair too late. {R} has already signalled to the timekeeper.',
    '{R} calls for the bell as soon as {X} swings. You get a look at the chair afterwards.',
  ]
};
const CHAIR_MISS = {
  you: [
    'You haul a folding chair in while {R}’s back is turned and catch {X} clean across the ribs. {R} turns round just in time to see {X} folded on the mat, and misses the steel sliding out.',
    'You crack the chair over {X}’s shoulder on the blind side and kick it under the bottom rope. {R} never saw a thing.',
    'You get a chair past {R}’s shoulder while {Rhe} is looking out at the rail.',
    'You pull the chair towards you and use the far end of it. From where {R} stands, it doesn’t show.',
    'You put the chair out under the rope as soon as you’ve used it. {R} looks round in time for the fall.',
    'The chair comes up behind {R} and goes back down on the other side. {X} is the one who felt it.',
    'You have a chair in one hand and the bottom rope in the other. You let go of the chair first.',
    'You bring the chair in on the side {R} can’t see. It’s on the floor by the time {Rhe} turns.',
    'You get the steel back behind the apron before the official comes to look.',
    'You swing with the chair close to your body. {R} only sees {X} go down.',
    'You turn the chair flat and send it back under the rope. {R} stays where {Rhe} is.',
    'You take the chair from just below the apron. {X} sees it. {R} doesn’t.',
  ],
  them: [
    '{X} drags a chair under the ropes while {R}’s looking the other way and lays it straight across your ribs. The steel disappears before {R} spins back.',
    'You hear the scrape of a folding chair a split second too late. It catches you across the back, and {R} misses every bit of it.',
    '{X} swings a chair into your shoulder behind {R}’s back and slides it out onto the floor. Your knees give out while {R} only counts.',
    '{X} clips you across the ribs with stolen steel while {R} clears the corner pad, then boots the chair out of sight.',
    'A folding chair slams into your spine on the blind side, and {X} kicks it clear before {R} turns round.',
    'Steel rings off your shoulder while {R} is talking to row one, leaving you flat with nobody in stripes the wiser.',
    '{X} has a chair halfway through the ropes before you see the shine off it.',
    '{X} uses the chair while {R}’s shoulders are turned. The first noise belongs to the chair, the second to you.',
    'The steel is out of the ring by the time {R} looks down at you. {X} has put both hands up.',
    '{X} catches you with the chair on the side away from the referee. {R} only gets the view of you going down.',
    'There’s a chair where you thought there was a forearm. {X} sends it back under the rope out of the official’s sight.',
    'You hear the chair being dragged feet first off the apron. {X} is already above you when {R} turns.',
  ]
};
const LIE_YOU = [
  'You get on your back in the middle of the ring and look up at the lamps. There’s no other way to put it — you’re handing {X} the pin.',
  'You step into a soft forearm from {X}, go down flat without moving a boot, and wait for {him} to cover you.',
  'You drop your hands, slip neatly onto your shoulders, and leave the whole ring open for {X}. {He} takes half a second to believe it.',
  'You let {X}’s light collar-and-elbow carry you straight to the mat and lie quite still under the lights.',
  'You fold off a gentle push from {X} and settle your shoulders square against the canvas.',
  'You make a quiet show of stumbling back, lie down in mid-ring, and wait for {X} to take the fall.',
  'You give {X} a little room, and then give {him} the whole cover.',
  'You let the grip take you down. There isn’t going to be anything hard about this pin.',
  'You take a short step the wrong way and end up flat. {X} can have it from here.',
  'You go down before the hold has quite reached you and wait where you land.',
  'You leave a leg for {X} when you settle on your back. The rest is counting.',
  'You let go of {X}’s wrist and put both arms down. There’s nothing else booked about it.',
];
const LIE_THEM = [
  '{X} slips in the middle of the ring. It’s a very careful slip. {He} shuts {his} eyes and waits to be covered.',
  '{X} walks into your forearm and goes down like a sack of flour. “Go on,” {he} mutters, barely moving {his} mouth.',
  '{X} misses a wide swing on purpose and folds onto {his} back with both arms out. The pin is sitting there for you.',
  '{X} drops flat off a hold that wouldn’t have felled a chair and stays put under the lamps.',
  '{X} steps into your lightest tap, settles both shoulders onto the mat, and leaves the rest to you.',
  '{X} lets go of the lock-up, falls backwards in slow motion, and waits without moving a finger.',
  '{X} sits down under a hand you hardly moved. {He} lies back and leaves you room.',
  '{X} gives up the grip before you’ve asked for it. Both shoulders come down together.',
  '{X} settles in the middle with a leg already bent for you.',
  '{X} goes flat on {his} own. All you have to do is get there without looking surprised.',
  '{X} lets the rope go and drops gently to the mat. You know what {he} is offering.',
  '{X} leaves {his} boots where they land and keeps still. You’re meant to take the cover.',
];
const LIE_SPOTTED = [
  'By the curtain, the booker lowers his clipboard and doesn’t blink. He saw every inch of that dive.',
  'The booker stops writing halfway down the sheet and stares straight at the ring; nobody’s fooling him tonight.',
  'From the entranceway, the booker shakes his head once and folds the programme in half.',
  'The booker’s pencil snaps against the rail — he clocked the dive before either shoulder touched down.',
  'At the back of the aisle, the booker folds his arms and watches the whole stunt with a stone face.',
  'The office didn’t miss a beat; the booker marks a heavy cross against tonight’s result.',
  'The booker watches through the gap in the curtain. He has a clear view of that one.',
  'The booker doesn’t look down when the referee does. He’s already seen the dive.',
  'There’s a mark on the bout sheet by the time the booker puts his pencil down.',
  'The booker has both hands on the rail. He’s seen the fall for what it is.',
  'The booker goes back to the office with the booking folded under his thumb. He knows what you did.',
  'The noise doesn’t carry far. The booker saw enough without it.',
];
const LIE_HIDDEN = [
  'Row three murmurs, unsure what just happened, while the booker is busy talking to the timekeeper.',
  'The booker has his head turned towards the cash box and misses how soft the fall looked.',
  'A couple of old hands by the rail squint at the ring, but the office wasn’t watching.',
  'Nobody behind the curtain was looking at the ring when the dive went down.',
  'The booker is halfway down the corridor sorting the pay envelopes and misses the whole thing.',
  'A shout from the bar turns the booker’s head at the exact second the shoulders hit the mat.',
  'The booker is looking down at the figures when the fall comes.',
  'Somebody with a question stands in the booker’s way at the only moment it matters.',
  'The office hears the bell. Nobody from there saw the quiet part.',
  'The booker has a word with the pay clerk. By the time he looks round it’s a result.',
  'At the curtain there’s a discussion about the door money. It takes up the whole count.',
  'The booker gets to the curtain after the fall. As far as he knows, it was a pin.',
];

export function crossingPage(v, r, step) {
  const opp = r.a === v.seat ? r.b : r.a;
  const e = step.event || {};
  const byMe = e.by === v.seat;
  const base = proseIndex(v, v.last.show);
  const fill = line => fillX(line, v, opp);

  if (step.kind === 'crossing') {
    if (e.k === 'workBreak') {
      const pk = planKey(r.agreedWork);
      const who = byMe ? 'you' : 'them';
      const original = byMe ? YOU_BROKE[pk] : [...THEY_BROKE[pk], '{X} pulls you out of position before you can finish the agreed hold.'];
      return { title: 'The plan breaks', lines: [
        fill(pick([...original, ...BROKE_AGREEMENT[who]], base)), fill(pick(BREAK_TAIL[who], base))
      ] };
    }
    if (e.k === 'stiffSettle') return { title: 'A receipt paid', lines: [fill(pick(byMe ? SETTLE_YOU : SETTLE_THEM, base))] };
    if (e.k === 'stiff') return { title: 'Getting stiff', lines: [fill(pick(byMe ? STIFF_YOU : STIFF_THEM, base))] };
    if (e.k === 'dirty') {
      const pool = byMe ? (e.seen ? DIRTY_YOU_SEEN : DIRTY_YOU_UNSEEN) : (e.seen ? DIRTY_THEM_SEEN : DIRTY_THEM_UNSEEN);
      return { title: e.seen ? 'Caught by the referee' : 'Behind the referee’s back', lines: [fill(pick(pool, base))] };
    }
    if (e.k === 'hitBack') return { title: 'Hitting back', lines: [fill(pick(byMe ? HIT_BACK_YOU : HIT_BACK_THEM, base))] };
    if (e.k === 'tookIt') return { title: 'Taking it', lines: [fill(pick(byMe ? TOOK_YOU : TOOK_THEM, base))] };
  }
  if (step.kind === 'kick') {
    return { title: 'The kick-out', lines: [fill(pick(byMe ? KICK_YOU : KICK_THEM, base)), fill(pick(FIGHT_TAIL, base))] };
  }
  if (step.kind === 'response') {
    if (e.k === 'hitBack') return { title: 'Hitting back', lines: [fill(pick(byMe ? RESP_HIT_YOU : RESP_HIT_THEM, base))] };
    return { title: 'Taking it', lines: [fill(pick(byMe ? RESP_TOOK_YOU : RESP_TOOK_THEM, base))] };
  }
  if (step.kind === 'chair') {
    const seen = !!e.seen;
    const lead = pick(seen ? (byMe ? CHAIR_SEEN.you : CHAIR_SEEN.them) : (byMe ? CHAIR_MISS.you : CHAIR_MISS.them), base);
    return { title: 'The chair', lines: [fill(lead)] };
  }
  if (step.kind === 'lie') {
    return { title: 'The finish', lines: [fill(pick(byMe ? LIE_YOU : LIE_THEM, base)), pick(e.spotted ? LIE_SPOTTED : LIE_HIDDEN, base)] };
  }
  return { title: 'In the ring', lines: [] };
}
