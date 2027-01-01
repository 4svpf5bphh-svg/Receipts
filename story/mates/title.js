import { tourLength } from '../../mates/table.js';
// Title match playback when it isn't yours (public facts only), pay-envelope prose, and room art helpers.
import { MOVE } from '../moves.js';
import { matchMoveLines } from './moves.js';
import { BELL_EXTRA } from './ring-lines.js';
import { name, pronoun, proseIndex, TOWNS, vb } from './words.js';

const pick = (list, n) => list[((n % list.length) + list.length) % list.length];

// The result records two moves, without naming who did which.
const MOVE_PHRASE = {
  german: 'a German suplex',
  rail: 'a collision with the rail',
  ear: 'a call to the crowd',
  boots: 'two boots to the chest',
  outside: 'a roll to the floor',
  beg: 'a plea from the knees',
  trade: 'an exchange of punches',
  punches: 'ten punches in the corner'
};

function titleMove(key, fallback) {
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
  'The referee carries the belt past the first row on his way to the bell.'
];

const TITLE_MID = {
  high: [
    'They go flat out from the third minute, trading {M1} and {M2} until the balcony is stamping in time.',
    'Neither of them gives an inch; {M1} sets up {M2} and brings half the hall onto its feet.',
    'First {M1}, then {M2}. Both wrestlers have to stop for breath. The crowd doesn’t.',
    'You can hear the boards shaking from behind the curtain as {M1} and {M2} lift the roof.',
    'Every corner of the room is loud by the halfway mark, roaring through {M1} and {M2}.',
    'The boards shake through {M1} and {M2}. A chair tips over in the noise.',
    'There’s hardly a gap between {M1} and {M2}. The referee has to run to find room.',
    'The balcony keeps its feet through {M1} and {M2}. The chairs up there complain louder than the floor.',
    'The first two rows see {M1} and {M2} at eye level. By the second they’ve moved their drinks.',
    'They get through {M1} and {M2} at a run. A man with a tray waits for the floor to stop moving.',
    'The hall stays loud all the way from {M1} to {M2}, and louder still when both get up.',
    'You can see daylight under boots through {M1} and {M2}. It brings the back of the room forward.',
  ],
  mid: [
    'They work a tidy middle stretch around {M1} and {M2}, keeping the seats warm all the way round.',
    'Solid, seasoned work from both corners: {M1}, then {M2}, and the front row leaning in.',
    'Neither hurries the pace; {M1} gives way to {M2} as the hall builds towards the finish.',
    'They trade {M1} and {M2} with steady timing, saving their breath for the last two minutes.',
    'It’s honest main-event wrestling: clear holds, {M1}, and {M2} right in front of row one.',
    'The middle runs smooth and loud enough, built around {M1} and {M2}.',
    'There’s a gap between {M1} and {M2} for the back row to see who’s standing.',
    'From {M1} to {M2}, it’s steady work. The timekeeper leaves his watch on the table.',
    'The crowd gives {M1} a hand, then has room for another at {M2}.',
    'They make {M1} look simple. By {M2} you can see how much practice went into it.',
    'The referee has just found a good place to stand when {M1} gives way to {M2}.',
    'The spectators by the ropes follow {M1} and {M2} with their cups halfway to their mouths.',
  ],
  low: [
    'The middle drags a little, even with {M1} and {M2}, and a few seats near the door start whispering.',
    'Neither corner seems keen to spend much tonight; {M1} and {M2} land to polite, scattered claps.',
    'They keep it cautious through {M1} and {M2}, saving their legs while the crowd waits for a spark.',
    'A quiet stretch around {M1} and {M2} leaves the room cool until the finish looms.',
    'They trade {M1} and {M2} at half speed while the timekeeper checks his watch.',
    'Not much fire in the middle: just {M1}, {M2}, and two wrestlers watching the clock.',
    'There’s a little clapping for {M1}. There’s less for {M2}.',
    'Even {M1} and {M2} can’t get the two men by the fire door to finish their conversation.',
    'The timekeeper sees all of {M1} and {M2} and still has time to turn a page.',
    'They take their time between {M1} and {M2}. A woman opens a packet of biscuits.',
    'The hall is quiet enough to hear a boot catch on the canvas between {M1} and {M2}.',
    'They give the crowd {M1} and {M2}. The crowd gives them a slow clap and a cough.',
  ]
};

