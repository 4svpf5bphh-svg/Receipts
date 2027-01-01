// The last page of a tour. The four grades are given out twice, in June and at New Year.
import { BIG } from './company.js';
export const LEVELS = {
  major: ['Major victory', 'You got the belt, and you got what you came for.'], victory: ['Victory', 'You got the belt.'],
  minor: ['Minor victory', 'No belt, but you got what you came for.'], none: ['Not yet', 'No belt, and you didn’t get what you came for. It’s a long year.']
};
// The end of winter and the end of summer. Nothing's settled yet, so nobody gets told they've won.
export const HALFWAY = 'You’ll find out what the others came for ';
export const HOME = {
  family: { paid: 'You get in at four in the morning. The hall light’s on. “I heard the car,” says Frankie. The bank letters have gone back in the drawer.', late: 'There’s a man at the house with a new lock and a bag of screws. Frankie’s holding the torch for him.' },
  parents: { paid: 'They’ve given your dad the bed by the window. “Did you win?” he says. He looks round the ward, to see who else heard.', late: 'They’ve moved him. It’s eleven beds and one window, and the window isn’t his. “Did you win?” says your dad.' },
  ex: { paid: 'The solicitor’s letter is one page long. It says that nobody needs anything else from you until April. You read it twice.', late: 'The tall deputy carries your case out to the car for you. He’d rather not, he says.' },
  pills: { paid: 'He shuts the book. Then he holds out a small bag anyway. You walk to the car. You don’t turn round. It hurts all the way there.', late: 'He turns the book round, so that you can read it. You’ve already got your hand out. You both see that.' },
  drink: { paid: 'There’s a party. Somebody puts a glass down in front of you. You look at it for a while. Then you go out to the phone.', late: '“You can work it off,” he says. The bar’s through the next door. You stand in the corridor between the two for a long time.' },
  business: { paid: 'Your photograph’s back on the wall at the school. There’s a girl under it, lacing her boots. “Is it any good?” she says. You tell her that it is.', late: 'The school has taken your photograph down, and sent you the frame, with the bill in it.' }
};
// The same people, in the spring.
export const HOME2 = {
  family: { paid: 'Nell’s on the step when you get in. She’s drawn you, with the belt on, whether you’ve got it or not. Frankie has let the bank’s letter get wet, on purpose.', late: 'The furniture’s on the lawn. Nell’s sitting in your chair, out there, with a book. She thinks that it’s for the weather.' },
  parents: { paid: 'He’s got a new pair of slippers, and nowhere to walk to in them. “Did you win?” says your dad. He’s told the whole ward, either way.', late: 'They’ve asked if there’s somebody else that they could ring. Your dad’s sitting up, with his tie on. “Did you win?” he says.' },
  ex: { paid: 'The judge says that he’s seen worse. The two deputies are waiting outside, to ask you about a headlock.', late: 'The judge asks where you were. You tell him the name of the town. He asks you to spell it. The tall deputy looks at his boots.' },
  pills: { paid: 'He crosses out the last line, and there’s nothing under it. “You know where I am,” he says. You do. That’s what you think about on the way home.', late: 'He isn’t angry. He gets you a chair. He’s got something for you, he says, and you can sort it out in the summer. You sit down.' },
  drink: { paid: 'You’ve got a coin in your pocket, for the weeks. You turn it over all the way home, until you can’t feel the writing.', late: 'You ring the number that they gave you. It’s two in the morning, and somebody answers. You can’t say anything. They stay on.' },
  business: { paid: 'The girl from under your photograph has had her first match. She lost. She rings you up to tell you about it, and it takes her an hour.', late: 'There’s a new sign on the door of the school. It’s a carpet shop from Monday. Your photograph’s in the window, with a price on it.' }
};
const NOTED = [
  [4, ['wrote for a long time, and underlined something.', 'turned over to a clean page, and then he turned over again.', 'has broken his pencil. He borrowed one from a boy, and went on writing.', 'stood up at the end. He looked round, and sat down again, and wrote that down too.']],
  [3, ['wrote your name down. He didn’t underline it.', 'wrote your name down, and then a question mark.', 'nodded at something, and wrote it down. It might have been the bus times.', 'has written a few lines. You could see that one of them was about your boots.']],
  [0.5, ['had left his pencil in his coat.', 'was trying to find out who does the pies.', 'had the crossword out by the finish.']]
];
export const scout = (best, n = 0) => {
  const l = NOTED.find(([at]) => best >= at)?.[1];
  return l ? `The man from ${BIG.short} ${l[n % l.length]}` : '';
};
export const HOME3 = {
  family: { paid: 'Nell has put a deckchair by the front door. “You can come in,” she says. “I was waiting.”', late: 'Frankie has put the bank letters in your case. You’ll see them when you unpack.' },
  parents: { paid: 'You take your dad out in the chair. He asks for the long way back. There’s a poster of you at the bus stop.', late: 'The office has sent the bill up to the ward. Your dad asks if there’s anything he can sell.' },
  ex: { paid: 'The deputy gives you your receipt through the car window. He’s on his way to the beach.', late: 'The tall deputy has brought a folding chair. He can wait.' },
  pills: { paid: 'Your page is out of his book. You can still read the number on the page underneath.', late: 'He knows where you’ll be in September. You haven’t had the dates yet.' },
  drink: { paid: 'You ring from the hall. You tell them you got through July. You arrange to go in on Monday.', late: 'You tell them about the debt at the meeting. You stay afterwards and help with the chairs.' },
  business: { paid: 'The school has a new roof. When it rains you can hear the old man count.', late: 'The girl at the school asks if she can have your locker. They’ve told her it’s free.' }
};
export const ON = { 3: ['On to autumn', 'Seventeen weeks off. Six shows left'],  2: ['On to summer', 'Fifteen weeks off. Six shows in July'], 1: ['On to spring', 'Seven weeks off, and then six more shows'] };
// Between tours: what you could do with seven weeks, and how it went.
export const OFF = {
  t: { 4: ['Seventeen weeks off', 'Receipts due. Everybody means to settle up by New Year. One receipt a match. The last date on the sheet is in red. Somebody’s written midnight under it and drawn a line.'], 3: ['Fifteen weeks off', 'The booker sends the dates on a postcard. He’s put Apollo Grant’s name across the top. There wasn’t room for the address.'], 2: ['Seven weeks off', 'Nobody books a hall in February. The ring’s in a barn, under a sheet, and the booker’s in Spain. You don’t get paid, and seven weeks is long enough for most people to half forget you.'] },
  home: ['Go home', 'It’s your own bed. The money goes, and the crowd forgets you a little', 'You were home for seven weeks. For the last two of them, you stopped waking up at every car.'],
  docks: ['Work on the docks', 'It’s hard on your back, and it pays. The boys respect it', 'Seven weeks of sacks and crates. Nobody clapped. Nobody asked who was meant to win, either.'],
  school: ['Go back to the ring school', 'Learn the Toe Hold. It’s a good one for when it turns into a real fight', 'For seven weeks, an old man did things to your ankle, and then watched you do them to him. You’ve learnt the Toe Hold.'],
  adverts: ['Be in an advert for carpets', 'Everybody will know your face. The boys will never let you forget it', 'You had to lie down on a carpet, and say “Soft, but tough”. People shout it at you in petrol stations.']
};

