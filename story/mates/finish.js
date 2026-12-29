// Cover, count, and result prose for six-show matches, importing solo lists from story/ring.js.
import { PART } from '../moves.js';
import { HIT } from '../ring.js';
import { fillX } from './crossings.js';
import { name, seatHash, TOWNS, vb, who } from './words.js';

const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
const stripOneTwo = s => s.replace(/^One\.\s*Two\.(?:\s*Three\.)?\s*/, '');

const COVER_FIRST_ME = [
  'You catch {X} clean, drop {him} flat in the middle of the ring, and hook the near leg.',
  'You drive {X} down onto both shoulders and throw your weight across {his} chest.',
  'You fold {X} up off the rebound and press {his} shoulders hard into the boards.',
  'You put {X} away in the centre and drop straight across {him} as the referee dives in.',
  'You spin {X} into your finish, shake the ring, and hook the leg tight.',
  'You trap {X}’s far ankle and lean every ounce onto {his} shoulders.'
];

const COVER_FINAL_ME = [
  'You haul {X} back to the centre, drop {him} squarely on the seam, and lock both shoulders down.',
  'You catch {X} staggering out of the corner, plant {him} flat, and cradle the far leg.',
  'You cut {X} down with one last heavy shot and collapse across {his} chest for the count.',
  'You snatch {X}’s ankle on the rebound, fold {him} tight, and lean in with everything left.',
  'You lift {X} one more time, drive {him} through the canvas, and hook the knee.',
  'You beat {X} to the last exchange and pin both shoulders flush against the boards.'
];

const COVER_FIRST_THEM = [
  '{X} catches you squarely in mid-ring, puts you flat on your back, and hooks your leg.',
  '{X} drives you down onto the boards and lies heavy across your chest.',
  '{X} folds you up off the ropes and presses both your shoulders to the canvas.',
  '{X} plants you under the lamps and drops across you as the referee hits the mat.',
  '{X} hits {his} finish cleanly and hooks your knee while the hall counts along.',
  '{X} drags you clear of the ropes and leans all {his} weight over your shoulders.'
];

const COVER_FINAL_THEM = [
  '{X} catches you off balance, puts you straight back down, and locks your leg tight.',
  '{X} meets you coming off the ropes with one decisive shot and covers you hard.',
  '{X} drags you into the middle of the mat and pins both shoulders beneath the centre light.',
  '{X} folds your boots up towards your ears and leans all {his} weight into the count.',
  '{X} drops across you before you can find the bottom rope and hooks the near knee.',
  '{X} finishes the exchange on top and presses your shoulders flat into the canvas.'
];

const COVER_LIE_ME = [
  'You drop across {X} and hook the leg while {he} barely moves a boot.',
  'You cover {X} in the centre; {he} stares straight past you at the ceiling lamps.',
  'You lay an arm over {X}’s chest and wait for the referee to slap the canvas.',
  'You hook {X}’s knee lightly — there’s no fight coming from underneath you.',
  'You settle across {X}’s shoulders without breaking a sweat while the referee drops.',
  'You lean onto {X}’s chest and feel no push back from the mat.'
];

const COVER_LIE_THEM = [
  '{X} lies across you carefully. “Is this it?” {he} murmurs while you stay flat.',
  '{X} hooks your leg with a puzzled glance as you leave both shoulders on the mat.',
  '{X} drops over your chest and waits out the count without a single struggle.',
  '{X} covers you under the lamps, taking the pin you laid out for {him}.',
  '{X} lays a cautious arm over you as the referee starts slapping the boards.',
  '{X} pins your shoulders gently, half expecting a trick that never comes.'
];

const MY_OUT = [
  ...HIT.myout.map(stripOneTwo),
  'Your left shoulder lifts just in time as the referee’s palm hovers over the boards.',
  'You roll onto one hip on two and hear the front row exhale all at once.',
  'You kick free a hair before three and gasp for air against the ropes.'
];

const THEIR_OUT = [
  ...HIT.theirout.map(stripOneTwo),
  '{X} shoots a shoulder off the mat right before the third slap.',
  '{X} twists onto {his} side on two, leaving you staring at the referee.',
  '{X} kicks out by a whisker and draws a roar from the balcony.'
];

const SHOOT_KICK_THEM = [
  ...HIT.theykick.map(stripOneTwo),
  '{X} shoves your chest clear right before three, eyes fixed hard on yours.',
  '{X} rolls a shoulder off the boards on two and refuses the finish.'
];

const FIGHT_PIN_ME = [...HIT.mypin, 'You drag {X} down by the arm and hold both shoulders until the bell.'];
const FIGHT_PIN_THEM = [...HIT.theirpin, '{X} wears you down by the corner and pins both shoulders flush.'];
const FIGHT_LOST = [
  ...HIT.fightlost.slice(0, 5).map(stripOneTwo),
  'You stare past the rafters, spent; this time you hadn’t planned on staying down.'
];
const THREE_WON = [
  'The bell rings cleanly while the front row settles back into its chairs.',
  ...HIT.three.slice(1).map(stripOneTwo)
];
const THREE_LOST = [
  'You lie flat under the warm lamps while the ring stops spinning.',
  ...HIT.mythree.slice(1).map(stripOneTwo)
];

const BELT_WON = [
  '{W} {take} the belt out of {T} while the aisle hammers the apron.',
  'The strap changes hands in {T} — {W} {lift} it high under the lights.',
  '{W} {leave} {T} as the new champion, tucking the belt over one shoulder.',
  'A new name goes to the top of the Board tonight as {W} {claim} the strap.',
  'The belt moves on in {T}, carried back through the curtain by {W}.',
  '{W} {walk} out of {T} with the belt buckled tight.'
];

