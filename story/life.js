// The microphone has its own file, and so does the motel. This is the rest of what happens between the shows.
import { N } from './start.js';
import { WHO, cap } from './people.js';
import { names, obj } from './plain.js';
import { fact } from './said.js';
import { T } from '../rules/table.js';

// line: what has happened. own: you pay for it. all: the company does.
export const troubles = {
  tyre: { noun: 'a new tyre', line: 'A tyre has gone, and the jack’s in the truck. The truck went past ten minutes ago.', own: 'Lift the car yourself', all: 'Ring for a man with a jack' },
  deer: { noun: 'a headlamp', line: 'A deer. It gets up, looks at the headlamp, and walks off. The headlamp’s in the road.', own: 'Pay for the lamp', all: 'Send the company the bill' },
  radio: { noun: 'a car radio', line: 'The wireless has caught fire. It was playing the only song that everybody knows.', own: 'Pay for a new one', all: 'Send the company the bill' },
  toll: { noun: 'the toll', line: 'The man at the toll bridge says the company hasn’t paid him since October. He has a list, with drawings of the cars.', own: 'Pay him yourself', all: 'Tell him to ask the company' },
  ditch: { noun: 'a tractor', line: 'You’re in a ditch. It isn’t a deep one. The man with the tractor has just put his light out.', own: 'Get out and push', all: 'Wake the man with the tractor' },
  window: { noun: 'a car window', line: 'The window has dropped inside the door, and it’s snowing on the map. Somebody could hold the glass up. It’s fifty miles.', own: 'Hold it up', all: 'Stop and have it mended' },
  heater: { noun: 'a heater', line: 'The heater has stopped. First you can see your breath, and then you can’t see the road.', own: 'Pay for a new fan', all: 'Send the company the bill' },
  fans: { noun: 'nine free seats', line: 'A family from the front row pulls up beside you at the lights. They saw you carried out an hour ago. You’re singing.', own: 'Wave at them', all: 'Give them free seats for next time' },
  bridge: { line: 'The bridge says eleven feet, and the truck says twelve. You could take the ring off the top, and carry it under.', own: 'Carry it', all: 'Go round by the coast' },
  chain: { line: 'The chain has come off the back of the truck. The ring’s all over the road behind you.', own: 'Go back and pick it up', all: 'Wait for the others' },
  petrol: { line: 'The truck’s dry. The petrol money was in the other coat, and the other coat’s in Halloway.', own: 'Fill it up yourself', all: 'Wait for the office to ring back' },
  sheep: { line: 'There are two hundred sheep in the road. “Say you lost to my lad,” says the farmer, “and I’ll shift them.” His lad’s about nine.', own: '“I lost to your lad.”', all: 'Wait for the sheep' }
};
const limb = { back: 'your back', knee: 'your knee', hands: 'your hands' };
export const ownCost = (own) => (own.cash ? '$' + own.cash + ' of your own' : own.over ? 'Down ' + own.over + ' Over. They’ll tell everybody' : 'One box off ' + limb[own.body]);
export const cannot = (own) => (own.cash ? 'You’re short' : own.over ? 'They don’t know who you are' : cap(limb[own.body]) + ' won’t do it');
export const allCost = (truck) =>
  truck ? 'The truck’s late. $' + T.delay + ' from the tin, and nobody can stop tonight' : '$' + T.road.bill + ' from the tin. They’ll all hear about it';
export function choseLine({ mate, own, truck, chose }) {
  const x = N(mate),
    { his } = WHO[mate];
  if (!chose) return truck ? x + ' gets back in. The truck will be late. That’s $' + T.delay + ' from the tin.' : x + ' puts it on the company. That’s $' + T.road.bill + ' from the tin.';
  return own.cash
    ? x + ' pays, out of ' + his + ' own pocket. ' + cap(WHO[mate].he) + ' doesn’t say anything about it.'
    : own.over
      ? x + ' does it. They’re still laughing at ' + WHO[mate].him + ' when you pull away.'
      : x + ' does it alone. ' + cap(WHO[mate].he) + ' gets back in without a word, and drives with one hand.';
}

