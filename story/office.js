// The booker, the microphone, the referees, the man at the fire door, and the cupboard.
import { fill, nth, obj, turn, WHO } from './people.js';

export const bookerHello = ['The booker’s writing in his little black book. He holds up a finger, and finishes the word.', '“Shut the door,” says the booker. “Not from the inside.” Then he laughs, and you’re allowed in.', 'The booker keeps his hat on indoors. He says that it saves time.', '“I was just thinking about you,” says the booker. He’s got a list in front of him. He turns it over.'];
const ODDS = { yes: 'He’d probably say yes', maybe: 'He might', doubt: 'You’d have to be lucky', no: 'Not a chance yet' };
export const bookerLabel = (o) => ({
  belt: ['Ask about the belt', `You’re ${nth(o.n)} in line. Find out what it would take`], finish: ['Ask to win tonight', 'You’re booked to lose. ' + ODDS[o.odds]],
  cigars: ['Give him the cigars', 'He’ll think a lot more of you'], errand: ['Run an errand for him', 'He’ll like it. The boys won’t'], advance: ['Ask for an advance', `$${o.n} now. $65 back in two shows`]
}[o.k]);
const NEED = {
  next: ['“You’re next,” says the booker. “Don’t break anything.”'], soon: ['The booker looks at the list, and moves something with his pencil. “Soon,” he says. He might mean you.'],
  crowd: ['“They don’t know who you are yet,” says the booker. “Go and tell them.” He means the microphone. He means better matches as well.'],
  trust: ['“I don’t know you,” says the booker. “Do as you’re told for a bit, and I might.”'], wait: ['“There’s a queue,” says the booker. He shows it to you. “You’re in it. That’s good.”']
};
export function bookerSays(S, s) {
  if (s.k === 'belt') return [turn(NEED[s.need], s.r), `You’re ${nth(s.n)} in line.`];
  if (s.k === 'finish') return s.good ? ['He looks at you, and then at the board. He rubs out one name, and writes it in again on the other side of the line.', 'You’re booked to win.'] : ['“No,” says the booker. He says it kindly. He writes down that you asked.'];
  if (s.k === 'cigars') return ['He puts them in his drawer without looking at them. Then he opens the drawer, and looks at them.'];
  if (s.k === 'errand') return turn([['You pick up Chip’s luggage from the station. There are five of them. One’s just shampoo.'], ['You wash the booker’s car. He watches from the window, and points at a bit.'], ['You drive to the printer’s and back. He’s spelt “wrestling” two ways on the same poster.']], s.r);
  return ['He counts out fifty dollars, and writes down sixty-five.'];
}
export const micLabel = (S, o) => ({
  sell: ['Sell tonight’s match', `You against ${obj(o.who)}. Makes the crowd want it`], call: [`Call out ${obj(o.who)} for the belt`, 'If they like it, you move up the line'], truth: [`Tell them what ${obj(o.who)} did`, 'The truth, into a microphone. You’ll end up in court']
}[o.k]);
const SELL = {
  face: ['You tell them that you’re doing it for them. You point at the cheap seats. The cheap seats go mad.', 'You do the voice. A boy in the front row does it back to you, and does it better.'],
  heel: ['You tell them what you think of their town. They’ve been thinking the same for years, but nobody’s supposed to say it.', 'You tell them that you’ve parked across the ambulance bay. They’ll be talking about it for months.']
};
export function micSays(S, s) {
  const f = (t) => fill(t, { X: s.x });
  if (s.k === 'sell') return s.good ? [turn(SELL[s.side], s.r)] : ['You say “Hello, Port Calder”, wherever you are. There’s a cough.'];
  if (s.k === 'call') return s.good ? [f('“You’ve got something of mine, {X},” you say. The noise goes on for so long that you forget the next bit. You don’t need it.')] : [f('You call {X} out. The microphone cuts out halfway. You finish it anyway, to the first two rows.')];
  return [f('You don’t do the voice. That’s how they know. You tell them what {X} did, and when. It’s very quiet. Then it isn’t.')];
}
export const refLabel = { teddy: ['Buy Teddy a drink', '$15. He’ll miss what you do, and count what you like'], dot: ['Tell Dot where it hurts', 'She’ll strap you up'], norris: ['Ask Norris about his round', 'He’s a postman. The boys like people who ask'] };
export function refSays(s) {
  return { bought: ['“That’s very decent of you,” says Teddy. It’s gone before the glass has stopped moving. “I do find that my eyes get tired.”'], taken: ['“Somebody got here first,” says Teddy. He’s ever so sorry. He tells you that he’d have preferred you.'], dot: ['Dot straps you up without saying anything. She’s quick. “If I ask you what day it is, I’m not being friendly,” she says.'], norris: ['There’s a dog at number nine. It takes a while. Norris can’t be bought, but he can be listened to.'] }[s.k];
}
// Written straight. No jokes, and no amounts.
export const pillSays = (n) => n === 1 ? ['He’s waiting by the fire door. He doesn’t ask your name. By the time that your boots are on, nothing hurts.', 'You’ll feel it tomorrow, and it’ll be worse.'] : n === 2 ? ['He has it ready before you get there. It takes a little longer to work, this time.', 'You’ll feel it tomorrow, and it’ll be worse.'] : ['You don’t talk now. It takes the edge off, and that’s all it does. You sit on the step until your hands stop.', 'You’re getting harder to wake.'];
export const PILL = ['The man by the fire door', '$20. You could work tonight. It’ll cost you tomorrow'];

