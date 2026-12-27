// What you hear from home, and from whoever wants paying for it. Nothing in here should turn up twice in a year.
// Pills, drink and anybody dying are written straight.
import { has, lost } from '../rules/debts.js';
import { tourOf } from '../rules/table.js';
import { turn } from './people.js';

// Every other night, so there's one for each: the first, third and fifth show of a tour.
const odd = (S, l) => (S.show % 2 ? l[(S.show - 1) / 2] : '');
// Once it's gone it goes quiet: every third night, until there's nothing left to say.
const after = (S, l) => {
  const n = S.show - S.people.you.terms.lost;
  return (n % 3 ? '' : l[n / 3]) || '';
};
const CROWD = [
  'People wait by your car, to ask after your dad.',
  'A woman hands you a jar of bramble jelly through the car window. It’s for your dad. She’ll want the jar back.',
  'There’s a docker waiting by your car. He used to work with your dad. He shakes your hand for him, and it takes a while.',
  'There’s a card under the wiper, for your dad. Everybody in row F has signed it.',
  'A boy asks if your dad can hear the wrestling from his bed. You say that you ring him, and do the noises.',
  'Somebody has knitted your dad a pair of socks. They’ve guessed the size from yours.',
  'It’s a warm night. They’ve sat along the wall to wait for you, and they’ve saved you a space. They want to know how your dad is.',
  'A man gives you a book of crosswords for your dad. He’s done the first three, to get him started.',
  'Two old boys are arguing by your car, about which crane your dad drove. They’d like you to settle it.',
  'A woman wants to know if your dad finished the jelly. She’s brought him another jar.',
  'There’s a queue at your car. The man at the front has written down what he wants to ask about your dad.',
  'Three of them have waited in the snow. They’ve cleared your windscreen. “How’s your dad?” they say.'
];
const NELL = [
  'You ring home before you turn in. Nell wants to know who won.',
  'You ring home. Nell isn’t supposed to be up, so she whispers. So do you.',
  'You ring home. Nell’s got a spelling test on Monday. You do “rhythm” with her twice, and neither of you gets it.',
  'You ring home. Frankie holds the phone out on the stairs, so that you can hear Nell practise the recorder. It’s a long call.',
  'You ring home. Nell has stuck up for you in the playground. She won’t say how it finished.',
  'You ring home. Nell asks what you had for your tea. You make something up, with peas in it.',
  'You ring home. Nell has lost a tooth. She describes it to you.',
  'You ring home. It’s too hot for Nell to sleep. You tell her about the drive until she goes quiet.',
  'You ring home. Nell has been teaching a doll the headlock. Frankie would like a word with you about that.',
  'You ring home. Frankie says that the hall light’s on for you. You’re two hundred miles away.',
  'You ring home. Nell has written to Father Christmas. She won’t say what for. She says that it’s heavy.',
  'You ring home. It’s snowing there as well. You both stay on the phone, and watch it.'
];
const SOBER = [
  'You’ll wake up with a clear head.',
  'Your tea tastes of tea again. You’d forgotten that you liked it.',
  'You go back over tonight, from the start. You can remember all of it.',
  'There’s a meeting in the next town on Thursdays. You’ve written it down.',
  'You ring the number that they gave you. There’s nothing wrong. They say that’s a good time to ring.',
  'You pass the bar on the way to the car. You can hear it from the road. You keep walking.',
  'You’ve started waking up early. You go out, and there’s nobody about.',
  'It’s a hot night, and they’re all drinking outside. You go round the other way.',
  'You hold your hands out in front of you. They’re steady.',
  'They’re short of somebody to put the chairs out on Thursday. You’ve said that you’ll do it.',
  'You got through today. You don’t make any plans for tomorrow yet.',
  'It’s December, and there’s a party in every window. You’ve got the number in your coat.'
];
const NOBODY = [
  'You’ve still got the coins for the phone in your coat.',
  'You pass a phone box. You’ve slowed down before you remember.',
  'It’s late. Nell will have been asleep for hours. You don’t know what colour the room is.',
  'There was a man in the third row with a girl on his shoulders. You’re still thinking about it.',
  'You find one of Nell’s hair slides under the car seat. You put it back where it was.'
];
const DRINKING = [
  'You’re drinking again. You’ll feel it in the morning.',
  'You’ve stopped counting the weeks.',
  'You tell yourself that it’ll be different on the next tour.',
  'You’ve still got the number. You haven’t rung it.',
  'Somebody asks how your match went. You tell them what it said in the paper.'
];
export const outside = (S) => (has(S, 'you', 'parents') ? odd(S, CROWD) : '');
export const bedside = (S) => has(S, 'you', 'family') ? odd(S, NELL) : has(S, 'you', 'drink') ? odd(S, SOBER)
  : lost(S, 'you', 'family') ? after(S, NOBODY) : lost(S, 'you', 'drink') ? after(S, DRINKING) : '';

