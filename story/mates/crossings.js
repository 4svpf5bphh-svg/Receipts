// Per-crossing match pages for six shows — distinct prose for actor and target, at the moment it happens.
import { WHO } from '../people.js';
import { HIT } from '../ring.js';
import { THEY_BROKE, YOU_BROKE } from '../work-breaks.js';
import { cap, name, pronoun, REF, seatHash } from './words.js';

export function fillX(template, v, opp, extra = {}) {
  const pr = pronoun(v, opp);
  const label = name(v, opp);
  let out = template
    .replace(/\{X\}/g, label)
    .replace(/\{He\}/g, pr.He).replace(/\{he\}/g, pr.he)
    .replace(/\{Him\}/g, pr.Him || pr.him).replace(/\{him\}/g, pr.him)
    .replace(/\{His\}/g, pr.His).replace(/\{his\}/g, pr.his);
  if (extra.P) out = out.replace(/\{P\}/g, extra.P);
  if (extra.F) out = out.replace(/\{F\}/g, extra.F);
  return out;
}

const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
const planKey = w => (w === 'easy' ? 'safe' : w === 'allout' ? 'house' : 'long');

const BREAK_TAIL = {
  you: [
    'The front row thinks it’s good work. {X} knows better, and won’t forget it by the bell.',
    'From the balcony it looks like a rough patch. Between the ropes, the handshake is over.',
    '{X} rubs {his} jaw and stops looking for the next spot you’d talked through.',
    'Nobody in the seats heard what you agreed behind the curtain, only the thud on the boards.',
    'You’ve traded half a star for an edge, and {X} has marked the price down.',
    'The easy rhythm goes out of the match at once. Everything after this is earned the hard way.'
  ],
  them: [
    'So much for the handshake behind the curtain. You blink the lights clear and square up.',
    'The crowd cheers the noise of it while you try to get your breath back against the ropes.',
    'You catch {X}’s eye across the ring. {He} doesn’t look remotely sorry.',
    'Whatever you agreed before the bell is dead on the canvas. You’re on your own from here.',
    'Half the locker room could have told you not to trust {him}, and now your ribs agree.',
    'You taste salt and steady your boots. From this corner on, nothing’s free.'
  ]
};

