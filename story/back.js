// Things that you did, coming back. The shape's the same as in scenes.js, and so is the order of the answers. {why} is what you did to them.
export const BACK_WORDS = {
  falls: { place: 'motel', who: 'chip', t: 'There’s a thump from the grass behind the motel, and then another one. It’s Chip, falling over in the dark, on purpose. He’s done it every night since you showed him how. “Is that better?” he says.',
    a: [['“Much better.”', 'It is'], ['Show him the next bit', 'You’ll be sore. So will he']],
    o: ['It’s true, and he can tell. He does eleven more. In the morning there’s a dent in the lawn, the shape of Chip.', 'You’re out there until one. He lands flat, and gets up on his own. “Nobody’s ever told me when it was wrong before,” says Chip.'] },
  crest: { place: 'drive', who: 'colt', item: 'letter', t: 'Colt’s still got the letter from {BIG}. He keeps it in his hat. He’s got your autograph out as well, and he’s looking from one to the other. “You do your Rs the same,” says Colt.',
    a: [['“It was me. It was a joke.”', ''], ['“Lots of people do.”', '']],
    o: ['He folds it up along the folds. “It was a good letter,” he says. He looks out of the window as far as the bridge. Then he asks if you want half his sandwich.', '“I suppose so,” says Colt. He puts them both back in his hat. He doesn’t say anything else, and Colt always says something else.'] },
  flask2: { place: 'stagedoor', t: 'It’s the old man with the flask. He’s come ninety miles, and he’s brought his wife. “This is the one that I told you about,” he says to her. “Do the arm,” he says to you.',
    a: [['Do the arm', 'You’ll feel it tomorrow'], ['“Only if you’ve brought the soup.”', '']],
    o: ['You do the arm. He does 1931. She’s seen him do it a thousand times, and she claps in the right places.', 'He’s brought the soup. You have it on the step, the three of you, with one cup. She tells you what really happened in 1931.'] },
  sling: { place: 'stagedoor', t: 'It’s the girl from the bus stop. She’s got her boots round her neck, and her arm in a sling. “I did it off the garage,” she says. Her mum’s behind her, with her arms folded.',
    a: [['Talk to her mum', ''], ['Show her how to land', 'With one arm']],
    o: ['You tell her mum about a school that has mats. She writes it down. “I’d hoped that you’d say no,” says her mum.', 'You do it on the gravel, in your good coat. She does it once, with one arm. Her mum has stopped folding hers.'] },
  sober: { place: 'drive', who: 'mate', t: '{X}’s holding the keys out to you. “I’ve had two,” {he} says. “I thought that I’d save you the taxi.” You haven’t talked about it, either of you, until now.',
    a: [['Take them', ''], ['“I’ll drive. You sleep.”', '']],
    o: ['You drive. {X} works the heater. At the bend before the bridge, neither of you says anything, and you both notice.', '{X}’s asleep before the lights. You go the long way round, because it’s flatter.'] },
  glued: { place: 'stagedoor', t: 'It’s the boy from the motel. He’s cut the two of you out of his picture, and stuck you on a clean piece of paper, side by side. “So that you don’t have to fight,” he says.',
    a: [['Sign it', ''], ['Growl at him', 'For his friends. They’re watching']],
    o: ['You sign it. He blows on it until it’s dry. He says that he isn’t going to tell anybody, and that he’s told everybody.', 'His friends scream, and run. He doesn’t. He gives you a very small wink. He can’t do it without shutting both eyes.'] },
  accounts: { place: 'phonebox', t: 'The fan club has rung the motel. It’s the president. She’s eleven. “You’re the treasurer,” she says. “Where’s the forty cents?”',
    a: [['Post them a dollar', ''], ['Give her a full account', '']],
    o: ['They write back. You’re re-elected. There’s a motion about buying a second flag.', 'You go through it with her, cent by cent. It takes three phone calls, and those cost you more than the forty cents. The books balance.'] },
  rang: { place: 'driveday', who: 'colt', t: 'Colt has rung the number on the card. “They want to come and watch me,” he says. He ought to be hanging out of the window. He keeps looking at you instead. “It was your card,” says Colt.',
    a: [['“It’s your card now.”', ''], ['“Tell them who gave it to you.”', '']],
    o: ['He nods for about a mile. Then he hangs out of the window.', ['He tells them. They write you down as well, underneath. The booker’s heard by the weekend.', 'He tells them. “And who’s that?” they say. He spells it for them, twice. He’s sorry that he told you.']] },
  square: { place: 'drive', who: 'mate', t: ['{X} hasn’t said a word since you set off. It’s because {why}. {He} turns the wireless off, so that you can both hear {him} not saying it.', '{X} has put {his} bag on the seat between you. It’s because {why}. It’s a big bag. You can just see the top of {his} hat.'],
    a: [['Say that you’re sorry', 'It might be enough'], ['Give {him} your $15', 'That’s usually enough'], ['“It’s the job, {X}.”', '']],
    o: [['{He} thinks about it for eleven miles. “Right,” says {X}. {He} puts the wireless on, and moves over a bit. That’s the end of it.', '“I know that you are,” says {X}. That’s all that {he} says, and it’s sixty miles.'], '{He} counts it, and puts it in the ashtray, and shuts the ashtray. “That’s that, then,” says {X}.', '“I know what the job is,” says {X}. It’s sixty miles. You could draw the back of {his} head.'] },
  iou: { place: 'drive', who: 'mate', t: ['{X}’s been paid, and {he} owes you money. You both know it. {He} has mentioned the weather four times.', '{X}’s bought new boots. {He} owes you money. {He}’s sitting with {his} feet as far back under the seat as they’ll go.'],
    a: [['Ask for it', ''], ['“Forget the money.”', '{He}’ll owe you a favour instead']],
    o: ['{He} was just about to. {He} had it ready, in the other pocket. It comes to exactly what {he} owes you.', '“You’re sure?” says {X}. {He} asks you again at the next lights. It’s a much better drive after that.'] },
  heard: { place: 'drive', who: 'mate', t: ['{X} knows something. {He} keeps breathing in, as if {he}’s about to start, and then pointing at a cow.', '{X} was outside the booker’s door tonight, tying {his} boots. {He} was there for a long time. They’re the kind that you pull on.', '“I’m not one to talk,” says {X}, and then looks at you for so long that you nearly miss the turning.'],
    a: [['“What have you heard?”', 'About the next show'], ['Talk about something else', '']],
    o: ['“You didn’t get it from me,” says {X}.', 'You talk about cows for thirty miles. You hadn’t known how much you both had to say.'] }
};
export const heardFromOpponent = '“Well, there’s you,” says {X}. “And there’s me.”';
export const heardFromTag = '“Well, there’s you,” says {X}. “And I’m one of the other two.”';
// What's waiting for you at home, between tours, when something hasn't been settled. By what you did to them.
const LETTER = {
  lie: 'There’s an envelope from {X}. {He}’s sent you your own promise, written out in capitals, with the date on it.', shoot: 'There’s a parcel from {X}. It’s a pillow. “For next time you’re asked to lie down,” says the card.',
  dq: 'There’s a postcard from {X}. It’s of a chair.', hurt: '{X} has sent you {his} doctor’s bill. {He} doesn’t want you to pay it. {He} wants you to read it.',
  turn: 'There’s a photograph from {X}, of the two of you, from before. {He} has written the date on the back, and nothing else.', buried: '{X} has sent you a card with a shovel on it. It’s a gardening card. There’s no message.',
  favour: 'There’s a letter from {X}. “Dear friend,” it says, and then the rest of the page is blank.', tale: 'There’s a letter from {X}. It’s everything that you told {him}, copied out neatly, and marked. You got nothing out of ten.', tales: 'There’s a letter from {X}. “I hear that I’ve been saying things,” it says. “Here’s another one.” You read it twice, and burn it.', told: 'There’s a letter from {X}. It’s been opened, and stuck down again. “Thought that you’d want everybody to know,” it says.',
  walk: '{X} has sent you a drawing of a hand. There’s nothing in it.',
  royal: '{X} has sent you a length of rope. It’s the top one.',
  plan: '{X} has sent you a torn-up running order. {He}’s circled the middle in red.',
  lay: '{X} has sent you a postcard of a ceiling. “Thought you’d like another look,” says the back.',
  any: 'There’s a Christmas card from {X}, two months late. {He} hasn’t signed it. {He}’s written “soon”.'
};
export const letter = (why) => LETTER[why] || LETTER.any;
export const LETTER_MINE = 'You’ve found {X}’s name on the back of an envelope, in your own writing, underlined. You haven’t forgotten what {he} did.';
export const LETTER_OWED = 'There’s a card from {X}. “I haven’t forgotten that I owe you one,” it says. There’s a drawing of a car. You don’t know why.';