export const GOOD = {
  boots: ['Boots', 'Your knees will thank you. Injuries to them heal faster', 'boots'], strap: ['Strapping', 'For tonight. Eases whatever’s hurt', 'strapping'], tape: ['Entrance music', 'Up 5 Over, and a better start to every match', 'tape-fast'],
  robe: ['A robe', 'Up 4 Over, and they’re cheering before you’ve done anything', 'robe'], pictures: ['Pictures to sign', 'You sell some after each of your next three shows', 'pictures'], razor: ['A razor and tape', 'For when you’re losing anyway. Works twice', 'razor'],
  coins: ['A roll of coins', 'In your fist, for when you won’t stay down. Works once', 'coins'], cigars: ['Cigars', 'For the booker, or anybody else that you need', 'cigars']
};

export const APPROACH = {
  letme: { t: '“Do us a favour,” says {X}. “Let me have it tonight. There’s ${n} in it.” {He}’s got it in {his} hand already.', a: { yes: ['Take the $25', 'You’ll have promised to lose'], no: ['“I’m booked to win.”', ''] }, o: { yes: '{He} folds your fingers round it. “Nobody needs to know,” says {X}. Everybody will.', no: '{X} puts the money away. {He} counts it first, in case you’d had some.' } },
  easy: { t: '“It’s my night,” says {X}. “You’ve seen the board. I’m not going to have any trouble with you, am I?”', a: { yes: ['“No trouble.”', 'You’ll have promised'], lie: ['“No trouble.” Cross your fingers', 'You’ll have promised, whatever you mean by it'], no: ['“We’ll see.”', ''] }, o: { yes: '{X} breathes out. “Good,” {he} says. “I’ve told my mum.”', lie: '{X} breathes out. “Good,” {he} says. {He} shakes your hand. It’s the other hand that you’ve got behind your back.', no: '{X} looks at you for a while. {He} goes away, and does some press-ups.' } },
  lastnight: { t: '“They want me to give you the belt tonight,” says {X}. “I’m not ready. There’s ${n} here. Let me keep it one more night.”', a: { yes: ['Take the $40', 'You’ll have promised to lose, and {he} keeps the belt'], no: ['“It’s my turn.”', ''] }, o: { yes: '{X} holds on to your arm for a moment. {He}’s still got the belt on, under {his} coat.', no: '“No,” says {X}. “No, I thought that you’d say that.” {He} rubs a mark off the plate with {his} sleeve.' } },
  warning: { t: '“I’ve got something of yours,” says {X}. “I’ll be giving it back tonight.” {He} doesn’t mean a towel.', a: { sorry: ['“I’m sorry.”', '{He} might leave it there'], no: ['“Looking forward to it.”', ''] }, o: { sorry: ['“You could have said that at the time,” says {X}. But {he} puts {his} hand out.', '“So you should be,” says {X}. {He} does up {his} boots. {He} does them up very tight.'], no: '{X} nods. {He} goes to find {his} other boots.' } },
  told: { t: '“You didn’t hear this from me,” says {X}. “{T} was in with the booker last night. It was about you.”', a: { thanks: ['Say thank you, and remember it', 'You’ll have a receipt for {t}'], back: ['Go in and do the same to {t}', ''] }, o: { thanks: 'You say thank you. You put it away for later.', back: 'You tell the booker one thing about {T}. It’s even true. {T} is by the door when you come out.' } },
  dueloss: { t: '“You owe me one,” says {X}. “Tonight’ll do. Lie down for me.”', a: { yes: ['“That’s fair.”', 'You’ll have promised to lose'], no: ['“Ask me for something else.”', '{He} won’t forget it'] }, o: { yes: '“Knew that you would,” says {X}.', no: '“There isn’t something else,” says {X}. {He} gets out a pencil.' } },
  duecash: { t: '“You owe me one,” says {X}. “I could do with ${n}. I don’t need it back.”', a: { yes: ['Give {him} ${n}', 'You’ll be straight'], no: ['“I can’t.”', '{He} won’t forget it'] }, o: { yes: '{X} puts it in {his} boot. That’s you straight.', no: '“You can’t,” says {X}. {He} looks at your new boots. You haven’t got new boots. {He} looks anyway.' } },
  dueword: { t: '“You owe me one,” says {X}. “Tell the booker that last night was my idea. The good bits.”', a: { yes: ['Tell him', 'You’ll be straight'], no: ['“It was mine.”', '{He} won’t forget it'] }, o: { yes: 'You tell him. He writes it down, and he looks at you a bit differently.', no: '“Right,” says {X}. “Right you are.” {He} doesn’t slam the door. It would have been better if {he} had.' } },
  loan: { t: '“You haven’t got ${n}, have you?” says {X}. {He} says it to the wall. “Only until I’m paid.”', a: { yes: ['Lend it', '{He}’ll owe you, and {he}’ll owe you one'], no: ['“I’m short as well.”', ''] }, o: { yes: '{X} says thank you twice. {He} writes it on a piece of paper, and gives you the paper.', no: '“No,” says {X}. “No, of course.” You both look at the wall.' } },
  plot: { t: '“{T}’s had it too good for too long,” says {X}. “If we both told the booker the same thing, he’d have to listen.”', a: { yes: ['“What are we saying?”', '{T} drops down the line. {X} will owe you one'], tell: ['Go and tell {T}', '{T} will owe you one. {X} won’t like it'], no: ['“Leave me out of it.”', ''] }, o: { yes: 'You go in one after the other, ten minutes apart. You use the same word. You’d agreed on it.', tell: '{T} listens to all of it. “Thank you,” says {T}. {X} is watching from the other end of the corridor.', no: '“You were never here,” says {X}. It’s your bench.' } },
  nephew: { t: '“You’re booked to beat my nephew,” says the booker. “The owner’s nephew. Everybody’s nephew.” He takes his glasses off. “I’ve rubbed that out in my head. You see what I’m saying?”', a: { yes: ['“I’ll lie down for him.”', 'He’ll think more of you'], no: ['“It says that I win.”', 'He won’t like it'] }, o: { yes: '“I never asked,” says the booker. He’s delighted.', no: 'He puts his glasses back on. “So it does,” he says.' } }
};
export function approachText(S, a, part, key, good) {
  const d = APPROACH[a.k], f = (t) => fill(t, { X: a.who, T: a.x, n: a.n }).replace(/\{t\}/g, a.x ? WHO[a.x].him : '').replace(/^./, (c) => c.toUpperCase());
  if (part === 't') return f(d.t);
  if (part === 'a') return d.a[key].map(f);
  const o = d.o[key];
  return f(Array.isArray(o) ? o[good ? 0 : 1] : o);
}