const STIFF_YOU = [
  'You stop pulling the forearm and lay it squarely across {X}’s chest. The slap carries to the bar, and {he} blinks once to be sure you meant it.',
  'You drive a real elbow into {X}’s collar on the lock-up. {He} staggers back into the ropes, eyes wide and narrow all at once.',
  'You drop {X} heavy on the bare wood near the corner instead of guiding {him} flat. {He} gets up slowly and doesn’t look at the crowd.',
  'You bury a stiff knee into {X}’s side as you come off the ropes. The front row flinches at the sound of it.',
  'You catch {X} clean across the jaw where the padding isn’t. {He} spits once into the corner and checks {his} lip.',
  'You lean all your weight into the forearm instead of the theatrical slap. {X} steps back, breathing hard through {his} nose.'
];
const STIFF_THEM = [
  '{X} stops pulling {his} shots and lays a real forearm across your mouth. Your teeth rattle, and the hall thinks you’re selling it well.',
  'A heavy knee lands squarely in your ribs on the break. There was nothing accidental in the angle of it.',
  '{X} dumps you hard on the thin boards by the apron. Your wind goes out in a rush while {he} poses for row two.',
  'That elbow caught the bridge of your nose for real. Your eyes water under the lamps while {X} watches to see what you’ll do.',
  '{X} clubs you across the back of the neck in the corner. The front row gasps; you don’t have to act a second of it.',
  'A stiff boot catches your collarbone on the turn. {X} gives a tight little nod that says {he} meant every ounce.'
];
const SETTLE_YOU = [
  'You give {him} one back, and you mean it. {X} nods once across the canvas.',
  'You hit {X} once, properly, right where {he} left a mark last time. The boys at the curtain look at the ceiling.',
  'You lay a hard forearm squarely on {X}’s chin and hold {his} gaze. The old debt is paid in full.',
  'You drop {X} squarely onto the boards with nothing spared. {He} rolls to one knee and lets it go — you’re square now.',
  'You take your receipt out of {X}’s ribs in the far corner. Nobody in the seats knows the history, only the sound.',
  'One real shot across the shoulder, clean and overdue. {X} takes a breath and nods: the ledger is clear.'
];
const SETTLE_THEM = [
  '{X} hits you for real and doesn’t say sorry. That was a receipt.',
  'That one wasn’t part of the show. {X} leans in for a second to be sure you remember which night it’s for.',
  '{X} catches you square in the ribs with a heavy knee. “We’re even,” {he} mutters against the ropes.',
  'A real forearm rocks your head back in the corner. {X} had a receipt with your name on it, and {he}’s just collected.',
  '{X} slams you onto the bare seam of the mat without a hand behind your head. The old score is settled.',
  'Your ears ring from a hard chop that had last week’s date on it. {X} steps back, satisfied.'
];
const DIRTY_YOU_SEEN = [
  'You reach for the eyes on the blind side, only {R} isn’t blind tonight. {RHe} grabs your wrist in front of row one and shouts a warning the whole hall hears.',
  'You dig a thumb into {X}’s collar while {he}’s tangled in the ropes. {R} steps straight between you and shakes a finger under your nose.',
  'You slip a handful of tights on the roll-up, and {R} catches the fabric bunched in your fist. {RHe} waves it off and gives you a long look.',
  'You rake {X}’s face coming out of the corner. {R} is right beside you, barking at you to keep it clean while the office watches from the curtain.',
  'You lean a forearm across {X}’s throat past the count of four. {R} pries you off by the shoulder and marks it down against you.',
  'You yank {X} down by the hair when the bell’s side turns. {R} spots it at once and reads you the riot act in mid-ring.'
];
const DIRTY_YOU_UNSEEN = [
  'With {R} checking the far turnbuckle, you catch {X} low with a knee nobody in the striped shirt sees. {X} folds over gasping.',
  'You thumb {X} across the eye while {R}’s back is turned to clear a stray coat. By the time {Rhe} spins round, your hands are wide and innocent.',
  'You jam a boot across {X}’s throat on the bottom rope and step back on three. {R} misses the lot, and the advantage is yours.',
  'You get a fistful of tights out of {R}’s line of sight and whip {X} hard into the exposed corner bolt.',
  'While {R} argues with a loud man in row one, you rake {X}’s face and drop an elbow before {he} can blink.',
  'You hook the middle rope for leverage behind {R}’s shoulder. {X} protests to deaf ears while you take over.'
];
const DIRTY_THEM_SEEN = [
  '{X} goes straight for your eyes in the corner, but {R} is standing two feet away. {RHe} catches {his} wrist and warns {him} in front of the whole room.',
  '{X} slips a low forearm in while tying you on the ropes. {R} spots it immediately and forces {him} back to the far post.',
  '{X} grabs a handful of your tights on the turn, and {R} slaps {his} hand away with a glare that carries to the curtain.',
  '{X} leans a knee on your throat past four. {R} hauls {him} off by the belt and points a stern finger.',
  '{X} tries to drag you into the bare turnbuckle. {R} catches the move, steps in hard, and makes {him} break clean.',
  '{X} rakes across your face right under {R}’s nose. The referee waves it down and gives {him} a dressing-down the front row cheers.'
];
const DIRTY_THEM_UNSEEN = [
  'While {R} is busy fixing a loose rope pad, {X} catches you low with a forearm nobody in authority sees. Your breath leaves you in a rush.',
  '{X} thumbs you across the eye on the blind side of the lock-up. By the time {R} looks back, {X} is waving politely to the gallery.',
  'A sneaky boot finds your throat while {R} tells row one to sit down. You cough against the apron while {X} takes the centre.',
  '{X} gets a hidden fistful of tights and sends you shoulder-first into the iron post. {R} didn’t see a thing.',
  'With {R} checking the timekeeper’s bell, {X} rakes your face and drops you flat before your sight clears.',
  '{X} wedges a thumb under your chin behind {R}’s shoulder. You try to point it out, and {R} only shrugs.'
];
const HIT_BACK_YOU = [
  'You’ve had enough of taking it. You plant your boots and fire a real right hand straight into {X}’s mouth, and the pretence drops out of the ring.',
  'You don’t wait for court. You meet {X} in the middle with stiff forearms that leave both of you gasping and trading for real.',
  'You square your shoulders and hit {X} back twice as hard. The front row goes quiet as it stops looking like theatre.',
  'No receipt tucked away for later — you club {X} across the ear on the spot and dare {him} to come forward again.',
  'You catch {X} coming in and lay into {him} for real. Both of you feel it in the ribs, and the referee steps back a yard.',
  'You answer in kind, knuckles first. {X} staggers off the ropes, blinking, realising you aren’t going to swallow it.'
];
const HIT_BACK_THEM = [
  '{X} doesn’t swallow it. {He} plants {his} feet and comes straight back at you with real forearms that rattle your teeth.',
  'You barely step back before {X} answers with a genuine elbow to the jaw. Both of you are breathing hard and swinging for keeps.',
  '{X} drops the act completely and hits you back hard enough to shake the apron. The boys at the curtain stop chatting.',
  'No waiting for wrestlers’ court from {X}. {He} storms back across the canvas and lays two real shots across your chest.',
  '{X} catches your wrist, pulls you in, and gives you a real receipt on the spot. The room feels suddenly smaller.',
  '{X} meets you head-on with stiff knuckles. Neither of you is selling anything now — it hurts on its own.'
];
const RESP_HIT_YOU = [
  'You come off the mat swinging for real, driving {X} straight into the turnbuckle with hard, open-hand slaps.',
  'You close the gap before {X} can reset and bury two heavy knees into {his} midsection.',
  'With the finish broken, you stop pulling anything and trade blunt forearms with {X} in the centre.',
  'You haul {X} up by the collar and rock {him} back with a stiff elbow that shakes the top rope.',
  'You throw all pretence over the rail and hammer {X} across the chest until {he} backs off.',
  'You meet {X}’s charge head-on with a real forearm that echoes off the back wall.'
];
const RESP_HIT_THEM = [
  '{X} climbs straight into your chest with stiff forearms now that the booking’s dead.',
  'Instead of stepping back, {X} fires two real elbows into your shoulder and forces you onto the ropes.',
  '{X} answers the broken finish with blunt knuckles, leaving both of you gasping in mid-ring.',
  '{X} grabs your hair, pulls you square, and lays a genuine forearm across your chin.',
  'The script is gone and {X} comes forward swinging heavy, driving you back towards the corner.',
  '{X} stops wrestling altogether and starts brawling, catching you square on the ear.'
];
const TOOK_YOU = [
  'You swallow it and stay in the match. You keep your hands open, let the room see you take it, and file {X}’s name away for court.',
  'You bite your tongue instead of swinging back. The locker room will hear about this before the chairs are stacked.',
  'You steady your feet and let {X} have the moment. Word travels fast behind the curtain, and you’ve got a clean receipt now.',
  'You keep your fists down and take the bruise. If {X} wants a case to answer tomorrow night, {he}’s just built one.',
  'You don’t give {X} the scrap {he}’s looking for. You nod once from the corner — everybody in the back will know who started it.',
  'You hold your temper and work through the sting. Some bills are better collected in front of the whole dressing room.'
];
const TOOK_THEM = [
  '{X} doesn’t swing back. {He} takes the shot, looks once at the curtain so the boys see it, and tucks your name away for court.',
  '{X} keeps {his} hands open and lets it stand. You can tell from the set of {his} jaw you’ll be hearing about this tomorrow.',
  '{X} swallows it cleanly and stays on script. It looks calm in the ring, which means it’ll cost you in the locker room.',
  '{X} rubs {his} jaw and gives you a long, quiet look. No brawl tonight — just a receipt with your name on it.',
  '{X} steps back without answering a single punch. The silence from {his} corner says wrestlers’ court is already booked.',
  '{X} takes it standing and nods once towards the dressing room. You got the edge tonight, and bought a bill for later.'
];
const RESP_TOOK_YOU = [
  'Even with the finish torn up, you refuse to brawl. You keep your hands clean and make sure the curtain sees every second.',
  'You hold back from throwing a real punch, saving the whole matter for wrestlers’ court.',
  'You let the room see who broke the booking and keep your own fists open.',
  'You stay composed on your heels; the locker room will settle this louder than a scrap ever could.',
  'You keep your cool while {X} fumes, making certain the dressing room remembers who stayed professional.',
  'You refuse to turn it ugly, tucking the whole affair cleanly into your pocket for court.'
];
const RESP_TOOK_THEM = [
  '{X} refuses to trade real punches after the kick-out, eyeing the curtain so nobody misses what you did.',
  '{X} keeps {his} hands open and lets the dressing room watch you break the finish alone.',
  'Instead of swinging, {X} gives the boys at the back a clear look — your name is going straight to court.',
  '{X} stays calm and leaves the ugly work to you; that will cost more in the locker room than a black eye.',
  '{X} steps back with open palms, making sure the whole hall sees who tore up the script.',
  '{X} holds {his} fire and marks the date down for wrestlers’ court.'
];

