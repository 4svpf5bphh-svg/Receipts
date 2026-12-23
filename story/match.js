// A match in three parts, from your side of it. Every choice on both cards has its own words, three ways each.
import { WHO, fill, cap } from './people.js';
import { hash } from '../rules/dice.js';

const GIVE = {                                       // what you gave them
  safe: ['You keep both feet on the floor. A man in row one tells you, quite kindly, that he has seen better fights at a wedding.', 'You do the holds that you know. It is tidy. Somebody opens a flask.', 'You take no chances at all. You can hear a child asking if it has started.'],
  fall: ['You go backwards off the ring steps, and for a moment there is nothing under you at all. Then there is all of it. The whole hall says "Oh".', '{X} throws you over the top rope. You go so high that you have time to look round. You can see the exit. You can see a dog.', 'You land flat on your back from a long way up. It sounds like a piano being delivered. They love it.'],
  colour: ['You do it with your face to the canvas, where nobody can see. It is a very small cut, and there is a surprising amount of it. A woman in row two puts her hat over her eyes, and then moves the hat.', 'You come up red. The front row stops eating. Somewhere at the back, somebody starts to stamp.', 'It runs into your eye, and then everything on that side is pink. They are standing on the chairs.']
};
const THEIRS = {
  safe: ['{X} is keeping it simple tonight. You could set your watch by {him}.', '{X} gives them nothing that {he} would have to pay for in the morning.', '{X} is saving {himself}. You can feel it, like leaning on a door that somebody has their foot against.'],
  fall: ['{X} goes off the apron and takes a table with {him}. It was not a wrestling table. It had raffle prizes on it.', '{X} goes up, and hangs there, and comes down like a wardrobe. You feel it through your boots.', '{X} takes the big one, right in front of the children. One of them applauds.'],
  colour: ['When {X} lifts {his} head, {his} whole face has gone. Somebody screams, and then looks pleased.', '{X} is bleeding on to a white towel, and then on to the vicar\'s chair. Nobody has gone to the bar.', '{X} looks up at them through it, and holds on to the rope. You know how it is done, and you still want to stop.']
};
const TREAT = {                                      // how they treated you
  care: ['You come down badly, and {X} is there. There is a hand under your head. The crowd doesn\'t see it. "All right?" says {X}.', '{X} takes your weight, and lets you down like something that has to go back to the shop.', '"Left," says {X} in your ear, in the middle of hurting you. "Now breathe." It doesn\'t hurt at all.'],
  sandbag: ['You go to lift {X}, and {he} has gone limp on you. It is like trying to pick up a wet sofa. Whatever you were giving them, it is not going to look like much.', '{X} has stopped helping. You throw {him}, and {he} sits down. Somebody laughs.', 'You do your best thing, and {X} looks at you as if you had asked {him} the time.'],
  potato: ['{X} hits you. You wait for it not to hurt, because that is the job. It hurts. You can hear the sea, and you are not near it.', 'It comes over the top, and it is real. Your teeth meet in the wrong place. {X} is already looking at the crowd.', 'You see {X}\'s fist from much too close. That was not in the match. Your ear is ringing in two notes.']
};
const MINE = {                                       // how you treated them
  care: ['You catch {him}. Your shoulder has something to say about it.', 'You put {X} down as if there were eggs in {his} pockets.', 'You take all of {his} weight, and nobody knows it but the two of you.'],
  sandbag: ['When {he} tries to lift you, you let everything go heavy. {X} looks down at you. {He} knows.', 'You give {X} nothing to work with. It is surprisingly tiring, being furniture.', '{X} goes for the big one, and you are not there. You are there. You are just not helping.'],
  potato: ['You hit {X} properly. {His} eyes go wide, and then they go narrow.', 'You leave it in. It makes a sound like a dropped cake, and the crowd says "Ooh", because they can always tell.', 'You put your forearm through {him}. It is the best that anything has looked all night. {X} says a word that is not in the match.']
};
const BACK = ['You give it straight back, before you have thought about it. Now you are square.', '"Sorry," says {X}. "So am I," you say, and hit {him}. That is that one settled.'];
const KEEP = ['You do not hit {him} back. You put it away for later. You have a receipt.', 'You smile at {him}. {X} does not like that at all.'];
const THEYBACK = ['It comes straight back, with interest. That was fair. You are square.', '{X} hits you just as hard. You both stop for a second, like two people who have reached for the same door.'];

