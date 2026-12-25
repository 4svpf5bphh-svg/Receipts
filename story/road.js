// Between the towns. The car, the garage at Fallow Cross, and wherever you sleep.
import { T } from '../rules/table.js';
import { parts } from './claims.js';
import { N, and, cap, has, he, him, his, names, obj, one, poss, turn, v } from './people.js';

const drive = {
  presidente: ['El Presidente waves at every car that you pass. Some of them wave back.', 'He makes a short speech to the man at the petrol pump. The man claps. You get the stamps.', 'You ask him who voted for him. “I’d only gone in to use the telephone,” says El Presidente.', 'He sings all the way to the bridge. He knows the first verse of everything.', 'El Presidente is naming the towns after himself as you go through them. He’s running out of ways to say it.', '“Do you know why they cheer?” says El Presidente. “I ask them to. Nobody else had thought of it.”', '“The people have spoken.” The people want you to dip the lights.'],
  vic: ['Vic moves the mirror, so that he can see you when he talks. He talks all the way to the lights.', '“They used to leave the hall lights on till I got out,” says Vic. “Electric was cheap then.”', '“I did the bins,” says Vic. “She’s got a dentist doing them now. He puts them out on the wrong day.”', 'Vic tells you the name of every man who ever ran this road. Halfway along he starts on their wives.', '“Your hands are blue,” says Vic. He takes his gloves off. “She knitted them. There’s a finger too many on the left.”', '“I had a flat along here once,” says Vic. He means a house. You’d got as far as the spare wheel.', 'Vic holds his gloves to the heater. The fingers come up one at a time.'],
  silk: ['Silk turns the mirror round. “I’ve got a very good side. We’ve been showing them the other one.”', 'Silk is writing a postcard on the dashboard. “My agent,” he says, before you ask.', '“See that sign?” says Silk. “I opened that place.” He waits. “With a brick.”', '“I had my name changed,” says Silk. “Properly. It cost eleven dollars. The man at the desk asked me if I was sure.”', 'Silk has a comb in the sun visor. It’s the third one that you’ve seen him use.', '“Turn that up,” says Silk. You do. “Oh dear. I thought it was me.”', 'Silk has the heater on his shoes. They cost more than the car. He tells you twice.'],
  colt: ['Colt holds the map under the little light. He turns it round each time the car does.', '“They think I’m a champion at home,” says Colt. “They’ve been asking about tickets.”', 'Colt has his good jacket over his knees. The price is still on the sleeve.', 'Colt has a list on the back of his hand. “Number one. How do you know when it’s meant to hurt, and when it just hurts?”', '“If we see a postbox,” says Colt. He holds up a letter with a stamp on it already.', 'Colt has bought a key ring. There’s no key on it. “For when I get a car,” he says.', 'Colt knows the words to the advert. He gets to the phone number, and the station goes.'],
  birdie: ['Birdie has taken her boots off. “If you’re going to stop, tell me a mile before.”', '“Three years I held that belt,” says Birdie. She moves the seam of her coat away from her hip.', 'Birdie has done the sums. “You’re worth nine more tickets than Colt,” she says, “and eleven fewer than Vic.”', '“Pass the paper.” Birdie looks for the result with a torch the size of a lipstick.', '“A girl wrote to me,” says Birdie. “She’s ten. She wants to know how you start.” The letter has gone soft along the folds.', 'Birdie folds the directions into a bird. “I know the rest from here.”', '“I like this bit,” says Birdie. For a mile the road runs right along the water.'],
  ox: ['Ox has rolled his coat up against the window. You can hear the sea, or a lorry.', '“I was good,” says Ox. “You wouldn’t know. I was really good.”', 'Ox points across the road. A fox stops in the light. “There,” he says.', 'The man in the toll booth won’t take Ox’s money. “I saw you in 1969,” he says. “You picked up a horse.”', 'You wake up at a red light with Ox’s coat over you. He’s driving in his shirt.', 'Ox has a whole loaf on his knee. He breaks you off the end.', '“Wake me at the bridge.” At the bridge, he wakes you.'],
  rev: ['Rev blesses the car before you set off. He does the brakes twice.', 'Rev knows every church on this road, and which ones leave the kitchen open.', '“I buried a man there,” says Rev, pointing. “He got up at nine and a half.”', 'Rev drives with both hands and no lights. “We’ll see,” he says. You don’t.', 'Rev is asleep with his eyes open. He says that he isn’t. He says it a mile late.'],
  dutch: ['Dutch has put a cushion on your seat. You drive forty miles waiting for it to do something.', '“Look at that,” says Dutch, pointing. You look. He has eaten your sandwich.', 'Dutch does all the voices on the wireless a second before the wireless does.', '“I put this road down,” says Dutch. He might have.', 'Dutch laughs all the way over the hill. On the other side, he tells you why. It isn’t about you.']
};
const alone = ['The passenger seat’s full of your coat. The heater’s doing its best.', 'You try all the stations once. After that, the only sound for forty miles is the parcel shelf.', 'There’s nobody to ask which way. You go round the island again, for a better look.', 'You stop at the top of the hill. The little lights down there are where you came from.', 'One of your boots falls over in the back. You turn round and speak to it.', 'There’s a handprint on the other window. It comes up white when you breathe.'];
export function wheel(pg, id) {
  const times = pg.nights.filter((n) => (n.cars.you || null) === (id || null) && n.day >= T.cars).length - 1;
  return turn(id ? drive[id] : alone, Math.max(0, times));
}
export function whoWithWhom(e) {
  const rows = e.pairs.map((p) => names(p));
  for (const x of e.alone) rows.push(N(x) + ', on ' + (x === 'you' ? 'your' : his(x)) + ' own');
  return rows;
}
export const shotgun = (first) => (first.length ? names(first) + (first.length > 1 || first[0] === 'you' ? ' are' : ' is') + ' on top tomorrow, so ' + (first[0] === 'you' ? 'you choose' : N(first[0]) + ' chooses') + ' first. Nobody says no to them.' : '');

