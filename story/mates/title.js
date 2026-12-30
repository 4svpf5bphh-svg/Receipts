// Title match playback when it isn't yours (public facts only), pay-envelope prose, and room art helpers.
import { MOVE } from '../moves.js';
import { name, pronoun, seatHash, TOWNS, vb } from './words.js';

const pick = (list, n) => list[((n % list.length) + list.length) % list.length];

// The result records two moves, without naming who did which.
const MOVE_PHRASE = {
  rail: 'a collision with the rail',
  ear: 'a call to the crowd',
  boots: 'two boots to the chest',
  outside: 'a roll to the floor',
  beg: 'a plea from the knees',
  trade: 'an exchange of punches',
  punches: 'ten punches in the corner'
};

export function titleMove(key, fallback) {
  return MOVE_PHRASE[key] || (MOVE[key] ? `the ${MOVE[key].n.toLowerCase().replace(/^(the|a) /, '')}` : fallback);
}

const TITLE_OPEN = [
  'The announcer clears the ring early and holds the belt under the centre lamp before the bell.',
  'The main event starts with the house lights still half up and the back row climbing onto its chairs.',
  'They fold the curtain wide for the champion while the timekeeper tests the bell once with his thumb.',
  'The belt catches the glare off the fire exit as both wrestlers step through the ropes.',
  'The second row leans halfway into the aisle before the first lock-up even lands.',
  'The whole hall rises together as the main event is called, programmes folded into tubes.',
  'A hush drops across the front three rows when the champion hands the strap to the referee.',
  'You watch from the edge of the curtain as the two of them circle under the warmest lamps in the hall.',
  'The boards groan twice as they meet in the middle for the belt.',
  'Even the boys who’ve already showered drift back to the curtain to watch this one.',
  'The front row sets its drinks under the chairs before the bell rings for the main event.',
  'Inside the cage on the final night, the iron door slams and the whole building goes up at once.'
];

const TITLE_MID = {
  high: [
    'They go flat out from the third minute, trading {M1} and {M2} until the balcony is stamping in time.',
    'Neither of them gives an inch; {M1} sets up {M2} and brings half the hall onto its feet.',
    'It’s the bout of the night by a street — {M1} into {M2}, both of them gasping while the seats roar.',
    'You can hear the boards shaking from behind the curtain as {M1} and {M2} lift the roof.',
    'Every corner of the room is loud by the halfway mark, roaring through {M1} and {M2}.',
    'Both wrestlers empty the tank, chaining {M1} into {M2} for the loudest reaction of the tour.'
  ],
  mid: [
    'They work a tidy middle stretch around {M1} and {M2}, keeping the seats warm all the way round.',
    'Solid, seasoned work from both corners — {M1}, then {M2}, and the front row leaning in.',
    'Neither hurries the pace; {M1} gives way to {M2} as the hall builds towards the finish.',
    'They trade {M1} and {M2} with steady timing, saving their breath for the last two minutes.',
    'It’s honest main-event wrestling: clear holds, {M1}, and {M2} right in front of row one.',
    'The middle runs smooth and loud enough, built around {M1} and {M2}.'
  ],
  low: [
    'The middle drags a little, even with {M1} and {M2}, and a few seats near the door start whispering.',
    'Neither corner seems keen to spend much tonight; {M1} and {M2} land to polite, scattered claps.',
    'They keep it cautious through {M1} and {M2}, saving their legs while the crowd waits for a spark.',
    'A quiet stretch around {M1} and {M2} leaves the room cool until the finish looms.',
    'They trade {M1} and {M2} at half speed while the timekeeper checks his watch.',
    'Not much fire in the middle — just {M1}, {M2}, and two wrestlers watching the clock.'
  ]
};

const TITLE_DIRTY = [
  'The referee catches {B} trying something dirty and nearly throws the bout out.',
  '{B} gets caught reaching for the eyes in mid-ring and takes a loud warning.',
  'The referee steps hard between them when {B} tries a cheap trick by the ropes.',
  'A foul from {B} gets spotted straight away, drawing a roar from row one.',
  '{B} pushes {his} luck with a dirty hold and gets barked back to the corner.',
  'The official catches {B}’s hand on the tights and reads {him} the riot act.'
];