const END = {
  // you were printed to win
  'w|light|kept': ['You cover {him} with one arm. There is nothing to stop {him}. One. Two. {X} looks at the ceiling. Three.', 'You lie across {him}, and you wait to find out. One. Two. You can feel {him} breathing. Three. {He} stayed there.'],
  'w|light|robbed': ['You cover {him} light. One. Two. And then there is nobody under you. You are lying on the canvas by yourself, and the whole hall is on its feet, and it is not for you.', 'One. Two. {X} opens one eye. You have time to think, "Oh, don\'t." Then your shoulders are on the floor, and {he} is the one who is counting.'],
  'w|hold': ['You take {his} leg, and {his} arm, and you put all of your weight on the rest. One. Two. Three. Nobody claps. If {he} moved, you couldn\'t tell. You were pushing too hard.', 'You hold {him} down so hard that your fingers go white. Three. It is very quiet. A man at the back says, "Well, that\'s a shame."'],
  // you were printed to lose
  'l|stay|light': ['One arm, across your chest. You could get up. There is nothing at all to stop you. One. Two. You look at the lights. Three.', 'You lie there and listen to them count. It is only the floor. You have been on it before. Three. {X} helps you up, where people can see it.'],
  'l|stay|hold': ['{X} has got your leg, and {he} has got your arm, and {he} is leaning on both of them. You were going to stay there. {He} will never know that. Three.', 'You weren\'t going anywhere. {X} holds you down as if you were. It hurts, and nobody claps, and you have to listen to nobody clapping.'],
  'l|up|robbed': ['One. Two. And you get up. It is like a roof coming off. {X} is sitting on the canvas with {his} hands in {his} lap, looking at the place where you were.', 'You feel {him} start to relax, at two, because {he} thinks that it is finished. So you go. It is the best noise that you have heard since November.'],
  'l|up|hold': ['You go to get up, and you can\'t. {X} has got all of you. {He} was never going to let you have it. You feel your knee do something that knees don\'t do. Three.', 'You push, and nothing moves. {X} looks down at you. "I thought so," {he} says, very quietly, and leans. Three.'],
  bentFor: ['The hand comes down, one, two, and stops. {R} is looking at something interesting on the ceiling. Nobody stays down for that long. You have won, and everybody saw why.'],
  bentAgainst: ['One, two, three, all in one breath. You had hardly started. {R} is already ringing the bell. Half of the hall is telling {R} about it.'],
  downThem: ['{X} doesn\'t get up. It isn\'t part of the match. You say {his} name, and then you say it again.'],
  downYou: ['You don\'t remember that part. You remember the lights, and somebody saying your name as if they had been saying it for some time.']
};
const himself = { he: 'himself', she: 'herself' };
const put = (t, X, R) => fill(t.replace(/\{himself\}/g, himself[WHO[X].he]).replace(/\{R\}/g, R === 'you' ? 'you' : WHO[R]?.n || 'Rev'), { X });

/* the next way to say it. A turn counts the matches of the tour, so a line doesn't come round again until the others have been used */
const nth = (list, { seed, n }, k) => list[(Math.floor(hash(`${seed}|${k}`) * list.length) + n) % list.length];

