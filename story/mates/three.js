import { boutSeats, tourLength } from '../../mates/table.js';
import { afterwards, ringNews, together } from './ring-news.js';
import { name, vb, who } from './words.js';

export const billed = (v, bout) => boutSeats(bout).map((id, i) => who(v, id, i === 0)).join(' v ');

// Two shelves, and each has the open ring first and the cage second.
const prose = [
  [
    {
      opening: 'The announcer has only got the two arms. He points at the third one with his chin.',
      places: '{A} {A:takes|take} one corner, and {B} {B:takes|take} another. {C} {C:gets|get} the one with the bucket in it.',
      middle: 'It’s a match for two, with somebody else in it. {A} {A:starts|start} on {B}, until {C} {C:gets|get} {A} round the neck.',
      turn: '{B} {B:gets|get} {A} by the leg, and {C} {C:gets|get} {B} by the other end. The referee walks round it, looking for the front.',
      firstCover: '{P} {P:falls|fall} on {Q}, and {P:hooks|hook} a leg. The referee has to feel along the arm, to be sure whose shoulder it is.',
      covered: '{K} {K:puts|put} a boot in from the side, and {K:breaks|break} it up. With three in the ring, there’s always one left over.',
      end: '{W} {W:drops|drop} on {L}, with all the weight that’s left. {M} {M:is|are} on the wrong side of the ring.',
      missed: ['{X} gets there half a second late, and lands on nobody.', 'You get there half a second late, and land on nobody.']
    },
    {
      opening: 'They lock the door, and then they try it, and then they give the key to a man who puts it in his sock.',
      places: '{A} went in first, and then {B}, and {C} had to duck.',
      middle: 'There’s nowhere to go in there. {A} {A:runs|run} {B} into the wire on one side. {C} {C:does|do} the other side.',
      turn: '{B} {B:climbs|climb} up to get away from {A}. It’s the same at the top, and {C} {C:is|are} shaking the wire.',
      firstCover: '{P} {P:comes|come} off the wire sideways, {P:lands|land} on {Q}, and {P:stays|stay} there.',
      covered: '{K} {K:gets|get} the referee by the ankle. “Two,” says the referee, and that’s as far as it goes.',
      end: 'The cage has stopped rattling. {L} {L:is|are} flat on the boards, and {W} {W:is|are} lying across the top. {M} {M:is|are} a yard too far away.',
      missed: ['{X} is still a yard too far away when they come in with the key.', 'You’re still a yard too far away when they come in with the key.']
    }
  ],
  [
    {
      opening: 'There’s been a row at the back about who comes out last. They all come out last. It takes a while.',
      places: '{A} {A:looks|look} at {B}, and {B} {B:looks|look} at {C}. {C} {C:looks|look} at the clock.',
      middle: '{A+C} agree about {B}. It lasts for about a minute. Then {C} {C:agrees|agree} with {B} about {A}.',
      turn: '{B} {B:hits|hit} {A}, {A} {A:hits|hit} {C}, and {C} {C:hits|hit} {B}. It all starts again, the other way round.',
      firstCover: '{P} {P:trips|trip} on the way past, and {P:falls|fall} on {Q}. It still counts.',
      covered: 'It’s nearly three. Then {K} {K:lands|land} on the pile as well, and it isn’t anything.',
      end: '{L} {L:has|have} run out of tricks, and {L:goes|go} down. {W} {W:has|have} just enough left to fall on top. {M} {M:is|are} on the floor outside.',
      missed: ['{X} saw it coming. {X} just wasn’t part of it.', 'You saw it coming. You just weren’t part of it.']
    },
    {
      opening: 'The cage comes down on its chains, a bit crooked. A man hits it with a hammer, and everybody feels better.',
      places: '{A} {A:shakes|shake} the wire, and {B} {B:shakes|shake} the door. {C} {C:saves|save} it for later.',
      middle: 'The front row can’t see much for the wire. They can hear {A} hitting {B}, and {C} hitting {A}, and they’ve stopped eating.',
      turn: '{C} {C:throws|throw} {A} into the wire, and the wire throws {A} back. {B} {B:is|are} standing just where {A} {A:lands|land}.',
      firstCover: '{P+Q} go down together, and {P} {P:is|are} the one on top, looking as surprised as anybody.',
      covered: '{K} {K:reaches|reach} in, and {K:lifts|lift} the arm away. The referee starts again from nothing, without a word.',
      end: 'They’ve been in there a long time. {L} {L:goes|go} down, and {W} {W:goes|go} down on top. {M} {M:is|are} over by the wire, and nobody else is coming.',
      missed: ['{X} has got one arm out through the wire. It’s holding hands with somebody in the front row.', 'You’ve got one arm out through the wire. Somebody in the front row’s holding your hand.']
    }
  ]
];

