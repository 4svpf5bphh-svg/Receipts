// Words for section 5 (Connie), section 6 (the gun), and section 7 (the coach).
import { N } from './people.js';
import { statText } from './wild.js';

const join = (list) => list.filter(Boolean).join('. ') + (list.filter(Boolean).length ? '.' : '');
const shortOf = (S, need) => `It’s $${need}, and you’ve got $${S.people.you.cash}.`;

const TIP_TEXT = {
  stop: '“{X}’s been telling people that {he}’ll make sure {T} doesn’t get the belt.”',
  receipt: '“{X} hasn’t forgotten what {T} did. {He}’s still waiting for {his} turn.”',
  dig: '“{X} had a quiet word with the booker about {T}.”'
};

export const MORE_PAGES = {
  connie1: {
    place: () => 'corridor',
    face: () => 'connie',
    view: () => ({
      h: 'The ice machine',
      lines: ['There’s a woman sitting on the ice machine with her shoes in her hand. Further down, a man’s trying the doors, one at a time. “Can I stand in yours for ten minutes?” she says. “I’m Connie. I’m not working. I was, and I’ve stopped, and he hasn’t.”']
    }),
    choice(S, w, c) {
      if (c.k === 'in') {
        return ['Let her in', `Word up ${c.cost.word}. ${Math.round(c.photoOdds * 100)}% that somebody gets a picture of her leaving.`];
      }
      if (c.k === 'man') {
        return ['Go and talk to the man', `${Math.round(c.odds * 100)}%. Win: ${statText(c.win).join(', ')}. Lose: ${statText(c.lose).join(', ')}.`];
      }
      return ['“Try the desk.”', 'Nothing happens to you.'];
    },
    outcome(S, w) {
      if (w.answer === 'in') {
        return 'She stands with her back to the door until he’s gone. She does nine clues of your crossword, in pen. “Eleven down’s wrong,” she says. “Thank you.”' +
          (w.out?.photo ? ' There’s a flash in the corridor when she goes.' : '');
      }
      if (w.answer === 'man') {
        return w.lucky
          ? 'He says that he’s lost. You show him the stairs. When you come back, she’s put her shoes on. “You didn’t have to,” she says. “Most people say that they would’ve.”'
          : 'He isn’t lost. You slow him down for long enough. In the morning there’s a bag of ice outside your door, with a towel round it.';
      }
      return 'She looks at you for a second. “It was the desk who sent him,” she says. She goes down the fire stairs, without her shoes on.';
    }
  },
  connie2: {
    place: () => 'phonebox',
    face: () => 'connie',
    view: (S, w) => ({
      h: 'The film',
      lines: [
        '“It’s Connie. From the ice machine.” The night porter’s been letting the room next to hers to a man with a camera. There’s a hole behind the picture of the boat. He’s been doing it for months. “I’m on it,” she says. “So’s half the card. ' +
        (w.mine ? 'So are you.”' : 'You aren’t. {X} is.”') + ' She’s got a plan. It’s quite a good one.'
      ]
    }),
    choice(S, w, c) {
      const reward = w.mine ? 'Your film’s burnt.' : 'You get {X}’s photograph.';
      if (c.k === 'talk') {
        return ['Keep the porter talking', `He likes wrestling. ${Math.round(c.odds * 100)}%. Win: ${reward} Lose: ${statText(c.lose).join(', ')}.`];
      }
      if (c.k === 'pay') return ['Give her the money for it', c.off ? shortOf(S, c.need) : `$${c.need}. ${reward}`];
      return ['Stay out of it', w.mine ? 'She does it on her own, and burns yours.' : 'She does it on her own.'];
    },
    outcome(S, w) {
      const strip = w.mine
        ? 'She burns it in the sink, a foot at a time. You’re on about four inches of it.'
        : 'She cuts out a strip, and gives it to you. “That’s {X},” she says. “I don’t want it in the house.”';
      if (w.answer === 'talk') {
        return w.lucky
          ? ['You tell him the one about the bear. It’s got four parts. Halfway through the third, you see Connie cross the car park with a biscuit tin.', strip]
          : 'He’s heard the one about the bear. He goes back early. He still sells it to her. He wants more for it now, and he tells people what you’re like.';
      }
      if (w.answer === 'pay') {
        return ['“It’s a loan,” says Connie. She writes it down in a book, under your name, and shows you.', strip];
      }
      const line = '“All right,” she says. She doesn’t sound surprised. She does it by herself, on the Tuesday.';
      return w.mine ? [line, strip] : line;
    }
  },
  connie3: {
    place: (S, w) => w.helped ? 'connies' : 'town',
    face: (S, w) => w.helped ? 'connie' : '',
    view: (S, w) => {
      if (!w.helped) {
        return {
          h: 'The Courier',
          lines: ['There’s a new piece in the Courier. It’s about the motels on the route, and the people who work in them. It’s good. There’s a wrestler in the fourth paragraph. A woman asked for help, it says, and they told her to try the desk. It’s got your name in it. She’s spelt it right.']
        };
      }
      const lines = ['It’s Connie’s now, the diner on the Halloway road. She’s bought it. It took her nine years. There’s a crossword on the counter, in pen. “Sit down,” she says. “You look terrible. It’s on the house, and don’t tell the others.” While you eat, she tells you what she heard at the next table.'];
      if (w.tip) lines.push(TIP_TEXT[w.tip.kind]);
      if (w.loan) lines.push('There’s an envelope under the plate. It’s all there.');
      return { h: 'Connie’s', lines };
    },
    choice(S, w, c) {
      return [w.helped ? 'Thank her' : 'Fold the paper', join(statText(c.cost))];
    },
    outcome: () => ''
  },
  gunBonnet: {
    place: () => 'carnight',
    face: (S, w) => w.who,
    view: (S, w) => {
      const r = S.receipts.find(q => q.by === w.who && q.on === 'you');
      const age = w.age ?? (r?.show ? S.show - r.show : 0);
      const wait = age >= 4 ? ' He’s waited a long time to say it, and he says it very quietly.' : '';
      return {
        h: 'On the bonnet',
        lines: [`{X}’s sitting on the bonnet of your car. He’s got a gun on his knee. It isn’t pointing at anything. He’s sober. “{town},” he says. “${w.moneyWhy ? 'You said that you’d see me right.' : 'You know what you did.'}”${wait}`]
      };
    },
    choice(S, w, c) {
      if (c.k === 'pay') return ['Give him tonight’s money', c.off ? 'You haven’t got tonight’s pay left.' : `$${-c.cost.cash}. The receipt’s settled.`];
      if (c.k === 'say') return ['Say what you did', `The receipt’s settled. ${join(statText(c.cost))}`];
      return ['Tell him to put it away', `${Math.round(c.odds * 100)}%. Win: ${statText(c.win).join(', ')}, and the receipt stays. Lose: ${statText(c.lose).join(', ')}.`];
    },
    outcome(S, w) {
      if (w.answer === 'pay') return 'He doesn’t count it. He puts it in one pocket and the gun in the other. “That’s that, then,” he says. His hands are shaking. So are yours.';
      if (w.answer === 'say') return 'You say it. There are four people by the stage door, and they all hear. It’s shorter than you thought it would be. He gets down off the car.';
      return w.lucky
        ? 'He looks at it for a while. Then he wraps it in his towel, and puts it in his bag. Neither of you ever tells anybody.'
        : 'He holds his other hand out for your keys. You give him your keys.';
    }
  },
  gunTakings: {
    place: () => 'office',
    face: () => '',
    view: () => ({
      h: 'The takings',
      lines: ['The office door’s open. The lady who does the tickets is standing against the wall, with her hands up. There’s a boy with a gun, and he’s about nineteen. The cash box is open. He looks round and sees you, and now it’s pointing at you.']
    }),
    choice(S, w, c) {
      if (c.k === 'pay') return ['Give him your envelope', c.off ? 'You haven’t got tonight’s pay left.' : join(statText(c.cost))];
      if (c.k === 'still') return ['Stand still', join(statText(c.cost))];
      return ['Talk to him', `${Math.round(c.odds * 100)}%. Win: ${statText(c.win).join(', ')}. Lose: ${statText(c.lose).join(', ')}.`];
    },
    outcome(S, w) {
      if (w.answer === 'pay') return 'You put it on the desk, and slide it over. He takes it, and he goes. He leaves the box. The lady sits down on the floor. It’s a while before she’ll let go of your sleeve.';
      if (w.answer === 'still') return 'He takes the box, and walks out backwards. The door bangs. Nobody moves for about a minute. Then the telephone rings, and you all jump.';
      return w.lucky
        ? 'You ask him his name. He tells you. You tell him yours, and he says that he knows, he’s got the poster. He puts it down on the desk, and starts to cry.'
        : 'You ask him his name. He says to shut up. He takes the box, and holds his hand out for your envelope. You can’t feel your legs until you’re back at the car.';
    }
  },
  coach: {
    place: () => 'coach',
    face: (S, w) => w.who,
    view: () => ({
      h: 'The coach',
      lines: ['The booker’s hired a coach to take everybody for a steak and back. There’s a bar on it. It was meant to be a treat. That was four hours ago. Somebody’s singing, somebody’s crying, and the driver’s stopped looking in the mirror. {T}’s asleep by the window. {X}’s got Mrs Lamb’s scissors.']
    }),
    choice(S, w, c) {
      if (c.k === 'front') return ['Sit at the front with the booker', `${join(statText(c.cost))} {T}’s Over down ${-c.hair}.`];
      if (c.k === 'back') return ['Go to the back', `${join(statText(c.cost))} Receipt from {T}. ${Math.round(c.courtOdds * 100)}% that you’re up in court for it.`];
      return ['Take the scissors off him', `${join(statText(c.cost))} {T} likes you more, {X} less.`];
    },
    outcome(S, w) {
      if (w.answer === 'front') return 'He talks about drains, all the way back. You look straight ahead. You can hear it, behind you: it sounds like somebody cutting a rope. When the lights go on, {T} puts his hand up to his head.';
      if (w.answer === 'back') return '“Hold the torch,” says {X}. You hold the torch. It’s very funny. Then the lights go on, and {T} puts his hand up to his head, and it’s the least funny thing that you’ve ever seen.';
      return 'It takes two goes, and you’ve got a cut on your hand. The driver brakes, and everybody falls over. {T} wakes up. “What did I miss?” he says.';
    }
  }
};

export function wildMemory(S) {
  const w = S.wild;
  if (!w) return null;
  if (w.talkedGun) return { who: 'you', text: 'You asked a boy his name, and he told you.' };
  if (w.connie === 'helped') return { who: 'you', text: 'There’s a stool at Connie’s with nobody on it. It’s yours.' };
  if (w.satWith) return { who: w.satWith, text: `Somebody sat up with ${N(w.satWith)}. He’s never said who.` };
  if (w.rooms >= 4) return { who: 'you', text: 'You went through every door that was open. You can’t remember what was behind most of them.' };
  if (w.rooms >= 2) return { who: 'you', text: 'There’s a photograph of you laughing. You don’t know what at.' };
  if (w.doors > 0 && !w.rooms && w.shut === w.doors) {
    return { who: 'you', text: 'Every time the door was open, you shut it. You heard some good songs.' };
  }
  return null;
}
