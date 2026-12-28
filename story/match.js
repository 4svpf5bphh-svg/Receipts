import { cardBouts } from './board.js';
import { tagLineup } from '../rules/tag.js';
import { caughtLabel } from './referee.js';
import { giveOffice } from '../rules/office.js';
import { promised } from '../rules/state.js';
import { noDQ } from '../rules/referee.js';
import { finishLine, trickLabels } from './tricks.js';
// The match, one line at a time. Sixteen words is about as many as anybody reads while a match is on.
import { collected } from './chase.js';
import { guestBeat } from './guest.js';
import { quitBeat } from './quit.js';
import { YEAR, WORK } from '../rules/table.js';
import { SCRAP, scrapBeat } from './scrap.js';
import { MOVE, PART } from './moves.js';
import { MOMENT } from './moments.js';
import { ASK, inKind, KIND_HIT, kindEnding } from './kinds.js';
import { cap, fill, N, obj, turn, WHO } from './people.js';
import { OPEN } from './openings.js';
import { BELL, ENTRANCE, HIT, LIKED, SEEN, THEIR_FIN, THEIRS } from './ring.js';
import { workBeat } from './work.js';
import { layBeat } from './lay.js';

const fins = {
  apollo: 'the Gold Clasp', vic: 'the Long Goodnight', silk: 'the Silk Tie', colt: 'the Bronco Kick', birdie: 'the Birdcage', ox: 'the Slaughterhouse', presidente: 'the Veto', rev: 'the Collection', dutch: 'High Tide', chip: 'the Family Business', matron: 'Lights Out'
};
export const finOf = (S, id, k = id === 'you' ? S.people.you.slots.fin : S.people[id]?.fin) => (id === 'you' ? S.fin || MOVE[k].the.replace(/^(the )?[A-ZÉ]\S+( Presidente)?’s /, 'the ') : k ? MOVE[k].the : fins[id]);
export function beat(S, e) {
  if (finishLine(e)) return finishLine(e);
  const wb = workBeat(S, e) || layBeat(S, e);
  if (wb) return wb;
  if (e.k === 'thrown' && S.people.you.side === 'face' && S.show < YEAR) return 'The referee sees the chair. You keep the belt. A boy tears your picture in half.';
  if (e.ref || ['hair', 'foul'].includes(e.k)) return guestBeat(S, e);
  if (S.card.guest && S.match.title && e.k === 'caught') {
    const ref = N(S.card.guest.ref);
    return turn([ref + ' calls for the bell. You’re out.', ref + ' saw it. The bell goes before you can argue.',
      ref + ' points to the door. You’re disqualified.'], S.first);
  }
  if (S.match.kind === 'quit' && e.k !== 'paidBack') return quitBeat(S, e);
  if (e.k === 'paidBack') return collected(S, e);
  const scrap = scrapBeat(e);
  if (scrap) return scrap;
  if (S.match.kind === 'barn' && e.k === 'bled') return 'There’s blood on your forehead. Teddy checks your eyes.';
  if (S.match.kind === 'barn' && e.k === 'myfin' && !S.fin && e.id === 'sleeper') return fill('You put the Sleeper on. As {X} goes slack, you let go and cover {him}.', { X: S.match.x });
  if (S.match.kind === 'barn' && e.k === 'myfin' && !S.fin && e.id === 'backslide') return fill('You hook both arms. Backslide. {X}’s shoulders are down.', { X: S.match.x });
  const x = S.match.x, own = e.k === 'myfin', mine = S.people.you.slots.fin;
  const f = (t) => fill(inKind(S, t, e.n).replace('{F}', () => finOf(S, own ? 'you' : x)).replace('{P}', PART[e.part]).replace('{him2}', WHO[x].him), { X: e.about || e.by || x, T: e.and }).replace(/^./, (c) => c.toUpperCase());
  const T = {
    ...HIT, ...KIND_HIT, ...SCRAP, bell: BELL[e.v] || BELL.new, theirs: THEIRS[x], open: [OPEN[e.id]?.t],
    theirfin: S.people[x]?.fin ? HIT.theirfin : [...THEIR_FIN[x], HIT.theirfin[0], HIT.theirfin[2]],
    myfin: S.fin || mine === 'elbow' ? HIT.myfin : [...MOVE[mine].hit, ...HIT.myfin],
    stopped: ['Dot looks at your eyes, and then she waves her arms. It’s over.'],
    friend: [`There’s somebody at the edge of the ring. It’s ${obj(e.by)}, looking at ${e.by ? WHO[e.by].his : ''} nails. If this goes wrong, you’ve got company.`],
    collects: [`${N(e.by)}’s at the edge of the ring. “You said no when I came to collect.” ${e.by ? cap(WHO[e.by].he) : ''} takes your legs out. “That’s us straight.”`],
    ten: ['You slip out under the bottom rope. Norris gets to ten. He gives the match to {X}.'],
    thrown: S.show === YEAR ? ['You hit Norris with a chair. He calls for the bell. You’ve lost the match and the belt.'] : ['You hit {X} with a chair. The referee sees it. You’ve lost the match, and you’ve still got the belt.'],
    unseen: ['You hit {X} with a chair, right in front of the referee. The referee’s looking at the clock.'],
    moment: [MOMENT[e.id]?.t], answer: [e.id === 'ringMan' && e.i === 2 && S.burden === 'drink'
      ? 'You pour it out slowly, on his good shoe. The whole place wants you dead. You wash your hands afterwards, twice.'
      : MOMENT[e.id]?.a?.[e.i]?.[e.good ? 1 : 2]],
    ...(S.match.where ? {
      myfin: [HIT.myfin[0]], theirfin: [HIT.theirfin[0]], ikick: KIND_HIT.marketkick, late: [HIT.late[0]],
      fight: [HIT.fight[3]], three: KIND_HIT.marketwon, mythree: KIND_HIT.marketlost,
      fightwon: KIND_HIT.marketwon, fightlost: KIND_HIT.marketlost,
      second: ['{X} comes through the crowd to help you.'], friend: ['{X} has followed you out. You’ve got help.'],
      collects: ['{X} takes your legs out from under you. “That’s us straight.”']
    } : {})
  }[e.k];
  // The same thing twice in one match is never told the same way twice.
  const again = S.match.log.filter((o) => o.k === e.k && o.id === e.id), nth = (again[0]?.r || 0) + again.indexOf(e);
  if (e.k === 'bell' && S.match.kind === 'falls') return f(KIND_HIT.firstFall[0]);
  if (S.match.kind === 'anywhere' && e.k === 'answer' && e.i === 0) {
    if (e.id === 'calder') return f('You hit {X} with a mackerel. Teddy looks at the fish. It’s done for.');
    if (e.id === 'teddy') return f('You rake {X}’s eyes. Teddy turns round. There’s nothing he can do about it tonight.');
  }
  if (e.k === 'move') {
    const hall = e.v === 'liked' ? LIKED[S.card.style] : e.v === 'seen' ? SEEN : null;
    return f(turn(MOVE[e.id].hit, nth)) + (hall ? ' ' + turn(hall, e.t || 0) : '');
  }
  return f(turn(T, nth + (SCRAP[e.k] ? S.first >>> 0 : 0)));
}
export const cost = 'It’s a real fight if you get out. Win or lose, you’ll go back in the line for the belt';
export const ready = 'It’s a real fight, and they’ve all heard what you’re like. It’s harder than last time';
export const ending = {
  cover: ['Cover {him}', 'As booked. If {he} does {his} part, you win'], hold: ['Cover {him}, and hold on', 'Harder to kick out of. {He} won’t like it'],
  give: ['Pull {him} on top', 'Let {him} win. The booker won’t like it'], take: ['Cover {him}', 'You win one that you were booked to lose'],
  refuse: ['Shake your head', 'Lose, the way it was booked'], stay: ['Stay down', 'As booked. The booker remembers it'],
  kick: ['Kick out', 'It’s a real fight from there'], coins: ['Kick out, with the coins', 'Norris finds them nearly half the time. Teddy hardly ever. Risk court'],
  climb: ['Get up, and climb out', 'You’d win without beating {him}. Fall, and it’s your knees'],
  bleed: ['Stay down, and bleed', 'The razor. They’ll talk about it for a month'], dq: ['Hit {him} with a chair', 'If it’s seen, you lose the match and keep the belt']
};
function giveText(S) {
  const { id, x, title } = S.match;
  const effect = giveOffice(S), office = `Office ${effect < 0 ? 'down' : 'up'} ${Math.abs(effect)}.`;
  const debt = promised(S, id, x, 'lie') ? 'You keep your word.' : '{He}’ll owe you one.';
  const finish = !title ? 'win' : S.champ === x ? 'keep the belt' : 'take the belt';
  return [ending.give[0], `Let {him} ${finish}. ${office} ${debt}`];
}