const BELT_KEPT = [
  '{W} {hang} on to the belt for another night on the tour.',
  'The champion stays on top in {T} as {W} {keep} the strap.',
  '{W} {hold} the belt up once to the balcony and {head} back to the dressing room.',
  'Still champion — {W} {take} the belt back from the referee with a nod.',
  'The title stays put tonight; {W} {add} another notch on the Board.',
  '{W} {leave} the ring with the belt still draped over one shoulder.'
];

const BELT_DQ = [
  'A disqualification can’t move the title, so {C} {keep} the belt.',
  '{C} {walk} back with the belt intact despite losing the fall.',
  'The strap stays with {C} on the disqualification.',
  'The rules save the champion’s waist — {C} {hold} on to the belt after the bell.',
  '{C} {carry} the title out through the curtain anyway because a DQ won’t change it.',
  'No new champion tonight; the disqualification leaves the strap with {C}.'
];

const HURT_ME = [
  'Something gives in your {P} on the way down, and you keep your face still till the curtain.',
  'That’s your {P} complaining loudly as you climb through the ropes.',
  'You test your {P} on the apron steps and wince — it’ll want strapping tomorrow.',
  'Your {P} took the worst of tonight’s boards, and it shows on the walk back.',
  'A dull ache settles into your {P} before you even reach the locker bench.',
  'You press a palm to your {P} in the corridor; tomorrow’s drive is going to feel long.'
];

const HURT_THEM = [
  '{X} favours {his} {P} on the way back through the curtain — that landing left a mark.',
  '{X} stays down a beat longer than planned, clutching {his} {P}.',
  'You see {X} testing {his} {P} carefully by the steps after the bell.',
  '{X} limps past the timekeeper with one hand pressed to {his} {P}.',
  '{X} winces at the bottom rope, guarding {his} {P} from the rail.',
  '{X} walks slowly up the aisle with one hand cradling {his} {P}.'
];

const VERDICT = {
  high: [
    'The whole room stands and claps you both back to the curtain; they’ll talk about that one all week.',
    'Four-star noise follows you down the aisle, and even the caretaker puts his broom down to applaud.',
    'People are still on their feet as the music fades; you’ll feel it tomorrow, and it was worth it.',
    'A roar fills the hall from floor to balcony — the sort of match that sells the next town by itself.',
    'The front row bangs the apron until their palms sting; nobody in this building feels short-changed.',
    'By the time you reach the dressing-room door, the booker is already smiling.'
  ],
  mid: [
    'Good, honest applause sends you back through the curtain after a solid night’s work.',
    'The hall gives you a warm hand as the announcer calls the winner; nobody asks for their money back.',
    'They clap you both out cleanly — not one for the history books, but the room went home happy.',
    'A tidy reception from the seats follows you out while the timekeeper resets his watch.',
    'The middle rows nod their approval while the next pair warm up in the corridor.',
    'Fair noise all round — you earned your envelope tonight.'
  ],
  low: [
    'Polite, thin clapping meets the bell, and half the aisle is already reaching for its coats.',
    'A scattering of applause dies out before you even clear the bottom rope.',
    'The room stays cool, and somebody near the door asks how many bouts are left.',
    'You get a quiet walk back to the curtain while the crowd murmurs into its programmes.',
    'Not much heat left in the seats at the bell, and the booker makes a short note without looking up.',
    'A handful of people clap out of kindness while the rest look towards the tea hatch.'
  ]
};

export function coverPage(v, r, kind) {
  const opp = r.a === v.seat ? r.b : r.a;
  const base = seatHash(v) + v.last.show - 1;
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
      ? fill(topMe ? pick(SHOOT_KICK_THEM, base) : stripOneTwo(pick(HIT.ikick, base)))
      : fill(pick(topMe ? THEIR_OUT : MY_OUT, base));
    return { title: 'The count', lead, after };
  }
  if (kind === 'cover-final' && r.how === 'shoot') {
    const lead = fill(pick(iWon ? FIGHT_PIN_ME : FIGHT_PIN_THEM, base));
    const after = fill(iWon ? stripOneTwo(pick(HIT.fightwon, base)) : pick(FIGHT_LOST, base));
    return { title: 'The count', lead, after };
  }
  const pool = kind === 'cover-final'
    ? (iWon ? COVER_FINAL_ME : COVER_FINAL_THEM)
    : (iWon ? COVER_FIRST_ME : COVER_FIRST_THEM);
  return { title: 'The count', lead: fill(pick(pool, base)), after: fill(iWon ? pick(THREE_WON, base) : pick(THREE_LOST, base)) };
}

export function resultPage(v, r) {
  const opp = r.a === v.seat ? r.b : r.a;
  const base = seatHash(v) + v.last.show - 1;
  const fill = (s, extra) => fillX(s, v, opp, extra);
  const winSubj = who(v, r.winner, true);
  const loseObj = who(v, r.loser);
  const champSubj = who(v, v.last.champAfter, true);
  const howText = r.how === 'chairDQ' ? 'on a disqualification' : r.how === 'shoot' ? 'after the match turned real' : r.how === 'lie' ? 'after a quiet pin' : 'by pinfall';
  const fillW = (tpl, subj) => tpl
    .replace(/\{W\}/g, subj).replace(/\{C\}/g, subj).replace(/\{T\}/g, TOWNS[v.last.town].n)
    .replace(/\{(\w+)\}/g, (_, verb) => vb(subj, verb.endsWith('s') ? verb : `${verb}s`, verb));
  const belt = !r.title ? '' : r.how === 'chairDQ' ? fillW(pick(BELT_DQ, base), champSubj)
    : fillW(pick(r.beltChanged ? BELT_WON : BELT_KEPT, base), winSubj);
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