// When you're short, and they've come to ask for it.
const ASK = {
  family: [
    'The man from the bank’s waiting by your car. He’s got a new lock with him. It’s still in the box.',
    'The man from the bank has taken the lock out of the box. He’s only looking at it, he says.',
    'The man from the bank has been to the house, to measure up. Frankie made him a cup of tea. He feels bad about the tea.',
    'The man from the bank wants to know if there’s anybody that you could ask. He waits while you think.',
    '“I’ve got a mortgage myself,” says the man from the bank. He’s got the lock under his arm.',
    'The man from the bank rang home first, to ask if you were good for it. Frankie said yes.',
    'The man from the bank has brought somebody with him tonight. He’s carrying the screws.'
  ],
  parents: [
    'The ward sister has rung the hall. Your dad’s got his coat on already. They need paying, or they need the bed.',
    'It’s the ward sister. She’s ringing from the linen cupboard, so that your dad won’t hear.',
    '“I’ve put them off until tonight,” says the ward sister. “I told them that you were on your way.”',
    'The ward sister reads you the bill, very quietly. Behind her, your dad’s telling somebody that you’re good for it.',
    'There’s a man from the hospital office this time. He says “the patient”. The ward sister takes the phone off him.',
    'The ward sister asks if you’re sitting down. It’s only the bill. She really ought to stop starting like that, she says.',
    'Your dad has told the ward sister to say that he’ll manage at home. She’s ringing to say that he won’t.'
  ],
  ex: [
    'There are two deputies between you and the door. The tall one takes his hat off. Inside it, there’s a folded paper.',
    'The two deputies are sitting on your bonnet. They get up when they see you. They’ve brought another paper.',
    'The tall deputy holds the door for you. The short one’s on the other side of it, with the paper.',
    '“We don’t like this either,” says the tall deputy. The short one doesn’t say if he does.',
    'The short deputy has got the paper out already. The tall one’s reading it over his shoulder, and wincing.',
    'The two deputies have put the paper in a new envelope. The old one had been out in the rain, waiting for you.',
    '“It’s only us,” says the tall deputy. The short one reads you the number. Then he reads you it again.',
    'The tall deputy has got the paper in one hand, and a hot dog in the other. He holds out the wrong one first.'
  ],
  pills: [
    'He’s in the alley, in his good coat. He asks after your shoulder. Then he opens the book.',
    'He’s leaning on your car. He’s got the book open already, with his thumb on your line.',
    '“You’re walking well,” he says. “Considering.” He gets the book out.',
    'He doesn’t ask after your shoulder tonight. He reads out what you owe him, and waits.',
    'He’s left his engine running. He holds the book out of the window, so that you can read it.',
    'You see his coat before you see him. He holds up the book.',
    '“How’s the shoulder?” he says. You tell him that it’s better. “So you’ve been working,” he says.',
    'He’s sitting on the fire escape. He comes down one step at a time, with the book under his arm.',
    'He reads you the whole page, from August. It takes longer than you’d thought.',
    'He doesn’t say anything tonight. He opens the book, and points.'
  ],
  drink: [
    'The man from the finance company has your signature with him. You look at it. You still don’t remember.',
    'The man from the finance company has found another one. It’s dated a Sunday.',
    'The man from the finance company has put your paper in a plastic cover. It’s been out a lot.',
    '“It’s all in here,” says the man from the finance company. He turns it round, so that you can read it.',
    'The man from the finance company doesn’t take his gloves off. He won’t be long, he says.',
    'The man from the finance company asks if you’ve had letters from anybody else. You don’t know. You haven’t opened them.',
    '“I know that you don’t remember,” says the man from the finance company. He holds the paper out anyway.'
  ],
  business: [
    'The man from the ring school has your photograph under his arm. “It can go back on the wall,” he says. “Or it can’t.”',
    'The man from the ring school asks to see you do a bridge. While you’re down there, he mentions the money.',
    'The man from the ring school has brought the register. He reads your name out, and waits for you to say “Here”.',
    '“I’ve got eleven of them on one mat,” says the man from the ring school. “I wouldn’t ask.” He’s asking.',
    'The man from the ring school has brought his pencil. It’s an inch long. It was a new one, he says, before he started on you.'
  ],
  booker: [
    'The booker’s got his little black book open at your page. “Sixty-five,” he says.',
    'The booker asks how your mother is. Then he says “Sixty-five”.',
    'The booker has written “65” on your envelope, and drawn a ring round it.',
    '“You’ll remember that I was very good to you,” says the booker. He holds his hand out.'
  ]
};
// When you've paid. This is all there is on a night when it goes straight out of your envelope, so it has to make sense by itself.
const PAID = {
  family: [
    'The man from the bank’s waiting by your car, with a new lock. It’s still in the box. You pay him, and he crosses it off. “I hope I don’t see you again,” he says. He means it nicely.',
    'You pay the man from the bank. He puts the lock back in his bag. He’s kept the receipt for it.',
    'He writes “paid”, and blows on it. “My wife watches you,” says the man from the bank.',
    'The man from the bank has met Nell. She showed him round the house. She didn’t show him the drawer.',
    '“I told them that you’d have it,” says the man from the bank. He sounds surprised.',
    'The man from the bank gives you a pen, with the bank’s name on it. It’s the most that they’ve ever given you.',
    'The man from the bank counts it on your bonnet. He’s brought a stone, so that it won’t blow away.',
    '“Same again?” says the man from the bank. He’s started bringing a flask.'
  ],
  parents: [
    'They need paying, or they need the bed. You pay, and you ring the ward. “He’s asleep,” says the ward sister. “I told him that you won.”',
    '“That’s him paid for,” says the ward sister. “He’d like to know if there’s a discount for dockers.”',
    'You send it up to the ward in an envelope. The envelope comes back. Your dad has checked your sums on it.',
    'The ward sister says that he’s eating. She says that he’s got opinions about it.',
    '“He’s been telling them about the crane again,” says the ward sister. You can hear somebody laughing.',
    'Your dad’s awake, so the ward sister puts him on. He asks what it’s costing you. You tell him half.',
    'The ward sister would like to know if any of it’s real. You tell her that the money is.',
    'The ward sister says thank you, and then she doesn’t ring off. “He’s good company,” she says.',
    'You ring the ward. They’ve put your poster up in the kitchen. Your dad’s been in to straighten it.',
    '“He walked to the end of the ward and back,” says the ward sister. “He says to tell the Courier.”',
    'The ward sister asks if you’re eating properly. Your dad told her to say that it was her asking.',
    '“Same time next month, then,” says the ward sister. You’ve never been so glad to hear it.'
  ],
  ex: [
    'There are two deputies between you and the door. You pay the tall one, and he writes you a receipt. He asks how you get out of a headlock. You show him.',
    'You pay the two deputies. The tall one’s been practising. The short one’s got his collar turned up, and he won’t say why.',
    'The short deputy counts it. The tall one would like you to sign something. It’s a poster, for once.',
    'The two deputies thank you, and go. The tall one has left his hat behind. He has to come back in, and do it all again.'
  ],
  pills: [
    'He’s in the alley, in his good coat. He asks after your shoulder. You pay him, and he puts a line through it. He doesn’t shut the book.',
    'He counts it under the light. “See you,” he says. He doesn’t say when.',
    'He takes the money, and asks how you’re sleeping. You say that you’re sleeping. He writes something down.',
    'You pay him. He holds out his other hand, shut. You get into the car.',
    'There’s somebody else in the alley, waiting for a turn. You look at the ground, and so do they.',
    'He has to turn back a few pages to find you. You see how many pages there are.',
    'You’ve got it ready in your hand, so that you don’t have to stop. He stops you anyway. He wants to know how the shoulder is.',
    'He puts a line through it. “You’re one of my good ones,” he says. You drive for an hour before you turn the radio on.'
  ],
  drink: [
    'The man from the finance company has your signature with him. You still don’t remember it. You pay him, and he gives you the paper back. You fold it up small.',
    'The man from the finance company has another paper. It’s the same signature. It slopes more on this one.',
    'You pay him. You ring the number that they gave you, and somebody picks up.',
    'You ask the man from the finance company what the money went on. He looks it up, and tells you. You thank him.',
    'You sign for it. The man from the finance company holds it next to the old one. “You wouldn’t think that it was the same person,” he says.',
    'The man from the finance company asks if he can buy you a drink. He means well. You tell him, and he goes red.',
    'The man from the finance company crosses it off. The list under it is shorter than it was.',
    'You read every word before you sign for it. It takes a while. The man from the finance company doesn’t hurry you.'
  ],
  business: [
    'The man from the ring school has your photograph under his arm. You pay him, and it can go back on the wall. He tells you to keep your chin in. He’s been telling you that since you were nineteen.',
    'The man from the ring school writes you a receipt. There are notes on the back of it, about your footwork.',
    '“That’s the heating paid,” says the man from the ring school. “They’ll go soft.”',
    'The man from the ring school slaps it down like a count. One, two. He waits, to see if you’ll move.',
    'The man from the ring school says that you’re coming on. You’d have paid double for that.',
    'The man from the ring school puts it in his boot. He’s never trusted banks. He’s never met one that could do a hip toss.',
    'The man from the ring school finds your name in the register, and writes “paid”. It’s next to “talks”.',
    '“You don’t owe me a thing,” says the man from the ring school. He thinks about it. “Until the next one.”'
  ],
  booker: [
    'You pay the booker back. “I like people who pay,” he says. He says that to everybody. He writes it down.',
    'You pay the booker back. He holds each note up to the light. He does that with everybody’s.',
    'You pay the booker back. He tears the page out, and then he copies it on to another one.',
    'You pay the booker back. “We’ll say no more about it,” he says. Then he tells the driver.'
  ]
};
const who = (S, b) => (b.who === 'burden' ? S.burden : b.who);
export const asks = (S, b) => ASK[who(S, b)] && turn(ASK[who(S, b)], S.people.you.terms?.times?.['ask ' + b.who] || 0);
export const pays = (S, b) => PAID[who(S, b)] && turn(PAID[who(S, b)], b.c || 0);

