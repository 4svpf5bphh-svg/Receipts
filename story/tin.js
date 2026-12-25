// The tin, what's written on the lid, and why anybody would want it left where it is.
import { T } from '../rules/table.js';
import { the } from './calendar.js';
import { N, and, cap, has, he, his, names, obj, v } from './people.js';

// What you pick from, when it's your turn to say why.
export const reasons = {
  need: ['I might need to borrow from it', 'Somebody still has a man to pay'],
  trouble: ['We might need it on the road', 'It pays for a ring if the truck’s late'],
  who: ['I don’t like who’s carrying it', 'It has to get there first'],
  quiet: ['I’d just rather not', 'You don’t have to say'],
  safe: ['It can’t be driven off with', 'Not once it’s in the bank'],
  share: ['There’s more for all of us at the end', 'What’s in the bank is shared out'],
  light: ['I’d like to see it counted', 'They count it at the bank']
};
// What they say with their hand up, or with their hands in their pockets. It works the same if it isn't the reason.
const said = {
  need: [
    '“I’ve got a man to pay. I might need some of that first.”', '“And if somebody’s short on the door? Who lends it to them then? The bank?”', '“I was going to ask for a loan out of it.”', '“Leave it where I can borrow it.”',
    '“The only other one who lends money is the booker. I’m not asking him.”', '“I’ve done my sums. They don’t come out without that tin.”', '“I’m a bit short. I wasn’t going to say.”'
  ],
  trouble: [
    '“And if the truck’s late? We’d need $' + T.ring + ' for a ring.”', '“Something always goes wrong on that road.”', '“It’s not much use to us in a bank, is it?”', '“I’d keep some by. In case.”',
    '“I’ve stood in a hall with no ring and no money. We told jokes.”', '“The bank shuts at half past three. We never need it before half past three.”', '“You don’t hand your spare tyre in before a long drive.”'
  ],
  who: [
    '“I don’t like whose bag it’s in.”', '“It’s a long walk to the bank with it. Who’s walking?”', '“I’d want somebody to go with them.”', '“It’s got to get there first. That’s all that I’m saying.”',
    '“I’ll say yes when somebody else has got it.”', '“Who’ll see them walk in? Who’ll see them not?”', '“So somebody’s got it for one last night, and they know it.”'
  ],
  quiet: ['“No. I just don’t fancy it.”', '“I’d sooner leave it.” There’s no more after that.', '“Not tonight.”', '“I haven’t got a reason. I’ve got a feeling.”', '“I’m allowed to say no, aren’t I?”', '“Ask me tomorrow.”', '“Does everybody have to say?”'],
  safe: ['“It can’t drive off if it’s in the bank.”', '“I’d sleep better.”', '“Put it somewhere that hasn’t got wheels.”', '“Better there than in a car with one of us.”', '“A bank’s got a door. We’ve got a lid.”', '“Then nobody has to sit up with it.”', '“I’ve seen what happens to tins.”'],
  share: [
    '“The more that goes in, the more we all get.”', '“It’s for New Year. Let’s put it away for New Year.”', '“That’s everybody’s money. Put it where it’s everybody’s.”', '“I’ve already spent my share.”',
    '“I’d like to go home with something.”', '“It’s the only bonus that any of us will ever see.”', '“I’d like to be handed an envelope for once, and for there to be something in it.”'
  ],
  light: ['“Let’s see it counted.”', '“I’d like to hear the man at the bank say the number.”', '“Bank it. Then we’ll all know what’s in it.”', '“I’m not saying it’s light. I’m saying let’s look.”', '“The lid’s only somebody’s handwriting.”', '“If it’s all there, it won’t take them long.”', '“I’ve never liked the sound that it makes.”']
};
// Seven lines and seven of them, so no two people say the same one on the same night.
export const why = (i, k, day) => said[k][(i * 3 + day) % said[k].length];
export const banked = (e) => 'The man at the bank counts it twice. $' + e.n + '. It can’t come out until the last night.';
export function votes(e) {
  const yes = Object.keys(e.up).filter((id) => e.up[id]);
  return e.passed ? names(yes) + ' put ' + (yes.length > 1 ? 'their hands' : his(yes[0]) + ' hand') + ' up. It goes to the bank in the morning.' : (yes.length ? 'Only ' + obj_(yes) + ' wanted it banked. ' : 'Nobody put a hand up. ') + 'It stays in the tin.';
}
const obj_ = (ids) => and(ids.map(obj));
// Somebody has looked in it, in front of everybody.
export function counted(e, what) {
  const place = { bank: 'at the bank', ring: 'to pay for a ring', refund: 'to pay the hall back', hall: 'to pay for the hall' }[e.where] || 'on the table';
  const held = e.held.length > 1 ? N(e.held.at(-1).id) + ' had it. Before that it was ' + and(e.held.slice(0, -1).map((h) => obj(h.id))) + '.' : e.held.length ? N(e.held[0].id) + ' ' + has(e.held[0].id) + ' had it since it was last counted.' : '';
  if (!e.short) return ['It’s counted ' + place + '. The lid says $' + e.lid + ', and there’s $' + e.real + ' in it.', what || ''];
  return ['It’s counted ' + place + '. The lid says $' + e.lid + '. There’s $' + e.real + '.', '$' + e.short + ' has gone. ' + held];
}

export const empty = (e) => ({ ring: 'There isn’t enough in the tin for a ring. There’s $' + e.had + '. The man with the ring puts his coat back on.', hall: 'There isn’t enough in the tin for the hall. There was $' + e.had + '. Everybody gets half tonight.', refund: 'The hall wants its money back, and there’s only $' + e.had + ' in the tin. Everybody gets half of what they’re owed.' })[e.what] || 'The tin’s empty.';
export const lidOff = (id) => 'You see ' + obj(id) + ' with the lid off the tin. It could be going in. It could be coming out.';
export const light = (e) => N(e.by) + ' ' + v(e.by, 'says', 'say') + ' that the tin’s light, by $' + e.n + '.';
export const holds = (pg) => (pg.has.tin ? N(pg.has.tin) + ' ' + has(pg.has.tin) + ' got the tin.' : 'Nobody has got the tin.') + ' It says $' + pg.lid + ' on the lid.';
export const loan = (e) => N(e.by) + ' ' + v(e.by, 'lends', 'lend') + ' ' + obj(e.to) + ' $' + e.n + ' out of the tin' + (e.quiet ? '. ' + cap(he(e.by)) + ' ' + v(e.by, 'doesn’t', 'don’t') + ' write it on the lid.' : ', and ' + v(e.by, 'writes', 'write') + ' it on the lid.');
export const lent = {
  yes: (e) => 'You’ve got $' + e.n + ' out of the tin.' + (e.quiet ? ' It isn’t on the lid. Only the two of you know that.' : ' It’s written on the lid, so everybody knows.'),
  back: (e) => N(e.who) + ' ' + v(e.who, 'puts', 'put') + ' $' + e.n + ' back in the tin.'
};
export const due = (day) => 'You’ll want ' + the(day) + ' paid for.';