const TITLE_DIRTY = [
  'The referee catches {B} trying something dirty and makes them break.',
  '{B} gets caught reaching for the eyes in mid-ring and takes a loud warning.',
  'The referee steps hard between them when {B} tries a cheap trick by the ropes.',
  'A foul from {B} gets spotted straight away, drawing a roar from row one.',
  '{B} pushes {his} luck with a dirty hold and gets barked back to the corner.',
  'The official catches {B}’s hand on the tights and reads {him} the riot act.',
  'The referee points at {B}’s hand. Whatever it was meant to be, he saw it.',
  '{B} tries to take a little more than the rules allow. The referee takes a good look.',
  'The referee steps in sharply and the first row points at {B} with him.',
  '{B} takes a warning at close quarters. The official holds up one finger to make it plain.',
  'Hands come away from the ropes as the referee calls {B} back.',
  'The referee takes {B} aside for a word. The people nearest have already guessed what it is.',
];

const TITLE_STIFF = [
  'Halfway through, the shots stop sounding polite and the boys at the curtain go quiet.',
  'By the middle stretch, both corners are laying it in hard enough to hear from the dressing room.',
  'The slaps turn heavy and real in the far corner, and nobody backstage keeps chatting.',
  'Somewhere past the ten-minute mark, the punches stop being pulled.',
  'A couple of genuinely stiff forearms make the front row sit back in its seats.',
  'You can tell from the thud on the boards that neither wrestler is sparing the other tonight.',
  'The first shot that really lands can be heard above the heating.',
  'The referee moves closer when the sound of the blows changes.',
  'The people nearest the ring stop offering instructions once the heavy ones start.',
  'One of the blows makes the timekeeper take his hands off the table.',
  'The next exchange makes a sound the boards can’t take credit for.',
  'There’s a hard crack under the lamps. Even the men at the curtain turn to see.',
];

const TITLE_SHOOT = [
  'When the cover comes, {S} kicks out against the booking and turns it into a real fight.',
  'The count stops dead at two as {S} shoves free and refuses the finish on the wall.',
  '{S} tears up the booking on two, and the last three minutes are fought for keeps.',
  'At two, {S} gets a shoulder up nobody in the office asked for, and the ring turns cold.',
  'The planned finish goes out the window when {S} kicks out hard and starts swinging for real.',
  '{S} won’t stay down for three, forcing a genuine scrap right under the lamps.',
  '{S} gets a shoulder up at two. There’s no hiding what that does to the booking.',
  'The shoulders come clear at two and {S} gets straight back up to fight.',
  'When {S} comes out of the cover, even the booker stops looking at the card.',
  '{S} won’t give the referee the third slap. What follows isn’t on the sheet.',
  'The referee shows two fingers. {S} is already back on a knee, ready for the real one.',
  'The booked fall stops a hand short of three. {S} has made a fight of it.',
];

const TITLE_LIE = [
  '{L} goes down far too easily, and the booker doesn’t miss a second of it.',
  'The fall looks strangely soft from the curtain, and the booker’s pencil stops dead.',
  '{L} folds without a struggle, leaving the office glaring from the entranceway.',
  'Even the back row notices how quickly {L} stayed flat, and the booker notes it down.',
  '{L} leaves both shoulders down with plenty left in the legs. The booker sees it.',
  'The office gets a clear view of {L} making the cover easy.',
  'The referee’s hand comes down over a very still {L}. The booker can see why.',
  '{L} stays where the shoulders land. At the curtain the booker folds his card in half.',
  'The booker leans in for the last count. He’ll have seen {L} take it quietly.',
  'The fall is plain enough from the curtain. {L} made room for it.',
  '{L} lets the pin happen, and the booker has an unobstructed view.',
  '{L} goes flat well before the referee gets down. The office notices.',
];

