// NPC voices (importing bench from story/voices.js), microphone reactions, and computer mate envelope lines.
import { bench } from '../voices.js';
import { ANSWER, HELLO, QUIET } from './bench-lines.js';
import { claim, name, proseIndex, tourOffset } from './words.js';

const EXTRA_YES = {
  vic: [
    'Vic taps his breast pocket. “I’ll keep my end up, don’t you worry.”',
    '“You’ve caught me on a generous evening,” says Vic. “Count it settled.”',
    'Vic nods slowly, as if remembering a better hall. “All right, then. Leave it with me.”',
    '“We’re both professionals here,” says Vic. “Consider the matter closed.”',
    'Vic straightens his cufflinks and smiles. “A handshake’s still worth something in this building.”'
  ],
  silk: [
    'Silk checks his cuff in the mirror. “You’ve talked me into it, though I can’t think how.”',
    '“Consider it arranged,” says Silk. “Try not to crease the jacket when you thank me.”',
    'Silk clicks his tongue and smiles. “If it keeps the evening tidy, I’m your man.”',
    '“Just this once,” says Silk. “Don’t go telling the whole corridor I’m softening.”',
    'Silk lifts his chin a fraction. “Very well. Somebody in here ought to show some polish.”'
  ],
  ox: [
    'Ox sets his mug down on the radiator. “Say no more. I’ll see it’s done.”',
    '“Fair enough,” says Ox, and goes back to lacing his left boot.',
    'Ox gives one heavy nod that shifts the bench. “You’ve got my word on it.”',
    '“I don’t mind doing that,” says Ox. “Long as nobody makes a song of it.”',
    'Ox folds his big hands once. “All right. We’ll do it your way tonight.”'
  ],
  dutch: [
    'Dutch grins over the kettle. “Why not? It’ll give the front row something to chew on.”',
    '“You’ve got a deal,” says Dutch, and slides a digestive across the bench.',
    'Dutch winks at the mirror. “Count me in before I think better of it.”',
    '“Sounds harmless enough to me,” says Dutch. “I’ll hold up my end.”',
    'Dutch claps your shoulder once. “Right you are. Don’t make me look daft out there.”',
    '“I’ve agreed to dafter things in worse halls,” says Dutch. “Leave it to me.”'
  ],
  presidente: [
    'El Presidente adjusts his mask with solemn pride. “The republic stands behind this arrangement.”',
    '“An alliance of historic weight,” says El Presidente. “I accept on behalf of the hall.”',
    'El Presidente bows two inches. “You have secured the finest signature on the card.”',
    '“History will applaud your timing,” says El Presidente. “My word is law.”'
  ],
  birdie: [
    'Birdie underlines something in her notebook. “Fine. Don’t make me chase you for it.”',
    '“I’ll hold to that,” says Birdie. “See that you remember your half.”',
    'Birdie caps her pen with a sharp click. “Sorted. Now let me tape my ankles.”',
    '“You’ve picked a sensible hour to ask,” says Birdie. “All right.”',
    'Birdie gives one brisk nod. “Put it down as agreed and don’t waste my breath.”'
  ]
};

const EXTRA_NO = {
  vic: [
    'Vic shakes his head gently. “Not tonight, my friend. My knees are keeping their own counsel.”',
    '“I’d love to oblige,” says Vic, “only I’ve got my own supper to think of.”',
    'Vic folds the corner of his cape twice. “Ask me in a quieter town.”'
  ],
  silk: [
    'Silk smooths his collar. “I’m afraid my calendar is entirely booked with myself.”',
    '“Charming proposal,” says Silk. “Still no, of course.”',
    'Silk glances at his watch. “That’s a lovely thought for somebody with less to lose.”'
  ],
  ox: [
    'Ox pulls his laces tight. “No. I’ve got enough on my plate as it is.”',
    '“Won’t suit me tonight,” says Ox, without raising his eyes.',
    'Ox shakes his head slowly. “You’ll have to manage without me on that one.”'
  ],
  dutch: [
    'Dutch chuckles into his mug. “Nice try, pal, but I wasn’t born this morning.”',
    '“I’d hate to spoil a good evening by saying yes to that,” says Dutch.',
    'Dutch pours himself more tea. “Try the next bench down, they’re softer.”'
  ],
  presidente: [
    'El Presidente folds his arms. “The senate has considered your petition and declined it.”',
    '“A bold proposal,” says El Presidente. “Sadly, the constitution forbids it.”',
    'El Presidente lifts his chin. “Tonight belongs to destiny, not to side bargains.”'
  ],
  birdie: [
    'Birdie shuts her notebook flat. “Not a chance. Try somebody who doesn’t count.”',
    '“You can put that straight back in your pocket,” says Birdie.',
    'Birdie doesn’t even pause with the tape. “No, and don’t ask twice.”'
  ]
};