export const quiet = ['“Thanks.” The lid comes off. You lend a hand.', '“Thank you.” You both wait for it to cool.', '“Ta.” The first mouthful fogs the windscreen.', 'You pass the little bag of sugar back and forth.', 'One of you has to get out again, for milk.', 'Two wet rings on the dashboard.'];
export const garageBill = ['The lights are on at Fallow Cross. There’s a garage, a café and a telephone box.', 'Fallow Cross again. The café has got a new sign. It says OPEN, and it’s a lie by one minute.', 'You pull in at Fallow Cross. The petrol man’s asleep, with his hat on the pump.', 'Fallow Cross. There’s frost on the telephone box, apart from one handprint.', 'Fallow Cross. The woman in the café has started doing you a discount. It’s one spoon.', 'You could find Fallow Cross with your eyes shut. Last week, somebody did.'];
// They went in, and you had the car, the keys and a telephone box. They came out, and you were still there.
export const cameBack = (id) => N(id) + ' ' + v(id, 'comes', 'come') + ' out with two cups. You’re still there.';
// The café has two doors. Somebody who waited can lose you out of the other one, and somebody who didn't can say so.
export const waited = {
  vic: '“I waited,” says Vic. “I was so worried that I had to have a sandwich.”',
  silk: '“I waited,” says Silk. “I’m told that I’ve no gift for it.”',
  colt: '“I did wait,” says Colt. “I counted to a thousand. Then I counted back.”',
  birdie: '“I waited,” says Birdie. “Then I’d waited.”',
  ox: '“I waited,” says Ox. For Ox, that’s a speech.',
  presidente: '“I waited,” says El Presidente. “I’d never done it before. I didn’t care for it.”',
  rev: '“I waited,” says Rev. “I got as far as Leviticus.”',
  dutch: '“I waited,” says Dutch. “I know how it sounds. I’ve heard me before.”'
};
const noCar = ['You come out with two cups. There’s no car.', 'You push the door open with your back, because of the cups. Then you turn round, and there’s no car.', 'You come out with two cups, and stand where the car ought to be.', 'You come out. You look at the cups, and then you look at the road.'];
export const leftBehind = (id, day) => [noCar[day % noCar.length] + ' You drink yours. Then you drink ' + his(id) + '.', 'You ring the motel. ' + waited[id] + ' You never came out, ' + he(id) + ' ' + v(id, 'says', 'say') + '. The café has got two doors.'];
// You did wait. It made no difference.
const lost = [
  (x) => 'You wait until the windscreen steams up. Then you go in and ask. “' + cap(he(x)) + ' went ten minutes ago,” says the woman. “Two cups.” The café has got two doors.',
  (x) => 'The queue’s gone, and so ' + v(x, 'has', 'have') + ' ' + he(x) + '. There’s another door on the lorry side. There’s a cup on the step, still warm.',
  (x) => 'You go in after ' + him(x) + '. The woman points at the other door. Out there it’s all lorries. One of them’s just leaving, and it’s going the wrong way.'
];
export const lostThem = (id, day, went) => (went ? 'You’re back at the car first. ' : '') + lost[day % lost.length](id);
// You didn't wait.
const away = [
  (x) => 'You let the brake off, and roll down to the road before you start it up. Through the window, ' + he(x) + '’s still in the queue.',
  (x) => 'You go with the lights off. ' + cap(he(x)) + '’s at the counter, with ' + his(x) + ' back to you.',
  (x) => 'You pull out slowly, like somebody who’s looking for a better place to park. ' + cap(he(x)) + '’s counting out your money for the coffees.',
  (x) => 'There’s a scarf on the passenger seat. You find that out at the first bend.'
];
export const droveOff = (id, day) => away[day % away.length](id) + ' The café has got two doors. You can say that you waited.';
export const youWent = (id) => 'You come out with two cups. The car’s where you left it. So is ' + obj(id) + '.';
export const bothSat = () => 'Neither of you gets out. You both say that you’re not thirsty. You drive on without the coffee.';
export const bothIn = (id) => 'You both go in. ' + N(id) + ' ' + v(id, 'pays', 'pay') + ' for one, and you pay for the other. It’s the wrong way round, and neither of you says so.';
export const leftYou = {
  presidente: 'The car has gone. There’s a signed photograph on your bag. To my people.',
  vic: 'The car has gone. Your bag’s on the step. He has done up the little pocket that never stays shut.',
  silk: 'The car has gone. He has left you the bill for the petrol.',
  colt: 'The car has gone. He has brushed the snow off a square of pavement for your things. The square’s going white again.',
  birdie: 'The car has gone. Her boots have gone from under the seat. So has the seat.',
  ox: 'The car has gone. He has put your bag under the roof, where it won’t get wet.',
  rev: 'The car has gone. He has left you a mint, and a page out of the hymn book.',
  dutch: 'The car has gone. You laugh. You wait. It’s a very long joke.'
};
export const nextShow = (big) => 'You won’t be at tomorrow’s show unless somebody stops for you.' + (big ? ' It’s a big one.' : '');
export const mirror = {
  presidente: 'El Presidente sees the car move, and raises one hand. The whole café waves with him.',
  vic: 'Vic waves you past, smiling. He thinks that you’re coming round for him.',
  silk: 'Silk looks at his watch. He puts both cups down on your bill.',
  colt: 'He’s holding both cups up, so that you can see he got the lids.',
  birdie: 'Birdie takes one sip. She puts your cup on the sill.',
  ox: 'Ox holds the door for you. He’s still holding it when you turn.',
  rev: 'Rev lifts one of the cups, as if it’s a toast. Then he sees the lights go on.',
  dutch: 'Dutch laughs, and slaps the window. He’s still laughing when you get to the road.'
};
export const calling = ['It rings.', 'It rings again.', '“Yes?”'];
export const taken = { tin: 'the tin', keys: 'the truck', belt: 'the belt' };
export function goneNews(e) {
  const list = e.cargo.map((c) => taken[c.k]);
  return N(e.id) + ' ' + has(e.id) + ' gone, with ' + and(list.length ? list : ['nothing but ' + his(e.id) + ' own money']) + '. ' + N(e.mate) + ' ' + v(e.mate, 'was', 'were') + ' getting the coffees.';
}
export const noJob = (e) =>
  e.why === 'gone' ? '“We’ve got somebody,” says the voice. “They rang ten minutes ago.” You put it down. The coins come back. You’d rather they hadn’t.' : '“How much is in the car?” says the voice. You tell them. $' + e.value + '. They want $' + e.price + '. “Ring us when you’ve got it,” says the voice. You had one call.';