// The words on the button, and what it says above them. Some matches have their own.
export const endingText = (S, k) => k === 'give' && WORK.on
  ? giveText(S)
  : k === 'coins' && !noDQ(S) && S.bribe !== S.match.id
  ? [ending.coins[0], caughtLabel(S, k) + '. Risk court']
  : k === 'dq' && S.people.you.side === 'face' ? [ending.dq[0], 'If seen, keep the belt. Over −8. No disqualification next time'] : k === 'count' ? ['Roll out and stay out', 'At ten, {X} wins the match and the belt']
  : S.show === YEAR && k === 'dq' ? ['Hit Norris with a chair', 'You’ll lose the match and the belt'] : trickLabels[k] || kindEnding(S, k) || ending[k];
export const askText = (S) => (ASK[S.match.kind] || ask)[S.match.phase];
const ask = {
  cover: 'You’re booked to win. {He}’s on {his} back.', under: 'You’re booked to lose. {He}’s covering you.', gift: 'You’re booked to lose. {He}’s letting you win.'
};
export const chained = 'It’s a real fight, and it’s whoever has more left in their body';
export const inTen = (p) => `About ${Math.round(p * 10)} in 10`;

export const SLOTTED = ['First match', 'Second match', 'Third match', 'Fourth match', 'Main event'];
export function slot(S, b) {
  if (b.qualifier) return 'Just before the main event';
  const tag = tagLineup(S, 'you');
  if (tag) {
    const card = cardBouts(S, tag), i = card.indexOf(b);
    if (b === card.at(-1)) return SLOTTED.at(-1);
    if (i >= 0) return i === 4 ? 'Fifth match' : SLOTTED[i];
  }
  return b.pos === 3 && S.card.bouts.indexOf(b) === 4 ? 'Fifth match' : SLOTTED[b.pos];
}
export function entrance(S) {
  const p = S.people.you;
  return turn(ENTRANCE[p.side][p.over < 35 ? 0 : p.over < 60 ? 1 : 2], S.show);
}
