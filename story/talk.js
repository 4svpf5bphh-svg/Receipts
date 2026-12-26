// The four buttons, what they say tonight, and what comes of it. {X} is whoever you're talking to.
import { MOVE } from './moves.js';
import { aimSeen } from './start.js';
import { bench } from './voices.js';
import { N, fill, obj, turn, WHO } from './people.js';

export const BUTTONS = { hang: 'Hang Out', business: 'Talk Business', stir: 'Stir It Up', money: 'Money & Favours' };
const ODDS = { yes: '{He}’d probably say yes', maybe: '{He} might', doubt: 'You’d have to be lucky', no: 'Not a chance yet' };
const part = { knees: 'knee', back: 'back', neck: 'neck' };
// [what the button says, the reason underneath]
export function label(S, x, o) {
  const o2 = o.odds && fill(ODDS[o.odds], { X: x }) + (o.fav ? '. {He} owes you one' : '');
  const why = {
    hang: ['Sit with {him} for a bit', '{He}’ll like you more, and tell you something'],
    lie: ['Ask {him} to lie down for you', '{He}’s booked to beat you. ' + o2],
    pledge: ['Promise you’ll lie down', 'You’re booked to lose. Keep to it, and {he}’ll owe you one'],
    stay: ['Ask {him} to promise to lose', '{He}’s booked to lose tonight. ' + o2],
    clean: ['Look after each other tonight', 'Less chance that anybody’s hurt. ' + o2],
    learn: [o.move && 'Learn ' + MOVE[o.move]?.the, o2],
    none: ['Nothing to talk about tonight', 'You’ve asked {him} already'],
    shot: ['Ask for a shot at the belt', 'If {he} keeps it, you’re next. ' + o2],
    word: ['Get a word in with the booker', o2],
    rib: ['Play a rib on {him}', 'The boys like it. {X} might not'],
    callout: ['Call {him} out', 'You’ll get {him}, as soon as the booker can spare {him}'],
    challenge: ['Challenge {him} for the belt', 'In front of everybody. It moves you up the line'],
    bury: ['Run {him} down to the booker', '{He}’ll drop down the line. {He} might hear about it'],
    repay: ['Pay {him} back $' + o.n, o.off ? 'You owe {him} $' + o.n + ', and you’re short' : 'You owe {him} $' + o.n],
    collect: ['Ask for your $' + o.n + ' back', '{He} owes you $' + o.n],
    sorry: ['Say sorry, with $' + o.n, o.off ? 'You did {him} wrong, and you’re short' : 'You did {him} wrong, and {he} remembers'],
    callin: ['Call in the favour', '{He} owes you one'],
    lend: ['Lend {him} $' + o.n, o.off ? '{He}’s broke. So are you' : '{He}’s broke, and trying to hide it'],
    borrow: ['Borrow $' + o.n, o2],
    photo: ['Show {him} the photograph', '{He}’ll say yes to the next big thing that you ask, and mean it'],
    gift: ['Give {him} the cigars', '{He}’ll owe you one'],
    owe: ['Nothing doing', 'You’re straight with each other']
  }[o.k];
  return why.map((s) => fill(s || '', { X: x }).replace(/^./, (c) => c.toUpperCase()));
}
export const FLAGS = { owed: 'You owe {him}', owes: 'Owes you', match: 'Your match', receipt: 'Has it in for you', favour: 'Owes you one', champ: 'Champion', teach: 'Would teach you', short: 'Is broke' };

const says = (x, kind, r) => turn(bench[x][kind], r);
export const hello = (S, x) => says(x, 'hello', (S.met[x] || 0) + S.show + x.length);
// How they feel about you, in words. The number's never shown.
export function regard(S, x) {
  const n = S.like[x].you;
  return n >= 4 ? 'Would walk through a wall for you' : n >= 2 ? 'Likes you' : n >= 1 ? 'Thinks you’re all right' : n > -1 ? 'Hasn’t made up {his} mind about you' : n > -3 ? 'Doesn’t trust you' : 'Can’t stand you';
}
export const WHY = {
  buried: 'you ran {him} down to the booker', shoot: 'you wouldn’t stay down', dq: 'you got yourself thrown out', lie: 'you said that you’d lie down, and didn’t', hurt: 'you hurt {him}',
  favour: 'you wouldn’t pay {him} back a favour', road: 'of what happened on the road', court: 'of what you said in court', told: 'you told on {him}', money: 'of money', turn: 'you turned on {him}, in front of everybody'
};
export function between(S, x) {
  const f = (t, n) => fill(t, { X: x, n });
  const out = [], m = S.money;
  const d = m.find((q) => q.from === 'you' && q.to === x), e = m.find((q) => q.from === x && q.to === 'you');
  if (d) out.push(f('You owe {him} ${n}.', d.n));
  if (e) out.push(f('{He} owes you ${n}.', e.n));
  if (S.favours.some((q) => q.from === x && q.to === 'you')) out.push(f('{He} owes you a favour.'));
  if (S.favours.some((q) => q.from === 'you' && q.to === x)) out.push(f('You owe {him} a favour.'));
  const r = S.receipts.find((q) => q.by === x && q.on === 'you'), q = S.receipts.find((z) => z.by === 'you' && z.on === x);
  if (r) out.push(f('{He} has a receipt for you, because ' + (WHY[r.why] || 'you did {him} wrong') + '.'));
  if (q) out.push(f('You’ve got a receipt for {him}. The boys would understand.'));
  for (const p of S.promises.filter((z) => z.show === S.show)) {
    if (p.by === x && p.to === 'you' && p.k !== 'clean') out.push(f(p.k === 'lie' ? '{He} has promised to lie down for you tonight.' : '{He} has promised to stay down tonight.'));
    if (p.by === 'you' && p.to === x && p.k !== 'clean') out.push(f(p.k === 'lie' ? 'You’ve promised to lie down for {him} tonight.' : 'You’ve promised to stay down tonight.'));
    if (p.by === x && p.to === 'you' && p.k === 'clean') out.push('You’re looking after each other tonight.');
  }
  return out;
}

