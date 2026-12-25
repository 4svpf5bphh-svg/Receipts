// A match, a beat at a time. Nobody in the hall can tell if anything was meant, so nothing here says so.
import { SHOWS } from '../rules/table.js';
import { parts } from './claims.js';
import { printed } from './moves.js';
import { N, Poss, he, him, his, num, obj, one, poss, turn, v } from './people.js';

const openings = [
  'The bell goes. Somebody shuts the fire door.',
  'Both of you wipe your boots. The bell goes.',
  'There’s a dog under the timekeeper’s table. The bell goes, and it barks.',
  'Somebody shouts your name. It sounds different out here.',
  'The front row moves its chairs back a foot.',
  'The boy takes your coat. He puts it on.',
  'You shake hands. It’s for the front row.'
];
const theirs = [
  'The bell goes. The front row moves its chairs back a foot.',
  'The lights buzz. They circle each other, and somebody coughs.',
  'They shake hands. It’s for the front row.',
  'The hall’s full. You can hear it from in here.',
  'Somebody has brought a baby. It’s asleep before the bell.',
  'They lock up in the middle. The ring creaks like a ship.'
];
const soft = ['Both feet down, quietly.', 'Soft as a pillow.', 'Barely a sound.', 'Nobody spills a drink.', 'It looks awful. It’s nothing.', 'The boards hardly notice.'];
const loud = ['The boards sing.', 'A lovely landing. Chairs scrape.', 'The hall stands up.', 'Even the boys clap.', 'You could hear it in the car park.', 'A woman in row three says a word.'];
const bad = ['It lands wrong. The hall hushes.', 'A bad landing. Nobody moves.', 'It goes wrong. Somebody’s chair falls over.', 'It comes down crooked. The noise is the wrong noise.', 'It lands badly. The bell rings by itself.'];

