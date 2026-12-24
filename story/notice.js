import { N, aimName } from './start.js';

// Only the observation and earlier observations on this page can select a line.
const signs = {
  neck: [
    'turns round from the waist.',
    'puts a towel round the collar before the coat goes on.',
    'turns a chair round to look at you.',
    'holds the paper level with the eyes to read it.',
    'asks the boy to tell whoever is standing behind to come round the front.',
    'brings the mirror down off the wall to shave the back of the neck.'
  ],
  back: [
    'ties a boot with one foot on the bench.',
    'sleeps with a board under the mattress.',
    'gets out of the chair in three goes.',
    'sits with a folded programme tucked behind the belt.',
    'leaves a coin lying on the floor. It fell out of the pocket a minute ago.',
    'uses both hands on the washbasin to straighten up.'
  ],
  shoulder: [
    'puts a coat on with one arm.',
    'keeps an elbow against the ribs to do the top button.',
    'changes arms halfway through combing the hair.',
    'asks the boy to take a coat off the high peg.',
    'lets the door swing to. The hand only gets halfway up.',
    'has to get the bad arm into the sleeve first.'
  ],
  hands: [
    'asks the boy to open the lemonade.',
    'turns the tap with a towel wound round it.',
    'puts the key in the lock and turns it with both palms.',
    'holds the cup underneath where it is warm.',
    'has a glove on indoors. The fingers are sticking straight out.',
    'has cut the end off the toothpaste tube to get at it with a spoon.'
  ],
  knee: [
    'comes down the stairs sideways.',
    'has one leg stuck straight out under the bench.',
    'goes up the steps one foot at a time.',
    'chooses a seat at the end of the row and puts a leg in the aisle.',
    'sits on the high stool to save bending the knee.',
    'gets up with one hand on the table and the other on a kneecap.'
  ],
  short: [
    'counts the same notes twice.',
    'has been to the phone three times. Each walk back takes longer.',
    'puts a note back and asks how much the other one costs.',
    'sits on the floor looking through the lining of a coat.',
    'asks when the envelopes come round. The first bell is still two hours off.',
    'takes the change back out of the little dish by the till.'
  ],
  packed: [
    'has brought the good shoes in from the car.',
    'has both catches done up on the case. A clean cuff sticks out.',
    'keeps a toothbrush in a coat pocket. The straps are buckled tight on the case.',
    'has a shirt folded into the case with the cardboard still inside the collar.',
    'has put the good jacket away. There is a clean rectangle on the bench.',
    'has the little luggage label tied on. The case stands upright by the leg of the bench.'
  ],
  aim: [
    'has a slip of paper.',
    'has left a corner of the letter showing.',
    'has the envelope upside down. You can read it from here.',
    'drops the slip. You hand it back.',
    'has left a note on the bench.',
    'holds the slip up to the window. The writing comes through.'
  ]
};
const kind = (e) => e.part || (e.packed ? 'packed' : e.short ? 'short' : 'aim');
export function sight(e, log = []) {
  const k = kind(e),
    lines = signs[k];
  const prior = log.filter((x) => x.k === 'sight' && x.day < e.day && kind(x) === k).length;
  return N(e.who) + ' ' + lines[prior % lines.length] + (e.aim ? ' ' + aimName(e) + '.' : '');
}