export const atPhone = (id) => 'You come out with two cups. ' + N(id) + '’s in the telephone box. ' + cap(he(id)) + ' puts it down when ' + he(id) + ' ' + v(id, 'sees', 'see') + ' you.';
export function brokeDown(e) {
  const [a, b] = e.near;
  return b ? names([a, b]) + ' didn’t get past the hill. The car has stopped, and it’s a long way from anywhere.' : N(a) + ' didn’t get past the hill. There was nobody to push.';
}
export const brokenYou = (e) => {
  const x = e.near.find((id) => id !== 'you');
  return x ? 'The car coughs twice on the hill, and stops. You push. ' + N(x) + ' steers. Then you change over. It’s going to be light before anybody comes.' : 'The car coughs twice on the hill, and stops. There’s nobody to push it. It’s going to be light before anybody comes.';
};

export const beds = {
  bed: (rested) => ['A bed to yourself', rested ? 'You haven’t wrestled tonight. One sore place will mend.' : 'You wrestled tonight, so it won’t mend anything. Nobody sees your case.'],
  half: (mate) => ['Half a room' + (mate ? ' with ' + obj(mate) : ''), 'You’ll see ' + (mate ? poss(mate) : 'their') + ' case, and where ' + (mate ? he(mate) + '’s' : 'they’re') + ' sore. ' + (mate ? cap(he(mate)) : 'They') + '’ll see yours.' + (mate ? ' If ' + he(mate) + ' won’t, it’s whoever’s left.' : '')],
  car: () => ['The back of the car', 'It’s free. One time in four, something else hurts in the morning.']
};
export function room(e) {
  const x = e.who,
    list = e.sores.map((k) => parts[k]);
  return [
    N(x) + (list.length ? ' ' + has(x) + ' got tape on ' + his(x) + ' ' + and(list) + '.' : ' ' + v(x, 'hasn’t', 'haven’t') + ' got any tape on. There’s nothing wrong with ' + him(x) + '.'),
    e.packed == null ? cap(his(x)) + ' case has got a padlock on it.' : e.packed ? cap(his(x)) + ' case is packed. Everything’s in it.' : cap(his(x)) + ' case is open on the chair. There’s nothing in it but boots.'
  ];
}
const nights = ['Nothing happens. You lie there waiting for it until nearly two. Then it’s morning, and there’s a towel on your face.', 'The bed has a hole in the middle, where somebody bigger than you used to sleep. You climb in after them.', 'You put a chair against the door. In the morning, you find that the door opens the other way.', 'There’s a Bible in the drawer. Somebody has done the crossword in the back of it.', 'You have a bath. The water’s brown, and then it’s hot, and then it’s neither.'];
const cold = ['It’s four below. You wear everything that you own, in order, and then you put your boots on your hands.', 'A cat gets in at about one, and goes round twice, and chooses you. It’s gone by the morning.', 'The gear stick finds a rib, and stays with it all night.', 'You wake up at five. Somebody has written CLEAN ME on the window. It was you.', 'You can hear the sea, or a lorry. You go to sleep before it matters.'];
const shared = ['The two of you agree about which side. You both wake up in the middle.', 'There’s one pillow. It goes to and fro all night, like a border.', 'You whisper until one. In the morning, neither of you can remember who started it.', 'You both pretend to be asleep. You’re both very good at it.', 'There’s one towel. You toss a coin for it, and it lands in the sink.'];
const spares = ['Nobody wants the other half. You lie in the middle of it, like a king.', 'Nobody takes the other half. You put your bag in it, and your bag gets the better pillow.', 'There’s nobody in the other half. You say goodnight to it anyway.', 'You wait up to see who gets the other half. Nobody does. You move the chair away from the door.'];
export const spare = (day) => one(spares, 'spare' + day);
export const slept = (bed, day) => one({ bed: nights, half: shared, car: cold }[bed] || cold, 'slept' + day);
export const stiff = (part) => 'You can’t turn round this morning. It’s your ' + parts[part] + '. It was the car.';
export const mended = (part) => 'Your ' + parts[part] + (part === 'hands' ? ' have' : ' has') + ' stopped hurting. You keep checking.';
export const home = (e) => names(e.who) + ' ' + (e.who.length > 1 || e.who[0] === 'you' ? 'have' : 'has') + ' gone home for the day.' + (e.stayed.length ? ' There were only two seats on the bus. ' + names(e.stayed) + ' ' + (e.stayed.length > 1 || e.stayed[0] === 'you' ? 'are' : 'is') + ' still here.' : '');