const times = (pg, test) => pg.nights.slice(0, -1).flatMap((n) => n.results).filter((r) => r.falls && test(r)).length;
export function landing(pg, r, actor, victim) {
  const f = r.falls[victim],
    move = printed(pg, actor)[f.how === 'safe' ? 'small' : 'big'],
    seen = times(pg, (x) => x.falls[victim] && [x.w, x.l].includes(actor) && (x.falls[victim].how === 'safe') === (f.how === 'safe'));
  const name = Poss(actor) + ' ' + turn(move, seen).split(',')[0] + '.';
  if (f.how === 'safe') return name + ' ' + one(soft, pg.day + actor);
  if (f.how === 'big') return name + ' ' + one(loud, pg.day + actor);
  const part = Poss(victim) + ' ' + parts[f.part];
  return name + ' ' + one(bad, pg.day + actor) + ' ' + (f.boots ? 'The new boots take it.' : f.out ? part + (f.part === 'hands' ? ' have' : ' has') + ' gone.' : 'It’s ' + poss(victim) + ' ' + parts[f.part] + '.');
}
const fin = (pg, id) => {
  const m = printed(pg, id);
  return id === 'you' && m.fin === m.detail ? 'the ' + m.fin.toLowerCase().replace('ddt', 'DDT') : m.fin.replace(/^The /, 'the ');
};
const s = (id, verb) => N(id) + ' ' + (id === 'you' ? verb : verb.replace(/(ss|ch|sh)$/, '$1e') + 's');
function covers(pg, a, b, hold) {
  return s(a, 'hit') + ' ' + fin(pg, a) + '. ' + (a === 'you' ? 'You cover ' : cover_(a)) + obj(b) + (hold ? ', and ' + v(a, 'lean', 'lean') + (a === 'you' ? '' : 's') + '.' : '.');
}
const cover_ = (a) => (he(a) === 'she' ? 'She covers ' : 'He covers ');
// How it ended, in one line. For the ones that you only hear about, and for the board.
export function result(pg, r) {
  if (r.off)
    return N(r.w) + ' v ' + obj(r.l) + '. It didn’t go on.';
  if (r.stopped) return N(r.w) + ' v ' + obj(r.l) + '. It was stopped.';
  const lose = r.win === r.w ? r.l : r.w;
  if (r.kind === 'barn' && !r.win) return N(r.w) + ' and ' + obj(r.l) + ' both lay down. Forty minutes in a barn, and nobody won.';
  if (r.kind === 'loser') return N(r.win) + ' beat ' + obj(lose) + '. ' + N(lose) + v(lose, '’s', '’re') + ' leaving town.';
  return N(r.win) + ' beat ' + obj(lose) + (r.robbed ? '. ' + (r.win === 'you' ? 'You weren’t' : cap_(he(r.win)) + ' wasn’t') + ' meant to.' : r.fight ? ' in a fight.' : ' with ' + fin(pg, r.win) + '.') + (r.hold && !r.robbed ? ' Nobody clapped.' : '');
}
const cap_ = (x) => x[0].toUpperCase() + x.slice(1);
// Everything that happened in one, in order. count: the hand hits the mat.
export function beats(pg, r) {
  const { w, l } = r,
    mine = [w, l].includes('you'),
    out = [],
    add = (text, more = {}) => out.push({ text, ...more });
  const ref = pg.nights.at(-1).ref;
  add(mine ? turn(openings, times(pg, (x) => [x.w, x.l].includes('you'))) : one(theirs, pg.day + w + l));
  if (r.kind === 'loser') add('Loser Leaves Town. ' + (mine ? 'You’ve both' : 'They’ve both') + ' got a case by the door.');
  if (r.kind === 'barn') add('There’s no ring. There’s straw, and a tractor in one corner.');
  // Whoever is down to lose gets the better of it first. That's how it works.
  for (const [a, b] of [[l, w], [w, l]]) {
    add(landing(pg, r, a, b), { hit: r.falls[b].how !== 'safe' });
    if (r.falls[b].sore && [a, b].includes('you')) add(b === 'you' ? 'It landed the way that it should. Your ' + parts[r.falls[b].sore] + ' doesn’t know that.' : N(b) + ' gets up holding ' + his(b) + ' ' + parts[r.falls[b].sore] + '. It landed all right. It still hurt.');
  }
  if (r.colour?.length) add('There’s blood on the towel. The front row leans in.');
  if (r.carried) {
    add(names_(r.carried) + (r.carried.length > 1 || r.carried[0] === 'you' ? ' don’t' : ' doesn’t') + ' get up. The hall waits.');
    add('They carry ' + (r.carried.length > 1 ? 'you both' : him(r.carried[0])) + ' out on a door. There isn’t a finish.', { over: true });
    if (r.carried.length > 1 && !mine) out.at(-1).text = 'They carry them both out, on two doors. There isn’t a finish.';
    return out;
  }
  if (r.stopped) {
    const hurt = [w, l].filter((x) => r.falls[x].how === 'wrong');
    add(ref === 'you' ? 'You wave your arms, and call for the bell.' : N(ref) + ' waves both arms, and calls for the bell.', { count: true });
    add(hurt.length ? (ref === 'you' ? 'You point at ' : cap_(he(ref)) + ' points at ') + poss(hurt[0]) + ' ' + parts[r.falls[hurt[0]].part] + '. It’s over.' : one(['The two of them are both standing up. It’s over.', 'Nobody in the hall can see why. It’s over.', '“I thought that somebody’s neck had gone,” ' + (ref === 'you' ? 'you say' : 'says ' + obj(ref)) + '. It’s over.'], pg.day + 'stop'), { over: true });
    return out;
  }
  if (r.kind === 'barn' || r.kind === 'loser') return paper(pg, r, out, add, mine);
  add(covers(pg, w, l, r.hold && !r.robbed));
  const fast = r.lean === w,
    slow = r.lean === l;
  add('One.', { count: true });
  if (r.robbed) {
    add(slow ? 'Two. ' + (ref === 'you' ? 'You stop' : N(ref) + ' stops') + ' to look at ' + his(ref) + ' hand.' : 'Two.', { count: true });
    add(s(l, 'kick') + ' out. ' + one(['The front row stands up.', 'Somebody screams.', 'The boys look round the curtain.', 'The hall can’t believe it.'], pg.day + l));
    add(covers(pg, l, w, false));
    add('One. Two.', { count: true });
    add('Three. ' + s(l, 'win') + '. ' + N(w) + ' ' + v(w, 'was', 'were') + ' down to win that.' + (r.title ? ' And that’s the belt.' : ''), { count: true, over: true });
    return out;
  }
  add(fast ? 'Two-three. ' + cap_(his(ref)) + ' hand hardly moved.' : 'Two.', { count: true });
  if (r.tried && !fast) add(s(l, 'kick') + '. ' + (w === 'you' ? 'You’re' : N(w) + ' is') + ' sitting on ' + him(l) + ', and it makes no difference.');
  if (!fast) add('Three.', { count: true });
  add(s(w, 'win') + '.' + (r.title ? ' ' + (w === 'you' ? 'You’ve' : cap_(he(w)) + '’s') + ' got the belt.' : '') + (r.hold ? ' Nobody claps.' : one([' Somebody whistles.', ' They’ll talk about it on the bus.', ' You can hear money being pleased.', ' A boy asks for the tape off ' + (w === 'you' ? 'your' : his(w)) + ' wrist.'], pg.day + w)), { over: true });
  return out;
}
const names_ = (ids) => (ids.length > 1 ? N(ids[0]) + ' and ' + obj(ids[1]) : N(ids[0]));
// The barn, and the last night. Two names were written down before the bell.
function paper(pg, r, out, add, mine) {
  const lose = r.win === r.w ? r.l : r.w;
  if (r.fight) {
    add(mine ? 'You’ve each written your own name. Neither of you is lying down.' : 'They’ve each written their own name. Neither of them is lying down.');
    add('It stops looking like a match. The hall goes quiet.', { hit: true });
    for (const id of [r.w, r.l]) if (r.falls[id].fight) add(Poss(id) + ' ' + parts[r.falls[id].fight] + (r.falls[id].fight === 'hands' ? ' go.' : ' goes.'), { hit: true });
  } else if (r.coin) add('Neither of ' + (mine ? 'you' : 'them') + ' will win it. The booker climbs in, with a coin.');
  else if (!r.win) {
    add('You wait for ' + (mine ? 'each other' : 'one of them') + ' to get up. ' + (mine ? 'Neither of you does.' : 'Neither of them does.'));
    add('Forty minutes. The dog leaves. Nobody has won.', { over: true });
    return out;
  } else add(mine ? 'You both wrote the same name. You take your time over it.' : 'They both wrote the same name. They take their time over it.');
  if (!r.coin) add('One. Two. Three.', { count: true });
  add(s(r.win, 'win') + '.' + (r.title ? ' The belt as well.' : '') + (r.kind === 'loser' ? ' ' + N(lose) + ' ' + v(lose, 'picks', 'pick') + ' up ' + his(lose) + ' case.' : r.ret != null && r.win === r.l ? ' It was meant to be ' + obj(r.w) + '.' : ''), { over: true });
  return out;
}
// A partner's hand on tag night. It looks the same if it slipped.
export const missed = (e) =>
  (e.victim === 'you' ? 'You reach' : N(e.victim) + ' reaches') + ' for ' + poss(e.near[0]) + ' hand. ' + (e.near[0] === 'you' ? 'You’re' : cap_(he(e.near[0])) + '’s') + ' a second late. ' + Poss(e.victim) + ' ' + parts[e.part] + (e.out ? (e.part === 'hands' ? ' go' : ' goes') : (e.part === 'hands' ? ' take' : ' takes') + ' it') + '.';
export const bigShow = (day) => !!SHOWS[day].big;
export { num };