export function rumourText(S, x, r) {
  const w = r && r.who, W = w && N(w);
  if (!r) return null;
  return {
    shoot: `${W} isn’t lying down for anybody tonight`, straight: `${W}’s going to do as ${WHO[w].he}’s told tonight`,
    buried: `${W} has been in with the booker, talking about you`, bent: `Teddy’s wearing a new watch. ${W} bought it for him`,
    hurt: `${W}’s hiding a bad ${part[r.part]}`, agenda: r.agenda && aimSeen(w, r.agenda)
  }[r.k];
}
const rib = {
  good: ['You swap {X}’s boots for a pair two sizes smaller. {He} wrestles in them. Nobody can look at anybody.', 'You ring {X}’s room at four, for {his} wake-up call, and again at ten past to see if {he} had it.', 'You put a fish in {X}’s bag. By the weekend, people are changing cars.', 'You tell a waitress that it’s {X}’s birthday. They sing. {He} blows the candle out. It’s easier.', 'You have {X} paged at the bus station under the name of a cheese. {He} goes to the desk.'],
  bad: ['You nail {X}’s boots to the floor. They’re yours. The boys enjoy it, but not in the way that you’d hoped.', 'You put pepper in {X}’s tea. {He} gives it to Rev, to be kind.', 'You hide {X}’s bag in a cupboard. The cupboard gets collected.']
};
// They take turns, so nobody tells the booker the same thing twice running.
const worried = [
  'You tell the booker that you’re worried about {X}. You use the word “worried”.', '“I like {X},” you tell the booker, and then you tell him the rest.', 'You ask the booker if {X} is all right. He hadn’t known there was anything wrong. He does now.',
  'You tell the booker that it isn’t your place to say. Then you say it. It takes ten minutes.', 'You tell the booker that people have been talking about {X}. He asks which people. “People,” you say.', 'The booker asks how everybody’s getting on. “Fine,” you say. “Nearly everybody.”'
];
const heard = ['{He}’s standing in the corridor when you come out.', 'The door was open. {X} was on the other side of it, tying a boot.', '{X} knows by the time you’ve hung your coat up. The walls here are hardboard.'];
// Lines for whatever just happened: a picture of somebody, and what they said.
export function outcome(S, s) {
  const x = s.who, f = (t) => fill(t, { X: x, n: s.n }), r = s.r;
  if (s.kind === 'yes') {
    const then = {
      clean: 'You’ll look after each other tonight.', stay: '{He} has promised to stay down.', pledge: 'You’ve promised to stay down. If you do, {he}’ll owe you one.',
      lie: '{He}’s booked to win, and {he} has promised to lie down. You’ll owe {him} for it.', word: '{He} goes and finds the booker. You can hear your name through the door.',
      shot: '{He} tells the booker that you’re next. It’s as good as done, for as long as {he}’s got the belt.', borrow: '${n}. You’ll have to give it back.'
    }[s.k];
    return [says(x, 'yes', r), f(then)];
  }
  if (s.kind === 'no') return [says(x, 'no', r)];
  if (s.kind === 'learnt') return [says(x, 'yes', r), MOVE[s.move].lesson];
  if (s.kind === 'hang') {
    const t = rumourText(S, x, s.rumour);
    return [t ? '“' + turn(bench[x].lead, r) + '. ' + t + '.”' : says(x, 'quiet', r)];
  }
  if (s.kind === 'rib') return [f(turn(rib[s.good ? 'good' : 'bad'], r))];
  if (s.kind === 'bury') return [turn(worried, s.n ?? r), s.heard ? turn(heard, s.n ?? r) : ''].filter(Boolean).map(f);
  if (s.kind === 'callout') return ['“You and me,” you tell {X}, loud enough for the whole room. Somebody stops chewing. The booker’s already rubbing something off the board.'].map(f);
  if (s.kind === 'challenge') return s.good ? ['You tell {X} that you want the belt, in front of everybody. Nobody laughs. That’s new.'].map(f) : ['You tell {X} that you want the belt, in front of everybody. Dutch asks if you want a biscuit as well.'].map(f);
  if (s.kind === 'repay') return [says(x, 'kept', r), f('That’s you straight.')];
  if (s.kind === 'collect') return s.good ? [says(x, 'kept', r), f('${n}, in small notes.')] : ['{He} pats every pocket that {he} has. Then {he} pats one of yours.', 'You won’t see it tonight. You’ve got a receipt for {him} now.'].map(f);
  if (s.kind === 'sorry') return ['You say sorry. It goes better with the money.', '{X} folds it up small. That’s the end of it.'].map(f);
  if (s.kind === 'lend') return [says(x, 'kept', r), f('{He} owes you ${n}, and {he} owes you one.')];
  if (s.kind === 'gift') return ['{X} smells one, and puts it behind {his} ear for later. {He} won’t forget it.'].map(f);
  return [];
}
