// Cover, count, and result prose for six-show matches, importing solo lists from story/ring.js.
import { PART } from '../moves.js';
import { HIT } from '../ring.js';
import { fillX } from './crossings.js';
import { BELT_DQ, BELT_KEPT, BELT_WON, HURT_ME, HURT_THEM, VERDICT } from './result-lines.js';
import { name, proseIndex, TOWNS, vb, who } from './words.js';

const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
const stripOneTwo = s => s.replace(/^One\.\s*Two\.(?:\s*Three\.)?\s*/, '');

const COVER_FIRST_ME = [
  'You catch {X} clean, drop {him} flat in the middle of the ring, and hook the near leg.',
  'You drive {X} down onto both shoulders and throw your weight across {his} chest.',
  'You fold {X} up off the rebound and press {his} shoulders hard into the boards.',
  'You put {X} away in the centre and drop straight across {him} as the referee dives in.',
  'You spin {X} into your finish, shake the ring, and hook the leg tight.',
  'You trap {X}’s far ankle and lean every ounce onto {his} shoulders.',
  'You have {X} down near the seam. A hand behind the knee keeps {him} there.',
  'You take {X} down off the turn and lay your chest over both shoulders.',
  'You get past {X}’s elbow and fold the leg back far enough to cover.',
  'The canvas takes {X}’s weight and then yours. You put a wrist across {his} chest.',
  'You let {X} slide a foot nearer the middle before you go across {him}.',
  'You go down with {X} and have hold of a knee by the time the referee sees the shoulders.',
];

const COVER_FINAL_ME = [
  'You haul {X} back to the centre, drop {him} squarely on the seam, and lock both shoulders down.',
  'You catch {X} staggering out of the corner, plant {him} flat, and cradle the far leg.',
  'You cut {X} down with one last heavy shot and collapse across {his} chest for the count.',
  'You snatch {X}’s ankle on the rebound, fold {him} tight, and lean in with everything left.',
  'You lift {X} one more time, drive {him} through the canvas, and hook the knee.',
  'You beat {X} to the last exchange and pin both shoulders flush against the boards.',
  'You take {X} back down with the last of your balance. It puts you where you need to be.',
  'You get both arms round {X}’s leg and settle your weight towards {his} shoulders.',
  'This time you get {X} a yard clear of the rope before dropping on top.',
  'You come down across {X} shoulder first. There’s enough left in your hands for the hook.',
  'You ride {X}’s last turn until {he} has nowhere to go but down. Then you cover.',
  'You put {X} flat with both boots well inside the ropes and settle in for the count.',
];

const COVER_FIRST_THEM = [
  '{X} catches you squarely in mid-ring, puts you flat on your back, and hooks your leg.',
  '{X} drives you down onto the boards and lies heavy across your chest.',
  '{X} folds you up off the ropes and presses both your shoulders to the canvas.',
  '{X} plants you under the lamps and drops across you as the referee hits the mat.',
  '{X} hits {his} finish cleanly and hooks your knee while the hall counts along.',
  '{X} drags you clear of the ropes and leans all {his} weight over your shoulders.',
  '{X} pushes through your last grip and gets a shoulder across yours.',
  '{X} comes over with you on the way down. {He}’s got a knee before you can draw it up.',
  '{X} puts you down facing the lights and pulls your nearer leg in.',
  'You find the mat with your back. {X} is already looking for the referee.',
  '{X} turns you over in the middle and settles down across your ribs.',
  'Your arm goes out under the bottom rope but your shoulders don’t. {X} draws you in to cover.',
];

