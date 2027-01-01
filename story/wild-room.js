// Words for section 2: the room at the end of the corridor.
import { missLine, N, statText } from './wild.js';

const PILLS_LINE = 'You know how this goes. You’ve got a card at home with the meetings on it.';
const LEMONADE_OUT = 'They give you a lemonade, and nobody says anything. You can smell everybody else’s.';

const ROOM_INTRO = {
  1: 'There’s a towel along the bottom of the last door, on the inside. Silk opens it before you knock. The mirror’s off the wall and on the bed. It’s cocaine. Somebody’s girlfriend has a camera. “Shut the door,” says Silk. “You’re letting the heating out.”',
  2: 'Dutch has filled the bath with ice and put the beer in it. The room’s full, and nobody’s slept since Tuesday. The mirror’s gone round twice. A man that nobody knows is taking pictures. “Nobody’s making you,” says Dutch. He’s holding the door quite wide.',
  3: 'A man who sells swimming pools has asked everybody back. He’s got two of them. There are people here who don’t know your name and want to stand next to you. It’s all laid out on the glass table by the towels. His wife’s got a camera with a flash.',
  4: 'There isn’t a party. The door’s open, and {X}’s sitting on the floor with his back against the bed. There’s plenty left, and nobody to share it with. The television’s on, with no picture. “I’m all right,” he says. His hands aren’t.'
};
const PLACES = { 1: 'party', 2: 'party', 3: 'motel', 4: 'motelroom' };

function roomChoice(S, w, c) {
  if (c.k === 'in') {
    const label = w.tour === 4 ? 'Sit down and join him' : 'Go in';
    const sub = [
      c.cost.body < 0 ? `Body down ${-c.cost.body}.` : '',
      `${c.cost.burn ? `Burnout down ${-c.cost.burn}` : 'Burnout stays the same'} tonight. It comes back over two mornings (+${c.owe[0]}, +${c.owe[1]}).`,
      c.missShow ? missLine(S, c.missShow) : ''
    ].filter(Boolean).join(' ');
    return [label, sub];
  }
  if (c.k === 'one') {
    return [c.drink ? 'A lemonade, and go' : 'One drink, and go', statText(c.cost).join('. ') + '.'];
  }
  if (c.k === 'sit') {
    return ['Sit with him till it’s light', statText(c.cost).join('. ') + '. {X} owes you one.'];
  }
  if (w.tour === 3) return ['Leave them to it', 'Nothing lost.'];
  if (w.tour === 4) return ['Shut the door', c.hospitalOdds ? `${Math.round(c.hospitalOdds * 100)}% that {X} misses {next}.` : 'Nothing lost.'];
  return ['Shut the door', `${N(w.who)} likes you a little less.`];
}
function roomOutcome(S, w) {
  const a = w.answer, out = w.out || {};
  if (w.tour === 1) {
    if (a === 'in') return 'For an hour you’re the best company in {town}, and so’s everybody else. Then it’s ten past five. You can hear the man next door shaving.';
    if (a === 'one') return out.drink ? LEMONADE_OUT : 'You have one, standing up. Nobody asks you to stay twice. It was warm in there.';
    return '“Suit yourself,” says Silk, through it. You lie there and listen to people having a nice time.';
  }
  if (w.tour === 2) {
    if (a === 'in') return (out.first ? 'It’s as good as they said.' : 'It’s as good as the last time, for not as long.') + ' In the morning you’ve got somebody else’s shirt on, and your heart’s going.';
    if (a === 'one') return out.drink ? 'Dutch gives you a lemonade. You drink it by the open door.' : 'Dutch hands you a wet bottle. You tell one story, and get out while they’re laughing.';
    return 'He shrugs. You hear the lock, and then everybody cheers at something.';
  }
  if (w.tour === 3) {
    if (a === 'in') return 'You stay till the lights in the water go off. Somebody drives you back. You don’t know who, and you don’t know how fast.';
    if (a === 'one') return out.drink ? 'You take the lemonade outside. The pool lights are still on.' : 'You have something with fruit in it. You walk back along the main road, with your boots in your hand.';
    return 'You can see the pool from your window. It’s blue all night.';
  }
  if (a === 'in') return 'You don’t talk much. By six you’re both watching the weather for somewhere else. You feel worse than when you came in, and it hasn’t worn off yet.';
  if (a === 'sit') return 'You put a blanket on him, and hide what’s left. He talks about his mum. At seven he asks you not to tell anybody. You don’t.';
  return out.hospital
    ? 'The girl who does the rooms finds him at nine. They keep him in for the night. The doctor asks who saw him last.'
    : 'He’s at breakfast. He doesn’t look at you. He eats four eggs.';
}
export const ROOM_PAGES = Object.fromEntries([1, 2, 3, 4].map(tour => ['room' + tour, {
  place: () => PLACES[tour],
  face: (S, w) => w.who || '',
  view: (S, w) => ({
    h: tour === 3 ? 'By the pool' : 'The room at the end of the corridor',
    lines: [ROOM_INTRO[tour], w.pillsLine ? PILLS_LINE : ''].filter(Boolean)
  }),
  choice: roomChoice,
  outcome: roomOutcome
}]));
