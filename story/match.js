// The match, one line at a time. Sixteen words is about as many as anybody reads while a match is on.
import { MOVE, PART } from './moves.js';
import { MOMENT } from './moments.js';
import { cap, fill, N, obj, turn, WHO } from './people.js';

const bell = ['The bell goes. {X} wipes {his} boots, and so do you.', 'The bell goes. There’s a dog under the timekeeper’s table.', 'The bell goes. Somebody shouts your name. It sounds different out here.', 'The bell goes. Somebody’s grandad moves his chair back a foot.'];
const theirs = {
  vic: ['Vic takes your wrist as if he’s asking you to dance. Then you’re on the floor.', 'Vic does one hip toss. He does it so well that they clap the walk back.', 'Vic holds you there, and looks at the clock. He’s got it down to the minute.'],
  silk: ['Silk drops you with an arm drag, and bows. You wait for him to finish.', 'Silk holds you upside down for a photograph. Somebody takes it.', 'Silk slaps you, and then looks at his hand to see if it’s all right.'],
  colt: ['Colt hits a dropkick, half a step early. You meet it on the way.', 'Colt goes off the ropes. He looks as surprised as you do when it works.', 'Colt runs you into the corner. He says “Coming!” first, out of habit.'],
  birdie: ['Birdie ties you in a knot, and looks at the clock.', 'Birdie throws you. It’s so clean that you nearly say thank you.', 'Birdie steps over your leg, and it stops being your leg.'],
  ox: ['Ox picks you up. He asks if you’re all right, without moving his mouth.', 'Ox leans on you. The daylight goes.', 'Ox slams you. His hand’s behind your head all the way down.'],
  presidente: ['El Presidente waves to all four sides. Then he dives through the ropes.', 'El Presidente chops you once. It’s followed by an announcement.', 'El Presidente drops an elbow on you. He dedicates it to somebody first.'],
  rev: ['Rev puts you down very gently. You find that you can’t get up.', 'Rev has your arm. He seems to be praying for it.', 'Rev drops a knee on you, and winks. Nobody’s ever seen him wink.'],
  dutch: ['Dutch gives you a bear hug. He smells of soup.', 'Dutch runs at you, laughing. It’s like being hit by a party.', 'Dutch sits on you, and waves to somebody that he knows.'],
  matron: ['The Matron folds you up like a clean sheet, and puts you to one side.', 'The Matron has you by the ear. The front row sits up straight.', 'The Matron drops you, and stands there until you lie properly.'],
  chip: ['Chip goes for a dropkick. It gets there in the end.', 'Chip forgets what’s next. You whisper it. He says “What?”', 'Chip hits you with a forearm, and looks round to see if his uncle saw.']
};
const fins = {
  vic: 'the Long Goodnight', silk: 'the Silk Tie', colt: 'the Bronco Kick', birdie: 'the Birdcage', ox: 'the Slaughterhouse', presidente: 'the Veto', rev: 'the Collection', dutch: 'High Tide', chip: 'the Family Business', matron: 'Lights Out'
};
export const finOf = (S, id, k = id === 'you' ? S.people.you.slots.fin : S.people[id].fin) => (id === 'you' ? S.fin || MOVE[k].the.replace(/^(the )?[A-ZÉ]\S+( Presidente)?’s /, 'the ') : k ? MOVE[k].the : fins[id]);
export function beat(S, e) {
  const x = S.match.x, f = (t) => fill(t, { X: x }).replace(/^./, (c) => c.toUpperCase());
  const T = {
    bell, theirs: theirs[x],
    stiff: ['{X} hits you, and it’s real. {He} doesn’t say sorry. That was a receipt.', 'That one wasn’t part of the show. {X} looks at you to be sure that you know.'],
    clumsy: ['Chip drops you on your head. “My bad, champ,” says Chip.', 'Chip lands on you with his whole career.'],
    hurt: [`Something goes in your ${PART[e.part]}. You keep your face still.`, `That’s your ${PART[e.part]}. You know straight away.`],
    receipt: ['You give {him} one back, and you mean it. {X} nods. That’s even.', 'You hit {X} for real. The boys at the curtain look at the ceiling.'],
    wrong: ['You slip. It goes wrong, and the hall goes “ooh”.', 'You land badly. It’s a long way down when you’ve got time to think.'],
    theyhurt: ['{X} doesn’t get up straight away. You did that.'],
    caught: ['The referee saw it. The bell goes. You’re thrown out.', 'The referee’s looking straight at your hand. That’s the match.'],
    stopped: ['Dot looks at your eyes, and then she waves her arms. It’s over.'],
    myfin: [`You hit {X} with ${finOf(S, 'you')}. You’re on top.`, `They can see it coming, and so can {X}. You hit ${finOf(S, 'you')} anyway.`, `The whole row gets up to see. You hit ${finOf(S, 'you')}, and {X} stays where {he} lands.`, `You hit ${finOf(S, 'you')}. It’s never felt so good, and {X}’s never looked so flat.`], theirfin: [`{X} hits you with ${finOf(S, x)}. {He} covers you.`, `You see ${finOf(S, x)} coming from a long way off. It gets there. {X} covers you.`, `{X} hits ${finOf(S, x)}. The lights go round once. {He}’s got your leg.`],
    crossfin: [`{X} looks at you. Then {he} hits you with ${finOf(S, x)}, and covers you. {He} promised.`],
    gift: ['{X} misses, and {he} misses on purpose. {He}’s lying there with {his} arms out, waiting for you.'],
    three: ['One. Two. Three.', 'One. Two. Three. You hold {him} there for a moment longer than you need to.', 'One. Two. They all shout the last one. Three.'], mythree: ['One. Two. Three. You look at the lights.', 'One. Two. Three. You could have got up. Nobody’s meant to know that.', 'One. Two. Three. {X} pats your arm, where nobody can see it.'],
    ikick: ['One. Two. You get your shoulder up.'], theykick: ['One. Two. {X} kicks out. That wasn’t the plan.'],
    fight: ['It stops looking like a match. The crowd goes quiet, and then it doesn’t.', 'Nobody’s calling it now. The referee’s mouth is open.'],
    friend: [`There’s somebody at the edge of the ring. It’s ${obj(e.by)}, looking at ${e.by ? WHO[e.by].his : ''} nails. If this goes wrong, you’ve got company.`],
    collects: [`${N(e.by)}’s at the edge of the ring. ${e.by ? cap(WHO[e.by].he) : ''} takes your legs out, quite neatly. “That’s us straight,” says ${obj(e.by)}.`],
    fightwon: ['You get {him} down, and you keep {him} there. Three.'], fightlost: ['You’ve nothing left. {X} has. Three.'],
    gave: ['You pull {him} on top of you, and stay there. {X} looks at you all the way to three.'],
    refused: ['You shake your head. {X} shrugs, and does it the booker’s way. Three.'],
    bled: ['The tape comes off your finger. A moment later, they’re all standing up.'],
    thrown: ['You hit the referee with a chair. He notices. You’ve lost the match, and you’ve still got the belt.'],
    unseen: ['You hit {X} with a chair, right in front of the referee. The referee’s looking at the clock.'],
    coins: ['You’ve got a roll of coins in your fist. You kick out swinging.'],
    moment: [MOMENT[e.id]?.t], answer: [MOMENT[e.id]?.a?.[e.i]?.[e.good ? 1 : 2]]
  }[e.k];
  // The same thing twice in one match is never told the same way twice.
  const again = S.match.log.filter((o) => o.k === e.k && o.id === e.id), nth = (again[0]?.r || 0) + again.indexOf(e);
  if (e.k === 'move') return f(turn(MOVE[e.id].hit, nth)) + (e.v === 'liked' ? ' It’s just what this town likes.' : e.v === 'seen' ? ' They’ve seen it before.' : '');
  return f(turn(T, nth));
}
export const ready = 'It’s a real fight, and they’ve all heard what you’re like. It’s harder than last time';
export const ending = {
  cover: ['Cover {him}', 'As booked. If {he} does {his} part, you win'], hold: ['Cover {him}, and hold on', 'Harder to kick out of. {He} won’t like it'],
  give: ['Pull {him} on top', 'Let {him} win. The booker won’t like it'], take: ['Cover {him}', 'You win one that you were booked to lose'],
  refuse: ['Shake your head', 'Lose, the way it was booked'], stay: ['Stay down', 'As booked. The booker remembers it'],
  kick: ['Kick out', 'It’s a real fight from there'], coins: ['Kick out, with the coins', 'They’ll help, if the referee doesn’t see'],
  bleed: ['Stay down, and bleed', 'The razor. They’ll talk about it for a month'], dq: ['Hit the referee with a chair', 'If it’s seen, you lose the match and keep the belt']
};
export const inTen = (p) => `About ${Math.round(p * 10)} in 10`;