export const ribPitch = [
  '“I’ve got an idea,” says Dutch. He puts the ring up every night, and it gives him time to think. “I only need a name.”',
  'Dutch has shut the door behind you. He never does that. “Who’s had it too easy?” he says.',
  'Dutch has had to turn round and face the wall, so that nobody can see him smiling. “I just need a name,” he tells it.'
];
const ribbed = {
  call: (v) => N(v) + ' got a wake-up call at four, and another at ten past to see if ' + WHO[v].he + (v === 'you' ? '’d' : ' had') + ' had it.',
  nails: (v) => cap(whose(v)) + ' boots were nailed to the floor.',
  letter: (v, e) => 'The letter from the National was a rib. ' + cap(whose(v)) + ' case was ' + (e.packed ? 'packed.' : 'open.')
};
const whose = (id) => (id === 'you' ? 'your' : N(id) + '’s');
export const ribText = (e) => ribbed[e.kind](e.victim, e) + ' ' + names(e.near) + ' were laughing.';
export const ribHead = (e) =>
  ({
    call: 'Motel guest rung twice before dawn',
    nails: 'Boots found nailed to floor',
    letter: 'National: we never wrote to ' + obj(e.victim)
  })[e.kind];
export const ribTruth = (e, by) =>
  ({ call: 'The wake-up calls', nails: 'The nails', letter: 'The letter from the National' })[e.kind] +
  (by ? ' for ' + obj(e.victim) + (e.kind === 'letter' ? ' was ' : ' were ') + (by === 'you' ? 'your' : N(by) + '’s') + ' idea.' : ' for ' + obj(e.victim) + (e.kind === 'letter' ? ' was' : ' were') + ' all Dutch’s own work.');
export const ribVictim = {
  call: 'The phone went at four. “Your four o’clock call,” said the desk. It went at ten past, to ask if you’d had it. You mended nothing.',
  nails: 'Your boots were nailed to the floor. You found out by walking. Down 1 Over.'
};
export const nationalLetter =
  'There’s a letter in your boot. It has the National’s crest on it. The crest is very round. “We have been watching you for some time. Three years. A car. Be ready to travel.”';

// How heavy it was is something you saw, so the game says it. It never says why.
export const heft = (e) =>
  e.how === 'bar'
    ? cap(N(e.who)) + ' went out, and left ' + WHO[e.who].his + ' case in your car. ' + (e.packed ? 'You moved it to shut the door. It was packed.' : 'It wasn’t packed.')
    : N(e.who) + (e.packed ? ' needed both hands to carry ' + WHO[e.who].his + ' case down.' : ' carried ' + WHO[e.who].his + ' case down on one finger.');
export const fireOut = (left) =>
  !left.length ? 'Everybody brought a case down.' : names(left) + (left.length === 1 && left[0] !== 'you' ? ' has' : ' have') + ' come out without a case.';
export const bootSaid = (mate, mine, theirs) =>
  (mine ? 'You said yours. ' : 'You said ' + N(mate) + '’s. ') +
  (theirs === mine ? 'So did ' + N(mate) + '.' : N(mate) + ' said ' + (theirs ? 'yours' : WHO[mate].his + ' own') + '.');
export const barLine = (e) =>
  e.by
    ? N(e.by) + ' says it to the glass, and not to you. “' + fact({ k: 'aim', who: e.who, v: e.aim, pick: e.pick }, e.by, 'you') + '”'
    : 'Lorraine sings here on Fridays, and on most other nights. “You can hear everything from up there,” she says. “' + fact({ k: 'aim', who: e.who, v: e.aim, pick: e.pick }, null, 'you') + '”';
export const nightsOut = [
  'You watched a man put the chairs on the tables. Then it was light.',
  'You walked back with the sea on your left. You’re fairly sure there’s no sea here.',
  'You slept in the car for an hour, with your boots on, and your head on the road map.'
];
export const barFact = (e) => fact({ k: 'aim', who: e.who, v: e.aim, pick: e.pick }, null, 'you');
