// Show night, as a list of scenes. What somebody sees from here never says if anything was meant.
import { BIG, SHOWS, T } from '../rules/table.js';
import { topOf } from '../rules/state.js';
import { bench, says } from './bench.js';
import { the, town } from './calendar.js';
import { kept } from './deals.js';
import { dueLine, owedTo } from './goals.js';
import { beats, missed, result } from './match.js';
import * as office from './office.js';
import * as tin from './tin.js';
import { parts } from './claims.js';
import { N, Poss, cap, has, he, him, his, names, num, obj, one, poss, turn, v } from './people.js';

const halls = {
  orrin: 'St Orrin. There’s a sign up saying no wrestling on the badminton court. You’re on the badminton court.',
  lakes: 'The Lakes. It’s the dance hall. The band’s still packing up.',
  calder: 'Port Calder. The hall smells of fish and rope, and so does the front row.',
  halloway: 'Halloway. The hall has two front doors. One of them is painted on.',
  fork: 'Dry Fork. There isn’t a hall. There’s a barn.'
};
const cantGo = [
  (x) => '“It’s gone,” says ' + x + '. “I felt it go.”',
  (x, id) => N(id) + ' laces up one boot, and stops. ' + cap(he(id)) + '’s holding on to the wall.',
  (x, id) => N(id) + ' gets as far as the curtain. ' + cap(he(id)) + ' turns round, and shakes ' + his(id) + ' head.',
  (x, id) => N(id) + '’s lying in the corridor. ' + cap(he(id)) + ' says that it’s only when ' + he(id) + ' breathes.',
  (x) => '“I can’t,” says ' + x + '. “I’m sorry. I can’t.”',
  (x, id) => N(id) + '’s sitting on the stairs, with a bag of peas on it. The peas are from the bar.'
];
const lift = ['a milk float', 'the back of a coal lorry', 'a hearse. The driver was going that way', 'a tractor', 'a bus with a school choir on it', 'somebody’s uncle’s van'];
const last = (pg, k, test = () => true) => pg.log.findLast((e) => e.k === k && e.day === pg.day && test(e));
const all = (pg, k, test = () => true) => pg.log.filter((e) => e.k === k && e.day === pg.day && test(e));

