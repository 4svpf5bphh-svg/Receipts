// How it ends for whoever is waiting for the money, and a day at home in the middle of it.
// Pills and drink are written straight. There are no jokes about them, and they are never the answer to anything.
import { when } from './calendar.js';

export const waiting = {
  family: 'Frankie and Nell',
  parents: 'Your dad',
  ex: 'The solicitor',
  pills: 'The man in the alley',
  drink: 'The man you borrowed from',
  business: 'The ring school'
};
// Which picture goes behind it.
export const rooms = { family: 'room', parents: 'ward', ex: 'office', pills: 'alley', drink: 'room', business: 'locker' };
// home: you paid, and you stayed. gone: you drove off. owing: you stayed, and you couldn’t pay.
// left: you were left at the garage. town: you lost Loser Leaves Town.
export const closings = {
  family: {
    home: 'You get in at four in the morning. The hall light’s on. “I heard the car,” says Frankie. The bank letters are in the drawer with the string and the old keys. Nell has written your name on the calendar, on every day.',
    gone: 'The National sends them a television, so that they can watch you on it. “You look tired,” says Frankie on the phone. “It’s the lights,” you say. Nell wants to know who you left at the garage. It was in the Courier.',
    owing: 'There’s a man at the house with a new lock and a bag of screws. Frankie holds the torch for him. Nell asks if he’s a wrestler. “No,” says Frankie. “He turns up when he says he will.”',
    left: 'You ring home from the garage. “Where are you?” says Frankie. You read the sign out. Frankie doesn’t ask who was driving. Nell comes on and tells you all about the dog, until your coins run out.',
    town: 'You’re home the next morning, and the morning after that. On the fourth day Nell asks when you’re going back to work. Frankie has moved the letters off the kitchen table, so that there’s somewhere for you to sit.'
  },
  parents: {
    home: 'They’ve given your dad the bed by the window. “Did you win?” he says. “Yes,” you say. He looks round the ward, to see who else heard. It’s even true, more or less.',
    gone: 'The ward has a television, and they wheel his bed up to it. “That’s mine,” he tells the man in the next bed. The ward sister writes to let you know. She says that he asks what time you’re coming. She tells him that you’re on in a minute.',
    owing: 'They’ve moved him. The ward sister comes out on to the steps to tell you where. It’s eleven beds and one window, and the window isn’t his. “Did you win?” says your dad. You tell him that it was close.',
    left: 'You get to the ward the next afternoon, with your case still in your hand. “Are we off?” says your dad. He gets his coat. It takes two of you to sit him down again. “Next time,” you tell him.',
    town: 'You’re on the ward every day now. “Haven’t you got a show?” says your dad. “Not tonight,” you say. You say it on Tuesday, and you say it on Wednesday. He’s pleased every time.'
  },
  ex: {
    home: 'The deputies don’t come. You keep looking up for the hats. The solicitor’s last letter is one page long. It has your real name on it, and it says that nobody needs anything else from you. You read it twice.',
    gone: 'You’re on the television in the room where people wait for the judge. The tall deputy tells everybody that he knows you. The solicitor writes to the National for your address. The National gives it to him the same day.',
    owing: '“I’ll let you get your boots off,” says the tall deputy. He carries your case out to the car. On the way, he asks you how to get out of a headlock. You’d show him, but for the handcuffs.',
    left: 'The deputies get to the garage first. They’d been following the car. “We thought you were in it,” says the tall one. He gives you half of his sandwich, and then he has to write down that he did.',
    town: 'You’re in court on time, in a suit. The judge asks what you do for a living. You start to say it, and you stop. “Take your time,” says the judge. The solicitor looks at the clock. You’re paying for it.'
  },
  pills: {
    home: 'He crosses out the last line and shuts the book. Then he holds out a small bag anyway. “No charge,” he says. You walk to the car. Your shoulder hurts all the way there. You don’t turn round.',
    gone: 'The National has a doctor. He asks you to lift your arm, and he watches your face while you do it. “How long?” he says. “Since August,” you say. You haven’t told anybody that before. He shuts the door and sits down.',
    owing: 'He opens the book and turns it round, so that you can read what you owe him. You’ve already got your hand out for the bag. You both see that.',
    left: 'There’s one at the bottom of your bag. You’ve known that since Halloway. You sit on the step outside the garage with it in your hand. When somebody’s lights come over the hill, it’s still in your hand.',
    town: 'Nobody needs you to lift your arm tomorrow. You ring the hospital, and ask for the number that you’ve been given twice before. The woman asks how long it’s been. She doesn’t sound surprised. She can see you on Thursday.'
  },
  drink: {
    home: 'The man you borrowed from gives you your signature back, and you tear it up. There’s a party. Somebody puts a glass down in front of you. You look at it for a while. Then you go out to the phone, and you ring the number.',
    gone: 'There’s a cupboard full of bottles in the hotel room, with a key in it. You lock it, and you take the key down to the desk. The man there has been asked before. He puts it in a drawer with some others. You lie on the bed until it’s light.',
    owing: '“You can work it off,” says the man you borrowed from. He isn’t unkind about it. The bar’s through the next door, and you can hear that it’s open. You stand in the corridor between the two. You’re there for a long time.',
    left: 'There’s a bar across the road from the garage. You sit on the step where you can see it, and you hold on to the coffee. It goes cold, and you go on holding it. At eleven the light over the door goes off.',
    town: 'You’ve got nowhere to be at half past seven. That was always the hour. You walk to the church hall. There’s a ring of chairs in it. “First time?” says the woman with the urn. “No,” you say. She gives you a cup of tea.'
  },
  business: {
    home: 'The man from the school takes you off both of his lists. You go in to look at the photograph. There’s a girl sitting under it, lacing up her boots. “Is it any good?” she says. You tell her that it is.',
    gone: 'They’ve put your name on the dressing-room door, and spelt it wrong. The ring’s the same size. You pace it out, to be sure. Nobody in the front row has ever seen you before. You do it exactly the same.',
    owing: 'The school takes your photograph down, and sends you the frame with the bill in it. On the back of the bill, you work out what you would have paid for that year. It’s more.',
    left: 'You start walking. After four miles, a boy on a bicycle asks you if you’re a wrestler, and how it’s done. You put your bag down and show him, on the grass, in the dark. He says that it looks real.',
    town: 'They’ve put up a poster for the next show, and you’re not on it. You stand outside the hall and listen. “That’ll be the finish,” you tell the man next to you. It isn’t. You’re out by two minutes. You go home and count it again.'
  }
};
// left: the last big night went with somebody who drove off, and it was you in the café.
export const how = (S, p) => (S.gone === p.id ? 'gone' : S.end === 'folded' && S.left === p.id && S.day === S.nights.at(-1).day ? 'left' : !p.marks.paid ? 'owing' : p.marks.up ? 'home' : 'town');
export const closing = (S) => closings[S.seats[0].burden][how(S, S.seats[0])];

