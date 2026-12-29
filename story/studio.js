import { PLUS } from '../rules/plus.js';
import { SHOWS, YEAR } from '../rules/table.js';
import { BIG } from './company.js';
import { nextScore } from '../rules/state.js';
import { fill, N } from './people.js';

const TV = PLUS.studio;
const LOCALS = [
  ['Neville Pratt', 'him', 'The studio’s between a carpet shop and another carpet shop. There are forty people in it, and a sign that tells them when to be excited. Your man’s called Neville Pratt. He’s nineteen. He’s bought new laces.'],
  ['Gail Dobbs', 'her', 'Gail Dobbs has shut the hairdresser’s for the morning. She’s got two of her ladies in the front row. “Mind her hands,” says one of them.'],
  ['Len Tully', 'him', 'It’s a hundred and four under the lights. Len Tully delivers the milk. He’s been up since three, and he’s still the freshest one here.'],
  ['Marvin Oakes', 'him', 'Marvin Oakes has done this eleven times. He’s never been told how long he’s got. He asks you, very politely, if he’ll be able to work on Monday.']
];
const STUDIO = [
  'There are forty people in the studio, and a sign that tells them when to be excited.',
  'The carpet shop has put a rug down by the ring. Somebody new is holding the sign.',
  'They’ve put a fan on the curtain. You can see the crack in it when it lifts.',
  'The seats are full of coats. The sign has a new handle.'
];
const LOSE_INTRO = [
  x => `There are forty people in the studio, and a sign that tells them when to be excited. It isn’t for you. You’re here to be beaten by ${x}, in two minutes, before the advert for the carpets.`,
  x => `The carpet shop has put a rug down by the ring. Somebody new is holding the sign, and none of it’s for you. ${x} has two minutes to put you away.`,
  x => `They’ve put a fan on the curtain. You can see the crack in it when it lifts. Tonight’s script has ${x} beating you clean before the break.`,
  x => `The seats are full of coats. The sign has a new handle, and your name’s on the losing side of the sheet against ${x}.`
];
export function studioIntro(q) {
  if (q.winning) return [q.tour > 1 && STUDIO[q.tour - 1], LOCALS[q.tour - 1][2]].filter(Boolean);
  return [LOSE_INTRO[q.tour - 1](N(q.other))];
}
const STAT = { body: 'Body', word: 'Word', over: 'Over', office: 'Office', burn: 'Burnout' };
const delta = (p, stat, n) => nextScore(p, stat, n) - p[stat];
const signed = n => n < 0 ? '−' + -n : n > 0 ? '+' + n : '0';
export const studioMicCost = (p, q) =>
  `Burnout ${signed(delta(p, 'burn', TV.burn))}${q.winning ? ` · $${TV.pay}` : ''}`;