const COVER_FINAL_THEM = [
  '{X} catches you off balance, puts you straight back down, and locks your leg tight.',
  '{X} meets you coming off the ropes with one decisive shot and covers you hard.',
  '{X} drags you into the middle of the mat and pins both shoulders beneath the centre light.',
  '{X} folds your boots up towards your ears and leans all {his} weight into the count.',
  '{X} drops across you before you can find the bottom rope and hooks the near knee.',
  '{X} finishes the exchange on top and presses your shoulders flat into the canvas.',
  '{X} gets a grip on your boot where you can’t reach it and folds you down.',
  '{X} puts you flat a second time and pins your elbow under {his} chest.',
  'You get as far as your knees before {X} rolls you back and takes your leg.',
  '{X} drops over you with the last of {his} wind. It’s enough to get the shoulders.',
  'Your weight goes the wrong way and {X} is across you before it comes back.',
  '{X} catches you in the middle with nothing between your shoulders and the mat.',
];

const COVER_LIE_ME = [
  'You drop across {X} and hook the leg while {he} barely moves a boot.',
  'You cover {X} in the centre; {he} stares straight past you at the ceiling lamps.',
  'You lay an arm over {X}’s chest and wait for the referee to slap the canvas.',
  'You hook {X}’s knee lightly. There’s no fight coming from underneath you.',
  'You settle across {X}’s shoulders without breaking a sweat while the referee drops.',
  'You lean onto {X}’s chest and feel no push back from the mat.',
  '{X} leaves you a leg to take. You take it and get on with the count.',
  'There’s nowhere else for the match to go. You put a shoulder across {X}.',
  'You get on top of {X} and feel {him} go a little flatter under you.',
  'You have both hands behind {X}’s knee by the time the referee thinks to come down.',
  'You settle where {X} left room for you and wait for the first slap.',
  'You lie across {X} with most of your weight still on your elbows.',
];

const COVER_LIE_THEM = [
  '{X} lies across you carefully. “Is this it?” {he} murmurs while you stay flat.',
  '{X} hooks your leg with a puzzled glance as you leave both shoulders on the mat.',
  '{X} drops over your chest and waits out the count without a single struggle.',
  '{X} covers you under the lamps, taking the pin you laid out for {him}.',
  '{X} lays a cautious arm over you as the referee starts slapping the boards.',
  '{X} pins your shoulders gently, half expecting a trick that never comes.',
  '{X} comes across your chest and waits for a movement you don’t make.',
  '{X} gets an arm behind your knee. You’ve left it where {he} can reach it.',
  'You put both shoulders flat before {X} has found the right place to sit.',
  '{X} checks your face once on the way down. You’ve nothing else to tell {him}.',
  'You leave the bottom rope alone. {X} has no reason to let go of the leg.',
  '{X} comes over slowly enough for you to change your mind. You stay put.',
];

const MY_OUT = [
  ...HIT.myout.map(stripOneTwo),
  'Your left shoulder lifts just in time as the referee’s palm hovers over the boards.',
  'You roll onto one hip on two and hear the front row exhale all at once.',
  'You kick free a hair before three and gasp for air against the ropes.',
  'You roll far enough to see the referee’s shoes. That’s far enough.',
  'You get an elbow down and a shoulder off. There’s a sliver of canvas showing.',
  'You find room for one breath, and use it to turn out of the cover.',
  'You slip a shoulder free. The referee was close enough to see it.',
  'A heel digs in and your shoulder lifts. You’re still in it.',
  'You turn towards the lights on your side. Two is where it stops.',
];

const THEIR_OUT = [
  ...HIT.theirout.map(stripOneTwo),
  '{X} shoots a shoulder off the mat right before the third slap.',
  '{X} twists onto {his} side on two, leaving you staring at the referee.',
  '{X} kicks out by a whisker and draws a roar from the balcony.',
  '{X} rolls a shoulder free before you can get your weight across it.',
  '{X} plants a boot and lifts just enough for the palm to stop.',
  '{X} gets out on two with one arm still under your ribs.',
  'The referee has a line of sight under {X}’s shoulder. It’s a very thin line.',
  'You keep the leg, but {X} gets the rest of {himself} turned off the canvas.',
  '{X} gets onto an elbow with the third slap still in the air.',
];