// The telephone, the night before: one for spring, one for summer and one for autumn. It's always for the Saturday.
const NOTICE = {
  pills: ['He’s seen the finish for Saturday. He wants it the other way round.', 'He’s got the number of the motel. He knows who’s meant to win on Saturday. He’d like it to be the other one.', '“Saturday,” he says. “You know what I’m going to ask you.” You do. He wants the finish turned round.'],
  ex: ['The hearing is on Saturday afternoon. The solicitor wants you there. His card will do if you can spare it.', 'They’ve moved the hearing to Saturday. The judge goes on his holidays on Sunday. The solicitor wants you there, or he wants his card.', 'There’s one more hearing, on Saturday afternoon. The solicitor wants you there, or his card. It’s the last one, he says. He’s said that before.'],
  family: ['Nell has a part in the school play on Saturday. One performance. She’s kept you a seat.', 'It’s sports day on Saturday. Nell’s in the egg and spoon race. There’s one for parents as well, and she’s put your name down.', 'Nell’s ten on Saturday. There’s a cake. She wants you to be in the photograph.'],
  drink: ['They’re short behind the bar on Saturday. He wants you there before the doors open.', 'There’s a wedding at his bar on Saturday, and nobody to pour. He wants you there by noon.', 'Another one of his barmen has gone. He wants you there on Saturday, until the late shift comes in.'],
  parents: ['The ward has rung. They want you there on Saturday morning. You could just make it if you drove through the night.', 'There’s a doctor coming up from the city on Saturday morning, to look at your dad. They want the family there. You could just make it if you drove through the night.', 'Your dad’s having something done on Saturday morning. The ward sister thinks that you should be there. You could just make it if you drove through the night.'],
  business: ['The best student at the school has a match on Saturday. It’s with you, before the doors open. He wants you to make her look good.', 'The school has a new best student. She’s had four lessons. She’s got a match with you on Saturday, before the doors open. He wants you to make her look good.', 'There’s another girl from the school on Saturday, with you, before the doors open. He says that she’s the quiet one. He wants you to make her look good.']
};
const DOOR = {
  family: ['The curtain goes up before the first bell. You could see the first half and still make the show.', 'Nell’s race is at two. You could see that one, miss yours, and still make the show.', 'They’re cutting the cake at four. You could be in the photograph and still make the show.'],
  ex: ['Your name’s next on the list. The booker has already started.', 'There are four names in front of yours. The booker has already started.', 'The usher has seen you wrestle, so he’s moved you up two places. The booker has already started.'],
  drink: ['He’s on his own behind the bar. He asks if you can stay till the other shift comes in.', 'The cars are outside already, with ribbons on. He asks if you can stay until they’ve cut the cake.', 'He’s left a clean apron on the hook for you. It’s only the afternoon, he says.'],
  parents: ['The ward light is still on. The last coach has gone. You’ve got the keys.', 'Your dad’s told them not to start without you. It’s four hours each way. You’ve got the keys.', 'They’re taking him down at eight. The ward sister has put a chair out for you. You’ve got the keys.'],
  business: ['First on the card, before the public come in. You and the girl from the school. The whole dressing room is watching.', 'First on the card, before the public come in. She wants to know if she’s allowed to shout. The whole dressing room is watching.', 'First on the card, before the public come in. She’s got your old boots on, with socks in the toes. The whole dressing room is watching.']
};
// What you did about it, in the paper.
const DID = {
  finish: ['He got the finish he wanted.', 'It ended the way that he wanted. He’d gone before the lights came up.', 'He got his finish. He didn’t say thank you, and you didn’t want him to.'],
  putOver: ['The girl from the school pinned you. Her class stayed to put the chairs out.', 'The girl from the school pinned you. She counted it out loud as well, to be sure.', 'The girl from the school pinned you. She helped you up, and said sorry. You’ve told her about that.'],
  show: ['You gave her time. The booker asked how to spell her name.', 'You gave her time. She used every hold that she knows, and then she used them all again.', 'You gave her time. The boys clapped. They don’t, as a rule.']
};
const tour = (S) => Math.max(0, tourOf(S.show) - 2);
export const notice = (S, k) => turn(NOTICE[k], tour(S));
export const door = (S, k) => turn(DOOR[k], tour(S));
export const didIt = (S, k) => turn(DID[k], tour(S));
export const goTo = (S) => turn(['Go to the play', 'Go to sports day', 'Go to the party'], tour(S));
// A night off with Nell. [the heading, what happened]
const NIGHT = [
  ['The school hall', 'Nell finds your face in the third row. She gets every word right.'],
  ['Sports day', 'Nell comes third, and she’s still got the egg. You come last. You’re the only one that they all know, so they all see it.'],
  ['The front room', 'Nell’s friends would all like to be picked up. Nell tells them which ones can. You’re in the photograph, holding three of them.']
];
export const dayOff = (S) => turn(NIGHT, tour(S));

