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
          ? 'It’s over. You owe {X} one.'
          : `{X}’s Body down ${-c.mateBody}. ${Math.round(c.receiptOdds * 100)}% that you get a receipt for it.`];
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
  },
  fake: {
    place: () => 'bar',
    face: () => '',
    view: () => ({
      h: '“Is it fake?”',
      lines: ['“My brother-in-law says it’s all fake,” says a man at the bar. He lays bricks. He’s got his brother-in-law with him, and four more. The whole room has stopped talking. “Go on, then. Do it to me.”']
    }),
    choice(S, w, c) {
      if (c.k === 'hold') {
        return ['Put a hold on him', `${Math.round(c.odds * 100)}%. Win: ${statText(c.win).join(', ')}. Lose: ${statText(c.lose).join(', ')}. Losing to a man in a bar is the worst thing you can do for the business.`];
      }
      if (c.k === 'tough') return ['Ask {X} to show him', 'You owe {X} one.'];
      const pay = c.cost?.cash ? `$${-c.cost.cash}. ` : '';
      return ['Buy him a drink', `${pay}${Math.round(c.courtOdds * 100)}% that one of the boys sees, and you’re up in court.`];
    },
    outcome(S, w) {
      if (w.answer === 'hold') {
        return w.lucky
          ? 'He says that it isn’t fake. He says it several times, quite high up. You let him go, and he buys the drinks.'
          : 'He lays bricks all day. He picks you up, and puts you on the bar, among the towels. Nobody laughs. It’d be better if they laughed. The booker knows by breakfast.';
      }
      if (w.answer === 'tough') return '{X} finishes what {he}’s eating first. It takes about four seconds. The brother-in-law says that he never said fake, he said fixed.';
      return 'He takes it. “Thought so,” he says to the others. You talk about bricks for an hour.' +
        (w.out?.seen ? ' One of the boys was by the cigarette machine. He puts his glass down, and leaves.' : '');
    }
  },
  hotelBill: {
    place: () => 'motel',
    face: (S, w) => w.who,
    view: () => ({
      h: 'The hotel bill',
      lines: ['There’s a television in the car park. It was in room 14. The night manager’s got everybody’s bags behind the desk, and he’s sitting on yours. “Sixty dollars,” he says. “Then I ring my cousin. He’s got a uniform.” You know that it was {X}. So does the television.']
    }),
    choice(S, w, c) {
      if (c.k === 'pay') return ['Pay him', c.off ? shortOf(S, c.need) : `$${c.need}. Word up ${c.cost.word}. {X} owes you $${c.owedCash}.`];
      if (c.k === 'tell') return ['Tell him who it was', `${join(statText(c.cost))} Receipt from {X}.`];
      return ['Go out of the window', join(statText(c.cost))];
    },
    outcome(S, w) {
      if (w.answer === 'pay') return 'He counts it twice, and slides the bags out one at a time. Everybody says that they’ll see you right. {X} says it the loudest.';
      if (w.answer === 'tell') return 'He crosses the corridor and bangs on {X}’s door. {He} looks past him, at you. {He} doesn’t say anything. {He} nods, as if you’d told {him} the time.';
      return 'It’s only one floor. You land on the television. You’ll be wearing somebody else’s boots at {next}, and they’re a seven.';
    }
  },
  wrongDoor: {
    place: () => 'corridor',
    face: (S, w) => w.who,
    view: () => ({
      h: 'The wrong door',
      lines: ['They’ve given you the wrong key, and it works. {X}’s in there, with somebody who’s married to the man who owns the hall. Nobody says anything. There’s a man at the end of the corridor with a camera, pretending to look for the stairs.']
    }),
    choice(S, w, c) {
      if (c.k === 'shut') return ['Shut it', `${Math.round(c.odds * 100)}% that {X} saw you, and owes you one.`];
      if (c.k === 'film') return ['Buy the film', c.off ? shortOf(S, c.need) : `$${c.need}. You get a photograph of {X}.`];
      return ['Tell everybody at breakfast', 'Two of the others like you more. Receipt from {X}. Photograph of {X} on the table.'];
    },
    outcome(S, w) {
      if (w.answer === 'shut') {
        return w.lucky
          ? 'At breakfast {X} passes you the salt before you’ve asked for it. {He} knows what {he} owes you.'
          : 'You go down and get the right key. In the morning {X} asks if you slept well. You say yes. {He} says yes as well.';
      }
      if (w.answer === 'film') return 'Fifteen dollars. He throws in the ones of the car park. It’s {X}, no question. There’s even the number on the door.';
      return 'It takes as long as the toast does. {X} comes in, and it goes quiet. Then {T} asks {him} how the hall is.';
    }
  },
  snake: {
    place: () => 'motelroom',
    face: () => '',
    view: () => ({
      h: 'The snake in the bath',
      lines: ['There’s a python in your bath. He’s about as long as the room. There’s a note on the taps: “BACK MONDAY. HE’S HAD HIS TEA.” The fair’s in town.']
    }),
    choice(S, w, c) {
      if (c.k === 'leave') return ['Leave him to it', join(statText(c.cost))];
      if (c.k === 'bed') return ['Put him in {X}’s bed', `${Math.round(c.odds * 100)}%. Win: ${statText(c.win).join(', ')}. Lose: ${statText(c.lose).join(', ')}.`];
      return ['Ring the desk', join(statText(c.cost))];
    },
    outcome(S, w) {
      if (w.answer === 'leave') return 'You wash at the sink. He watches. About three o’clock you hear him turn over.';
      if (w.answer === 'bed') {
        return w.lucky
          ? 'You hear the door, and the light, and then nothing for a long time. Then {X}, very quietly, says “Hello.” {He} keeps him till Monday.'
          : 'He won’t be carried. By the time that you’ve got the middle through the door, the front’s in your bed. He stays there.';
      }
      return '“Which room?” she says. You tell her. “Oh, he likes that one,” she says.';
    }
  },
  cells: {
    place: (S, w) => w.step === 'done' && w.answer === 'pay' ? 'police' : 'phonebox',
    face: (S, w) => w.who,
    view: (S, w) => ({
      h: 'The call from the cells',
      lines: [w.who === 'presidente'
        ? 'It’s ten to four, and it’s a sergeant. “I’ve got a gentleman here in a mask,” he says. “We need a photograph for the form, and he says that’s his face.” Behind him, somebody is explaining the law. He’s explaining it very well. “Is there somebody who could collect him? Please?”'
        : 'It’s ten to four. “It’s me,” says {X}. {He}’s ringing from the station at {town}. There was a man, and a car, and it’s the man’s car. They want forty dollars, or they’ll keep {him} for the judge. The judge isn’t in a hurry.']
    }),
    choice(S, w, c) {
      if (c.k === 'pay') return ['Drive over and pay', c.off ? shortOf(S, c.need) : `$${c.need}. {X} owes you one.`];
      if (c.k === 'booker') return ['Ring the booker', `Office up ${c.cost.office}. {X}’s Office down ${-c.themOffice}. Receipt from {X}.`];
      return ['Go back to sleep', c.champ
        ? `The booker fetches the belt. {X}’s Body down ${-c.themBody}, Office down ${-c.themOffice}. Receipt from {X}.`
        : '{X} misses {next}. Receipt from {X}, collected first.'];
    },
    outcome(S, w) {
      const pres = w.who === 'presidente';
      if (w.answer === 'pay') {
        return pres
          ? 'The sergeant holds the door for him. On the form, under Name, it says El Presidente. Under Occupation, it says the same. “Good people,” he tells you, in the car. “I may keep them on.”'
          : '{He} comes out with no laces in. {He} doesn’t say a word till the bridge. “I’ll remember that,” {he} says. {He} looks as though {he} will.';
      }
      if (w.answer === 'booker') {
        return pres
          ? 'The booker fetches him. He says that it was forty minutes each way, and that he was thanked for his loyalty.'
          : 'The booker says one word, and puts the phone down. {X} is out by six. The booker drove {him} himself, and talked all the way.';
      }
      const base = pres
        ? 'He stays, and he tells everybody that he was inspecting it. He knows that it was you who was asked.'
        : '“Hello?” says {X}. You put it down. You lie there. It doesn’t ring again, and that’s worse.';
      return base + (w.out?.champ ? ' The booker finds out at seven. He goes to fetch his belt, and brings {X} back with it.' : '');
    }
  }
};
