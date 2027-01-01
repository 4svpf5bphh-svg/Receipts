// Wrestlers' court. A bulb, a crate, a folding chair, and everybody who has nowhere better to be.
import { N, fill, he, names, obj, turn } from './people.js';

const CHARGE = {
  coins: ['a loaded fist', 'The referee found the coins. {T} wants the room to know.'],
  count: ['a crooked referee', '{T} says {X} took sides in the main event.'],
  wrongFall: ['changing the finish', '{X} took a pin the booker hadn’t asked for. {T} saw it.'],
  shoot: ['going into business for {himself}', '{X} was told to lose to {T}, and wouldn’t lie down.'], word: ['a broken word', '{X} promised {T} something, and did the other thing.'], reckless: ['hurting somebody', '{T} got hurt, and {X} was the one who was meant to be careful.'],
  kayfabe: ['being seen', '{X} was seen being friendly with the wrong side. In public. By a child.'], truth: ['telling the truth', '{X} told the paying public something true about {T}, through a microphone.'], tales: ['telling tales', '{X} told people what {T} had said. {T} hadn’t said it.'], walk: ['walking out', '{T} put a hand out for a tag, and {X} had gone home. The other two hadn’t.'], rib: ['a rib', 'It was funny, and it went too far. {T} has brought the boots.'],
  laughed: ['letting it go', 'A man in a bar said that it was fake, and {X} bought him a drink.'],
  coach: ['holding the torch', '{T} went to sleep on a coach. {X} held the torch.'],
  plan: ['changing it halfway', '{T} was promised one thing, and {X} did another. In front of everybody.'],
  lay: ['lying down', '{X} lay down for {T}. {X} picked who to lie down for.']
};
const SILLY = [
  ['one toasted sandwich', 'It was {X}’s turn to pay, and {he} ate it in front of the man who’d paid. There are crumbs. The crumbs are here.'], ['the last of the hot water', 'Forty minutes, says the charge. {X} says it was thirty. Somebody has drawn a graph.'],
  ['a song', '{X} sang the same eleven words of it from Port Calder to the coast. There were four of them in the car. Three have come to give evidence.'], ['snoring', 'The motel has sent a letter. Two other motels have signed it.'], ['a borrowed towel', 'It was white when {X} borrowed it. It’s passed round the room. Nobody wants to hold it for long.'],
  ['the front seat', '{X} said that {he} got carsick, and has had the front seat for eleven shows. A doctor’s letter has been produced. It’s in {X}’s own writing.'], ['an umbrella', 'There was one umbrella between four. {X} is the only one who’s dry.'],
  ['using somebody’s comb', 'It’s laid on the crate, on a handkerchief. {X} asks for it back.']
];
const self = { you: 'yourself' };
export function charge(S, c) {
  if (c.silly) {
    const [h, t] = turn(SILLY, c.n);
    return { h: 'In the matter of ' + h, t: fill(t, { X: c.who }) };
  }
  const f = (t) => fill(t.replace('{himself}', self[c.who] || (he(c.who) === 'she' ? 'herself' : 'himself')), { X: c.who, T: c.forWho || c.by });
  const [h, t] = CHARGE[c.k];
  return { h: (c.who === 'you' ? 'You’re' : N(c.who) + '’s') + ' up for ' + f(h), t: youIs(f(t)) };
}
const youIs = (t) => t.replace(/\byou was\b/g, 'you were').replace(/\byou has\b/g, 'you have').replace(/^you/, 'You').replace(/\. you/g, '. You');
export const bench = (j, n = 0) => (j === 'you' ? 'You’ve got the most Word tonight, so you’re the judge. They hand you a boot to bang.' : `${N(j)} is sitting in judgement. ${{ rev: turn(['He has brought a hymn book, and a hammer.', 'He asks everybody to be seated. There’s one chair.', 'He says a few words first. It’s most of a psalm.', 'He has got his reading glasses on, and nothing to read.', 'He has asked for quiet. He has nearly got it.'], n), birdie: 'She has brought her book.', ox: 'He’s on the crate. The crate’s doing its best.', vic: 'He’d rather not. He says so twice.' }[j] || turn(['There’s a crate, and a hammer.', 'Somebody has lost the hammer. There’s a boot.', 'There’s a crate. It says “This way up”, and it isn’t.'], n)}`);
const PLEA = {
  card: ['Hand over your solicitor’s card', 'It’s thrown out, and {T} pays you for your time'],
  own: ['Own up', '$15, and they’ll think better of you'], deny: ['Say that it wasn’t like that', 'They vote. If you lose, it’s $30, and you put the ring up'], drinks: ['“The drinks are on me.”', '$25, and it’s over'], favour: ['Look at the judge', 'The judge owes you one'],
  fine: ['Fine {him} $15', ''], crew: ['$30, and {he} puts the ring up', '{X} won’t forget it'], let: ['Let {him} go', '{X} won’t forget that either'],
  against: ['Speak against {him}', '{T} will like it. {X} won’t'], for: ['Stick up for {him}', '{X} will like it. {T} won’t'], quiet: ['Say nothing', 'It isn’t your court'], guilty: ['“Guilty!”', ''], not: ['“Leave {him} alone!”', '']
};
// When the complaint's yours, there's nobody else to please.
const MINE = {
  against: ['Speak against {him}', 'It’s your complaint. {X} won’t like it'], for: ['Stick up for {him}', '{X} will like it, and it was your complaint'], quiet: ['Say nothing', 'You’ve made your complaint. The room can decide']
};
export const plea = (c, k) => (c.by === 'you' && MINE[k]) || PLEA[k];
const verdict = {
  guilty: ['Hands go up. The hammer comes down. Somebody has to pick the crate up.', '“Guilty,” says the room. Nobody had practised it.'], not: ['The hands stay down. “Case dismissed,” and somebody boos, for the look of it.', 'Not enough hands. The chair’s folded up, and that’s that.']
};
export function ruling(S, c) {
  const x = c.who, X = N(x);
  if (c.silly) return [c.guilty ? `Guilty. ${X} has to carry everybody’s bags to the cars, singing. It isn’t clear if that’s a punishment.` : `You make a speech. It’s a good one. ${X}’s let off, and has to buy the tea.`];
  if (x === 'you') return {
    own: ['“I did it,” you say. It takes the fun out of it. Rev nearly smiles. That’s fifteen dollars.'], drinks: ['Nobody has ever been found so innocent, so quickly, by so many people holding a glass.'],
    card: [`${N(c.judge)} reads the card, and then the back of the card. Nobody here wants a letter. “Dismissed,” says ${obj(c.judge)}. ${N(c.by)} pays up, and doesn’t look at you.`],
    favour: [`${N(c.judge)} looks at you, and then at the ceiling. “Insufficient evidence,” says ${obj(c.judge)}. That’s you straight.`],
    deny: c.guilty ? ['You explain. You can hear yourself doing it. Seven hands go up, and one of them’s holding a sandwich.', 'Thirty dollars. You’re putting the ring up at the next two shows.'] : ['You explain. It’s quiet. Then somebody at the back says “Fair enough”, and that’s all it takes.']
  }[c.answer];
  if (c.judge === 'you') return { fine: [`You bang the boot. Fifteen dollars. ${X} pays it in coins, one at a time, on to the crate.`], crew: [`You bang the boot. ${X}’s putting the ring up. There’s a sort of “ooh”.`], let: [`“Let it go,” you say. ${N(c.by)} looks at you for quite a long time.`] }[c.answer];
  const said = { against: `You say what you know. ${X} looks at the floor while you say it.`, for: `You stand up for ${obj(x)}. You hadn’t planned what to say after that, but it seems to be enough.`, quiet: 'You look at your boots, along with nearly everybody else.' }[c.answer];
  return [said, turn(verdict[c.guilty ? 'guilty' : 'not'], x.length) + (c.guilty && c.yes?.length ? ` ${names(c.yes.slice(0, 3))} had ${c.yes.length > 1 ? 'their hands' : 'a hand'} up.` : '')];
}