// The end of a tour, once it's gone. The first is for the tour that it happened in.
export const GONE = {
  family: ['There are somebody else’s curtains up at the house. You drive past twice. The second time, you don’t slow down.', 'Nell has sent you a card with a horse on it. The address is in Frankie’s writing. There isn’t a telephone number.', 'Frankie has written to you. It’s one page, and it’s all about the new school. Nell has signed it herself, in joined-up writing.'],
  parents: ['You go to the ward anyway, to thank them. There’s a man in the bed by the window. He asks if you’re the wrestler.', 'There’s a stone now. It’s got his name on it, and two dates, and “Docker”.', 'Somebody from the docks has sent you a photograph. Your dad’s on the left, squinting. He’s younger than you are.'],
  ex: ['Half of what you’ve earned has gone to the solicitor. He’s sent you a calendar.', 'It’s half of every wage until New Year. You’ve worked out what that is in headlocks.', 'The solicitor has moved to a bigger office. He’s sent you a card with the new address.'],
  drink: ['You’ve got a room over the bar. You can hear them putting the glasses away. You listen until they’ve finished.', 'You sit in the car outside a church hall. They’re putting the chairs out. You watch until the door shuts.', 'Somebody from the meetings has left a message for you at the hall. It says that there’s a chair.'],
  business: ['There’s a new photograph on the wall at the school. It’s somebody who pays.', 'The girl who used to train under your photograph has written to you. She’d like to know what you did.', 'The school has sent your spare boots back. Somebody has mended them first.']
};
export const goneBy = (S) => GONE[S.burden][Math.min(2, tourOf(S.show) - tourOf(S.people.you.terms.lost))];