const JULY = {
  home: ['Go home', 'Rest and do the exercises. They help with one lasting injury', 'You spend the mornings on the floor doing the exercises. By July you can get up without the chair.'],
  docks: ['Unload the fruit boats', 'Good wages. Hard on your back', 'Fifteen weeks on the quay. You can smell a bad orange through the side of a crate.'],
  school: ['Go back to the ring school', 'Learn the Toe Hold', 'You spend April on the floor. In May you get to do it to him. You’ve learnt the Toe Hold.'],
  adverts: ['Advertise a paddling pool', 'They’ll know you everywhere. So will the boys', 'They film it in April. You spend the rest of the break explaining the blue lips.']
};
const AUTUMN = {
  home: ['Stay home till November', 'Time for one lasting injury to heal', 'At first you count the steps up to bed. In October you start taking them in twos.'],
  docks: ['Work in the cold store', 'Good money. Hard on your back', 'By November you can tell what’s in a box of fish by the way it slides.'],
  school: ['Go back to the ring school', 'Learn the Hammerlock. Get your breath back while it’s on', 'The old man puts your hand between your shoulder blades. “There,” he says. “Now try to clap.”'],
  adverts: ['Sell storm windows on the telly', 'It gets your face known. The boys will see it too', 'They throw rain at you for a week. Your part is to stand inside and read the paper.']
};
export const offWords = tour => tour === 4 ? AUTUMN : tour === 3 ? JULY : OFF;
