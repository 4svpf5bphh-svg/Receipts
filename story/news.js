// Everything that happens between one decision and the next, in the order that you'd find it out.
import { SHOWS, T } from '../rules/table.js';
import { topMen } from '../rules/record.js';
import { told } from './bench.js';
import { fact, gossip } from './claims.js';
import { holidayName, longDate, the, town } from './calendar.js';
import * as court from './court.js';
import { lessons, townLine } from './lessons.js';
import * as office from './office.js';
import * as road from './road.js';
import * as shop from './shop.js';
import { homeDay, rooms } from './burdens.js';
import { showScenes } from './show.js';
import * as tin from './tin.js';
import { N, Poss, cap, has, he, him, his, names, num, obj, one, poss, v } from './people.js';

const face = (id) => (id === 'you' ? null : id);
export function heardText(e) {
  if (e.deal) return N(e.a) + ' and ' + obj(e.b) + ' are shaking hands on something.';
  return N(e.by) + ' is talking to ' + obj(e.to) + '. “' + fact(e.c, e.by, e.to) + '”';
}
// What happens in the morning, before anybody has seen you.
function morning(pg, events, out) {
  const stiff = pg.me.changes.find((c) => c.day === pg.day - 1 && c.k === 'body' && c.stiff),
    better = pg.me.changes.filter((c) => c.day === pg.day - 1 && c.k === 'body' && c.n > 0);
  const [h, lines] = lessons(pg);
  out.push({ place: 'car', sub: 'Show ' + pg.day + ' of ' + T.last + ' · ' + longDate(pg.day), h: town(pg.day), lines: [townLine(pg.day), ...(stiff ? [road.stiff(stiff.why)] : []), ...better.map((c) => road.mended(c.why))] });
  for (const e of events) {
    if (e.k === 'counted' && e.where === 'bank') out.push({ place: 'tin', h: e.short ? 'It’s $' + e.short + ' short' : 'It’s all there', lines: tin.counted(e).filter(Boolean) });
    if (e.k === 'banked') Object.assign(out.at(-1), { lines: [...out.at(-1).lines, tin.banked(e)] });
    if (e.k === 'opened') {
      out.push({ place: 'locker', item: e.packed ? 'packed' : 'case', h: 'The owner wants a case opened', lines: [office.opened(e)], go: 'Open it' });
      out.push({ place: 'locker', item: e.packed ? 'packed' : 'case', call: e.packed && !e.letter ? 'It’s packed' : '', h: e.letter ? 'It’s packed, and there’s a letter' : e.packed ? 'It’s packed' : 'It isn’t packed', lines: [office.contents(e.who, e.packed).join(' '), office.openedEnd(e)] });
    }
    if (e.k === 'reward') out.push({ place: 'locker', item: 'receipt', h: 'An envelope', lines: [office.reward(e.n)] });
    if (e.k === 'sight') out.push({ place: 'car', who: e.who, item: 'packed', h: Poss(e.who) + ' case', lines: [one([N(e.who) + ' needs both hands to get ' + his(e.who) + ' case down the stairs.', 'You move ' + poss(e.who) + ' case to get to yours. It doesn’t want to move.', N(e.who) + ' puts ' + his(e.who) + ' case in the car, and the back of the car goes down.', Poss(e.who) + ' case is by the door already. The straps are done up to the last hole.'], e.who + pg.day), 'It’s packed.'] });
  }
  if (events.some((e) => e.k === 'opened' || e.k === 'sight' || e.k === 'counted')) out.push({ place: 'board', new: true, h, lines });
  else out.push({ place: 'board', new: true, h, lines });
}
// Somebody has said something to you, or done something, while you weren't asking.
const day = {
  claim: (e, pg) => e.to === 'you' && { place: 'locker', who: e.by, sub: 'Before the bell', h: N(e.by) + ' finds you', lines: [told(pg, e.by, fact(e.c, e.by, 'you'))] },
  tinLoan: (e) => [e.by, e.to].includes('you') && e.quiet && { place: 'tin', who: face(e.by) || face(e.to), h: '$' + e.n + ' out of the tin', lines: [e.to === 'you' ? tin.lent.yes(e) : tin.loan(e)] },
  gift: (e) => e.who === 'you' && { place: 'locker', who: e.by, item: e.item === 'tape' ? 'tape-slow' : e.item, h: 'A present', lines: [shop.gift(e)] },
  ownedUp: (e, pg) => ({ place: 'court', who: face(e.who), call: N(e.who) + ' signed', h: N(e.who) + ' ' + v(e.who, 'owns', 'own') + ' up', lines: [court.ownedUp(e, pg.log.find((x) => x.k === 'returned'))] }),
  renamed: (e) => ({ place: 'office', who: 'office', h: e.night ? 'It’s ' + the(e.night) + ' now' : 'Nothing left to ruin', lines: [office.renamed(e.night, e.away)] }),
  signed: () => null
};
function posters(pg, e, out) {
  if (e.owner) return out.push({ place: 'board', h: 'The owner wants something on ' + the(e.night), lines: ['Nobody had picked it. She puts ' + obj(e.a) + ' and ' + obj(e.b) + ' on. Nobody owes anybody for that one.'] });
  const line = N(e.a) + ' ' + v(e.a, 'picks', 'pick') + ' ' + the(e.night) + '. ' + N(e.b) + ' ' + v(e.b, 'owes', 'owe') + ' ' + him(e.a) + ' one.';
  const same = out.at(-1);
  if (same?.k === 'posters') same.lines.push(line);
  else out.push({ k: 'posters', place: 'board', h: 'On the board', lines: [line] });
}
function hands(e, pg, out) {
  out.push({ place: 'votes', votes: e, h: e.passed ? 'It’s going to the bank' : 'It stays in the tin', sub: '“Let’s bank it.” $' + e.lid, lines: [] });
}
function chosen(e, pg) {
  const top = topMen(pg, e.for),
    who = !e.chose?.length ? '' : e.chose.every((id) => top.includes(id)) ? 'The two on top' : 'Whoever won on tag night';
  if (!who) return 'The booker’s choice';
  return e.disagreed ? who + ' didn’t agree, so the booker picked' : who + ' chose';
}
function jobs(e, pg, out) {
  const day = e.for,
    big = SHOWS[day].big,
    voted = Object.entries(e.votes || {}).filter(([, x]) => x === e.tin).map(([id]) => id);
  const lines = [];
  if (e.tin) lines.push(['tin', N(e.tin) + ' ' + has(e.tin) + ' got the tin', voted.length ? names(voted) + ' voted for ' + him(e.tin) : '']);
  if (e.keys) lines.push(['keys', N(e.keys) + ' ' + has(e.keys) + ' got the truck', 'The booker’s choice']);
  if (e.ref) lines.push(['refshirt', N(e.ref) + ' ' + has(e.ref) + ' got the shirt', big ? chosen(e, pg) : 'The booker’s choice']);
  out.push({ place: 'locker', sub: 'For ' + the(day), h: 'Who’s got what', things: lines, lines: [] });
}
const roads = {
  cars: (e, pg) => {
    const mate = pg.tonight.cars.you || null;
    return { place: 'carnight', sub: 'The cars', h: mate ? 'You’re with ' + obj(mate) : pg.here.includes('you') ? 'You’re on your own' : 'The cars', pairs: e, lines: pg.here.includes('you') ? [road.wheel(pg, mate)] : [] };
  },
  // If you both went in, that's one story and not two.
  coffee: (e, pg) => {
    const you = e.by === 'you',
      who = you ? e.to : e.by,
      both = pg.log.some((x) => x.k === 'coffee' && x.day === e.day && x.by === e.to && x.to === e.by);
    return both && you ? null : { place: 'garageCar', who, h: 'Two coffees', lines: [(both ? road.bothIn : you ? road.youWent : road.cameBack)(who)] };
  },
  stayed: (e) => ({ place: 'garageCar', who: e.a === 'you' ? e.b : e.a, h: 'Neither of you gets out', lines: [road.bothSat()] }),
  noJob: (e) => ({ place: 'phone', h: 'No job', call: 'Engaged', lines: [road.noJob(e)] }),
  atPhone: (e) => ({ place: 'phone', who: e.who, h: N(e.who) + ' was on the phone', lines: [road.atPhone(e.who)] }),
  rang: (e) => ({ place: 'phone', h: 'You rang the owner', lines: [office.rang(e.who)] }),
  room: (e, pg) => !e.who ? { place: 'room', h: 'Half a room', lines: [road.spare(pg.day)] } : ({ place: 'room', who: e.who, item: e.packed ? 'packed' : e.packed === null ? 'padlock' : 'case', h: 'Half a room', lines: road.room(e) }),
  home: (e) => ({ place: 'town', h: 'Two seats on the bus', mugs: e.who, lines: [road.home(e)] })
};
function gone(e, pg, out) {
  const mine = e.id === 'you',
    me = e.mate === 'you';
  if (mine) {
    out.push({ place: 'phone', film: 'phonebox-rain', h: 'You ring the National', lines: road.calling.slice(0, 2), sound: 'ring' });
    out.push({ place: 'mirror', call: 'You’re gone', h: '“Yes. Come now.”', who: e.mate, lines: [road.mirror[e.mate]], sound: 'leave' });
  } else if (me) out.push({ place: 'garageCar', film: 'garage-leaving', call: 'Gone', who: e.id, h: N(e.id) + ' has gone', lines: [road.leftYou[e.id], road.goneNews(e).split('. ')[0] + '.'], sound: 'leave' });
  else out.push({ place: 'garage', call: N(e.id) + ' has gone', who: e.id, h: N(e.id) + ' has gone to the National', lines: [road.goneNews(e)] });
}
function stranded(e, pg, out) {
  const big = SHOWS[pg.day + 1]?.big;
  if (e.job === 'car') {
    if (e.near.includes('you')) out.push({ place: 'garage', h: 'You’re not getting there tonight', who: e.near.find((x) => x !== 'you'), lines: [road.brokenYou(e), road.nextShow(big)] });
    else out.push({ place: 'garage', mugs: e.near, h: names(e.near) + ' won’t be there tomorrow', lines: [road.brokeDown(e)] });
    return;
  }
  const [by] = e.near,
    x = e.victim,
    waited = pg.log.find((w) => w.k === 'waited' && w.day === e.day),
    miss = cap(he(x)) + ' won’t be at tomorrow’s show, unless somebody stops for ' + him(x) + '.';
  if (x === 'you') out.push({ place: 'garage', call: 'Left behind', who: by, h: 'You’re on your own', lines: [...road.leftBehind(by, e.day), road.nextShow(big)] });
  else if (by !== 'you') out.push({ place: 'garage', mugs: [by, x], h: N(by) + ' drove off without ' + obj(x), lines: [road.waited[by] + ' ' + N(x) + ' has rung the motel from Fallow Cross. ' + cap(he(x)) + ' says that ' + he(x) + ' did come out, and there wasn’t a car.'] });
  else if (waited) out.push({ place: 'garage', who: x, h: N(x) + ' never came out', lines: [road.lostThem(x, e.day, waited.in), miss] });
  else out.push({ place: 'garageCar', who: x, h: 'You drove off without ' + obj(x), lines: [road.droveOff(x, e.day), miss] });
}
function trial(e, pg, out) {
  if (e.k === 'summons') {
    const [a, b, c] = court.summons(e);
    out.push({ place: 'court', who: face(e.judge), sub: 'Wrestlers’ court', h: 'All rise', lines: [a, b] });
    const passed = pg.log.find((x) => x.k === 'deferred' && x.day === e.day);
    const kept = passed ? 'They’re only hearing one case. Yours against ' + obj(passed.who) + ' can wait. You still have your turn.' : '';
    out.push({ place: 'court', who: face(e.who), sub: 'Wrestlers’ court', h: N(e.by) + ' against ' + obj(e.who), lines: [c, kept] });
  }
  if (e.k === 'plea') out.push({ place: 'court', who: face(e.who), h: { own: 'Guilty', deny: 'Not guilty', point: 'It wasn’t me' }[e.plea], lines: [court.pleaded(e)] });
  if (e.k === 'witness') witness(e, out);
  if (e.k === 'verdict') out.push({ place: 'court', who: face(e.who), hands: e.hands, call: court.found(e), h: court.found(e), lines: [court.verdict(e), court.after(e)] });
  if (e.k === 'sentence') out.push({ place: 'court', who: face(e.who), h: court.sentence(e), lines: [] });
  if (e.k === 'pasted') {
    // More than one poster can go at once.
    const same = out.at(-1);
    if (same?.k === 'pasted') same.lines.push(court.pasted(e));
    else out.push({ k: 'pasted', place: 'board', h: 'Somebody else’s name', lines: [court.pasted(e)] });
  }
  if (e.k === 'taken' && e.what) (out.at(-1).lines ||= []).push(court.handed(e));
}
// If two or more of them say the same thing, they say it together.
function witness(e, out) {
  const said = court.witness(e),
    same = out.find((s) => s.said === said),
    by = [...(same?.by || []), e.by];
  const scene = { place: 'court', said, by, who: by.length > 1 ? null : face(e.by), mugs: by.length > 1 ? by : [], sub: names(by) + ' ' + (by.length > 1 ? 'stand' : v(e.by, 'stands', 'stand')) + ' up', h: said, lines: [] };
  if (same) Object.assign(same, scene);
  else out.push(scene);
}
const courtly = ['summons', 'plea', 'witness', 'verdict', 'sentence', 'pasted'];
const bell = ['madeIt', 'paid', 'door', 'off', 'newShirt', 'match', 'fell', 'pay'];
// How it looked at the end of one day. You can miss a whole one, if you've gone home.
const asOf = (pg, day) => (day === pg.day ? pg : { ...pg, day, nights: pg.nights.filter((n) => n.day <= day), fell: pg.fell.filter((f) => f.day <= day), tonight: { ...pg.tonight, cars: pg.nights.find((n) => n.day === day)?.cars || {} } });
// If three of them come and tell you the same thing, that's one visit and not three.
function same(e, out) {
  if (e.k !== 'claim' || e.to !== 'you' || e.c.who === e.by || !gossip(e.c)) return false;
  const said = [e.c.k, e.c.who, e.c.v, e.c.key].join('|'),
    s = out.find((x) => x.said === said);
  if (!s || s.by.includes(e.by)) return !!s;
  s.by.push(e.by);
  Object.assign(s, { who: null, mugs: s.by, h: names(s.by) + ' find you', lines: ['They ' + (s.by.length > 2 ? 'all' : 'both') + ' tell you that ' + gossip(e.c) + '.', 'You don’t know who said it first.'] });
  return true;
}
function lines(e, pg, out) {
  if (same(e, out)) return;
  const s = day[e.k]?.(e, pg) || roads[e.k]?.(e, pg);
  if (s) out.push(e.k === 'claim' ? { ...s, by: [e.by], said: [e.c.k, e.c.who, e.c.v, e.c.key].join('|') } : s);
  if (e.k === 'poster') posters(pg, e, out);
  if (e.k === 'bankVote') hands(e, pg, out);
  if (e.k === 'jobs' && (e.for > 1 || pg.day > 1)) jobs(e, pg, out);
  if (e.k === 'gone') gone(e, pg, out);
  if (e.k === 'trouble' && ['car', 'left'].includes(e.job)) stranded(e, pg, out);
  if (e.k === 'fell' && e.why === 'gone') out.push({ place: 'board', call: 'It fell through', h: cap(the(e.night)) + ' comes down', lines: [N(e.who[0]) + ' was on the poster for ' + the(e.night) + '. That’s ' + num(e.n) + '.'] });
  if (courtly.includes(e.k) || (e.k === 'taken' && e.what)) trial(e, pg, out);
  if (e.k === 'names') loser(e, out);
}
function loser(e, out) {
  const who = e.sure.length > 1 ? 'they’re' : e.sure[0] === 'you' ? 'you’re' : e.sure.length ? he(e.sure[0]) + '’s' : '';
  const said = {};
  for (const [id, list] of Object.entries(e.votes)) for (const x of list) (said[x] ||= []).push(id);
  const tally = Object.entries(said).sort((a, b) => Number(e.pair.includes(b[0])) - Number(e.pair.includes(a[0])) || b[1].length - a[1].length);
  if (tally.length) out.push({ place: 'votes', tally, h: 'Who goes in the ring?', lines: [e.sure.length ? names(e.sure) + ' owned up, so ' + who + ' in it already.' : 'Everybody has written a name on a bit of paper.', ...(e.level ? ['It’s level. It goes to whoever you all trust less.'] : [])] });
  out.push({ place: 'votes', mugs: e.pair, call: 'Loser Leaves Town', h: names(e.pair), lines: [...(e.draw ? ['Too many hands went up together. They drew lots for the places left.'] : tally.length ? [] : [names(e.sure) + ' owned up, so ' + who + ' in it.']), 'Whoever loses goes home, and doesn’t come back. If you don’t turn up, you’ve lost.'] });
}
// events: whatever has been written down since you last looked. since: the last morning that you've been told about.
export function news(pg, events, since = pg.day) {
  const out = [];
  let shown = 0;
  const dawn = (to) => {
    for (; since < to; since++) {
      const view = asOf(pg, since + 1),
        today = events.filter((e) => e.day === since + 1);
      if (pg.home?.includes('you') && SHOWS[view.day].christmas) out.push({ place: rooms[pg.me.burden], sub: longDate(view.day), h: holidayName() + ' at home', lines: [homeDay(pg.me.burden)] });
      else morning(view, today, out);
    }
  };
  for (const e of events) {
    dawn(e.day);
    const view = asOf(pg, e.day);
    if (shown < e.day && bell.includes(e.k) && view.nights.at(-1)?.day === e.day) {
      shown = e.day;
      out.push(...showScenes(view));
    }
    lines(e, view, out);
    // Once you've driven off, the rest of the season is something that you hear about later.
    if (e.k === 'gone' && e.id === 'you') return out;
  }
  if (pg.end == null) dawn(pg.day);
  return out;
}
