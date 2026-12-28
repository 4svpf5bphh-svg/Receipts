import { tagLineup } from '../rules/tag.js';
import { hint } from './tricks.js';
import { keepsCount } from '../rules/guest.js';
import { remember } from './autumn.js';
// The four buttons, what they say tonight, and what comes of it. {X} is whoever you're talking to.
import { MOVE } from './moves.js';
import { aimSeen } from './start.js';
import { bench, leadNo } from './voices.js';
import { leadFavour, BIG } from '../rules/favours.js';
import { setLabel, setSays } from './stir.js';
import { N, fill, obj, turn, WHO } from './people.js';

export const BUTTONS = { hang: 'Hang Out', business: 'Talk Business', stir: 'Stir It Up', money: 'Money & Favours' };
const ODDS = { yes: '{He}’d probably say yes', maybe: '{He} might', doubt: 'You’d have to be lucky', no: 'Not a chance yet' };
const part = { knees: 'knee', back: 'back', neck: 'neck' };
// [what the button says, the reason underneath]
export function label(S, x, o) {
  if (o.k === 'set') return setLabel(S, x, o);
  const o2 = o.odds && fill(ODDS[o.odds], { X: x }) + (o.fav ? '. {He} owes you one' : '');
  const why = {
    hang: ['Sit with {him} for a bit', '{He}’ll like you more, and tell you something'],
    letter: ['Give the letter to the booker', 'Office down 24 for {X}'],
    tell: ['Mention the letter', '{He}’ll owe you one'],
    report: ['Show the booker the report', 'No main event till it heals. Give up your edge in a fight'],
    count: ['Ask for a fast count', 'If {he} agrees, ' + (o.k === 'count' ? Math.round(keepsCount(S, 'you') * 100) : '') + '% to keep it'],
    pair: ['Work together to start with', 'Until one of you goes for a pin. You can only ask one'],
    pinme: ['Pin me tonight', 'Tell {him} that you’ll lie down. Takes the place of working together'],
    help: ['Come out against Apollo', o2 + '. A favour if {he} comes'],
    lie: ['Ask {him} to lie down for you', '{He}’s booked to beat you. ' + o2],
    pledge: ['Promise you’ll lie down', 'You’re booked to lose. Keep to it, and {he}’ll owe you one'],
    stay: ['Ask {him} to promise to lose', '{He}’s booked to lose tonight. ' + o2],
    clean: ['Look after each other tonight', 'Less chance that anybody’s hurt. ' + o2],
    learn: [o.move && 'Learn ' + MOVE[o.move]?.the, o2],
    none: ['Nothing to talk about tonight', 'You’ve asked {him} already'],
    shot: ['Ask for a shot at the belt', 'If {he} keeps it, you’re next. ' + o2],
    word: ['Get a word in with the booker', o2],
    settle: ['Collect your receipt', 'Wait by the car after the match'],
    press: ['Go to the booker about {him}', 'You can catch {him}. Cost {him} nine Office'],
    rib: ['Play a rib on {him}', 'The boys like it. {X} might not'],
    callout: ['Call {him} out', 'You’ll get {him}, as soon as the booker can spare {him}'],
    challenge: ['Challenge {him} for the belt', 'In front of everybody. It moves you up the line'],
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
  if (tagLineup(S, 'you')?.opponent === x) {
    if (o.k === 'lie') why[1] = '{His} side’s booked to win. ' + o2;
    if (o.k === 'stay') why[1] = '{His} side’s booked to lose. ' + o2;
    if (o.k === 'pledge') why[1] = 'Your side’s booked to lose. Keep to it, and {he}’ll owe you one';
  }
  if (o.medical) why[1] = 'The booker has your report. No shot till you mend.';
  else if (o.lead === 'tried') why[1] = '{He}’s said no tonight. {He} still owes you one';
  else if (o.lead === 'asked') why[1] = 'You’ve asked {him} already tonight';
  else if (o.k === 'callin' && o.lead) why[1] = '{He} owes you one. You’re in front, so it’s 50/50 at best';
  else if (o.lead === 'blocked') why[1] = 'You’re in front, and {he} can still catch you';
  else if (o.lead === 'owed') why[1] = (o.p === 0.5 ? '50/50' : `${Math.round(o.p * 100)}% chance`) + '. {He} owes you one, but you’re in front';
  return why.map((s) => fill(s || '', { X: x }).replace(/^./, (c) => c.toUpperCase()));
}
export function leadAdvice(S, x, list) {
  if (!leadFavour(S, x) || !list.some(o => BIG.includes(o.k))) return [];
  return ['Anybody who can still catch you says no to the big favours, unless they owe you one. Then it’s 50/50 at best.',
    'A compromising photograph from Mrs Lamb gets you one certain yes.',
    'If you’re only level with somebody, or they can’t catch you any more, they’ll help as usual.'];
}
export const FLAGS = { owed: 'You owe {him}', owes: 'Owes you', match: 'Your match', tag: 'Tag match', receipt: 'Has it in for you', tell: 'Hasn’t heard', favour: 'Owes you one', teach: 'Would teach you', short: 'Is broke' };

const says = (x, kind, r) => turn(bench[x][kind], r);
export function hello(S, x) {
  const r = S.results.find(r => r.kind === 'quit' && [r.a, r.b].includes(x));
  if (r && S.show === r.show + 1) return r.how === 'stop' ? '“Do you quit?” says ' + obj(x) + '. Neither of you answers.' : '“I quit,” says ' + obj(x) + '. “That’s what went out over the loudspeaker.”';
  return remember(S, x) || says(x, 'hello', (S.met[x] || 0) + S.show + x.length);
}
// How they feel about you, in words. The number's never shown.
export function regard(S, x) {
  const n = S.like[x].you;
  return n >= 4 ? 'Would walk through a wall for you' : n >= 2 ? 'Likes you' : n >= 1 ? 'Thinks you’re all right' : n > -1 ? 'Hasn’t made up {his} mind about you' : n > -3 ? 'Doesn’t trust you' : 'Can’t stand you';
}
export const WHY = {
  count: 'you cheated {him} in the striped shirt', quit: 'you made {him} say “I quit”', buried: 'you ran {him} down to the booker', shoot: 'you wouldn’t stay down', dq: 'you got yourself thrown out', lie: 'you said that you’d lie down, and didn’t', hurt: 'you hurt {him}',
  favour: 'you wouldn’t pay {him} back a favour', road: 'of what happened on the road', court: 'of what you said in court', told: 'you told on {him}', money: 'of money', tale: 'you told {him} something that wasn’t true', tales: 'of what you’ve been saying about {him}', turn: 'you turned on {him}, in front of everybody', royal: 'you did {him} out of the battle royal', walk: 'you walked out on {him}', plan: 'you broke what you’d agreed behind the curtain', lay: 'you lay down to keep {him} from the belt'
};
export function between(S, x) {
  const f = (t, n) => fill(t, { X: x, n });
  const out = [], m = S.money;
  for (const q of S.people.you.papers || []) if (q.who === x)
    out.push(q.k === 'report' ? 'You’ve got the doctor’s report. The ' + part[q.part] + '.' : q.k === 'photo' ? 'You have the photograph.' : 'You’ve got the letter.');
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
  if (!r || ['shoot', 'straight'].includes(r.k) && tagLineup(S, 'you')?.partners.includes(w)) return null;
  return {
    shoot: `${W} isn’t lying down for anybody tonight`, straight: `${W}’s going to do as ${WHO[w].he}’s told tonight`,
    count: 'you cheated {him} in the striped shirt', quit: 'you made {him} say “I quit”', buried: `${W} has been in with the booker, talking about you`, dig: r.on && `${W} has been in with the booker, talking about ${obj(r.on)}. ${N(r.on)} doesn’t know`, bent: `Teddy’s wearing a new watch. ${W} bought it for him`,
    hurt: `${W}’s hiding a bad ${part[r.part]}`, agenda: r.agenda && aimSeen(w, r.agenda),
    npcLay: r.on && `${W}’s going to lie down for ${obj(r.on)} tonight, so that you don’t get it`
  }[r.k];
}
const rib = {
  good: ['You swap {X}’s boots for a pair two sizes smaller. {He} wrestles in them. Nobody can look at anybody.', 'You ring {X}’s room at four, for {his} wake-up call, and again at ten past to see if {he} had it.', 'You put a fish in {X}’s bag. By the weekend, people are changing cars.', 'You tell a waitress that it’s {X}’s birthday. They sing. {He} blows the candle out. It’s easier.', 'You have {X} paged at the bus station under the name of a cheese. {He} goes to the desk.'],
  bad: ['You nail {X}’s boots to the floor. They’re yours. The boys enjoy it, but not in the way that you’d hoped.', 'You put pepper in {X}’s tea. {He} gives it to Rev, to be kind.', 'You hide {X}’s bag in a cupboard. The cupboard gets collected.']
};
// Lines for whatever just happened: a picture of somebody, and what they said.
export function outcome(S, s) {
  const x = s.who, f = (t) => fill(t, { X: x, n: s.n }), r = s.r;
  if (s.kind === 'pinme') return s.yes ? [f(s.rat ? '{X} says yes. {He} says it to the door.' : '{X} says yes. {He} doesn’t ask twice.')] : [says(x, 'no', r)];
  if (s.kind === 'yes') {
    const then = {
      clean: 'You’ll look after each other tonight.', stay: '{He} has promised to stay down.', pledge: 'You’ve promised to stay down. If you do, {he}’ll owe you one.',
      pair: '“Until the first cover,” says {X}. “Then you’re on your own.”',
      help: '{He} says {he}’ll be there for the finish. You’ll know when you look round.',
      lie: tagLineup(S, 'you')?.opponent === x ? '{His} side’s booked to win, and {he} has promised to lie down. You’ll owe {him} for it.' : '{He}’s booked to win, and {he} has promised to lie down. You’ll owe {him} for it.', word: '{He} goes and finds the booker. You can hear your name through the door.',
      shot: '{He} tells the booker that you’re next. It’s as good as done, for as long as {he}’s got the belt.', borrow: '${n}. You’ll have to give it back.'
    }[s.k];
    return [says(x, 'yes', r), f(then)];
  }
  if (s.kind === 'no') {
    if (!s.lead) return [says(x, 'no', r)];
    const count = S.log.filter(e => e.k === 'refused' && e.b === x && e.lead).length;
    return [leadNo(x, count) || f(`“No,” says {X}. That makes ${count} refusals this year.`),
      f('You’re in front, and {he} can still catch you. {He} still owes you one.')];
  }
  if (s.kind === 'learnt') return [says(x, 'yes', r), MOVE[s.move].lesson];
  if (s.kind === 'hang') {
    if (hint(S) && x !== S.trick.by) return [hint(S)];
    const about = S.people.apollo && x !== 'apollo' && (s.rumour?.who === 'apollo' || !s.rumour?.k) ? turn([
      '“He knows my mother’s name. She thinks I’ve put him up to it.”',
      '“I saw Apollo lose once. I’d just left school.”',
      '“See that thread? My lad’s had it round his wrist since Apollo got here.”'
    ], r) : '';
    const t = rumourText(S, x, s.rumour);
    return [about, t ? '“' + turn(bench[x].lead, r) + '. ' + t + '.”' : about ? '' : says(x, 'quiet', r)].filter(Boolean);
  }
  if (s.kind === 'rib') return [f(turn(rib[s.good ? 'good' : 'bad'], r))];
  if (s.kind === 'set') return setSays(s);
  if (s.kind === 'paper') return [s.k === 'tell' ? '“Keep it to yourself,” says {X}. “I owe you one.”' : s.k === 'report' ? 'The booker reads the report. “When it’s mended,” he says. “Not before.”' : 'The booker reads the letter. “There’s always the first match.”'].map(f);
  if (s.kind === 'count') return s.good ? ['“Get both shoulders down,” says {X}. “I’ll do the rest.”', `${Math.round(keepsCount(S, 'you') * 100)}% to keep that promise.`].map(f) : ['“I’ve only just got the shirt.”'];
  if (s.kind === 'settle') return ['You find out where {X} parks.'].map(f);
  if (s.kind === 'press') return ['You tell the booker how often he’s put {X} on last. He gets his diary out.'].map(f);
  if (s.kind === 'callout') return ['“You and me,” you tell {X}, loud enough for the whole room. Somebody stops chewing. The booker’s already rubbing something off the board.'].map(f);
  if (s.kind === 'challenge') return s.good ? ['You tell {X} that you want the belt, in front of everybody. Nobody laughs. That’s new.'].map(f) : ['You tell {X} that you want the belt, in front of everybody. Dutch asks if you want a biscuit as well.'].map(f);
  if (s.kind === 'repay') return [says(x, 'kept', r), f('That’s you straight.')];
  if (s.kind === 'collect') return s.good ? [says(x, 'kept', r), f('${n}, in small notes.')] : ['{He} pats every pocket that {he} has. Then {he} pats one of yours.', 'You won’t see it tonight. You’ve got a receipt for {him} now.'].map(f);
  if (s.kind === 'sorry') return ['You say sorry. It goes better with the money.', '{X} folds it up small. That’s the end of it.'].map(f);
  if (s.kind === 'lend') return [says(x, 'kept', r), f('{He} owes you ${n}, and {he} owes you one.')];
  if (s.kind === 'gift') return ['{X} smells one, and puts it behind {his} ear for later. {He} won’t forget it.'].map(f);
  return [];
}