const SHOOT_KICK_THEM = [
  ...HIT.theykick.map(stripOneTwo),
  '{X} shoves your chest clear right before three, eyes fixed hard on yours.',
  '{X} rolls a shoulder off the boards on two and refuses the finish.',
  '{X} rolls hard out of the cover. {He} had been told exactly when to stay down.',
  '{X} rolls onto an elbow and sends you across the canvas.',
  'The referee holds up two fingers. You can see from {X}’s face that it’s all you’re getting.',
  '{X} gets one shoulder up and a boot under {him}. You let go of the leg.',
  '{X} breaks the cover before you can settle your weight. The card didn’t have that on it.',
  'You feel {X} go rigid under you, and then there’s only the floor.',
];

const FIGHT_PIN_ME = [
  ...HIT.mypin,
  'You drag {X} down by the arm and hold both shoulders until the bell.',
  'You get {X} on the mat and plant a knee beside {his} hip. {He} hasn’t room to turn.',
  'You end up across {X} at the ropes. A pull at the ankle puts you in a place the referee can count.',
  'You catch {X} trying to stand and come down over {his} chest.',
  'You force the last shoulder flat with your own. You can hear the boards creak.',
  'You get both hands behind a knee before {X} can turn it away.',
  'You get one arm over {X}. It takes the rest of you to keep it there.'
];
const FIGHT_PIN_THEM = [
  ...HIT.theirpin,
  '{X} wears you down by the corner and pins both shoulders flush.',
  '{X} gets a knee on the canvas beside your hip and puts the rest of {his} weight across you.',
  '{X} takes the leg that was under you. All you’ve got under you now is the mat.',
  '{X} doesn’t let you finish the turn. One shoulder comes down and then {he} finds the other.',
  '{X} comes over across your chest. You feel the referee hit the boards beside your ear.',
  '{X} gets both arms behind one knee. It leaves you looking at the underside of your boot.',
  '{X} takes you down a little at a time. By the end there’s nothing clear of the canvas.'
];
const FIGHT_LOST = [
  ...HIT.fightlost.slice(0, 5).map(stripOneTwo),
  'You stare past the rafters, spent; this time you hadn’t planned on staying down.',
  'You get your legs free after the count. The rest of you can wait.',
  'The referee says it’s over. You can only hear the bell.',
  '{X} lets go. You wait for your fingers to do the same.',
  'You try to sit. The first attempt doesn’t get very far.',
  'You’re looking at the lamps. It takes you a moment to count them.',
  '{X} gets off your chest. The air comes back a little at a time.',
];
const SHOOT_KICK_ME = [
  ...HIT.ikick.map(stripOneTwo),
  'You turn into the cover while the referee is still looking for the gap.',
  'You find a foot to push on and break the cover before you lose it again.',
  'You get your shoulder all the way off. {X} sees what you meant to do.'
];

const FIGHT_WON = [
  ...HIT.fightwon.map(stripOneTwo),
  'The referee has to say three twice before you think to let go.',
  'You keep the knee folded till the referee puts a hand on yours.',
  '{X} looks up from the mat. You look at the referee to make sure.',
  'The referee gives you a hand up. It’s the first thing easy about the last minute.',
  'You hear the bell above your breathing. It takes a moment to believe it.',
  'You roll off at the bell and put both hands on the bottom rope.'
];

const THREE_WON = [
  'The bell rings cleanly while the front row settles back into its chairs.',
  ...HIT.three.slice(1).map(stripOneTwo),
  'The referee tells you to let go. You didn’t know you were still holding on.',
  'You sit by the rope until the bell’s stopped. There’s nowhere you have to be for a second.',
];
const THREE_LOST = [
  'You lie flat under the warm lamps while the ring stops spinning.',
  ...HIT.mythree.slice(1).map(stripOneTwo),
  'You wait till the referee steps past before you pull your knees in.',
  'The canvas is cold against one cheek. You turn it over to the other.',
];