const KICK_YOU = [
  'You were booked to stay down tonight. Your shoulder clears the boards anyway, and {X} stares down at you as the count dies at two.',
  'The sheet said {X}’s night, not yours. You roll a shoulder off the mat on two and hear the timekeeper set the hammer back down.',
  'You weren’t meant to move after two. You twist clean out from under {X}, leaving {him} holding an empty boot and a broken finish.',
  'You throw {X} off at two with everything left in your legs. The referee blinks once, then steps back because the script is gone.',
  'Two — and you’re up. {X} looks from the referee to you, realising you’ve decided to fight for the finish after all.',
  'Your shoulder comes up hard before the third slap. The front row roars while the curtain goes dead still.'
];

const KICK_THEM = [
  'You were booked to win this. Nobody’s told {X}’s shoulder — {he} throws you off at two and isn’t acting a word of it.',
  'One, two — and {X} kicks out clean. That wasn’t the finish on the wall, and {he} isn’t looking remotely sorry.',
  'You hook the leg for three and suddenly there’s nobody under you. {X} is up on one knee, eyes hard, ready to take it for real.',
  '{X} bridges out right under your weight at two. The referee freezes a beat before stepping clear of what comes next.',
  'You had the booking in your pocket until {X} shoved your chest off at two. The whole front row feels the room turn cold.',
  'Two — and {X} rolls clear instead of taking the pin. The match you planned is over; now it’s a real fight.'
];

