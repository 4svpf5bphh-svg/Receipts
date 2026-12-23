import { plans } from './plans.js';
import { VOICE } from './voices/index.js';

// Pick by the number of times these two have heard this answer, even after a reload.
const bench = {
  presidente: {
    hello: [
      'El Presidente introduces you to the room. You were here first.',
      '“I have kept you a seat.” He brushes the dust off it.',
      '“You’re just in time for the vote.”'
    ],
    yes: ['“Agreed. Have you a pen?”', 'El Presidente raises your hand. “A wise choice.”', '“Let the record show I said yes.”'],
    no: [
      '“No. But I loved hearing it.”',
      '“I put it to the cabinet.” He opens his locker and looks in. “No.”',
      'El Presidente raises one hand until there is silence. It was quiet already. “No.”',
      '“Defeated by one vote.”',
      '“The cabinet has resigned over less.”',
      'El Presidente shakes his head. So does the man sweeping up.'
    ],
    quiet: [
      '“No further questions.” That was the first one.',
      'He gives you a full answer. Afterwards, you can’t find one in it.',
      'El Presidente waves to somebody behind you. There is nobody behind you.',
      '“The minutes are sealed.”',
      '“Ask me when we’re alone.” You are.',
      'He thanks you warmly for asking.'
    ],
    lead: ['For the record', 'I give you my word', 'Let the people hear', 'I’ve said this before', 'Print it', 'You can quote me'],
    saw: ['I saw it', 'I was there', 'I saw it myself', 'I had a front seat', 'I watched', 'I looked twice']
  },
  vic: {
    hello: [
      'Vic takes a pin out of his mouth. “I was just thinking of you.”',
      '“Come in out of the draught.” Vic shuts the door on the end of his cape.',
      'Vic has brought two flasks. He unscrews the lid of each to see which one is yours.',
      'Vic has a chair ready for you. It has his name on it in gold paint.',
      '“How are things at home?” Vic actually waits for you to tell him.'
    ],
    yes: [
      '“Done. Give me that hand. There, the good one.”',
      'Vic gives you his word. Then he gives it to you again, in case you missed it.',
      '“You can tell them I agreed. Tell them I was pleased to.”'
    ],
    no: [
      '“No. There, I’ve said it. I thought we might be here all night.”',
      '“I’ve gone and promised too much of myself again. Ask me tomorrow.”',
      '“It’s a very nice offer. I wish you’d come to me first.”',
      'Vic holds your hand a moment. “I’m afraid I can’t.”',
      '“I’d like to do it for you. It’s the doing it that bothers me.”',
      '“There’s a man in the next room who’d do that for you. I wish I was him.”'
    ],
    quiet: [
      'Vic takes the stitching of his cape between finger and thumb.',
      '“I’ll tell you when I’ve given it a little thought.”',
      'Vic goes to shut the door. When he comes back he has a different subject.',
      '“I’m going to disappoint you.” He does.',
      'Vic puts his hearing aid back in its little box.',
      '“Can I get you a tea?” He is out of the door before you can answer.'
    ],
    lead: [
      'I ought to tell you first',
      'This is as far as it goes',
      'You’ve always been decent to me',
      'I’ll set your mind at rest',
      'I’d want somebody to tell me',
      'Do me the kindness of listening'
    ],
    saw: [
      'I saw it myself',
      'I happened to be there',
      'I was right beside it',
      'I saw it quite by chance',
      'I had a very good look',
      'I saw it. I wish I hadn’t'
    ]
  },
  silk: {
    hello: [
      'Silk makes a space on the bench with one long sweep of his foot.',
      '“I was expecting somebody else.” Silk puts his shirt back on.',
      'Silk gives you the little mirror to hold. “Up a bit.”',
      'Silk has put his chair where the light falls. He indicates somewhere for you to stand.',
      '“Let’s hear it.” Silk turns the radio down one click.'
    ],
    yes: [
      '“Good. I want you to remember how easy that was.”',
      'Silk shakes hands. You get a little of the colour off his wrist.',
      '“I’ll take it. I always did like a private sale.”'
    ],
    no: [
      '“Why don’t we do it the other way round? You ask me again and I walk off.”',
      '“At those prices I’ll carry on being my own best friend.”',
      '“No. Keep the idea, though. Try it on a taller man.”',
      'Silk puts his hand into yours and moves it neatly out of his way.',
      '“I turned that down in a better class of establishment only last week.”',
      '“Lovely doing no business with you.”'
    ],
    quiet: [
      'Silk is suddenly very interested in the back of his head.',
      '“That information would come with a much nicer chair.”',
      '“Where would we be if I told everybody everything?”',
      'Silk mimes doing up a zip. He goes halfway and sticks.',
      '“Try the evening edition.”',
      'Silk turns the radio back up.'
    ],
    lead: [
      'Here’s the good bit',
      'You can have this one free',
      'Write it on your cuff',
      'Tell the gentleman from the paper',
      'I know what you’re going to ask',
      'A little something for the journey'
    ],
    saw: [
      'I was there',
      'I got a good look',
      'I had a front row seat',
      'I saw the whole thing',
      'I saw it with these expensive eyes',
      'I looked. Of course I looked'
    ]
  },
  colt: {
    hello: [
      '“Is this your spot?” Colt has already moved twice.',
      'Colt is reading the board backwards in the mirror. He mouths your name.',
      'Colt holds out his hand. “Hello again.” You have just come in together.',
      '“Can I ask you something?” He has forgotten what it was.',
      'Colt has brought a pencil to the talk. He has sharpened both ends.'
    ],
    yes: [
      '“Yes please. Sorry. Yes.” He writes it on his wrist.',
      '“I’ll remember. Do you want me to run through it?”',
      'Colt shakes your hand so hard it undoes his watch.'
    ],
    no: [
      '“I don’t think I’d be much use to you. Doing that, I mean.”',
      '“I’d better say no while I can still remember why.”',
      '“Sorry. I practised saying that on the way over.”',
      '“No thank you.” He looks to see how you took it.',
      '“I’d be letting somebody down. I know I’m doing that now as well.”',
      'Colt puts his hands behind his back. “I can’t.”'
    ],
    quiet: [
      '“I never heard anything about that. Was I meant to?”',
      'Colt gives the question a good long think. You get a shake of the head.',
      '“I could ask for you.” He looks round for somebody who might know.',
      '“I don’t know enough to tell you.”',
      '“I’m sorry. I thought I knew for a minute.”',
      '“Would you believe I was just going to ask you that?”'
    ],
    lead: [
      'I think I can tell you',
      'I was going to say',
      'Here goes',
      'You did ask me',
      'I hope this helps',
      'Let me get this right'
    ],
    saw: [
      'I saw it myself',
      'I was standing right there',
      'I had a look',
      'I saw it when I went in',
      'I saw it. I didn’t touch it',
      'I saw it quite clearly'
    ]
  },
  birdie: {
    hello: [
      'Birdie holds up one finger. She gets to the end of the column and folds the paper.',
      'Birdie has marked her half of the bench with a strip of tape.',
      '“Come round this side. I hate talking to people in mirrors.”',
      'Birdie taps the place next to her with the back of her brush.',
      '“You’ve got till I get this boot on.” The lace has gone inside the tongue.'
    ],
    yes: [
      '“Done. Now we both know.”',
      '“All right.” Birdie takes the pencil from behind your ear and makes a note.',
      'Birdie puts out her hand. “Once is enough.”'
    ],
    no: [
      '“Leave it. We could both do better.”',
      '“I’d be doing all the work. I can do that on my own.”',
      'Birdie reads it back to you very slowly. “Hear it now?”',
      '“No. You can tell them I said it twice.”',
      '“I’ve made that mistake. I got a dressing gown out of it.”',
      '“Take your hand back. You’ll want it later.”'
    ],
    quiet: [
      'Birdie folds the paper the other way and carries on reading.',
      '“Ask the person who’d know.”',
      'Birdie keeps her pencil moving. “Pass.”',
      '“I’ve got nothing for you on that.”',
      'She shakes her head once. The conversation carries on round you.',
      '“If I knew, I’d tell you.”'
    ],
    lead: ['Here it is', 'Listen once', 'You asked me straight', 'Get this right', 'Just between the two of us', 'I’ll make it easy'],
    saw: ['I saw it', 'I was there', 'I took a look', 'I was close enough to touch it', 'I saw it myself', 'I looked twice']
  },
  ox: {
    hello: [
      'Ox takes a coat off the peg and puts it on the cold bench for you.',
      'The bench comes up at your end when Ox sits down.',
      '“Mind the tea.” There is a saucer on the floor between his boots.',
      'Ox offers you a pear. It has been in his pocket all afternoon.',
      'Ox looks up. The little chair underneath him makes a noise.'
    ],
    yes: ['“Right you are.” Ox takes your hand very carefully.', '“I’ll see to it.”', 'Ox nods. Then he remembers the hand.'],
    no: [
      '“Best leave it.”',
      'Ox looks at the hand. “Sorry.”',
      '“Can’t do that.”',
      'Ox shakes his head. The bench moves under you.',
      '“Ask somebody else.”',
      'He puts his gloves back on. “No.”'
    ],
    quiet: [
      'Ox picks up his tea. The spoon is still in it.',
      'Ox looks at you for a long time. Then he goes back to his boot.',
      'He breaks an apple in half. You get the bit with the stalk.',
      'Ox moves his bag so you can sit down. You sit.',
      'He passes you the milk. There is very little left in it.',
      'The bench creaks. That is all you get.'
    ],
    lead: ['Right', 'Well', 'Listen', 'Here', 'All right', 'Once'],
    saw: ['Saw it', 'I was there', 'I looked', 'Seen it myself', 'Had a look', 'I saw']
  }
};
const short = (s) => s && s.split(/\s+/).length <= 25;
export function atBench(pg, id, kind) {
  const old = VOICE[id],
    extra = bench[id];
  const choices =
    kind === 'hello' ? [...old.hello, ...old.about, ...extra.hello] : kind === 'yes' ? [...old.yes, ...extra.yes] : extra[kind];
  const event = { hello: 'met', yes: 'deal', no: 'refused', quiet: 'silent' }[kind];
  const times = pg.log.filter(
    (e) => e.k === event && [e.a, e.b, e.by, e.to].includes(id) && [e.a, e.b, e.by, e.to].includes('you')
  ).length;
  const lines = choices.filter(short);
  return lines[Math.max(0, times - 1) % lines.length];
}

export function spoken({ by, c, prior = 0 }, fact) {
  if (by === 'presidente' && c.who === by && c.k === 'case' && c.src === 'say')
    return c.v
      ? '“I’m going to leave you all at a garage,” says El Presidente. He pats your arm. “I’ve been very open about it. My case is packed.”'
      : '“I’m staying to the end,” says El Presidente. “They’d never cope. My case is open.”';
  const voice = bench[by],
    intro = c.src === 'saw' ? voice.saw : voice.lead;
  const lead = intro[prior % intro.length];
  if (c.k === 'plan' && c.who === by && c.src === 'say' && plans[c.v]) {
    const old = (VOICE[by].plan[c.v] || []).filter(short);
    const chosen = prior % (old.length + plans[c.v].length);
    if (chosen < old.length) return old[chosen];
    return '“' + lead + '. ' + plans[c.v][chosen - old.length] + '”';
  }
  return '“' + lead + '. ' + fact + '”';
}