export function coverPage(v, r, kind) {
  const opp = r.a === v.seat ? r.b : r.a;
  const base = proseIndex(v, v.last.show);
  const fill = s => fillX(s, v, opp);
  const iWon = r.winner === v.seat;
  const isFirstShoot = kind === 'cover' && r.how === 'shoot';
  const isNear = kind === 'cover' && r.how === 'booked' && r.nearFall;

  if (r.how === 'lie') {
    const lead = fill(pick(iWon ? COVER_LIE_ME : COVER_LIE_THEM, base));
    return { title: 'The count', lead, after: fill(iWon ? pick(THREE_WON, base) : pick(THREE_LOST, base)) };
  }
  if (isFirstShoot || isNear) {
    const topMe = r.win === v.seat;
    const lead = fill(pick(topMe ? COVER_FIRST_ME : COVER_FIRST_THEM, base));
    const after = isFirstShoot
      ? fill(topMe ? pick(SHOOT_KICK_THEM, base) : pick(SHOOT_KICK_ME, base))
      : fill(pick(topMe ? THEIR_OUT : MY_OUT, base));
    return { title: 'The count', lead, after };
  }
  if (kind === 'cover-final' && r.how === 'shoot') {
    const lead = fill(pick(iWon ? FIGHT_PIN_ME : FIGHT_PIN_THEM, base));
    const after = fill(iWon ? pick(FIGHT_WON, base) : pick(FIGHT_LOST, base));
    return { title: 'The count', lead, after };
  }
  const pool = kind === 'cover-final'
    ? (iWon ? COVER_FINAL_ME : COVER_FINAL_THEM)
    : (iWon ? COVER_FIRST_ME : COVER_FIRST_THEM);
  return { title: 'The count', lead: fill(pick(pool, base)), after: fill(iWon ? pick(THREE_WON, base) : pick(THREE_LOST, base)) };
}

export function resultPage(v, r) {
  const opp = r.a === v.seat ? r.b : r.a;
  const base = proseIndex(v, v.last.show);
  const fill = (s, extra) => fillX(s, v, opp, extra);
  const winSubj = who(v, r.winner, true);
  const loseObj = who(v, r.loser);
  const howText = r.how === 'chairDQ' ? 'on a disqualification' : r.how === 'shoot' ? 'after the match turned real' : r.how === 'lie' ? 'after a quiet pin' : 'by pinfall';
  const fillW = (tpl, id) => tpl.replace(/\{(\w+)\}/g, (_, key, offset) => {
    if (key === 'W' || key === 'C') return who(v, id, offset === 0 || /[.!?] $/.test(tpl.slice(0, offset)));
    if (key === 'T') return TOWNS[v.last.town].n;
    return vb(who(v, id), `${key}s`, key);
  });
  const belt = !r.title ? '' : r.how === 'chairDQ' ? fillW(pick(BELT_DQ, base), v.last.champAfter)
    : fillW(pick(r.beltChanged ? BELT_WON : BELT_KEPT, base), r.winner);
  const band = r.stars >= 4 ? 'high' : r.stars >= 2.5 ? 'mid' : 'low';
  const myHurts = [...new Set(r.injuries.filter(x => x.who === v.seat).map(x => PART[x.part] || x.part))];
  const oppHurts = [...new Set(r.injuries.filter(x => x.who !== v.seat).map(x => PART[x.part] || x.part))];
  const hurtLines = [
    ...(myHurts.length ? [fill(pick(HURT_ME, base), { P: myHurts.join(' and ') })] : []),
    ...(oppHurts.length ? [fill(pick(HURT_THEM, base), { P: oppHurts.join(' and ') })] : [])
  ];
  return {
    title: `${winSubj} ${vb(winSubj, 'wins', 'win')}`,
    lines: [`${winSubj} ${vb(winSubj, 'beats', 'beat')} ${loseObj} ${howText} (${r.stars} stars).`, belt, pick(VERDICT[band], base), ...hurtLines].filter(Boolean)
  };
}