export function studioMatchLabel(p, q, k) {
  const him = LOCALS[q.tour - 1][1], fx = TV.match[k];
  const extra = Object.entries(fx).map(([x, n]) => x === 'cash' ? '$' + n : `${STAT[x]} ${signed(delta(p, x, n))}`).join(', ');
  return {
    look: [`Make ${him} look good`, 'The boys will hear about it'],
    sheet: ['Do what’s on the sheet', 'Two minutes, and nobody’s hurt'],
    hurt: [`Hurt ${him}`, 'Everybody’ll see it. Everybody'],
    lose: ['Lose properly', 'That’s what you’re here for'],
    shoulder: ['Get a shoulder up at two', `Nobody’s told ${q.other ? N(q.other) : ''}`],
    bed: ['Stay in bed', 'It’s a Saturday']
  }[k].map((x, i) => i ? x + '. ' + extra : x);
}
const MATCH = {
  look: ['You go down for his dropkick. He’s so surprised that he helps you up. His mother’s going to have this on a tape.', 'You make her look as if she could take the roof off. Her ladies are on their feet.', 'He hits you clean and you take the long way down. He offers to carry your bag out.', 'You give him a whole minute at the end. Afterwards he asks where to send the tape.'],
  sheet: ['Two minutes. He goes where you put him. The man with the headphones holds up a thumb, and looks at his sandwich.', 'She gets the time on the sheet. The man in headphones checks a box.', 'You put him down as the clock turns. Somebody takes the fan away.', 'He goes through the ropes as he was told. The man with the sheet puts it under his arm.'],
  hurt: ['You don’t let go when he taps. He’s all right. He gets up in the end, and he shakes your hand, because he’s been told to. The sign says APPLAUSE.', 'She taps twice. By the time you let go her ladies have stopped clapping.', 'He shakes out his hand on the way back. He’s still doing it when they shut the door.', 'He taps. You finish when you’ve finished. The man with the sign lowers it without turning it round.'],
  bed: ['You watch it at the motel, with the sound down. Somebody else is wearing your sort of trunks.', 'There’s a man in your spot on the television. He keeps looking at the clock.', 'You can see the ring on the little set by the bed. They’ve put the fan in the wrong corner.', 'From the motel it looks as if everybody’s got their coats on. You turn the set off before the advert.'],
  lose: ['You make {X} look like a train. You’re the bit of track.', '{X} gets two minutes to show what {he} can do. You give {him} every second.', 'You go down on the mark, and {X} remembers to look at the right camera.', 'They get a picture of {X} with both arms up. You’re out of it by then.'],
  shoulder: ['One. Two. You get it up. There’s a noise in the studio that the sign didn’t ask for. {X} looks at you, and then {he} does it again, harder.', 'The count stops at two. {X} gets a grip on your other arm and starts again.', 'They can see the shoulder from the front bench. {X} moves over so the camera can’t see it next time.', 'The man with the clock starts putting up fingers. {X} keeps your leg until it’s over.']
};
export const studioMatch = q => fill(MATCH[q.match][q.tour - 1], { X: q.other });
const MIC = [
  'Then it’s ninety seconds with a microphone, in front of a curtain. The man with the headphones counts down on his fingers. He’s only got four on that hand.',
  'Somebody’s taken the rug away. The microphone cable still has its shape.',
  'You stand to the left of the crack in the curtain. There’s a bit of tape where they want your feet.',
  'The man with the headphones asks if you can see his hand. He holds it up between you and the lights.'
];
export const studioMicIntro = q => MIC[q.tour - 1];
export function studioMicLabel(p, k, odds, show) {
  const last = show + 1 === YEAR;
  const fx = TV.mic[k];
  const good = delta(p, 'over', fx.good), bad = delta(p, 'over', fx.bad);
  const detail = `${Math.round(odds * 100)}% it works. Over ${signed(good)}${good !== bad ? ' or ' + signed(bad) : ''}. Office ${signed(delta(p, 'office', fx.office))}.`;
  return {
    sell: [last ? 'Sell New Year’s Eve' : 'Sell Halloway', detail + ' Ten per cent more on the last night'],
    speak: ['Say what you like', 'It goes out live. ' + detail],
    titan: [`Talk to ${BIG.short}`, 'Somebody up there’s got a television. ' + detail]
  }[k];
}
const FINISH = {
  sell: [
    ['You say that it’s going to be a great night. You say it four times.', 'You’re still giving the time when he starts to count you out.', 'You say “Friday” twice and forget to tell them where.', 'You finish with “New Year’s Eve”. It’s all you’ve got left.'],
    [
      d => `You tell them what you’re going to do on ${d}, and to who. A woman in the second row says it back to her husband.`,
      d => `You name the hall, the ${d} card, and who’s getting hurt. A man on the end of the bench writes it on his hand.`,
      d => `You sell ${d} at Halloway like it’s the last show in the county. The man with the headphones mouths the first town back at you.`,
      d => `You promise them a finish to remember on ${d}. The woman with the sign is listening with the sign in her lap.`
    ]
  ],
  speak: [
    ['You lose the end of it. You stand there and look for it, in every town at once.', 'You’ve got most of it out when you hear the first advert.', 'You stop halfway through the town’s name. He doesn’t give you another go.', 'You ask if you’ve started. He takes the microphone away.'],
    ['You don’t know where it comes from. The man with the headphones forgets to count you out. When you’ve finished, nobody’s holding the sign up.', 'The man with the headphones takes a step forward, then leaves you to it.', 'You get all the way to the end. Somebody by the curtain asks if that was on the sheet.', 'For once there’s a pause before the advert. You hear somebody in the studio draw a breath.']
  ],
  titan: [
    ['', 'You look straight down it. It’s the wrong one. The camera with the light on was behind you.', 'Something goes quiet while you’re saying it. It’s the microphone.', 'You look for the light and miss the cue. They’ve gone to the carpets.'],
    ['', 'You look straight down it. “You know where I am,” you say. You don’t say who to. The booker does, afterwards.', 'You tell the camera which room you’ll be in after the show. The booker wants to know why you said it like that.', 'You say it once, with the light on. Afterwards the man with the headphones asks if you know anyone there.']
  ]
};
export function studioAfter(q) {
  if (!q.mic) return studioMatch(q);
  const line = FINISH[q.mic][Number(q.good)][q.tour - 1];
  if (q.mic !== 'sell' || !q.good) return line;
  const show = q.show + 1;
  return line(show === YEAR ? 'New Year’s Eve' : SHOWS[show - 1].date.split(' ')[0]);
}
export function studioMemory(locals) {
  const job = locals.find(q => q.match === 'look' && q.tour === 1);
  const q = job || locals.findLast(q => q.match === 'look' || q.match === 'hurt');
  if (!q) return '';
  const name = LOCALS[q.tour - 1][0], her = q.tour === 2;
  if (job) return 'Neville Pratt got three months at the docks end of the state, off the back of that tape. He still sends a card.';
  if (q.tour === 4 && q.match === 'hurt') return 'Marvin Oakes went to work on the Monday. He doesn’t do Saturdays now.';
  return q.match === 'hurt' ? `${name} went back to work on Monday. ${her ? 'She' : 'He'} never went back to the studio.`
    : `${name} took the tape round the halls. A booker two towns over gave ${her ? 'her' : 'him'} a night.`;
}
