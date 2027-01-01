// The battle royal, a line at a time.
import { SHOWS } from '../rules/table.js';
import { cap, fill, N, names, num, obj, turn } from './people.js';

export const POSTER = 'After the main event, there’s a battle royal. The last one left in the ring gets the champion at the next show.';
const T = {
  bell: ['The bell goes, and there are {n} of you. Nobody knows where to stand.', 'There are {n} of you in the ring, and it was built for two. The bell goes.'],
  ally: ['{X} looks at you, and nods. You stand back to back. It’s the closest you’ve been to anybody in a month.', '“You watch mine,” says {X}, “and I’ll watch yours.” You shake on it, very quickly.'],
  hunt: ['You get {X} up on the top rope. {He}’s holding on with everything. You start on the fingers.', '{X} runs at you. You duck. The rope doesn’t.'],
  huntno: ['You run at {X}. {He}’s got hold of the rope, and your hair. You both think again.', 'You get one of {X}’s legs over. {He} brings it back.'],
  both: ['You take the arms, and {T} takes the legs. {X} says something about both of you on the way over.', '{T} gives you a look, and you both turn round. {X} hasn’t got a chance.'],
  bothno: ['You and {T} both run at {X}. {He} steps to one side. You hit {T}, and it takes some explaining.'],
  turn: ['{X}’s got {his} back to you. That was the arrangement. You put {him} over the top.', '“Behind you,” says {X}, to help. {He}’s right. You’re behind {him}.'],
  turnno: ['You go for {X} from behind, and {he} feels it coming. {He} holds on. {He} looks at you for a long time.'],
  hide: ['You lie down, and put both arms round the bottom rope. You’ve paid less for worse rooms.', 'You find a corner, and hang on to it. A woman in row two tells you what she thinks of that.'],
  crossed: ['“Sorry,” says {T}. You turn round to see what for. You’re on the floor before you’ve worked it out.', '{T} puts a hand on your back. It’s to see where you are. Over you go.'],
  paid: ['{X} has been waiting for a crowd. That was a receipt, and you’re square now.'],
  behind: ['You don’t see who it is until you’re looking up at {him}. It’s {X}.', '{X} gets you from behind. There’s a lot of behind, in one of these.'],
  youout: ['You land on your feet, which is what counts against you. Both of them have touched the floor.', 'You go over the top. It’s eight feet, and there’s time to read a sign.'],
  point: ['The booker’s at the curtain. He had somebody else in mind. He’s pointing at {X} now.', 'You can see the booker, counting on his fingers. He starts again. He points at {X}.'],
  go: ['{X} comes for you, and you go. You make it look like it took some doing. The booker nods.'],
  hold: ['You’re over the rope, and you haven’t let go. {X} turns round to wave. You put {him} over the top.', '{X}’s already got {his} arms up. You take {him} by the belt of {his} tights. The booker shuts his book.'],
  holdno: ['You hang on to the top rope with one hand. {X} bends the fingers back, one at a time. “Sorry,” {he} says. {He} was meant to win.'],
  give: ['You stop. You put your arms out. “Go on,” you tell {X}. {He} doesn’t ask you twice.'],
  trip: ['You put a foot under the bottom rope. {X} finds it.', '{X} leans on the ropes, and you lean on {him}.'],
  tripno: ['You reach for {X}’s ankle. {He} isn’t standing where you thought. The front row saw, and one of them shouts it.'],
  tripped: [''], seen: ['{X} looks at the floor, and then at your foot. {He} knows whose it is.'],
  help: ['Somebody’s got {X} half over. You give {him} a shoulder to stand on. “I never touched him,” you tell the referee.'], helpno: ['You try to get a shoulder under {X}. {He} thinks that you’re somebody else, and kicks you.'],
  sit: ['You sit at the table, with the belt on it, and you don’t help anybody. The booker likes that.'],
  won: ['{X} is the last one in the ring. {He}’ll get the champion at the next show.']
};
const WON = 'You look round for the next one, and there isn’t one. You’re on your own in there. You’ll get the champion at the next show.';
export function royalBeats(S, from = 0) {
  const R = S.royal, log = R.log.slice(from), out = [];
  const f = (e, t) => fill(turn(t, e.r), { X: e.who, T: e.by, n: num(e.n) }).replace(/^./, (c) => c.toUpperCase());
  for (let i = 0; i < log.length; i++) {
    const e = log[i];
    if (e.k === 'point') {
      // He only gets a line for the last one that he pointed at, and none at all once it's over.
      if (!R.done && !R.watching && !log.slice(i + 1).some((q) => q.k === 'point')) out.push(e.who === 'you' ? 'The booker’s at the curtain. He had somebody else in mind. He’s pointing at you now.' : f(e, T.point));
    } else if (e.k === 'over') {
      if (e.by === 'you') continue;
      const l = [e];
      while (log[i + 1] && (log[i + 1].k === 'point' || (log[i + 1].k === 'over' && log[i + 1].by !== 'you'))) if (log[++i].k === 'over') l.push(log[i]);
      const [a, ...rest] = l, last = !R.done && !R.watching && log.slice(0, i + 1).findLast((q) => q.k === 'point');
      out.push(`${a.by ? `${N(a.by)} puts ${obj(a.who)} over the top.` : `${N(a.who)} goes over the top.`}${rest.length ? ` ${names(rest.map((q) => q.who))} ${rest.length > 1 ? 'go' : 'goes'} as well.` : ''}`);
      if (last && log.indexOf(last) > log.indexOf(e)) out.push(last.who === 'you' ? 'The booker’s pointing at you now.' : f(last, T.point));
    } else if (e.k === 'won' && e.who === 'you') out.push(WON);
    else if (e.k !== 'tripped') out.push(f(e, T[e.k]));
  }
  return out;
}
export function royalSays(S) {
  const R = S.royal, n = R.in.length, X = obj(R.pick);
  if (R.done) return '';
  if (R.watching) return `You’re the champion, so you’re watching. Whoever wins this gets you next. It’s meant to be ${X}.`;
  return `${cap(num(n))} left. ${R.pick === 'you' ? 'You’re booked to win it.' : `${N(R.pick)}’s booked to win it.`}`;
}
const LABEL = {
  ally: ['Stand with {X}', '{He}’ll watch your back, and you’ll watch {his}'], hunt: ['Throw {X} out', ''], hide: ['Hold on to the bottom rope', 'Safer now, and harder at the end. The crowd won’t like it'],
  both: ['Go for {X} together', '{T} will help'], turn: ['Throw {X} out', '{He}’s got {his} back to you. {He}’ll have a receipt for you'],
  win: ['Win it', 'As booked'], give: ['Let {X} have it', '{He}’ll owe you one. The booker won’t like it'], go: ['Go over the top', 'As booked. The booker remembers it'], hold: ['Hold on, and throw {X} out', 'You’d get the shot. The booker won’t like it, and nor will {he}'],
  trip: ['Trip {X}', 'Somebody else would win. {He} might see who it was'], help: ['Help {X}', '{He}’d win it, and {he}’d owe you one'], sit: ['Keep out of it', 'The booker will like that']
};
export function royalLabel(S, o) {
  const R = S.royal, l = LABEL[o.k], f = (t) => fill(t, { X: o.who, T: R.ally }).replace(/^./, (c) => c.toUpperCase());
  const why = o.k !== 'hunt' ? l[1] : o.who === R.pick ? 'The booker wants {him} to win, so he won’t like it' : S.receipts.some((r) => r.by === o.who && r.on === 'you') ? '{He}’s got a receipt for you. Get {him} before {he} gets you' : '{He}’d be out of your way';
  return [f(l[0]), f(why)];
}
// For the paper, and for the page that you can copy.
export function royalResult(S, show = S.show) {
  const e = S.log.find((q) => q.k === 'royal' && q.show === show);
  return e && SHOWS[show - 1].royal ? `${N(e.who)} won the battle royal.` : '';
}
