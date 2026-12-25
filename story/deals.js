// What's written on the notes that people pass each other.
import { cashOf } from '../rules/deals.js';
import { foeOf } from '../rules/state.js';
import { N, cap, he, him, obj } from './people.js';

const short = {
  care: 'Look after each other in the ring', wild: 'Both go big', stay: 'Stay down tonight', up: 'Get up tonight', light: 'Cover them light', name: 'Write their name', straight: 'Count it straight', ride: 'Share a car tonight',
  tin: 'Vote for them to have the tin', bank: 'Vote to bank it', keep: 'Vote to leave it where it is', shirt: 'Give them the shirt for the next one', callin: 'Call in what they owe you', favour: 'Owe them one'
};
// foe: who whoever is promising it is up against tonight.
export const foe = (pg, id) => foeOf(pg.tonight, id);
const mine = {
  care: () => 'I’ll look after you in there.',
  wild: () => 'I’ll go big.',
  stay: (x) => 'I’ll stay down' + (x.third ? ' for ' + x.foe : '') + ' tonight.',
  up: () => 'I’ll get up tonight.',
  light: () => 'I’ll cover you light.',
  hurt: (x) => 'I’ll see that ' + x.foe + ' gets hurt.',
  name: () => 'I’ll write your name.',
  straight: () => 'I’ll count it straight.',
  ride: () => 'I’ll put you first for the cars.',
  tin: () => 'If you can have the tin, I’ll say your name.',
  bank: () => 'I’ll put my hand up to bank it.',
  keep: () => 'I’ll say to leave the tin alone.',
  shirt: () => 'I’ll give you the shirt for the next one.',
  callin: () => 'You owe me one. We’ll call it quits.',
  favour: () => 'I’ll owe you one.',
  loan: (x) => 'I’ll lend you $' + x.n + ' out of the tin.',
  now: (x) => 'Here’s $' + x.n + ', now.',
  after: (x) => 'You’ll get $' + x.n + ' after the show.'
};
const yours = {
  care: () => 'You look after me in there.',
  wild: () => 'You go big. Let’s give them something.',
  stay: (x) => 'You stay down' + (x.third ? ' for ' + x.foe : '') + ' tonight.',
  up: () => 'You get up tonight.',
  light: () => 'You cover me light.',
  hurt: (x) => 'You see that ' + x.foe + ' gets hurt.',
  name: () => 'You write my name.',
  straight: () => 'You count it straight.',
  ride: () => 'You put me first for the cars.',
  tin: () => 'If I can have the tin, you say my name.',
  bank: () => 'You put your hand up to bank it.',
  keep: () => 'You say to leave the tin alone.',
  shirt: () => 'You give me the shirt for the next one.',
  callin: () => 'You owe me one. This is it.',
  favour: () => 'You’ll owe me one.',
  loan: (x) => 'You lend me $' + x.n + ' out of the tin.',
  now: (x) => 'You give me $' + x.n + ', now.',
  after: (x) => 'You give me $' + x.n + ' after the show.'
};
const base = (k) => k.replace(/\d/g, '');
const about = (pg, from, to, k) => {
  const f = foe(pg, from);
  return { n: cashOf(k), foe: f && (f === to ? 'me' : obj(f)), third: f !== to };
};
// Said by whoever is promising it, and said by whoever wants it.
export const promise = (pg, from, to, k) => mine[base(k)](about(pg, from, to, k));
export const wish = (pg, from, to, k) => yours[base(k)](about(pg, from, to, k));
// A whole note, from whoever is writing it.
export const note = (pg, by, to, give, want) => [...give.map((k) => promise(pg, by, to, k)), ...want.map((k) => wish(pg, to, by, k))];

// "Vic said that he'd stay down." Told by the game, so it's true that he said it.
export function vow(from, to, k, f) {
  const x = he(from),
    n = cashOf(k),
    who = to === from ? him(to) : obj(to),
    d = {
      care: 'look after ' + who, wild: 'go big', stay: 'stay down', up: 'get up', light: 'cover ' + who + ' light', hurt: 'hurt ' + (f ? obj(f) : 'somebody'), name: 'write ' + (to === 'you' ? 'your' : obj(to) + '’s') + ' name', straight: 'count it straight',
      ride: 'put ' + who + ' first for the cars', tin: 'name ' + who + ' for the tin', bank: 'vote to bank it', keep: 'vote to leave the tin alone', shirt: 'give ' + who + ' the shirt', favour: 'owe ' + who + ' one', callin: 'call it quits',
      loan: 'lend ' + who + ' $' + n, now: 'give ' + who + ' $' + n, after: 'give ' + who + ' $' + n + ' after the show'
    }[base(k)];
  return N(from) + ' said ' + x + '’d ' + d + '.';
}
// Somebody was down to wrestle, so they couldn't have had it anyway.
export const off = { tin: (b) => cap(he(b)) + ' can’t have it, so that’s off.', shirt: (b) => cap(he(b)) + ' can’t have it, so that’s off.' };
export const fates = { kept: 'Kept it.', broken: 'Didn’t.', unknown: 'Nobody can say if it was kept.', lapsed: 'It never came to it.', pending: '' };
export const kept = (e) => vow(e.from, e.to, e.term, e.foe) + ' ' + (e.fate === 'kept' ? cap(he(e.from)) + ' did.' : e.fate === 'broken' ? cap(he(e.from)) + (e.term === 'care' ? ' went big on ' + him(e.to) + '.' : e.term === 'wild' ? ' looked after ' + him(e.to) + '.' : ' didn’t.') : fates[e.fate]);
export const label = (k) => short[k] || short[base(k)] || '$' + cashOf(k) + (k.startsWith('after') ? ' after the show' : k.startsWith('loan') ? ' out of the tin' : ' now');
