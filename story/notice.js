// Things that you can see for yourself. The narrator never lies, and never explains.
import { WHO, fill } from './people.js';

const AIM = {
  outlaw: ['{X} has been scratching a line on the inside of {his} locker for every match that {he} was told to lose. There is no more room on the door.', '{X} looks at who is printed to win, and then for a long time at the drawing pin.', '{X} is practising getting up. {He} lies down on the bench, counts to two, and goes. {He} has done it nine times.'],
  lastrun: ['{X} has ironed {his} ring gear. Nobody irons it. {He} is folding it as if it were going away.', '{X} has asked Dutch to take a photograph tonight. "Just in case it is a good one," {he} said.', '{X} is sitting in the front row, an hour before the doors, looking at the ring. {He} has brought a flask.'],
  draw: ['{X} has moved {his} own name up the poster, with a pencil.', '{X} is in the doorway, listening to how loudly they clap for other people.', '{X} is outside in the cold, asking the queue who they have come to see.'],
  receipt: ['When {P} came in, {X} got up and stood somewhere else.', '{X} knows what day it was in October. {He} told Dutch, without being asked, and {he} was looking at {P}.', '{X} asked Dutch how loud it usually is for {P}. {He} did not like the answer.'],
  shepherd: ['{X} has put half of {his} sandwich in {P}\'s bag, and gone away before anybody could thank {him}.', '{X} is carrying {P}\'s case. {He} has told {P} that it was in the way.', '{X} has told three different people to go easy on {P} tonight. {He} asked them not to mention it.']
};
const SORE = {
  neck: ['{X} turns {his} whole body round to look at you.', '{X} is drinking {his} tea through a straw, so as not to tip {his} head back.', 'Somebody shouts for {X} from behind. {He} answers without looking round, and shuts {his} eyes.'],
  shoulder: ['{X} is doing {his} coat up with one hand.', '{X} asks Dutch to get {his} bag down from the rack. It is not a high rack.', '{X} waves at somebody, and gets as far as {his} chin.'],
  back: ['{X} gets {his} boots off by standing on the backs of them.', '{X} has dropped a dollar. {He} looks at it for some time, and leaves it there.', '{X} is lying on the floor of the corridor with {his} feet on a chair. {He} says that {he} likes it there.'],
  hands: ['{X} gives {his} jar to Dutch to open.', '{X} is eating soup with the spoon in {his} fist, like a baby.', '{X} signs a boy\'s programme. It takes a while, and the boy asks {him} what it says.'],
  knee: ['{X} comes down the stairs one at a time, and holds on to the wall.', '{X} sits on the end of the row, with one leg out in the aisle. Everybody has to step over it.', '{X} has got a bag of frozen peas down one leg of {his} trousers.']
};

/* three nights and three ways to say it, so nobody does the same thing twice */
const nth = (list, s) => list[(Object.keys(WHO).indexOf(s.who) + s.day) % list.length];

/* the engine says what there is to see, and this says how it looks */
export function sight(s) {
  const t = s.k === 'aim' ? nth(AIM[s.aim], s) : nth(SORE[s.part], s);
  return fill(t.replace(/(.)\{P\}'s/g, s.pick === 'you' ? '$1your' : '$1{P}\'s'), { X: s.who, P: s.pick });
}
export { WHO };