const MIC_OK = [
  'You barely get the second sentence out before the back row starts stamping.',
  'Half the seats lean forward when you drop the champion’s name, and the noise follows you back through the curtain.',
  'Somebody in the balcony whistles loud enough to rattle the rafters, and the rest of the hall picks it up.',
  'You hold the microphone out for two seconds and let the room finish the line for you.',
  'The front row is on its feet before you hand the cable back to the announcer.',
  'A cluster of coats by the exit turns back to listen, and the whole side of the hall answers you.',
  'Your voice carries cleanly off the far wall, and the roar that comes back makes the curtain flutter.',
  'Even the men by the bar set their glasses down to shout back at the ring.',
  'The announcer looks pleased for once as the hall catches fire on your last line.',
  'You leave them shouting your name while you step back into the corridor.',
  'Two rows near the aisle start a chant before you’ve even reached the bottom step.',
  'The whole room takes the bait at once, and the booker scribbles something on his clipboard.'
];

const MIC_FAIL = [
  'A chair scrapes near the back and somebody asks loudly when the raffle is drawn.',
  'Your last line lands in a patch of polite coughing from the middle rows.',
  'Two people clap out of habit, then stop when nobody joins them.',
  'The microphone crackles right over the punchline and a man by the aisle laughs at the wrong bit.',
  'Half the hall stays turned towards the tea hatch until you hand the stick back.',
  'You wait a beat for a rise that never arrives, and the walk back feels ten yards longer.',
  'A child asks his father who you’re talking about, loud enough for row three to hear.',
  'The noise dies before you reach the ropes, leaving only the hum of the strip lights.',
  'Somebody drops a tin mug near the door and gets a bigger reaction than your speech.',
  'A handful of voices mutter back, then the chatter picks up where it left off.',
  'The announcer clears his throat to hurry you along while the front row checks its programmes.',
  'Nothing catches tonight; even the heckler by the rail looks bored.'
];

