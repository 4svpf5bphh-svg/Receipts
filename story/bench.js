// What each of them is like to talk to. None of it depends on what they know, so none of it gives anything away.
import { turn } from './people.js';

export const bench = {
  presidente: {
    hello: ['“Ah. The people.” El Presidente shakes your hand. There’s only one of you.', '“My door is always open.” He’s sitting in the corridor.', 'El Presidente stands up, so that he can invite you to sit down.', '“I have kept you a seat.” He brushes the dust off it.', '“You’re just in time for the vote.”', 'El Presidente is shaking hands with the man who came to fix the light. He holds the ladder.', '“Walk with me.” You go as far as the sink, and back.'],
    yes: ['“Agreed. Have you a pen?”', 'El Presidente raises your hand. “A wise choice.”', '“Let the record show that I said yes.”', '“Signed.” He signs it on the air. There’s a long bit at the end.', '“The motion is carried.” You look round for the others.'],
    no: ['“No. But I loved hearing it.”', '“I put it to the cabinet.” He opens his locker and looks in. “No.”', 'El Presidente raises one hand until there’s silence. It was quiet already. “No.”', '“Defeated by one vote.”', '“The cabinet has resigned over less.”', 'El Presidente shakes his head. So does the man sweeping up.'],
    quiet: ['“No further questions.” That was the first one.', 'He gives you a full answer. Afterwards, you can’t find one in it.', 'El Presidente waves to somebody behind you. There’s nobody behind you.', '“The minutes are sealed.”', '“Ask me when we’re alone.” You are.', 'He thanks you warmly for asking.'],
    lead: ['For the record', 'I give you my word', 'Let the people hear', 'I’ve said this before', 'Print it', 'You can quote me'],
    broke: ['El Presidente straightens his sash. It takes him a long time. “I see,” he says.', 'El Presidente folds up the deal, twice. He says nothing.'],
    kept: ['“I’ll be mentioning this,” says El Presidente. He means in a speech.', '“Carried unanimously,” says El Presidente. He applauds you.']
  },
  vic: {
    hello: ['Vic is folding his cape. He has been folding it since you came in.', 'Vic takes a pin out of his mouth. “I was just thinking of you.”', 'Vic is holding a door open for somebody who’s still on the stairs.', '“Come in out of the draught.” Vic shuts the door on the end of his cape.', 'Vic has brought two flasks. He unscrews the lid of each, to see which one’s yours.', 'Vic has a chair ready for you. It has his name on it, in gold paint.', '“How are things at home?” Vic actually waits for you to tell him.', 'Vic is asking the caretaker how his mother is. He has asked him twice.'],
    yes: ['“Done. Give me that hand. There, the good one.”', 'Vic gives you his word. Then he gives it to you again, in case you missed it.', '“You can tell them that I agreed. Tell them I was pleased to.”', '“Yes,” says Vic, before you’ve quite finished. “Yes. Done.”'],
    no: ['“No. There, I’ve said it. I thought we might be here all night.”', '“I’ve gone and promised too much of myself again. Ask me tomorrow.”', '“It’s a very nice offer. I wish you’d come to me first.”', 'Vic holds your hand a moment. “I’m afraid I can’t.”', '“I’d like to do it for you. It’s the doing it that bothers me.”', '“There’s a man in the next room who’d do that for you. I wish I was him.”'],
    quiet: ['Vic takes the stitching of his cape between finger and thumb.', '“I’ll tell you when I’ve given it a little thought.”', 'Vic goes to shut the door. When he comes back he has a different subject.', '“I’m going to disappoint you.” He does.', 'Vic puts his hearing aid back in its little box.', '“Can I get you a tea?” He’s out of the door before you can answer.'],
    lead: ['I ought to tell you first', 'This is as far as it goes', 'You’ve always been decent to me', 'I’ll set your mind at rest', 'I’d want somebody to tell me', 'Do me the kindness of listening'],
    broke: ['“You said,” says Vic. He isn’t angry. It would be much easier if he were.', '“No, no,” says Vic. “These things happen.” They happen to him a lot. You can tell by how he folds the cape.'],
    kept: ['“You did what you said,” says Vic. He sounds as if he wants to write it down.', '“Good,” says Vic. “Good. That’s a weight off.” He forgets his boots.']
  },
  silk: {
    hello: ['Silk is looking at himself in a spoon.', 'Silk makes a space on the bench with one long sweep of his foot.', 'Silk is on the telephone, telling somebody that he’s on the other line.', '“I was expecting somebody else.” Silk puts his shirt back on.', 'Silk gives you the little mirror to hold. “Up a bit.”', 'Silk has put his chair where the light falls. He shows you somewhere to stand.', '“Let’s hear it.” Silk turns the radio down one click.', 'Silk is ironing a shirt that belongs to somebody else.'],
    yes: ['“Good. I want you to remember how easy that was.”', 'Silk shakes hands. You get a little of the colour off his wrist.', '“I’ll take it. I always did like a private sale.”', '“Done,” says Silk. “On my mother’s life. She sends her regards.”'],
    no: ['“Why don’t we do it the other way round? You ask me again, and I walk off.”', '“At those prices I’ll carry on being my own best friend.”', '“No. Keep the idea, though. Try it on a taller man.”', 'Silk puts his hand into yours, and moves it neatly out of his way.', '“I turned that down in a better class of establishment only last week.”', '“Lovely doing no business with you.”'],
    quiet: ['Silk is suddenly very interested in the back of his head.', '“That information would come with a much nicer chair.”', '“Where would we be if I told everybody everything?”', 'Silk mimes doing up a zip. He goes halfway, and sticks.', '“Try the evening edition.”', 'Silk turns the radio back up.'],
    lead: ['Here’s the good bit', 'You can have this one free', 'Write it on your cuff', 'Tell the gentleman from the paper', 'I know what you’re going to ask', 'A little something for the journey'],
    broke: ['“You did it to me,” says Silk. He seems almost proud of you. “To me. I shall remember that.”', '“Well, well,” says Silk. He looks at you the way that people look at a horse before they buy it.'],
    kept: ['“You kept your word,” says Silk. “How extraordinary. Are you feeling all right?”', '“I knew that you were a person of taste,” says Silk. He’s already looking at the door.']
  },
  colt: {
    hello: ['Colt is practising falling over. He says sorry to the floor.', '“Is this your spot?” Colt has already moved twice.', 'Colt is reading the board backwards in the mirror. He mouths your name.', 'Colt holds out his hand. “Hello again.” You’ve just come in together.', '“Can I ask you something?” He has forgotten what it was.', 'Colt has brought a pencil to the talk. He has sharpened both ends.', 'Colt is taping his wrists. He has run out of wrist, and he’s still going.', '“I was just talking about you!” says Colt. “Not in a bad way. I don’t think that it was in a bad way.”'],
    yes: ['“Yes please. Sorry. Yes.” He writes it on his wrist.', '“I’ll remember. Do you want me to run through it?”', 'Colt shakes your hand so hard that it undoes his watch.', '“Deal,” says Colt. He has always wanted to say that.'],
    no: ['“I don’t think I’d be much use to you. Doing that, I mean.”', '“I’d better say no while I can still remember why.”', '“Sorry. I practised saying that on the way over.”', '“No thank you.” He looks to see how you took it.', '“I’d be letting somebody down. I know I’m doing that now as well.”', 'Colt puts his hands behind his back. “I can’t.”'],
    quiet: ['“I never heard anything about that. Was I meant to?”', 'Colt gives the question a good long think. You get a shake of the head.', '“I could ask for you.” He looks round for somebody who might know.', '“I don’t know enough to tell you.”', '“I’m sorry. I thought I knew for a minute.”', '“Would you believe I was just going to ask you that?”'],
    lead: ['I think I can tell you', 'I was going to say', 'Here goes', 'I don’t know how to put it', 'I hope this helps', 'Let me get this right'],
    broke: ['“You promised, though,” says Colt. He isn’t telling you off. He has honestly come to check.', '“Did I do something wrong?” says Colt. He has been going through it, and he thinks that it must have been him.'],
    kept: ['“You did it!” says Colt. “You said that you would, and you did. I told everybody that you would.”', '“Brilliant!” says Colt. He goes to hug you, and thinks better of it, and then does it.']
  },
  birdie: {
    hello: ['Birdie is correcting the spelling on the poster.', 'Birdie holds up one finger. She gets to the end of the column, and folds the paper.', 'Birdie has marked her half of the bench with a strip of tape.', '“Come round this side. I hate talking to people in mirrors.”', 'Birdie taps the place next to her with the back of her brush.', '“You’ve got till I get this boot on.” The lace has gone inside the tongue.', '“Yes?” says Birdie. She makes it sound like the end of a conversation.', 'Birdie is counting something, and doesn’t look up.'],
    yes: ['“Done. Now we both know.”', '“All right.” Birdie takes the pencil from behind your ear, and makes a note.', 'Birdie puts out her hand. “Once is enough.”', '“Agreed,” says Birdie. She writes it down. There’s a whole book of them.'],
    no: ['“Leave it. We could both do better.”', '“I’d be doing all the work. I can do that on my own.”', 'Birdie reads it back to you very slowly. “Hear it now?”', '“No. You can tell them I said it twice.”', '“I’ve made that mistake. I got a dressing gown out of it.”', '“Take your hand back. You’ll want it later.”'],
    quiet: ['Birdie folds the paper the other way, and carries on reading.', '“Ask the person who’d know.”', 'Birdie keeps her pencil moving. “Pass.”', '“I’ve got nothing for you on that.”', 'She shakes her head once. The conversation carries on round you.', '“If I knew, I’d tell you.”'],
    lead: ['Here it is', 'Listen once', 'I’ll tell you straight', 'Get this right', 'Just between the two of us', 'I’ll make it easy'],
    broke: ['“Page nineteen,” says Birdie. That’s where you are now.', '“You gave me your word,” says Birdie. “I had it here. I’d made a space for it.”'],
    kept: ['“You did what you said,” says Birdie. She puts a very small tick in the book.', '“Good,” says Birdie. She writes it down, and the time, and the weather.']
  },
  ox: {
    hello: ['Ox moves his bag, so that you can sit down. It takes him a while to straighten up again.', 'Ox takes a coat off the peg, and puts it on the cold bench for you.', 'The bench comes up at your end when Ox sits down.', '“Mind the tea.” There’s a saucer on the floor between his boots.', 'Ox offers you a pear. It’s been in his pocket all afternoon.', 'Ox looks up. The little chair underneath him makes a noise.', 'Ox has been putting on one sock since you came in.', '“Hello,” says Ox. That’s most of what he had planned.'],
    yes: ['“Right you are.” Ox takes your hand very carefully.', '“I’ll see to it.”', 'Ox nods. Then he remembers the hand.', '“All right,” says Ox. He thinks about it. “Yes. All right.”'],
    no: ['“Best leave it.”', 'Ox looks at the hand. “Sorry.”', '“Can’t do that.”', 'Ox shakes his head. The bench moves under you.', '“Ask somebody else.”', 'He puts his gloves back on. “No.”'],
    quiet: ['Ox picks up his tea. The spoon’s still in it.', 'Ox looks at you for a long time. Then he goes back to his boot.', 'He breaks an apple in half. You get the bit with the stalk.', 'Ox moves his bag so you can sit down. You sit.', 'He passes you the milk. There’s very little left in it.', 'The bench creaks. That’s all you get.'],
    lead: ['Right', 'Well', 'Listen', 'Here', 'All right', 'Once'],
    broke: ['Ox has moved his bag to the other side, so that it’s between you.', '“I remember,” says Ox.'],
    kept: ['Ox nods at you. It’s a different nod from the usual one. It goes down further.', '“Thank you,” says Ox. He says it to your boots.']
  },
  rev: {
    hello: ['Rev is darning a sock on a light bulb. He nods at the chair.', '“Sit down, my friend. Nobody’s in trouble yet.”', 'Rev has a hymn book open on his knee. It has the racing in it.', '“I was just putting in a word for you,” says Rev. He looks up at the ceiling.', 'Rev is saying grace over a pie.', '“Close the door gently. It’s older than both of us.”'],
    yes: ['“So be it,” says Rev. He holds on to your hand for longer than you need.', '“Then it’s agreed, and we’ve been seen,” says Rev. He points up.', '“Gladly,” says Rev. He looks as if he means it.'],
    no: ['“I’ll pray for you,” says Rev. “That’s a no.”', '“I can’t in conscience,” says Rev. He seems sorry that he has one.', '“Ask me for something smaller.”', 'Rev shuts the hymn book on his finger. “No, my friend.”', '“The answer’s no. The tea’s still hot.”', '“I’d only be sorry afterwards, and so would you.”'],
    quiet: ['“That’s between somebody and the ceiling,” says Rev.', 'Rev offers you a mint. That turns out to be the answer.', '“I was told that in confidence.” He won’t tell you what that was, either.', 'Rev looks at you kindly for so long that you apologise.', '“Some things are better asked twice,” says Rev. You ask twice. It doesn’t help.', 'Rev hums the first line of something, and stops.'],
    lead: ['I’ll tell you as a friend', 'I wouldn’t repeat this', 'Bear with me', 'I’ve prayed on this', 'It’s a small thing', 'Hear me out'],
    broke: ['“I forgive you,” says Rev. He says it as if he’s adding it to a list.', 'Rev looks at you over his glasses. He isn’t wearing glasses.'],
    kept: ['“Good and faithful,” says Rev. He gives you a mint. It’s the last one.', '“I never doubted it,” says Rev. He had doubted it.']
  },
  dutch: {
    hello: ['Dutch has saved you a chair. You look at it for some time before you sit on it.', '“Have you got a minute?” says Dutch. He’s hiding something behind his back. It’s a biscuit.', 'Dutch shakes your hand. There’s nothing in it. That worries you more.', 'Dutch is laughing at something on the other side of the room. You can’t see what.', '“I haven’t touched your boots,” says Dutch, before you’ve said anything.', 'Dutch puts the kettle on. He has never once made a bad cup of tea.'],
    yes: ['“You’re on,” says Dutch. He spits on his hand. You shake the other one.', '“I’d have done it for nothing,” says Dutch. “Don’t tell me that, though.”', '“Go on, then,” says Dutch. He’s already laughing.'],
    no: ['“No,” says Dutch. “And I’ve heard some good ones.”', '“I would, but I’d never keep a straight face.”', '“Try me when I’ve had my tea.” He’s having his tea.', 'Dutch waits for the punchline. That was all of it.', '“No. I’ve got a bad feeling about it. It’s in my foot.”', '“You’ll have to do better than that,” says Dutch. “I’ve sold worse.”'],
    quiet: ['Dutch taps the side of his nose. He gets his eye.', '“Ask me something I’m allowed to know,” says Dutch.', 'Dutch goes to answer. Then he offers you a biscuit instead.', '“Who’s been talking?” says Dutch. Nobody has.', 'Dutch laughs until you’ve forgotten what you asked.', '“Couldn’t tell you,” says Dutch. He goes on not telling you for a minute or two.'],
    lead: ['This isn’t a joke', 'I’m being serious now', 'You’ll like this', 'Don’t write this down', 'All joking aside', 'Here’s one for you'],
    broke: ['“That’s a good one,” says Dutch. It’s the first time that you’ve seen him not laugh.', 'Dutch has put your chair back in the cupboard.'],
    kept: ['“Well, I’ll be,” says Dutch. He looks behind you for the joke.', 'Dutch shakes your hand. There’s a biscuit in it.']
  }
};
// What they do when you've told them something. It's the same if they believe you and if they don't.
const nods = {
  presidente: ['“The office thanks you for your call.”', 'El Presidente writes it down. He asks how you spell it. It’s your name.', '“That will be in my speech,” says El Presidente. “Not your part.”', 'He nods, slowly, for longer than it needed.'],
  vic: ['“Thank you for telling me,” says Vic. He means it, whatever it is.', 'Vic nods. He goes on nodding while he looks for his glasses.', '“Well,” says Vic. “Well, well.” He folds the cape again.', '“You didn’t have to tell me that,” says Vic.'],
  silk: ['“How delicious,” says Silk. He doesn’t look up from the mirror.', '“And you’re telling me,” says Silk. “I’m touched.”', 'Silk raises one eyebrow. He has practised it.', '“I’ll forget where I heard it,” says Silk.'],
  colt: ['“Right,” says Colt. “Right. Can I tell people?”', 'Colt says it back to himself, under his breath.', '“Thanks for telling me,” says Colt. He looks as if you’ve given him something heavy.', '“Honestly?” says Colt.'],
  birdie: ['Birdie writes it down, and the date.', '“Noted,” says Birdie.', 'Birdie turns back a few pages, and reads something, and turns forward again.', '“Say it again,” says Birdie. You do. She checks it against the first one.'],
  ox: ['Ox thinks about it. You can hear him doing it.', '“Oh,” says Ox.', 'Ox nods. He gives you half of his orange.', '“All right,” says Ox. He looks at his boots, and then at yours.'],
  rev: ['“You did right to tell me,” says Rev. He says that to everybody.', 'Rev closes his eyes. You think that he’s praying. He’s asleep.', '“I’ll carry that for you,” says Rev.'],
  dutch: ['Dutch waits to see if there’s any more. “Is that it?”', '“You’ve got a good face for that,” says Dutch.', 'Dutch stops smiling, to see what it feels like.']
};
export const ack = (pg, id) => turn(nods[id], pg.log.filter((e) => e.k === 'claim' && e.by === 'you' && e.to === id).length - 1);
const mine = (e, id) => [e.a, e.b, e.by, e.to, e.from].includes(id) && [e.a, e.b, e.by, e.to, e.from].includes('you');
const kinds = { hello: ['met'], yes: ['deal', 'tinLoan'], no: ['refused', 'noLoan'], quiet: ['silent', 'unanswered'], lead: ['claim'], broke: ['word', 'return'], kept: ['word', 'return'] };
// Whichever they said longest ago. It goes by how often it has come up, so it survives a reload.
export function says(pg, id, kind) {
  const times = pg.log.filter((e) => kinds[kind].includes(e.k) && mine(e, id)).length;
  return turn(bench[id][kind], Math.max(0, times - 1));
}
// Everything they tell you starts with something that sounds like them, most of the time.
export function told(pg, id, words, key = '') {
  const n = pg.log.filter((e) => e.k === 'claim' && e.by === id && e.to === 'you').length;
  return n % 3 === 1 ? '“' + words + '”' : '“' + turn(bench[id].lead, n + key.length) + '. ' + words + '”';
}
