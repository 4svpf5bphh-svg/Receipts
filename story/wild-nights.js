// Words for section 3 (heel heat) and section 4 (bar and motel).
import { N, statText } from './wild.js';

const join = (list) => list.filter(Boolean).join('. ') + (list.filter(Boolean).length ? '.' : '');
const shortOf = (S, need) => `It’s $${need}, and you’ve got $${S.people.you.cash}.`;

export const NIGHT_PAGES = {
  carMan: {
    place: () => 'carnight',
    face: () => '',
    view: () => ({
      h: 'The man by your car',
      lines: ['There’s a man leaning on your car. He didn’t like what you did tonight, and he’s been thinking about it since the bell. He’s got the starting handle off his own van. “Not so big out here,” he says. He isn’t small.']
    }),
    choice(S, w, c) {
      if (c.k === 'hit') {
        const pct = Math.round(c.odds * 100);
        return ['Hit him first', `${pct}%. Win: ${statText(c.win).join(', ')}. Lose: ${statText(c.lose).join(', ')}.`];
      }
      if (c.k === 'mate') {
        return ['Let {X} have a word', c.tough
          ? `It’s over. You owe ${N(w.who)} one.`
          : `${N(w.who)}’s Body down ${-c.mateBody}. ${Math.round(c.receiptOdds * 100)}% that you get a receipt for it.`];
      }
      return ['Go back in and wait', join(statText(c.cost))];
    },
    outcome(S, w) {
      if (w.answer === 'hit') {
        return w.lucky
          ? 'He sits down in a puddle, and stays there. By the time that you’ve got the engine going, there are eleven people who saw it. By {next}, there’ll be fifty.'
          : 'You get one in. He gets four, and the handle. He drives off with his lights off, and you find your keys with your fingers.';
      }
      if (w.answer === 'mate') {
        return w.out?.tough
          ? '{X} walks over, and says something quietly. The man looks at the handle as if somebody else had put it there. Then he goes home.'
          : '{X} gets as far as “Now then.” You both get him off in the end. {X} holds a handkerchief to it, all the way to the motel.';
      }
      return 'You sit on a crate till he gives up. The lads taking the ring down say goodnight to you, one at a time. They’re all very polite.';
    }
  },
  carCrowd: {
    place: () => 'carcrowd',
    face: () => '',
    view: () => ({
      h: 'The crowd round the car',
      lines: ['There are sixty of them round your car, and it’s rocking. They paid to see you lose, and they’d like it in person. A policeman’s watching with his arms folded. He’s enjoying it. “I could have a word,” he says, and looks at your coat pocket.']
    }),
    choice(S, w, c) {
      if (c.k === 'pay') return [`$${c.need} to the policeman`, c.off ? shortOf(S, c.need) : `$${c.need}. It works.`];
      if (c.k === 'drive') return ['Drive', `${Math.round(c.odds * 100)}%. Win: Over up ${c.win.over}. Lose: $${c.loseBill} bill for the glass, due in two shows.`];
      return ['Sit there till they get cold', join(statText(c.cost))];
    },
    outcome(S, w) {
      if (w.answer === 'pay') return 'He says “Home, please,” once, in an ordinary voice. They all go home. You could have had that for nothing, if they’d liked you.';
      if (w.answer === 'drive') {
        return w.lucky
          ? 'They hold on till second gear. The last one off is a woman of about seventy. She’s still shouting in the mirror.'
          : 'Half a brick comes in through the back window, and sits next to you like a passenger.';
      }
      return 'It takes until two. One of them brings the others soup. They don’t offer you any.';
    }
  }
};