// Four locker-room voices for computer mates — picked by seat identity, never by hidden sort.
const MATE_VOICES = [
  [
    'Folded neat, no name on the outside. “Read it before the bell.”',
    '“Think it over. I’m by the tea urn if you want a word.”',
    '“Left this by your bag. Give me a straight answer when you’ve had a look.”',
    '“No fuss, just say what suits you.”',
    '“Wrote it down so nobody in the corridor hears it.”',
    '“Have a look before the second bell. Saves us shouting over the crowd.”',
    '“Tucked this under your towel. Send it back either way.”',
    '“Short note. You’ll see what I’m after straight away.”',
    '“Kept it plain so there’s no muddle later.”',
    '“Leave your answer before we go out. That’s all I need.”',
    '“Nothing complicated in here, just tonight’s business.”',
    '“Read it once and fold it back up. We’ll settle it before the curtain.”'
  ],
  [
    'Slipped under your boot while you were taping up. “Straight answer, either way.”',
    '“Don’t leave it lying on the bench. Just say yes or no.”',
    '“You’ve got five minutes before the card settles. Have a look.”',
    '“I’d rather ask you plain than guess once we’re out there.”',
    '“Put it on paper so neither of us forgets what was said.”',
    '“Have a read. If it doesn’t suit you, say so and no hard feelings.”',
    '“Wrote this on the back of a programme. Tell me where we stand.”',
    '“I’m not chasing you round the hall for this. Tick an answer and pass it back.”',
    '“Look it over while the room’s quiet.”',
    '“Saves us both a headache if we settle this before the bell.”',
    '“Nothing hidden in the small print. Yes or no before we go on.”',
    '“Read it quick. The timekeeper’s already checking his watch.”'
  ],
  [
    '“Found a quiet corner to write this down. Have a look when nobody’s leaning over you.”',
    '“No rush, only the bell’s in ten minutes. Let me know.”',
    '“Thought I’d try my luck in writing while the ink’s still wet.”',
    '“Don’t pull a face till you’ve read the bottom line.”',
    '“Everybody’s whispering tonight, so I may as well pass a note too.”',
    '“Left this by your flask. Tell me if you fancy it.”',
    '“You can tear it up if you like, long as you send word back.”',
    '“Figured it was worth asking before the lights go down.”',
    '“Keep your eyes on your own bench while you read that.”',
    '“Half the locker room’s making plans tonight. Here’s mine.”',
    '“Give it a second’s thought before you say no.”',
    '“Just a small proposition for tonight’s show. Let me know.”'
  ],
  [
    'Tucked into your towel with a crease down the middle. “Keep this to yourself.”',
    '“You’ll know what it’s worth to you. Send it back when you’re ready.”',
    '“Better on paper than spoken aloud by the pegs.”',
    '“Look at it once, then put it away.”',
    '“If the answer’s no, we never spoke of it.”',
    '“No need to come looking for me. Just send your word back.”',
    '“The walls in this hall are thin. Read this instead.”',
    '“You can take it or leave it before the second visit.”',
    '“Set it down clearly so there’s no misunderstanding.”',
    '“I’ll wait for your reply before I lace my boots.”',
    '“One line, one answer. Keep it between the two of us.”',
    '“Read it before the doors open, and let me know.”'
  ]
];

const LEADS = ['One thing', 'Come here a minute', 'This is what I heard', 'There’s a word on that',
  'I’ve got something for you', 'You might want to hear this'];

const ACTION_OFFSET = { hang: 0, work: 1, stay: 2, lie: 3, shot: 4, borrow: 5, repay: 6, learn: 7 };

function pickLine(list, index) {
  return list[((index % list.length) + list.length) % list.length];
}

export function instantWords(v, slot, action, answer) {
  const base = proseIndex(v, v.show);
  if (action.do === 'mic') {
    const pool = answer.ok ? MIC_OK : MIC_FAIL;
    return pickLine(pool, base);
  }
  const id = action.who;
  const voice = bench[id];
  const off = ACTION_OFFSET[action.k] || 0;
  if (action.k === 'hang') {
    if (answer.fact) {
      const lead = voice ? pickLine([...voice.lead, ...LEADS], base) : 'Listen';
      return `${name(v, id)} leans in. “${lead}: ${claim(v, answer.fact)}.”`;
    }
    return voice ? pickLine([...voice.quiet, ...QUIET[id]], base) : `${name(v, id)} has heard nothing you can use.`;
  }
  if (!voice) return `${name(v, id)} says ${answer.ok ? 'yes' : 'no'}.`;
  const no = voice.no.map(line => line.replace('Ask me tomorrow.', 'I can’t help you.'));
  const pool = answer.ok ? [...voice.yes, ...(EXTRA_YES[id] || [])] : [...no, ...(EXTRA_NO[id] || [])];
  // Spread across show, slot, and action kind so repeated visits to the same NPC never collide in a 6-show tour.
  if (!tourOffset(v)) return pickLine(pool, (v.show - 1) + slot * 3 + off);
  return pickLine(ANSWER[id][answer.ok ? 0 : 1], (v.show - 1) + slot * 3 + off);
}

export function npcNoticeLine(v, n) {
  const voice = bench[n.who];
  const label = name(v, n.who);
  if (!voice) return `${label} nods as you pass in the corridor.`;
  const base = proseIndex(v, v.show);
  const line = pickLine([...voice.hello.slice(0, 6), ...HELLO[n.who]], base);
  return line.includes(label) ? line : `${label} — ${line}`;
}

export function mateEnvelopeVoice(v, e) {
  const idx = Math.max(0, v.humans.indexOf(e.from));
  const pool = MATE_VOICES[idx % MATE_VOICES.length];
  return pickLine(pool, proseIndex(v, v.show));
}