/* e: what the hall saw. r: what the two in the ring know. Both are off your page */
export function yours(e, r, finish, turn, ref) {
  const X = e.w === 'you' ? e.l : e.w, win = e.win === 'you', say = (l, k) => put(nth(l, turn, k), X, ref), mine = r.treat.you, his = r.treat[X];
  const heat = [say(TREAT[his], 't')]; if (his === 'potato' && mine !== 'potato') heat.push(r.squared.includes(X) && !r.squared.includes('you') ? `That was for last time.` : say(r.squared.includes('you') ? BACK : KEEP, 'b'));
  heat.push(say(MINE[mine], 'm')); if (mine === 'potato' && his !== 'potato' && r.squared.includes(X)) heat.push(say(THEYBACK, 'x')); else if (mine === 'potato' && his !== 'potato' && r.squared.includes('you')) heat.push('That was for last time. You are square.');
  let k; if (e.down) k = e.down === 'you' ? 'downYou' : 'downThem'; else if (e.lean) k = e.lean === 'you' ? 'bentFor' : 'bentAgainst';
  else if (e.w === 'you') k = e.hold ? 'w|hold' : e.robbed ? 'w|light|robbed' : 'w|light|kept'; else k = finish === 'up' ? (e.robbed ? 'l|up|robbed' : 'l|up|hold') : e.hold ? 'l|stay|hold' : 'l|stay|light';
  return [
    { call: 'The shine', t: [say(GIVE[e.gives.you], 'g'), say(THEIRS[e.gives[X]], 'h')] },
    { call: 'The heat', t: heat },
    { call: win ? 'You win' : 'You lose', hit: true, t: [say(END[k], 'e'), ...(e.down ? [e.half ? (win ? 'They stop it, and they give it to you. You don\'t want it. Half of the people have already got their coats on.' : 'They stop it. The other one gets the win, and half of the people have already got their coats on.') : 'It gets covered up. It ends the way that it was printed, and not one person in that hall knows how close it was.'] : [])] }
  ];
}
const FELL = ['took a fall that you could hear in the car park', 'went through the raffle table', 'came off the top like a dropped wardrobe', 'landed on the front row, who were very good about it', 'went over the rope, and took the bell along', 'went through a table that somebody\'s grandmother was sitting at', 'missed the ropes altogether, and met the fire door', 'was thrown so high that the hall went quiet to see where it would end', 'fell down the steps, and then, because it had gone so well, fell down them again', 'landed on the timekeeper, who has asked for a word'];
const BLED = ['bled all over the front row', 'came up red, and somebody\'s aunt had to be taken outside', 'left a mark on the canvas that is still going to be there in the spring'];
const SAFE = ['{W} and {L} kept it safe, and people talked all the way through it.', '{W} and {L} did nothing that they would feel in the morning. Neither did anybody else.', '{W} and {L} were very careful with each other. It was like watching two people carry a mirror.'];
const HELD = ['{W} held {L} down for the three. Nobody clapped. Nobody will ever know if {he} would have stayed there.', '{W} sat on {L} until it was over. {L} may have been going to get up. {L} may have been going to sleep.', '{W} took hold of everything that {L} has, and leaned. It went very quiet. You could hear the radiators.'];
const ROB = ['{W} was printed to win, and covered {L} light, and {L} got up. {W} is still sitting in the corridor with one boot on.', 'It was meant to be {W}. {W} had one arm across {him}, and was looking at the crowd. Then there was nobody under the arm.', '{L} was meant to lose. Somebody had forgotten to tell {L}. {W} has gone for a walk, in the snow, in trunks.'];
const CLEAN = ['{W} covered {L} light, and {L} stayed down, just as it was printed.', 'One arm, one, two, three. {L} could have got up, and didn\'t. {W} helped {him} up afterwards.', '{L} stayed there for all three, and looked quite comfortable. {W} won, as printed.'];
/* the other match, in two lines, for whoever was watching */
export function theirs(e, turn, ref) {
  const w = WHO[e.w].n, l = WHO[e.l].n, L = WHO[e.l], bits = [], say = (list, k) => cap(nth(list, turn, k).replaceAll('{W}', w).replaceAll('{L}', l).replaceAll('{he}', L.he).replaceAll('{him}', L.him));
  const g = [[w, e.gives[e.w], 0], [l, e.gives[e.l], 1]].filter(x => x[1] !== 'safe').map(([x, k, i]) => `${x} ${k === 'fall' ? nth(FELL, { ...turn, n: turn.n * 2 + i }, 'f') : nth(BLED, { ...turn, n: turn.n * 2 + i }, 'b')}`);
  bits.push(g.length ? `${w} and ${l} were on ${turn.first ? 'first' : 'last'}. ${g.join(', and ')}.` : say(SAFE, 's'));
  if (e.down) bits.push(`${WHO[e.down].n} went down, and it was real. ${e.half ? 'They had to stop it.' : 'The other one covered for it.'}`);
  else if (e.lean) bits.push(`${ref === 'you' ? 'You' : WHO[ref].n} counted it ${WHO[e.lean].n}'s way, and everybody saw it. ${WHO[e.win].n} won.`);
  else bits.push(say(e.robbed ? ROB : e.hold ? HELD : CLEAN, 'e'));
  return bits;
}