// The morning after. There are twenty in a year, so it's ten nights before a motel comes round again.
const BED = {
  motel: ['You slept. It was like being switched off.', 'You slept. Somebody next door had the wireless on, and it got into your dream.', 'You slept in the middle of the bed. The middle was lower than the rest of it.', 'You slept. There’s a print of the pillow on your face, and it’s got buttons.', 'You slept until the maid came in. She said sorry. You said sorry. She did the bin.', 'You slept. The ice machine was outside your door, and it had a bad night.', 'You slept. In the morning there was a picture of a duck over the bed. You hadn’t seen it before.', 'You slept with your feet out of the end, like a loaf in a short tin.', 'You slept. You’d hung your gear on the lamp to dry, and the whole room was green.', 'You slept straight through the alarm. The people in the next room didn’t. They came and told you.'],
  car: ['You slept with the gear stick in your ribs.', 'You slept in the back, with your knees on the window. You’ve left two marks.', 'You slept until a man tapped on the glass. He wanted to know if you were all right. You weren’t sure yet.', 'You slept in your coat, and your towel, and the other towel.', 'You slept across the front. You sounded the horn twice, with your head.', 'You slept in the car. A cat slept on it. It had the warm end.']
};
export const slept = (S, k) => turn(BED[k], S.show - tourOf(S.show));
