import { receipt } from '../rules/state.js';
import { fightOdds } from '../rules/endings.js';
import { refusal } from '../rules/quit.js';
import { fill, N, obj, turn } from './people.js';
import { BIG } from './company.js';

export function quarrel(S, x) {
  const a = receipt(S, x, 'you'), b = receipt(S, 'you', x);
  if (a && b) return 'A receipt each. Dot has brought one microphone.';
  if (a) return N(x) + ' has a receipt for you.';
  if (b) return 'You’ve got a receipt for ' + obj(x) + '.';
  if (S.like[x].you < 0) return N(x) + ' has no time for you.';
  const last = S.results.findLast(r => [r.a, r.b].includes(x) && [r.a, r.b].includes('you'));
  return last ? N(last.winner) + ' won the last one.' : 'The booker wants to find out which of you will say it.';
}
export function holdLabel(S, k) {
  const arm = S.match.phase === 'arm', p = Math.round(refusal(S) * 100);
  const labels = {
    endure: [arm ? 'Stand up in the hammerlock' : 'Drag both of you to the post', 'They’ll love you for it. It’ll hurt for days'],
    turn: [arm ? 'Turn with the wrist' : 'Roll onto your front', 'It hurts less, and fewer of them see it'],
    crawl: [arm ? 'Beg for a little slack' : 'Hide under the bottom rope', arm ? 'You get your breath. They see you ask for it' : 'You get your breath. They see you hide'],
    say: ['Say it', `Lose as booked. Save your body. You lose face. ${BIG.short} will hear.`],
    silent: ['Don’t say it', 'You lose, and you never said it. Your neck may never mend.'],
    force: ['Make them say it', `Real fight. ${Math.round(fightOdds(S) * 100)}% to win. Court and a receipt.`],
    ask: ['Call Dot over', p ? p + '% they won’t say it' : 'They’ll say it'],
    hurt: ['Put it on properly', 'They’ll say it. They’ll hurt for days. A receipt for you.'],
    stop: ['Let Dot stop it', 'You win. A quiet hall. They save face.']
  };
  return labels[k];
}
export const holdTitle = m => ({
  arm: 'Your wrist is up between your shoulders.',
  leg: 'A figure four. Dot steps over your feet.',
  ask: m.booked === 'win' ? 'You’ve got the hold. You’re booked to win.' : 'You’re in a sleeper. You’re booked to lose.',
  refused: 'You’re still booked to win.'
})[m.phase];

const lines = {
  quitBell: ['Dot plugs in the microphone. The man by the loudspeaker moves his chair.', '“Testing,” says Dot. It comes back twice from the roof.', 'Dot feeds the lead through the ropes. The bell goes.', 'Dot holds the microphone up. The whistle clears the first row.', 'Dot taps the grille. The timekeeper jumps.'],
  armendure: ['You get up a foot at a time. {X} has to let go or come with you.', 'You stand up. The hand comes up another inch.', 'One foot under you. Then the other. The wrist is still up between your shoulders.', 'You get upright. {X} has to stand on tiptoe to keep the hold.'],
  armturn: ['You duck under your own arm. The fingers come loose.', 'You turn in towards {X}. Your elbow comes free.', 'You follow the pull and slip an elbow through. {X} has three fingers left.', 'You turn under the arm. The hammerlock comes off.'],
  armcrawl: ['You ask nicely. {X} gives you an inch.', 'You ask for a minute. You get a second.', 'You ask {X} to ease off. Somebody in the front row hears.'],
  legendure: ['You haul {X} across the canvas. The post shakes.', 'You get a hand round the post and pull. The boards lift.', 'There’s a yard to go. You get there on your elbows.', 'You haul yourself along the bottom rope. The knot in your legs comes with you.'],
  legturn: ['You roll over. Now it’s {X} who wants out.', 'You get onto your stomach. {X} unhooks an ankle.', 'You rock once, twice, then over. The pressure goes the other way.', 'You get a shoulder under {X} and turn. The figure four works both ways.'],
  legcrawl: ['You get under the rope. Dot lets it go on.', 'You slide out to the apron. The ropes won’t break the hold tonight.', 'You put your head out between the ropes. Dot follows it with the microphone.'],
  wrench: ['You prise the fingers apart. The next hold is for keeps.', 'You get a thumb loose. Nobody’s working now.'],
  yourMic: ['The sleeper goes on. Dot kneels by your head. “Do you quit?”', 'An arm across your throat. Dot holds the microphone to your lips. “Do you quit?”'],
  theirMic: ['You take a wrist. Dot puts the microphone to {X}’s mouth. “Do you quit?”', 'You trap an arm. Dot gets down by {X}. “Do you quit?”', 'You have both hands on the wrist. Dot holds the microphone out to {X}. “Do you quit?”'],
  fightMic: ['Dot gets down between you. “Do you quit?”'],
  againMic: ['Dot brings it back. “Do you quit?”', 'Dot puts the question again. “Do you quit?”'],
  wont: ['“No.” You can hear the breath after it.', '“No.” Dot looks up at you.', '“No.” Somebody at the back stands up.'],
  silent: ['No answer. Dot lifts a hand. It drops. She breaks the hold and calls for the bell.', 'Nothing. Dot checks for an answer with a squeeze of the hand. Nothing back. She stops it.']
};
export function quitBeat(S, e) {
  if (e.k === 'yield') return `“I quit,” ${e.loser === 'you' ? 'you say' : 'says ' + obj(e.loser)}.`;
  if (lines[e.k]) return fill(turn(lines[e.k], (S.first >>> 0) + e.r + (S.first >>> (e.k.length % 5 + 1))), { X: S.match.x });
}
