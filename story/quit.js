import { receipt } from '../rules/state.js';
import { QUIT as Q } from '../rules/table.js';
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
    endure: [arm ? 'Stand up in the hammerlock' : 'Drag both of you to the post', 'Over up 4. Body down 12'],
    turn: [arm ? 'Turn with the wrist' : 'Roll onto your front', 'Over up 1. Body down 6'],
    crawl: [arm ? 'Beg for a little slack' : 'Hide under the bottom rope', 'Body up 2. Over down 3'],
    say: ['Say it', `Lose as booked. Save your body. Over down ${-Q.say}. ${BIG.short} will hear.`],
    silent: ['Don’t say it', 'Lose. Keep your Over. Word up. Body down 28. Your neck may never mend.'],
    force: ['Make them say it', `Real fight. ${Math.round(fightOdds(S) * 100)}% to win. Court and a receipt.`],
    ask: ['Call Dot over', p ? p + '% they won’t say it' : 'They’ll say it'],
    hurt: ['Put it on properly', 'They’ll say it. Body down 21 for them. A receipt for you.'],
    stop: ['Let Dot stop it', 'You win. A quiet hall. They keep their Over.']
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
  quitBell: ['Dot plugs in the microphone. The man by the loudspeaker moves his chair.', '“Testing,” says Dot. It comes back twice from the roof.', 'Dot feeds the lead through the ropes. The bell goes.'],
  armendure: ['You get up a foot at a time. {X} has to let go or come with you.', 'You stand up. The hand comes up another inch.'],
  armturn: ['You duck under your own arm. The fingers come loose.', 'You turn in towards {X}. Your elbow comes free.'],
  armcrawl: ['You ask nicely. {X} gives you an inch.', 'You ask for a minute. You get a second.'],
  legendure: ['You haul {X} across the canvas. The post shakes.', 'You get a hand round the post and pull. The boards lift.'],
  legturn: ['You roll over. Now it’s {X} who wants out.', 'You get onto your stomach. {X} unhooks an ankle.'],
  legcrawl: ['You get under the rope. Dot lets it go on.', 'You slide out to the apron. The ropes won’t break the hold tonight.'],
  wrench: ['You prise the fingers apart. The next hold is for keeps.', 'You get a thumb loose. Nobody’s working now.'],
  yourMic: ['Dot kneels by your head. “Do you quit?”'],
  theirMic: ['Dot puts the microphone to {X}’s mouth. “Do you quit?”'],
  fightMic: ['Dot gets down between you. “Do you quit?”'],
  againMic: ['Dot brings it back. “Do you quit?”'],
  wont: ['“No.” You can hear the breath after it.', '“No.” Dot looks up at you.', '“No.” Somebody at the back stands up.'],
  silent: ['No answer. Dot lifts a hand. It drops. She breaks the hold and calls for the bell.']
};
export function quitBeat(S, e) {
  if (e.k === 'yield') return `“I quit,” ${e.loser === 'you' ? 'you say' : 'says ' + obj(e.loser)}.`;
  if (lines[e.k]) return fill(turn(lines[e.k], (S.first >>> 0) + e.r), { X: S.match.x });
}