const CHAIR_SEEN = {
  you: [
    'You slide under the bottom rope, snatch a folding chair from the apron, and swing it straight into {X}’s ribs. {R} sees every inch of it and calls for the bell.',
    'You grab the steel chair from the timekeeper’s side and bring it down across {X}’s back. {R} waves both arms at once — disqualification.'
  ],
  them: [
    '{X} rolls out, snatches a folding chair by the steps, and cracks it squarely across your back. {R} sees the lot and rings the bell immediately.',
    'Steel hits your ribs before you can turn round. {X} drops the chair as {R} waves the match off on a disqualification.',
    '{X} brings a folding chair into the ring and lays it across your shoulder. {R} steps straight in and calls for the bell.',
    '{X} fetches a folding chair from the front row and swings it clean into your side. {R} grabs it away and calls for the bell.',
    'The flat of a steel chair catches your collarbone while {R} is looking straight at you. Disqualification on the spot.',
    '{X} hauls a chair under the ropes and swings it in plain view of {R}, ending the bout at once.'
  ]
};
const CHAIR_MISS = {
  you: [
    'You haul a folding chair in while {R}’s back is turned and catch {X} clean across the ribs. {R} turns round just in time to see {X} folded on the mat, and misses the steel sliding out.',
    'You crack the chair over {X}’s shoulder on the blind side and kick it under the bottom rope. {R} never saw a thing.'
  ],
  them: [
    '{X} drags a chair under the ropes while {R}’s looking the other way and lays it straight across your ribs. The steel disappears before {R} spins back.',
    'You hear the scrape of a folding chair a split second too late. It catches you across the back, and {R} misses every bit of it.',
    '{X} swings a chair into your shoulder behind {R}’s back and slides it out onto the floor. Your knees give out while {R} only counts.',
    '{X} clips you across the ribs with stolen steel while {R} clears the corner pad, then boots the chair out of sight.',
    'A folding chair slams into your spine on the blind side, and {X} kicks it clear before {R} turns round.',
    'Steel rings off your shoulder while {R} is talking to row one, leaving you flat with nobody in stripes the wiser.'
  ]
};
const LIE_YOU = [
  'You get on your back in the middle of the ring and look up at the lamps. There’s no other way to put it — you’re handing {X} the pin.',
  'You step into a soft forearm from {X}, go down flat without moving a boot, and wait for {him} to cover you.',
  'You drop your hands, slip neatly onto your shoulders, and leave the whole ring open for {X}. {He} takes half a second to believe it.',
  'You let {X}’s light collar-and-elbow carry you straight to the mat and lie quite still under the lights.',
  'You fold off a gentle push from {X} and settle your shoulders square against the canvas.',
  'You make a quiet show of stumbling back, lie down in mid-ring, and wait for {X} to take the fall.'
];
const LIE_THEM = [
  '{X} slips in the middle of the ring. It’s a very careful slip. {He} shuts {his} eyes and waits to be covered.',
  '{X} walks into your forearm and goes down like a sack of flour. “Go on,” {he} mutters, barely moving {his} mouth.',
  '{X} misses a wide swing on purpose and folds onto {his} back with both arms out. The pin is sitting there for you.',
  '{X} drops flat off a hold that wouldn’t have felled a chair and stays put under the lamps.',
  '{X} steps into your lightest tap, settles both shoulders onto the mat, and leaves the rest to you.',
  '{X} lets go of the lock-up, falls backwards in slow motion, and waits without moving a finger.'
];
const LIE_SPOTTED = [
  'By the curtain, the booker lowers his clipboard and doesn’t blink. He saw every inch of that dive.',
  'The booker stops writing halfway down the sheet and stares straight at the ring; nobody’s fooling him tonight.',
  'From the entranceway, the booker shakes his head once and folds the programme in half.',
  'The booker’s pencil snaps against the rail — he clocked the dive before either shoulder touched down.',
  'At the back of the aisle, the booker folds his arms and watches the whole stunt with a stone face.',
  'The office didn’t miss a beat; the booker marks a heavy cross against tonight’s result.'
];
const LIE_HIDDEN = [
  'Row three murmurs, unsure what just happened, while the booker is busy talking to the timekeeper.',
  'The booker has his head turned towards the cash box and misses how soft the fall looked.',
  'A couple of old hands by the rail squint at the ring, but the office wasn’t watching.',
  'Nobody behind the curtain was looking at the ring when the dive went down.',
  'The booker is halfway down the corridor sorting the pay envelopes and misses the whole thing.',
  'A shout from the bar turns the booker’s head at the exact second the shoulders hit the mat.'
];

export function crossingPage(v, r, step) {
  const opp = r.a === v.seat ? r.b : r.a;
  const e = step.event || {};
  const byMe = e.by === v.seat;
  const base = seatHash(v) + v.last.show - 1;
  const refName = REF[v.last.ref] || 'the referee';
  const refHe = WHO[v.last.ref]?.he || 'he';
  const fill = s => fillX(s, v, opp).replace(/\{R\}/g, refName).replace(/\{Rhe\}/g, refHe).replace(/\{RHe\}/g, cap(refHe));

  if (step.kind === 'crossing') {
    if (e.k === 'workBreak') {
      const pk = planKey(r.agreedWork);
      return { title: 'The plan breaks', lines: [fill(pick(byMe ? YOU_BROKE[pk] : THEY_BROKE[pk], base)), fill(pick(byMe ? BREAK_TAIL.you : BREAK_TAIL.them, base))] };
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
    const fightKick = [...HIT.fight.slice(5, 10), 'Nobody at ringside blinks as the two of you circle for keeps.'];
    return { title: 'The kick-out', lines: [fill(pick(byMe ? KICK_YOU : KICK_THEM, base)), fill(pick(fightKick, base))] };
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