export const SLOTTED = ['First match', 'Second match', 'Third match', 'Fourth match', 'Main event'];
// Waiting to go on: how it sounds from behind the curtain. It goes by how well they know you.
const ENTRANCE = {
  face: [
    ['Somebody claps. It’s the man who sells the raffle tickets.', 'It goes quiet. Somebody asks somebody else who you are.', 'A child waves. You wave back. He was waving at his mum.'],
    ['They know your name. Most of them get it right.', 'There’s a sign with you on it. They’ve been kind about the nose.', 'The front row’s on its feet. The second row tells it to sit down.'],
    ['You can feel the noise in your teeth.', 'They started before the bell did. They’re singing it, and it’s your name.', 'You can’t hear your own boots.']
  ],
  heel: [
    ['They boo, but they’re only being polite.', 'Somebody boos. Somebody else asks him if he knows you.', '“Who’s this?” says a woman. She boos anyway, to be on the safe side.'],
    ['They’re booing already, and you’ve only moved the curtain.', 'Somebody has brought a cabbage. He didn’t bring it to eat.', 'A small boy’s explaining to his grandad what you did.'],
    ['It’s one long noise, and all of it’s for you.', 'They’ve put an extra policeman by the ropes. He’s booing.', 'Somebody’s grandma has got as far as the rail. It’s taking two people to hold her.']
  ]
};
export function entrance(S) {
  const p = S.people.you;
  return turn(ENTRANCE[p.side][p.over < 35 ? 0 : p.over < 60 ? 1 : 2], S.show);
}