const christmas = {
  family: 'Nell has put the star on the dog. Frankie kept your dinner, and then sat with you while you ate it. Nobody says bank all day.',
  parents: 'They’ve all got paper hats on the ward. Your dad won’t wear his. He says that you can’t see the ring. He holds your hand all through the carols.',
  ex: 'You eat at your sister’s, at the small table with the children. One of them asks what your name is now. You tell her. She says that it’s better than the last one.',
  pills: 'You sleep until four in the afternoon, and then the shoulder wakes you. You turn on to the other side. It gets dark. You don’t ring him.',
  drink: 'You tell everybody that you’re driving. Somebody’s aunt fills your glass with orange every time you put it down. You get to midnight.',
  business: 'You last until about three o’clock. Then you ring the hall, to ask how many are in.'
};
const easter = {
  family: 'Nell has hidden eleven eggs, and written down where. She reads you the list while you look. Frankie’s asleep in the chair by half past two.',
  parents: 'There’s a daffodil by every bed on the ward. “Who’s died?” says your dad. He gives you his egg. He has already had some of it.',
  ex: 'Your sister has made up the bed in the box room. It still has your old posters on the wall. You lie there and look at yourself.',
  pills: 'You dig your sister’s garden with the good arm. It takes all day. You sleep for six hours without anything. You write that down, because it hasn’t happened since August.',
  drink: 'You do the washing-up, to have something in your hands. The man who’s drying says that it’s his second year. He doesn’t say of what. You tell him that you’re on fourteen weeks.',
  business: 'There are lambs in the field behind the house. One of them gets another in a headlock. You lie awake for an hour, working out the finish.'
};
export const homeDay = (burden) => when(christmas, easter)[burden];