const TITLE_STIFF = [
  'Halfway through, the shots stop sounding polite and the boys at the curtain go quiet.',
  'By the middle stretch, both corners are laying it in hard enough to hear from the dressing room.',
  'The slaps turn heavy and real in the far corner, and nobody backstage keeps chatting.',
  'Somewhere past the ten-minute mark, the punches stop being pulled.',
  'A couple of genuinely stiff forearms make the front row sit back in its seats.',
  'You can tell from the thud on the boards that neither wrestler is sparing the other tonight.'
];

const TITLE_SHOOT = [
  'When the cover comes, {S} kicks out against the booking and turns it into a real fight.',
  'The count stops dead at two as {S} shoves free and refuses the finish on the wall.',
  '{S} tears up the booking on two, and the last three minutes are fought for keeps.',
  'At two, {S} gets a shoulder up nobody in the office asked for, and the ring turns cold.',
  'The planned finish goes out the window when {S} kicks out hard and starts swinging for real.',
  '{S} won’t stay down for three, forcing a genuine scrap right under the lamps.'
];

const TITLE_LIE = [
  '{L} goes down far too easily, and the booker doesn’t miss a second of it.',
  'The fall looks strangely soft from the curtain, and the booker’s pencil stops dead.',
  '{L} folds without a struggle, leaving the office glaring from the entranceway.',
  'Even the back row notices how quickly {L} stayed flat, and the booker notes it down.'
];

const TITLE_COVER_LEAD = [
  '{W} catches {L} clean in the centre and hooks the near leg.',
  '{W} drops {L} flat under the lamps and throws all {his} weight across {him}.',
  '{W} folds {L} up off the ropes and presses both shoulders to the boards.',
  '{W} plants {L} in mid-ring and drops across {him} as the referee dives down.',
  '{W} hits {his} finish cleanly and traps {L}’s leg while the room counts along.',
  '{W} drags {L} away from the bottom rope and leans hard into the cover.'
];

const TITLE_AFTER = {
  changed: [
    'The belt changes hands as {W} hauls {himself} up to a roar from the aisle.',
    '{W} snatches the belt from the referee before the bell has stopped ringing.',
    'A new champion stands under the centre light while {L} rolls quietly out to the floor.',
    '{W} lifts the strap over {his} head as the front row hammers the apron.',
    'The title moves on again — {W} claims the belt and walks slowly round all four sides.',
    '{W} takes the belt into {his} corner, breathing hard, while the crowd shouts {his} name.'
  ],
  kept: [
    '{W} keeps hold of the belt, wiping {his} brow while {L} sits against the bottom rope.',
    'The champion hangs on for another night, tucking the strap neatly over one shoulder.',
    '{W} takes the belt back from the referee with a nod to the front row.',
    'The title stays put — {W} raises one arm and leaves {L} staring at the ceiling.',
    '{W} keeps the belt in {his} bag for the next town, none too hurried on the walk out.',
    'Another night on the Board for {W}, who steps through the ropes with the strap secure.'
  ]
};

const PAY_LINES = [
  'The first envelope has a neat crease down the middle and your name in pencil.',
  'There’s chalk dust on the flap of the envelope when the booker slides it across.',
  'Someone has written the total in tiny figures on the back corner.',
  'The envelope has been folded twice around the notes so nothing rattles.',
  'The booker counts out the last of the loose silver before passing it over.',
  'Your money waits on the corner of the table beside a tin of keys.',
  'A paperclip holds the receipt to the front of your envelope.',
  'The ink on the pay sheet is still damp when you pick your envelope up.',
  'Two crisp notes and a handful of worn ones sit inside the brown paper.',
  'The booker ticks your name off his ledger without looking up from the cash box.',
  'Your envelope smells faintly of peppermint from the booker’s coat pocket.',
  'The last light in the office flickers once as you fold the pay into your jacket.'
];

export function payProse(v) {
  const base = seatHash(v) + (v.last?.show || v.show) - 1;
  return pick(PAY_LINES, base);
}

