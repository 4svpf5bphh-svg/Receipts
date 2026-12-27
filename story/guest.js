import { favour, receipt } from '../rules/state.js';
import { keepsCount, top } from '../rules/guest.js';
import { aimSeen } from './start.js';
import { since } from '../rules/agendas.js';
import { N, obj, v, turn } from './people.js';

export function sheet(S) {
  const g = S.card.guest;
  if (!g) return [];
  if (g.ref === 'you' && !g.offer) return ['You’ve got the shirt for the main event.'];
  if (g.offer) return ['Teddy’s off. The booker wants you to count the main event after your match.'];
  const { a, b } = top(S), ref = g.ref;
  const out = [N(ref) + ' in the striped shirt for the main event.'];
  for (const id of [a, b]) {
    const n = S.like[ref][id];
    const feeling = n < -1 ? 'Can’t stand' : n < 0 ? 'Distrusts' : n > 1 ? 'Likes' : n ? 'Doesn’t mind' : 'Has no quarrel with';
    out.push(`${feeling} ${obj(id)}.` + (receipt(S, ref, id) ? ' Has a receipt to collect.' : '') +
      (receipt(S, id, ref) ? ' Owes an apology.' : '') + (favour(S, ref, id) ? ' Owes a favour.' : '') + (favour(S, id, ref) ? ' Is owed a favour.' : ''));
  }
  const word = S.inside?.[ref];
  if (word?.show >= since(S, ref)) out.push(N(word.by) + ' said this. ' + aimSeen(ref, word.agenda));
  if (g.heard) out.push(`Word is ${obj(ref)} has promised to help ${obj(g.heard)}.`);
  if (g.promises.includes('you')) out.push(`A promise to help you. ${Math.round(keepsCount(S, 'you') * 100)}% it holds.`);
  return out;
}
export function guestBeat(S, e) {
  const ref = N(e.ref), by = N(e.by), does = (a, b) => by + ' ' + v(e.by, a, b);
  const i = S.first >>> 0;
  const cover = turn([does('hooks', 'hook') + ' the far leg.', does('folds', 'fold') + ' both knees up.',
    does('goes', 'go') + ' across the chest.', does('traps', 'trap') + ' an arm under one knee.'], i);
  const other = obj(e.by === top(S).a ? top(S).b : top(S).a);
  return {
    hair: turn([`You tie up. ${by} pulls ${obj(e.on)} off by the hair.`, `You get to the ropes. ${by} takes a handful of hair from ${obj(e.on)} to break the hold.`], i),
    foul: `${by} orders ${obj(e.on)} to open up a fist. It was open.`,
    tries: e.ref === 'you' ? turn([
      `${by} catches ${other} coming off the ropes. A slam. `,
      `${by} ducks a clothesline. Down goes ${other} on the way back. `,
      `${by} brings ${other} over backwards. Both shoulders are down. `,
      `${by} gets ${other} in a cradle. You slide in close. `,
      `${by} drops an elbow. No reply from ${other}. `
    ], i) + cover : cover,
    shoulder: `One. Two. ${ref} ${v(e.ref, 'rubs', 'rub')} a sore shoulder. The leg comes free.`,
    escapes: 'One. Two. A shoulder comes up.',
    reverses: does('rolls through and holds', 'roll through and hold') + ' on.',
    quick: turn([`One. Two. Three. ${ref} ${v(e.ref, 'gets', 'get')} the last two in on the same breath.`,
      'One. Two. Three. The third comes down before the echo of the second.',
      'One. Two. Three. The front row’s still on two.'], i),
    third: turn(['One. Two. Three. The bell goes.', 'One. Two. Three. Somebody rings the bell twice.', 'One. Two. Three. The timekeeper stands up.'], i)
  }[e.k];
}
export function shirt(S, k) {
  const { win, lose } = top(S);
  return {
    straight: ['Count straight', 'Give them both the same count'],
    slow: [`Count slowly for ${obj(win)}`, `Give ${obj(lose)} time to get out. Risk court.`],
    slowOther: [`Count slowly for ${obj(lose)}`, `Give ${obj(win)} time to get out. Risk court.`],
    fastOther: [`Count fast for ${obj(win)}`, 'Help the booking along. Risk court.'],
    fast: [`Count fast for ${obj(lose)}`, 'Try to change the finish. A receipt and possibly court.']
  }[k];
}
export const booking = S => `${N(top(S).win)} to beat ${obj(top(S).lose)}. That’s the booking. Change it and the booker will know.`;
export const ruling = r => r.changedBy ? `${N(r.changedBy)} changed the finish. The booker saw.` : r.cheated ? `${N(r.cheated)} got a crooked count or a bad call from ${obj(r.ref)}.` : '';

export const covering = (x, y) => `If ${N(x)}’s covering ${obj(y)}. You choose the count next.`;