const TITLE_COVER_LEAD = [
  '{W} catches {L} clean in the centre and hooks the near leg.',
  '{W} drops {L} flat under the lamps and throws all {his} weight across {him}.',
  '{W} folds {L} up off the ropes and presses both shoulders to the boards.',
  '{W} plants {L} in mid-ring and drops across {him} as the referee dives down.',
  '{W} hits {his} finish cleanly and traps {L}’s leg while the room counts along.',
  '{W} drags {L} away from the bottom rope and leans hard into the cover.',
  '{W} gets across {L} at an angle, just far enough from the ropes.',
  '{W} brings {L} down inside the centre seam and holds {him} there.',
  '{W} traps an arm under {L} and has a leg before the referee is down.',
  '{W} presses {L} flat. The referee gets an eye level with the canvas.',
  '{W} gets both hands behind {L}’s knee and leans forward.',
  '{W} takes {L} off balance and follows {him} straight down into the cover.',
];

const TITLE_AFTER = {
  changed: [
    'The belt changes hands as {W} hauls {himself} up to a roar from the aisle.',
    '{W} snatches the belt from the referee before the bell has stopped ringing.',
    'A new champion stands under the centre light while {L} rolls quietly out to the floor.',
    '{W} lifts the strap over {his} head as the front row hammers the apron.',
    'The title moves on again. {W} claims the belt and walks slowly round all four sides.',
    '{W} takes the belt into {his} corner, breathing hard, while the crowd shouts {his} name.',
    '{W} has the belt. The referee waits while {L} clears the apron.',
    '{L} gives the official room to pass the belt to {W}.',
    '{W} becomes champion in the middle of the ring. The buckle is hanging open.',
    'The referee brings the belt to {W} with both hands. {L} is already on the steps.',
    '{W} comes up with the strap where the front row can see it. It has changed hands.',
    'The belt hangs from {W}’s hand on the way down the steps. The old champion doesn’t watch it go.',
  ],
  kept: [
    '{W} keeps hold of the belt, wiping {his} brow while {L} sits against the bottom rope.',
    'The champion tucks the strap neatly over one shoulder before leaving the ring.',
    '{W} takes the belt back from the referee with a nod to the front row.',
    'The title stays put. {W} raises one arm and leaves {L} staring at the ceiling.',
    '{W} folds the strap without looking down. {L} waits for the ropes to stop shaking.',
    '{W} passes the belt between the ropes first and follows it to the floor.',
    '{W} waits for the referee to find the buckle, then takes the belt back by the end.',
    '{L} sits up in time to see {W} get the belt back.',
    'The bell stops. The belt is back under {W}’s arm.',
    '{W} takes the belt from the referee exactly where {his} corner left it.',
    'The referee gives {W} the belt and a moment to get steady.',
    '{W} is still champion. The strap trails just clear of the canvas.',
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
  const base = proseIndex(v, v.last?.show || v.show);
  return pick(PAY_LINES, base);
}

// Public-only summary of a title match you weren't in: never leaks unseen dirty tricks or unspotted dives.
export function titlePage(v, r, kind) {
  const showNum = v.last.show;
  const base = proseIndex(v, showNum);
  const wName = name(v, r.winner);
  const lName = name(v, r.loser);
  const wPr = pronoun(v, r.winner, true);
  const lPr = pronoun(v, r.loser, true);
  const m1 = titleMove(r.moves[0], 'a heavy suplex');
  const m2 = titleMove(r.moves[1], 'a forearm');
  const fields = { W: wName, L: lName, his: wPr.his, him: lPr.him, himself: wPr.himself };
  const fill = (line, values = fields) => line.replace(/\{(\w+)\}/g, (m, key) => Object.hasOwn(values, key) ? values[key] : m);

  if (kind === 'title') {
    const open = pick(showNum === tourLength(v) ? BELL_EXTRA.cage : TITLE_OPEN, base);
    const band = r.stars >= 4 ? 'high' : r.stars >= 2.5 ? 'mid' : 'low';
    const mid = pick(TITLE_MID[band], base).replace(/\{M1\}/g, m1).replace(/\{M2\}/g, m2);
    const pubEv = [];
    const seenDirty = r.events.find(x => x.k === 'dirty' && x.seen);
    if (seenDirty) {
      const bPr = pronoun(v, seenDirty.by, true);
      pubEv.push(fill(pick(TITLE_DIRTY, base), { B: name(v, seenDirty.by), his: bPr.his, him: bPr.him }));
    }
    if (r.events.some(e => e.k === 'stiff' || e.k === 'stiffSettle')) pubEv.push(pick(TITLE_STIFF, base));
    if (r.how === 'shoot') pubEv.push(fill(pick(TITLE_SHOOT, base), { S: name(v, r.shooter) }));
    if (r.how === 'lie' && r.gave) pubEv.push(fill(pick(TITLE_LIE, base)));
    return { title: `For the belt · ${name(v, r.a)} v ${name(v, r.b)}`, lines: [open, mid, ...matchMoveLines(v, r, 'title'), ...pubEv] };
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
      `${sh} reaches for a ringside chair in front of row one, and the bell kills the bout immediately.`,
      `The official spots the chair in ${sh}’s hands and sends the timekeeper to the bell.`,
      `${sh} brings a chair across the apron. The referee sees enough of it to stop the bout.`,
      `${sh} gets one swing with the chair. The timekeeper has already lifted the hammer for the bell.`,
      `There’s steel in the ring and ${sh} is holding it. The referee calls the match off.`,
      `The referee takes a step towards ${sh} and points at the chair. The bell goes straightaway.`,
      `${sh} is still holding the chair when the referee waves both hands to stop it.`,
    ];
    const afters = [
      `${wName} ${vb(wName, 'wins', 'win')} by disqualification, while ${ch} keeps the belt (${r.stars} stars).`,
      `The decision goes to ${wName} on the foul, leaving the title round ${ch}’s waist (${r.stars} stars).`,
      `${wName} ${vb(wName, 'takes', 'take')} the fall on a disqualification, and ${ch} walks out still champion (${r.stars} stars).`,
      `The bell awards the bout to ${wName}, though the strap stays put with ${ch} (${r.stars} stars).`,
      `${ch} holds the belt on the disqualification even as ${wName} gets the nod (${r.stars} stars).`,
      `No title change tonight: ${wName} gets the disqualification while ${ch} keeps the strap (${r.stars} stars).`,
      `The fall goes to ${wName}. The belt stays with ${ch} on the foul (${r.stars} stars).`,
      `The announcer gives it to ${wName} on a disqualification and the title to its holder, ${ch} (${r.stars} stars).`,
      `The referee points out ${wName} as the winner, then returns the belt to ${ch} (${r.stars} stars).`,
      `The chair costs ${ch} the match. ${wName} is given the decision, and the strap stays put (${r.stars} stars).`,
      `${wName} has a win on the card. The ruling leaves ${ch} with the belt (${r.stars} stars).`,
      `The foul settles the match for ${wName}. ${ch} takes the belt back through the ropes (${r.stars} stars).`,
    ];
    return { title: 'The finish', lead: pick(leads, base), after: pick(afters, base) };
  }
  const lead = fill(pick(TITLE_COVER_LEAD, base));
  const after = fill(pick(r.beltChanged ? TITLE_AFTER.changed : TITLE_AFTER.kept, base));
  return { title: 'The count', lead, after: `${after} (${r.stars} stars)` };
}

export function lockerPlace(v) {
  const town = v.card?.town || v.last?.town;
  return town === 'halloway' ? 'dressing' : town === 'fork' ? 'stable' : 'locker';
}

export function hallPlace(v) {
  const town = v.card?.town || v.last?.town;
  return TOWNS[town]?.art || 'hall-gym';
}