// Public-only summary of a title match you weren't in: never leaks unseen dirty tricks or unspotted dives.
export function titlePage(v, r, kind) {
  const showNum = v.last.show;
  const base = seatHash(v) + showNum - 1;
  const wName = name(v, r.winner);
  const lName = name(v, r.loser);
  const wPr = pronoun(v, r.winner, true);
  const lPr = pronoun(v, r.loser, true);
  const m1 = titleMove(r.moves[0], 'a heavy suplex');
  const m2 = titleMove(r.moves[1], 'a forearm');
  const fillWL = s => s
    .replace(/\{W\}/g, wName).replace(/\{L\}/g, lName)
    .replace(/\{his\}/g, wPr.his).replace(/\{him\}/g, lPr.him).replace(/\{himself\}/g, wPr.himself);

  if (kind === 'title') {
    const open = showNum === 6 ? TITLE_OPEN[11] : pick(TITLE_OPEN.slice(0, 11), base);
    const band = r.stars >= 4 ? 'high' : r.stars >= 2.5 ? 'mid' : 'low';
    const mid = pick(TITLE_MID[band], base).replace(/\{M1\}/g, m1).replace(/\{M2\}/g, m2);
    const pubEv = [];
    const seenDirty = r.events.find(x => x.k === 'dirty' && x.seen);
    if (seenDirty) {
      const bPr = pronoun(v, seenDirty.by, true);
      pubEv.push(pick(TITLE_DIRTY, base).replace(/\{B\}/g, name(v, seenDirty.by)).replace(/\{his\}/g, bPr.his).replace(/\{him\}/g, bPr.him));
    }
    if (r.events.some(e => e.k === 'stiff' || e.k === 'stiffSettle')) pubEv.push(pick(TITLE_STIFF, base));
    if (r.how === 'shoot') pubEv.push(pick(TITLE_SHOOT, base).replace(/\{S\}/g, name(v, r.shooter)));
    if (r.how === 'lie' && r.gave) pubEv.push(pick(TITLE_LIE, base).replace(/\{L\}/g, lName));
    return { title: `For the belt · ${name(v, r.a)} v ${name(v, r.b)}`, lines: [open, mid, ...pubEv] };
  }

  if (r.how === 'chairDQ') {
    const sh = name(v, r.shooter);
    const ch = name(v, v.last.champAfter);
    const leads = [
      `${sh} swings a folding chair in plain sight of the referee, and the bell goes at once.`,
      `A steel chair comes into the ring in ${sh}’s hands, and the official throws the match out on the spot.`,
      `${sh} cracks a folding chair across ${wName}’s ribs right under the referee’s nose.`,
      `The referee catches ${sh} bringing a chair through the ropes and waves both arms for the bell.`,
      `Steel rings across the mat from ${sh}’s corner, drawing an instant disqualification.`,
      `${sh} reaches for a ringside chair in front of row one, and the bell kills the bout immediately.`
    ];
    const afters = [
      `${wName} ${vb(wName, 'wins', 'win')} by disqualification, while ${ch} keeps the belt (${r.stars} stars).`,
      `The decision goes to ${wName} on the foul, leaving the title round ${ch}’s waist (${r.stars} stars).`,
      `${wName} ${vb(wName, 'takes', 'take')} the fall on a disqualification, and ${ch} walks out still champion (${r.stars} stars).`,
      `The bell awards the bout to ${wName}, though the strap stays put with ${ch} (${r.stars} stars).`,
      `${ch} holds the belt on the disqualification even as ${wName} gets the nod (${r.stars} stars).`,
      `No title change tonight — ${wName} gets the disqualification while ${ch} keeps the strap (${r.stars} stars).`
    ];
    return { title: 'The finish', lead: pick(leads, base), after: pick(afters, base) };
  }
  const lead = fillWL(pick(TITLE_COVER_LEAD, base));
  const after = fillWL(pick(r.beltChanged ? TITLE_AFTER.changed : TITLE_AFTER.kept, base));
  return { title: 'The count', lead, after: `${after} (${r.stars} stars.)` };
}

export function lockerPlace(v) {
  const town = v.card?.town || v.last?.town;
  return town === 'halloway' ? 'dressing' : town === 'fork' ? 'stable' : 'locker';
}

export function hallPlace(v) {
  const town = v.card?.town || v.last?.town;
  return TOWNS[town]?.art || 'hall-gym';
}
