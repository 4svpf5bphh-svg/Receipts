// Words for section 5 (Connie), section 6 (the gun), and section 7 (the coach).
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
  }
};