// {A} is a name, or "you". {A:takes|take} is what they do, and {A+C} is the two of them.
function fill(v, line, ids) {
  return line.replace(/\{(\w)(?:\+(\w)|:([^|}]+)\|([^}]+))?\}/g, (_, key, other, one, many, at) => {
    if (one) return vb(who(v, ids[key]), one, many);
    const start = at === 0 || /[.!?]”? $/.test(line.slice(0, at));
    const list = together(v, [ids[key], ids[other]].flat().filter(Boolean));
    return start && /^you\b/.test(list) ? `Y${list.slice(1)}` : list;
  }).replace(/\b([Yy]ou) are\b/g, '$1’re').replace(/\b([Yy]ou) have run\b/g, '$1’ve run');
}

// Who's on top the first time, who's underneath, and who breaks it up. Anybody who's going to get up when they
// were told not to is underneath. Otherwise it moves about, so that it doesn't tell you who wins.
export function firstFall(v, bout) {
  const ids = boutSeats(bout);
  const up = bout.events.filter(e => e.k === 'kick').map(e => e.by);
  const third = (p, q) => ids.find(id => id !== p && id !== q);
  if (up.length) return { P: bout.win, Q: up };
  const out = third(bout.winner, bout.loser);
  const [P, Q] = [[bout.loser, out], [out, bout.winner], [bout.winner, out], [out, bout.loser]][(Math.round(bout.stars * 2) + ids.indexOf(bout.winner)) % 4];
  return { P, Q, K: third(P, Q) };
}

export function threePage(v, bout, kind) {
  const last = v.last.show === tourLength(v);
  const set = prose[v.shelf || 0][Number(last)];
  const ids = boutSeats(bout);
  const [A, B, C] = ids;
  const missed = ids.find(id => id !== bout.winner && id !== bout.loser);
  const say = (key, more) => fill(v, set[key], { A, B, C, W: bout.winner, L: bout.loser, M: missed, ...more });
  const covers = (top, under) => `${who(v, top, true)} ${vb(who(v, top), 'covers', 'cover')} ${together(v, [under].flat())}`;
  const winner = who(v, bout.winner, true);
  const result = `${winner} ${vb(winner, 'pins', 'pin')} ${who(v, bout.loser)}.`;
  if (kind === 'opening' || kind === 'title') return { title: last ? 'Inside the cage' : 'Three in the ring', lines: [set.opening, say('places')] };
  if (kind === 'middle') return { title: 'In the middle', lines: [say('middle')] };
  if (kind === 'news') return { title: 'Off the plan', lines: ringNews(v, bout, 'news') };
  if (kind === 'payback') return { title: 'And back again', lines: ringNews(v, bout, 'payback') };
  if (kind === 'turn') return { title: 'Round they go', lines: [say('turn')] };
  if (kind === 'cover') {
    const fall = firstFall(v, bout);
    return { title: covers(fall.P, fall.Q), lead: say('firstCover', fall), after: ringNews(v, bout, 'kick').join(' ') || say('covered', fall) };
  }
  if (kind === 'cover-final' || kind === 'title-cover') return { title: covers(bout.winner, bout.loser), lead: say('end'), after: kind === 'title-cover' ? result : '' };
  const line = set.missed[Number(missed === v.seat)].replaceAll('{X}', name(v, missed));
  return { title: result, lines: [line, ...ringNews(v, bout, 'result'), ...afterwards(v, bout)] };
}
