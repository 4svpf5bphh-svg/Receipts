import { reply } from './officeCost.js';
import { stale } from '../rules/chase.js';
import { YEAR } from '../rules/table.js';
import { N, obj, num, poss, turn } from './people.js';

export const due = 'Receipts due. They’ve got till New Year to settle up. One receipt a night.';
export const midnight = '“Kettle Point,” says the booker. “Win there and you get the champion at midnight. Win the belt there and you defend it.”';
export function pressure(S) {
  const notes = reply(S);
  if (S.show === 21) notes.push(midnight);
  if (S.champ && S.show < YEAR) notes.push(`${N(S.champ)}, ${num(S.run)} in a row. Office down ${stale(S)} before the next card. ${S.run > 1 ? 'He’s looking at the others.' : 'Twice that if the belt stays put.'}`);
  const list = S.log.filter(e => e.show === S.show);
  for (const e of list.filter(e => e.k === 'paidBack' && e.why !== 'stiff')) notes.push(`${N(e.by)} collected a receipt from ${obj(e.who)}.`);
  const heard = list.filter(e => e.k === 'buried' || e.k === 'pressure');
  for (const who of new Set(heard.map(e => e.who))) {
    const group = heard.filter(e => e.who === who);
    const names = group.map(e => N(e.by)), last = names.pop();
    const cost = group.reduce((n, e) => n + (e.cost ?? 0), 0);
    notes.push((names.length ? names.join(', ') + ' and ' : '') + last + ' ran ' + obj(who) + ' down to the booker.' +
      (cost ? ' Office down ' + cost + '.' : ''));
  }
  return notes;
}
export function raceCard(S) {
  const r = S.race, out = [];
  if (!r) return out;
  if (r.leader) out.push(`${N(r.leader)} in front. The booker wants somebody to catch up. No big favours from anyone still in it, unless they owe one.`);
  if (r.hot.length) out.push(r.hot.map(N).join(' and ') + (r.hot.length > 1 ? ' get' : ' gets') + ' another look at the belt. Close enough to win the year.');
  return out;
}
// Somebody collects at the bell. Six shows of autumn, so a different line for every night of a tour.
export function collected(S, e) {
  const m = S.match, by = N(e.by), who = obj(e.by), on = obj(e.on), whose = poss(e.on);
  if (e.why === 'stiff') return turn([
    by + ' puts the forearm in. The boys saw you take it.',
    'That one goes right through you. ' + by + ' steps back.',
    by + ' catches you flush. You give a little nod.',
    'A hard one from ' + who + '. You leave it there.'
  ], e.index);
  const inside = [m.x, m.third].includes(e.by);
  return turn(inside ? [
    `${by} puts a knee into ${on}, and it isn’t acting. That’s the receipt settled.`,
    `${by} leans on ${on} in the corner, elbow first. “We’re straight now.”`,
    `${by} has a real punch for ${on}. One receipt, paid.`,
    `${by} steps on ${whose} hand, and stays there a while. That was owed.`,
    `${by} tells ${on} what it’s for, and then does it. A forearm, across the ear.`,
    `${by} drops ${on} flat, and doesn’t help. The ring’s mostly wood. That settles it.`,
    `${by} has been saving a headbutt for ${on}. It’s delivered.`,
    `${by} gets a thumb into ${whose} ribs and leans on it. One receipt, collected.`
  ] : [
    `${by} comes out of the crowd and puts a knee into ${on}. That’s the receipt settled.`,
    `${by}’s waiting by the steps. One punch for ${on}, and then home.`,
    `${by} reaches under the rope and wraps ${whose} knee round the post. Receipt settled.`,
    `${by} leans over the top rope and slaps ${on}. “That’s for before.”`,
    `An elbow from ${who}, while the referee’s busy with the bell. It’s for ${on}. That’s paid.`,
    `${by} walks the length of the hall to hit ${on} once, and walks back.`,
    `${by} has brought a receipt for ${on}. It’s a forearm, across the back.`,
    `A hand comes in and gets ${on} by the ankle. It’s ${who}. One stamp, and they’re straight.`
  ], e.index ?? ((S.first >>> 0) % 8 + S.show));
}