function before(pg, n, out) {
  const truck = last(pg, 'trouble', (e) => e.job === 'truck');
  if (truck) {
    const count = last(pg, 'counted', (e) => e.where === 'ring'),
      none = last(pg, 'empty', (e) => e.what === 'ring'),
      by = truck.near[0];
    out.push({
      place: 'drive', h: truck.stolen ? 'There isn’t a truck' : 'The truck isn’t here',
      lines: [truck.stolen ? Poss(by) + ' taken it to the National, with the ring in it.'.replace('taken', '’s taken') : by === 'you' ? 'You’re an hour late with it. There’s no time to put the ring up.' : N(by) + ' had the keys. The ring’s still on it. ' + one(['It was the hill, ' + he(by) + ' says.', 'There were sheep, ' + he(by) + ' says.', '“I went the way that it says on the map,” says ' + obj(by) + '.', cap(he(by)) + ' says that a wheel was making a noise.'], 'truck' + pg.day)]
    });
    if (truck.stolen) out.at(-1).lines[0] = N(by) + ' took it to the National. The ring was in the back.';
    if (none) out.push({ place: 'tin', h: 'There’s no ring', lines: [...(count ? tin.counted(count).filter(Boolean) : []), tin.empty(none)] });
    else out.at(-1).lines.push('The school down the road lends you theirs for $' + truck.n + '. It comes out of the tin.');
  }
  const made = all(pg, 'madeIt').map((e) => e.who);
  for (const id of made) out.push({ place: id === 'you' ? 'town' : 'arena', who: id === 'you' ? null : id, h: id === 'you' ? 'You made it' : N(id) + ' made it', lines: [N(id) + ' ' + v(id, 'gets', 'get') + ' here ten minutes before the bell, on ' + one(lift, id + pg.day) + '.'] });
  door(pg, out);
  const off = all(pg, 'off').map((e) => e.who);
  for (const id of off) {
    const gone = last(pg, 'seized');
    if (id === 'you') out.push({ place: 'mattress', h: 'You’re not going on', lines: [gone ? 'You bend down to do up a boot, and you don’t come up again. It’s your ' + parts[gone.part] + '.' : 'You tell them that something’s gone. Nobody can prove that it hasn’t.'] });
    else out.push({ place: 'mattress', who: id, h: N(id) + ' isn’t going on', lines: [turn(cantGo, pg.log.filter((e) => e.k === 'off').indexOf(last(pg, 'off', (e) => e.who === id)))(N(id), id)] });
  }
  const shirt = last(pg, 'newShirt');
  if (shirt?.now && shirt.was) out.push({ place: 'locker', who: shirt.now === 'you' ? null : shirt.now, item: 'refshirt', h: N(shirt.now) + ' ' + v(shirt.now, 'puts', 'put') + ' the shirt on', lines: ['It was ' + (shirt.was === 'you' ? 'yours' : poss(shirt.was)) + '. ' + N(shirt.was) + ' can’t.'] });
}
const away = (pg, id) => !!SHOWS[pg.day].christmas && !!pg.home?.includes(id);
function door(pg, out) {
  const paid = last(pg, 'paid'),
    owes = last(pg, 'owes'),
    shut = all(pg, 'door').map((e) => e.who).filter((x) => x !== 'you' && !away(pg, x));
  if (paid) out.push({ place: 'collector', h: owedTo(pg.me.burden) + ' · $' + paid.n, lines: [T.due[pg.day] ? dueLine(pg.day, pg.me.burden) : 'There’s still a bill from last time.', 'You count it into a hand. It’s paid.'] });
  if (owes) out.push({ place: 'collector', h: owedTo(pg.me.burden), lines: [dueLine(pg.day, pg.me.burden), 'You’ve got $' + owes.had + '. He adds $' + T.late + ' for being late. ' + (away(pg, 'you') ? 'He’s found out where you’ve gone, and he rings to say so. You owe $' + owes.n + ' now.' : 'The door shuts with you on the wrong side of it. You owe $' + owes.n + ' now, and you don’t go on tonight.')] });
  if (shut.length) out.push({ place: 'collector', h: 'The man in the door', mugs: shut, lines: [names(shut) + ' couldn’t pay. ' + (shut.length > 1 ? 'They’re' : cap(he(shut[0])) + '’s') + ' on the wrong side of the door, and ' + (shut.length > 1 ? 'they don’t' : he(shut[0]) + ' doesn’t') + ' go on tonight.'] });
  for (const { who } of all(pg, 'flush')) out.push({ place: 'collector', who, h: Poss(who) + ' coat', lines: [N(who) + ' bends down for ' + his(who) + ' bag, on the wrong side of the door. There’s a fold of notes in ' + his(who) + ' coat. It’s more than the man wanted.'] });
}
const why = {
  gone: (id) => N(id) + ' ' + has(id) + ' gone to the National.',
  home: (id) => N(id) + ' ' + v(id, 'is', 'are') + ' at home for the day.',
  late: (id) => N(id) + ' ' + v(id, 'isn’t', 'aren’t') + ' here.',
  hurt: (id) => N(id) + ' ' + v(id, 'is', 'are') + ' still hurt.',
  off: (id) => N(id) + ' couldn’t go on.',
  door: (id) => N(id) + ' couldn’t pay the man in the door.',
  ring: () => 'There was no ring to put them in.'
};
export const reason = (r) => (r.why === 'ring' ? why.ring() : r.who.map((id) => why[r.why](id)).join(' '));
function bouts(pg, n, out) {
  const place = SHOWS[pg.day].barn ? 'barn' : 'ring',
    mine = (r) => [r.w, r.l].includes('you'),
    top = (r) => r.top && (SHOWS[pg.day].big || r.kind === 'loser');
  const watch = n.results.filter((r) => !r.off && (mine(r) || top(r) || (n.ref === 'you' && n.results.length < 3))),
    rest = n.results.filter((r) => !r.off && !watch.includes(r));
  if (rest.length) out.push({ place, sub: 'Earlier on', h: rest.map((r) => obj(r.win || r.w)).length > 1 ? 'The other matches' : 'The other match', lines: rest.map((r) => result(pg, r)), hit: rest.some((r) => r.robbed) });
  for (const r of n.results.filter((r) => r.off && (!top(r) || (r.kind === 'loser' && r.who.length > 1)))) out.push({ place, sub: 'Earlier on', h: N(r.w) + ' v ' + obj(r.l), lines: [reason(r) + ' There wasn’t a match.'] });
  const forfeit = last(pg, 'forfeit');
  if (forfeit) out.push({ place, sub: 'Loser Leaves Town', call: forfeit.who === 'you' ? 'You’ve lost it' : N(forfeit.who) + ' has lost it', who: forfeit.who === 'you' ? forfeit.to : forfeit.who, h: N(forfeit.who) + ' ' + v(forfeit.who, 'isn’t', 'aren’t') + ' there', lines: [N(forfeit.to) + ' ' + v(forfeit.to, 'stands', 'stand') + ' in the ring until the bell goes again. That’s all it takes.', cap(he(forfeit.who)) + ' ' + v(forfeit.who, 'doesn’t', 'don’t') + ' come back.'] });
  for (const r of [...watch.filter((r) => !top(r)), ...watch.filter(top)]) {
    // The whole match is one scene. It plays a line at a time.
    const slips = all(pg, 'trouble', (e) => e.job === 'tag' && [r.w, r.l].includes(e.victim)).map((e) => ({ text: missed(e), hit: true }));
    const list = beats(pg, r);
    out.push({ place, sub: title(r, pg, mine(r)), h: N(r.w) + ' v ' + obj(r.l), pair: [r.w, r.l], ref: n.ref, beats: [...list.slice(0, 1), ...slips, ...list.slice(1)], lines: [] });
  }
  const other = all(pg, 'trouble', (e) => e.job === 'tag' && !watch.some((r) => [r.w, r.l].includes(e.victim)));
  if (other.length) out.push({ place, sub: 'Tag night', h: 'A hand missed', lines: other.map(missed) });
}
const title = (r, pg, mine) => (r.kind === 'loser' ? 'Loser Leaves Town' : r.top && SHOWS[pg.day].big ? 'The main event' : r.kind === 'tag' ? 'Tag match' : mine ? 'Your match' : 'You’ve got the shirt') + (r.title ? ' · The belt’s on it' : '');
const ordinal = ['Nothing has fallen through yet.', 'That’s one that’s fallen through.', 'That’s two.', 'That’s three.'];
function stamp(pg, n, out) {
  if (!SHOWS[pg.day].big) return;
  const f = pg.fell.find((x) => x.day === pg.day),
    r = n.results.find((x) => x.top),
    count = pg.fell.length;
  if (!f) {
    const left = BIG.filter((d) => d > pg.day && !pg.fell.some((x) => x.day === d)).length;
    return out.push({ place: 'count', call: 'It came off', good: true, h: cap(the(pg.day)) + ' came off', lines: ['$' + T.bigGate + ' more in the tin.', (count ? ordinal[count] + ' ' : '') + (left ? num(left)[0].toUpperCase() + num(left).slice(1) + ' to go.' : 'That was the last of them.')] });
  }
  const cause = f.why === 'stopped' ? N(f.who[0]) + ' stopped it.' : f.why === 'hurt' && r?.carried ? 'It hasn’t got a finish. ' + names(f.who) + ' couldn’t get up.' : reason({ why: f.why, who: f.who });
  out.push({ place: 'count', call: 'It fell through', bad: true, h: cap(the(pg.day)) + ' fell through', lines: [(r?.off ? N(r.w) + ' v ' + obj(r.l) + ' never happened. ' : '') + cause, ordinal[Math.min(3, count)] + (count >= T.fold ? ' There isn’t a company any more.' : count === T.fold - 1 ? ' One more, and there isn’t a company.' : ' Three, and there isn’t a company.')] });
}
const signed = (n) => (n > 0 ? 'Up ' : 'Down ') + Math.abs(n);
function money(pg, n, out) {
  const envelope = last(pg, 'pay'),
    pay = envelope?.n ? envelope : null,
    me = pg.me.changes.filter((c) => c.day === pg.day),
    sum = (k) => me.filter((c) => c.k === k).reduce((a, c) => a + c.n, 0);
  // If there wasn't enough twice in one night, once is enough to say so.
  const empties = all(pg, 'empty', (e) => e.what !== 'ring').map((e) => tin.empty(e)).slice(-1),
    counted = all(pg, 'counted', (e) => ['hall', 'refund'].includes(e.where)).flatMap((e) => tin.counted(e).filter(Boolean));
  const pictures = me.find((c) => c.why === 'pictures');
  const rows = [];
  if (pay) rows.push(['Tonight’s money', '$' + pay.n]);
  if (pictures) rows.push(['Pictures signed', '$' + pictures.n]);
  rows.push(['In your pocket', '$' + (envelope?.pocket ?? pg.me.cash)]);
  for (const [k, label] of [['over', 'Over'], ['word', 'Word']]) if (sum(k)) {
    const hint = pg.day === 1 ? (k === 'over' ? ' · Fans' : ' · Promises') : '';
    rows.push([label + hint, signed(sum(k)) + ', to ' + pg.me[k]]);
  }
  rows.push(['It says on the tin', '$' + n.lid]);
  if (n.bank) rows.push(['In the bank', '$' + n.bank]);
  const quiet = !pay && pg.staying.includes('you') ? [pg.me.late === pg.day ? 'You weren’t there, so there’s nothing in it for you.' : 'Nothing for you tonight.'] : [];
  out.push({ place: n.results.some((r) => r.title && r.win === 'you') ? 'beltUp' : 'office', h: pay ? 'Your envelope' : 'No envelope', lines: [...counted, ...empties, ...quiet, ...(pay?.poor && !empties.length ? ['It’s half of what it should be.'] : [])], rows });
}
function promises(pg, out) {
  const words = all(pg, 'word', (e) => ['kept', 'broken'].includes(e.fate)),
    back = all(pg, 'return', (e) => [e.a, e.b].includes('you') || e.state === 'broken');
  for (const e of back) {
    const mine = e.b === 'you',
      x = mine ? e.a : e.b;
    if (![e.a, e.b].includes('you')) out.push({ place: 'board', who: e.b, h: N(e.b) + ' owed ' + obj(e.a) + ' that', lines: [N(e.b) + ' was meant to lose tonight. It said so on the back of the poster. ' + cap(he(e.b)) + ' didn’t.'] });
    else if (e.state === 'broken') out.push(mine ? { place: 'board', who: x, h: 'You owed ' + obj(x) + ' that', lines: [bench[x].broke[0], 'You’re down 2 Word. ' + N(x) + ' can take you to court with the poster.'] } : { place: 'board', who: x, h: N(x) + ' owed you that', lines: ['It says so on the back of the poster. You can take ' + him(x) + ' to court, and nobody will be able to argue.'] });
    else if (e.state === 'kept') out.push({ place: 'board', who: x, h: mine ? 'You kept your word' : N(x) + ' kept ' + his(x) + ' word', lines: [mine ? bench[x].kept[0] : cap(he(x)) + ' lay there, and looked at the lights, and thought about something else.'] });
    else if (e.state === 'held') out.push({ place: 'board', who: x, h: 'Nobody’ll ever know', lines: [mine ? N(x) + ' leaned on you all the way to three. ' + cap(he(x)) + ' didn’t wait to see if you’d stay down.' : 'You leaned on ' + obj(x) + ' all the way to three. You’ll never know if ' + he(x) + '’d have stayed down.'] });
  }
  for (const id of [...new Set(words.map((e) => (e.from === 'you' ? e.to : e.from)))]) {
    const list = words.filter((e) => [e.from, e.to].includes(id)),
      mine = list.filter((e) => e.from === 'you');
    out.push({ place: 'locker', who: id, h: list.every((e) => e.fate === 'kept') ? 'You both know where you are' : 'What you shook on', lines: [...list.map(kept), ...(mine.length ? [says(pg, id, mine.some((e) => e.fate === 'broken') ? 'broke' : 'kept')] : [])] });
    if (list.every((e) => e.fate === 'kept') && list.length < 2) out.at(-1).h = list[0].from === 'you' ? 'You kept your word' : N(id) + ' kept ' + his(id) + ' word';
    if (list.length === 1 && list[0].fate === 'broken') out.at(-1).h = list[0].from === 'you' ? 'You didn’t do it' : N(id) + ' didn’t do it';
  }
}
export function showScenes(pg) {
  const n = pg.nights.at(-1),
    out = [];
  before(pg, n, out);
  const x = topOf(pg, pg.day),
    there = !n.away.you || ['door', 'off', 'hurt'].includes(n.away.you);
  out.push({ place: SHOWS[pg.day].barn ? 'barn' : 'arena', sub: 'Show ' + pg.day + ' of ' + T.last, h: there ? town(pg.day) : 'You aren’t there', lines: [there ? halls[SHOWS[pg.day].town] : n.away.you === 'home' ? 'You hear about it afterwards. Everybody tells it differently.' : 'You’re still on the road. You hear about it afterwards, and everybody tells it differently.', ...(SHOWS[pg.day].big && x ? ['It’s a big one. ' + N(x.a) + ' v ' + obj(x.b) + ' is on the poster.'] : [])], go: 'Ring the bell' });
  bouts(pg, n, out);
  stamp(pg, n, out);
  const shot = last(pg, 'picture');
  if (shot) out.push({ place: 'mirror', who: shot.who, item: 'camera', h: 'You got a picture', lines: [shot.key != null ? { ring: N(shot.who) + '’s looking at where it hurts, and then ' + he(shot.who) + '’s landing on it. ' + cap(he(shot.who)) + ' meant it.', tag: Poss(shot.who) + ' hand’s behind ' + his(shot.who) + ' back. ' + cap(he(shot.who)) + ' meant it.', shirt: 'Nobody’s hurt, and ' + obj(shot.who) + ' is waving ' + his(shot.who) + ' arms. ' + cap(he(shot.who)) + ' meant it.', count: 'That’s ' + poss(shot.who) + ' hand, and it isn’t moving. ' + cap(he(shot.who)) + ' meant it.' }[shot.job] : 'It’s ' + obj(shot.who) + ', doing nothing wrong. ' + cap(he(shot.who)) + ' looks good in it.'] });
  money(pg, n, out);
  promises(pg, out);
  for (const e of pg.log.filter((e) => e.day === pg.day)) {
    if (e.k === 'straight') out.push({ place: 'office', who: 'office', h: 'You did him a favour', lines: [office.slate.done] });
    if (e.k === 'calledItIn' && last(pg, 'favourYes')) out.push({ place: 'office', who: 'office', h: 'You didn’t do it', lines: [office.slate.called(e.n)] });
  }
  return out;
}
