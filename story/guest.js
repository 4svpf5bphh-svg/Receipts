import { favour, receipt } from '../rules/state.js';
import { keepsCount, top } from '../rules/guest.js';
import { aimSeen } from './start.js';
import { N, obj, v, turn } from './people.js';

export function sheet(S) {
  const g = S.card.guest;
  if (!g) return [];
  if (g.offer) return ['Teddy’s off. The booker wants you to count the main event after your match.'];
  const { a, b } = top(S), ref = g.ref;
  const out = [N(ref) + ' in the striped shirt for the main event.'];
  for (const id of [a, b]) {
    const n = S.like[ref][id];
    const feeling = n < -1 ? 'Can’t stand' : n < 0 ? 'Distrusts' : n > 1 ? 'Likes' : n ? 'Doesn’t mind' : 'Has no quarrel with';
    out.push(`${feeling} ${obj(id)}.` + (receipt(S, ref, id) ? ' Has a receipt to collect.' : '') +
      (receipt(S, id, ref) ? ' Owes an apology.' : '') + (favour(S, ref, id) ? ' Owes a favour.' : '') + (favour(S, id, ref) ? ' Is owed a favour.' : ''));
  }
  if (S.inside?.[ref] >= 19) out.push(aimSeen(ref, S.people[ref].agenda));
  if (g.heard) out.push(`Word is ${obj(ref)} has promised to help ${obj(g.heard)}.`);
  if (g.promises.includes('you')) out.push(`A promise to help you. ${Math.round(keepsCount(S, 'you') * 100)}% it holds.`);
  return out;
}
export function guestBeat(S, e) {
  const ref = N(e.ref), by = N(e.by);
  return {
    hair: `${by} pulls ${obj(e.on)} off by the hair.`,
    foul: `${by} orders ${obj(e.on)} to open up a fist. It was open.`,
    tries: turn([`${by} hooks the far leg.`, `${by} folds both knees up and leans in.`, `${by} goes across the chest.`], S.first >>> 0),
    shoulder: `One. Two. ${ref} ${v(e.ref, 'rubs', 'rub')} a sore shoulder. The leg comes free.`,
    escapes: 'One. Two. A shoulder comes up.',
    reverses: `${by} rolls through and holds on.`,
    quick: `One. Two. Three. ${ref} ${v(e.ref, 'gets', 'get')} the last one in while the hand’s still on the mat.`,
    third: 'One. Two. Three. The bell goes.'
  }[e.k];
}
export function shirt(S, k) {
  const { win, lose } = top(S);
  return {
    straight: ['Count straight', 'Give them both the same count'],
    slow: [`Count slowly for ${obj(win)}`, `Give ${obj(lose)} time to get out`],
    slowOther: [`Count slowly for ${obj(lose)}`, `Give ${obj(win)} time to get out`],
    fastOther: [`Count fast for ${obj(win)}`, 'Help the booking along. Risk court.'],
    fast: [`Count fast for ${obj(lose)}`, 'Try to change the finish. A receipt and possibly court.']
  }[k];
}
export const booking = S => `${N(top(S).win)} to beat ${obj(top(S).lose)}. That’s the booking. Change it and the booker will know.`;
export const ruling = r => r.changedBy ? `${N(r.changedBy)} changed the finish. The booker saw.` : r.cheated ? `${N(r.cheated)} got a crooked count or a bad call from ${obj(r.ref)}.` : '';
