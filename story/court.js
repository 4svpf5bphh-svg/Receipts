// Wrestlers’ court. The judge had the referee’s shirt tonight, unless it’s about the referee. Either way, there’s a towel.
import { T } from '../rules/table.js';
import { the, weekday } from './calendar.js';
import { parts } from './claims.js';
import { N, cap, he, him, his, names, obj, one, poss, v } from './people.js';

export const charges = { word: 'Breaking the promise on the poster', hurt: 'Hurting people on purpose', tin: 'Helping themselves to the tin', signed: 'Signing for the National' };
const against = { word: 'breaking {his} word', hurt: 'hurting people on purpose', tin: 'helping {him}self to the tin', signed: 'signing for the National' };
const self = { him: 'him', her: 'her', you: 'your' };
export const forWhat = (charge, who) => against[charge].replace('{his}', his(who)).replace('{him}', self[him(who)]);
// There's always something else to get through first.
const first = [
  'There’s one matter first. The boys against Colt, for winning in boots on a floor that the caretaker had just done. One dollar.',
  'There’s one matter first. The boys against El Presidente, for waving during somebody else’s entrance. He waves.',
  'There’s one matter first. The boys against Silk, for using all the hot water, and then describing it.',
  'There’s one matter first. The boys against Ox, for lying on the canvas during business hours. He’s sorry. It was lovely.',
  'There’s one matter first. The boys against the kettle. It’s found guilty, and gets a week.',
  'There’s one matter first. The boys against Vic, for finishing a story. Nobody had known that he could.',
  'There’s one matter first. The boys against Birdie, for being right. She doesn’t contest it.'
];
const isJudge = (id) => ', so ' + he(id) + v(id, '’s', '’re') + ' the judge. ';
function chair({ who, judge, why, shirt }) {
  const j = N(judge);
  if (why === 'ref') return j + ' had the shirt tonight' + isJudge(judge);
  const not = !shirt ? '' : N(shirt) + ' had the shirt tonight, and ' + (shirt === who ? he(who) + ' can’t judge ' + self[him(who)] + 'self. ' : he(shirt) + v(shirt, ' isn’t', ' aren’t') + ' here. ');
  return not + (why === 'left' ? 'That leaves ' + obj(judge) + '. ' : j + ' had the ' + { keys: 'truck', tin: 'tin' }[why] + isJudge(judge));
}
export function summons(e) {
  return [
    chair(e) + 'The towel goes on ' + his(e.judge) + ' head.',
    one(first.filter((x) => ![e.who, e.by, e.judge].some((id) => x.includes(' ' + obj(id) + ','))), 'first' + e.day),
    'Then ' + obj(e.by) + ' ' + v(e.by, 'stands', 'stand') + ' up. It’s ' + obj(e.who) + ', for ' + forWhat(e.charge, e.who) + '.' + (e.proof ? ' ' + cap(his(e.by)) + ' poster’s on the table, with the promise on the back of it.' : '')
  ];
}
const plea = {
  own: { vic: '“I did,” says Vic. “I’ve been feeling dreadful about it.”', silk: '“Of course I did,” says Silk. “You should see the view from up here.”', colt: '“Yes,” says Colt. “Sorry. Is this where I say it?”', birdie: '“Yes,” says Birdie. “Write it down properly.”', ox: 'Ox nods. That’s all of it.', presidente: '“I accept full responsibility,” says El Presidente. He sounds as if it’s an award.', rev: '“I confess,” says Rev. “I’ve always wanted to know what it’s like from this side.”', dutch: '“That was me,” says Dutch. He waits. Nobody laughs.' },
  deny: { vic: '“I wouldn’t,” says Vic. “I really wouldn’t. I hope that you know that.”', silk: '“With these hands?” says Silk. He holds them up.', colt: '“I didn’t,” says Colt. “I’d have told you. I tell everybody everything.”', birdie: '“No,” says Birdie. She sits down again.', ox: '“No,” says Ox. The bench creaks.', presidente: '“I deny it in the strongest terms,” says El Presidente. “I shall now read out the terms.”', rev: '“The Lord knows,” says Rev. He’s asked if the Lord can come in.', dutch: '“Not me,” says Dutch. “It’d have been funnier.”' }
};
export function pleaded(e) {
  if (e.plea === 'point') return (e.who === 'you' ? 'You say that they’ve got the wrong one. You point at ' + obj(e.point) + '.' : '“You’ve got the wrong one,” says ' + obj(e.who) + '. ' + cap(he(e.who)) + ' points at ' + obj(e.point) + '.');
  if (e.who === 'you') return e.plea === 'own' ? 'You say that you did it. It goes very quiet.' : 'You say that you didn’t.';
  return plea[e.plea === 'own' ? 'own' : 'deny'][e.who];
}
const saw = {
  ring: (f, x) => cap(he(x)) + v(x, ' was', ' were') + ' in the ring when ' + poss(f.victim) + ' ' + parts[f.part] + ' went.',
  tag: (f, x) => N(f.victim) + v(f.victim, ' was', ' were') + ' reaching for ' + his(x) + ' hand, and ' + he(x) + ' missed it.',
  car: (f, x) => cap(he(x)) + v(x, ' was', ' were') + ' in the car that stopped on the hill.',
  left: (f, x) => cap(he(x)) + ' drove off without ' + obj(f.victim) + '.',
  shirt: (f, x) => cap(he(x)) + ' had the shirt when it was stopped.',
  truck: (f, x) => cap(he(x)) + ' had the keys when the truck was late.'
};
const night = (v, x) => (v ? 'that it was ' + the(v) : 'that the booker never asked ' + him(x));
// x is whoever is standing there with everybody looking at them.
export function fact(f, x) {
  const X = cap(he(x));
  const day = weekday(f.when);
  switch (f.kind) {
    case 'picture':
      return 'Here’s a picture. ' + { ring: X + '’s looking at where it hurts, and then ' + he(x) + '’s landing on it.', tag: X + '’s got ' + his(x) + ' hand behind ' + his(x) + ' back.', shirt: 'Nobody’s hurt. ' + X + '’s waving ' + his(x) + ' arms anyway.', count: 'That’s ' + his(x) + ' hand. It isn’t moving.' }[f.job];
    case 'twice':
      return X + ' told one of us ' + night(f.v[0], x) + ', and told somebody else ' + night(f.v[1], x) + '.';
    case 'night':
      return f.v ? X + ' said that the booker asked ' + him(x) + ' about ' + the(f.v) + (f.against ? '. And ' + the(f.v) + ' went wrong.' : '. ' + cap(the(f.v)) + '’s all right.') : X + ' said that the booker never asked ' + him(x) + '. He asked everybody.';
    case 'case':
      return f.v ? 'I’ve seen ' + his(x) + ' case. It’s packed.' : 'I’ve seen in ' + his(x) + ' case. It wasn’t packed.';
    case 'saw':
      return day + '. ' + saw[f.job](f, x);
    case 'word':
      return X + (f.v === 'broken' ? ' broke ' : ' kept ') + his(x) + ' word to me.';
    case 'flush':
      return X + ' told the man in the door that ' + he(x) + ' hadn’t got it. I saw it on ' + him(x) + '.';
    case 'lent':
      return X + ' lent me $' + f.n + ' out of the tin when I was short.';
    case 'coffee':
      return X + ' went in for the coffees, and left me with the car. You wouldn’t, would you?';
  }
  return '';
}
export const witness = (e) => '“' + fact(e, e.who) + '”';
// Which way it points. The person picking wants to know that before they say it.
export const helps = (f, x) => (f.against ? 'Against ' : 'For ') + him(x) + (f.made ? '. You’d be making it up' : '');
export function verdict(e) {
  if (e.owned) return N(e.who) + ' said so. There’s nothing to put your hand up about.';
  const up = Object.keys(e.hands).filter((id) => e.hands[id]),
    down = Object.keys(e.hands).filter((id) => !e.hands[id]);
  return (up.length ? names(up) + ' put ' + (up.length > 1 ? 'their hands' : his(up[0]) + ' hand') + ' up. ' : 'Nobody puts a hand up. ') + (down.length && up.length ? names(down) + ' ' + (down.length > 1 || down[0] === 'you' ? 'don’t' : 'doesn’t') + '.' : '');
}
export const found = (e) => (e.guilty ? 'Guilty' : 'Not guilty');
export function after(e) {
  if (e.guilty) return e.charge === 'signed' ? 'It might even be true. ' + cap(his(e.who)) + ' name comes off the posters. For three nights nobody will give ' + him(e.who) + ' a job, or get into a car with ' + him(e.who) + '.' : 'The judge looks at the ceiling, and thinks about what to do.';
  return N(e.who) + ' ' + v(e.who, 'sits', 'sit') + ' down. The judge makes ' + obj(e.by) + ' pay ' + him(e.who) + ' $' + T.court.fine + ', or whatever ' + he(e.by) + v(e.by, '’s', '’ve') + ' got, for wasting the evening.';
}
// What the judge can do about it. The last five are what usually happens.
export const punish = {
  fine: ['A fine', '$20, or whatever they’ve got'],
  strip: ['Take it off them', 'The belt, the tin or the keys'],
  poster: ['Paste somebody else over them', 'They lose their place on a big night'],
  bar: ['No more jobs', 'No tin, keys or shirt for the rest of the season'],
  bags: ['Carry the bags', 'Everybody’s'],
  announce: ['Do the ring announcing', 'In a high voice'],
  robe: ['Wear the robe', 'To breakfast'],
  sweep: ['Sweep the hall', 'In a towel'],
  bath: ['Sleep in the bath', 'It’s a small bath']
};
const does = { bags: 'to carry everybody’s bags', announce: 'to do the ring announcing, in a high voice', robe: 'to wear the robe to breakfast', sweep: 'to sweep the hall, in a towel', bath: 'to sleep in the bath' };
const things = { belt: 'the belt', tin: 'the tin', keys: 'the truck keys' };
export function sentence(e) {
  const x = N(e.who),
    have = v(e.who, 'has', 'have');
  if (e.what === 'fine') return x + ' ' + have + ' to pay a fine.';
  if (e.what === 'strip') return x + ' ' + have + ' to hand over ' + new Intl.ListFormat('en-GB').format(e.holds.map((k) => things[k])) + '.';
  if (e.what === 'poster') return 'Somebody fetches the paste.';
  if (e.what === 'bar') return 'Nobody’s to give ' + obj(e.who) + ' the tin, the keys or the shirt again.';
  return x + ' ' + have + ' ' + does[e.what] + '.';
}
export const pasted = (e) => 'There’s a strip of paper over ' + poss(e.was) + ' name on the poster for ' + the(e.night) + '. It says ' + (e.now === 'you' ? 'yours' : obj(e.now)) + ' now. Whatever was promised on that one doesn’t count any more.';
export const handed = (e) => N(e.to) + ' ' + v(e.to, 'has', 'have') + ' got ' + things[e.what] + ' now.';
export const ownedUp = (e, paid) =>
  e.who === 'you'
    ? 'You stand on the bench, and tell them that you signed, and that it was ' + the(e.night) + '. ' + (paid.owe ? 'You put $' + paid.paid + ' in the tin. You still owe it $' + paid.owe + '.' : 'You put the fifty dollars in the tin.')
    : N(e.who) + ' stands on the bench. “I signed,” ' + he(e.who) + ' says. “It was ' + the(e.night) + '.” ' + cap(he(e.who)) + ' settles up with whoever’s got the tin.';
