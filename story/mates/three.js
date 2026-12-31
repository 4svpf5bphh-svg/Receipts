import { boutSeats, tourLength } from '../../mates/table.js';
import { afterwards, ringNews } from './ring-news.js';
import { name, vb, who } from './words.js';

export const billed = (v, bout) => boutSeats(bout).map((id, i) => who(v, id, i === 0)).join(' v ');

// Two shelves, and each has the open ring first and the cage second.
const prose = [
  [
    {
      opening: 'The announcer has only got the two arms. He points at the third one with his chin.',
      places: '{A} [takes|take] one corner, and {B} [takes|take] another. {C} [gets|get] the one with the bucket in it.',
      middle: 'It’s a match for two, with somebody else in it. They take turns at being somebody else.',
      turn: 'Somebody’s holding somebody’s leg, and somebody’s holding them. The referee walks round it, looking for the front.',
      firstCover: 'There are two shoulders down. The referee has to feel along the arm to find out whose.',
      covered: 'A boot comes in from the side and breaks it up. With three of them, there’s always one left over.',
      end: 'One of them’s on the floor, and one of them’s on top. The third’s on the wrong side of the ring.',
      missed: ['{X} gets there half a second late, and lands on nobody.', 'You get there half a second late, and land on nobody.']
    },
    {
      opening: 'They lock the door, and then they try it, and then they give the key to a man who puts it in his sock.',
      places: '{A} went in first, and then {B}, and {C} had to duck.',
      middle: 'There’s nowhere to go in there, and three people trying to go to it.',
      turn: 'One of them climbs up to get away from it. It’s the same at the top.',
      firstCover: 'Somebody comes off the wire sideways, and there’s a cover at the bottom of it.',
      covered: 'The third one has got the referee by the ankle. “Two,” says the referee, and that’s as far as it goes.',
      end: 'The cage has stopped rattling. There’s one flat on the boards, and one lying across, and one a yard too far away.',
      missed: ['{X} is still a yard too far away when they come in with the key.', 'You’re still a yard too far away when they come in with the key.']
    }
  ],
  [
    {
      opening: 'There’s been a row at the back about who comes out last. They all come out last. It takes a while.',
      places: '{A} [looks|look] at {B}, and {B} [looks|look] at {C}. {C} [looks|look] at the clock.',
      middle: 'Two of them agree about the third. It lasts for about a minute.',
      turn: 'Everybody’s had a go at everybody. They start again, the other way round.',
      firstCover: 'Somebody trips over somebody, and falls on the right one.',
      covered: 'It’s nearly three. Then there are three of them in it, and it isn’t anything.',
      end: 'They’ve run out of tricks. There’s one down, and there’s one who’s got just enough left to fall on them.',
      missed: ['{X} saw it coming. {X} just wasn’t part of it.', 'You saw it coming. You just weren’t part of it.']
    },
    {
      opening: 'The cage comes down on its chains, a bit crooked. A man hits it with a hammer, and everybody feels better.',
      places: '{A} [shakes|shake] the wire, and {B} [shakes|shake] the door. {C} [saves|save] it for later.',
      middle: 'The front row can’t see much for the wire. They can hear it, and they’ve stopped eating.',
      turn: 'Somebody gets thrown into the wire, and the wire throws them back.',
      firstCover: 'Two of them go down together. The one on top looks as surprised as the other one.',
      covered: 'A hand comes in and lifts the arm away. The referee starts again from nothing, without a word.',
      end: 'They’ve been in there a long time. One goes down, and one goes down on top, and there’s nobody left on their feet to pull it apart.',
      missed: ['{X} has got one arm out through the wire. It’s holding hands with somebody in the front row.', 'You’ve got one arm out through the wire. Somebody in the front row’s holding your hand.']
    }
  ]
];

export function threePage(v, bout, kind) {
  const last = v.last.show === tourLength(v);
  const set = prose[v.shelf || 0][Number(last)];
  const ids = boutSeats(bout);
  const winner = who(v, bout.winner, true);
  const result = `${winner} ${vb(winner, 'pins', 'pin')} ${who(v, bout.loser)}.`;
  if (kind === 'opening' || kind === 'title') {
    const places = set.places.replace(/\{(\w)\}(?: \[(\w+)\|(\w+)\])?/g, (_, key, one, two, at) => {
      const subject = who(v, ids['ABC'.indexOf(key)], at === 0 || set.places[at - 2] === '.');
      return subject + (one ? ` ${vb(subject, one, two)}` : '');
    });
    return { title: last ? 'Inside the cage' : 'Three in the ring', lines: [set.opening, places] };
  }
  if (kind === 'middle') return { title: 'In the middle', lines: [set.middle] };
  if (kind === 'news') return { title: 'Off the plan', lines: ringNews(v, bout, 'news') };
  if (kind === 'payback') return { title: 'And back again', lines: ringNews(v, bout, 'payback') };
  if (kind === 'turn') return { title: 'Round they go', lines: [set.turn] };
  if (kind === 'cover') return { title: 'The first cover', lead: set.firstCover, after: ringNews(v, bout, 'kick').join(' ') || set.covered };
  if (kind === 'cover-final' || kind === 'title-cover') return { title: 'Shoulders down', lead: set.end, after: kind === 'title-cover' ? result : '' };
  const missed = ids.find(id => id !== bout.winner && id !== bout.loser);
  const line = set.missed[Number(missed === v.seat)].replaceAll('{X}', name(v, missed));
  return { title: result, lines: [line, ...ringNews(v, bout, 'result'), ...afterwards(v, bout)] };
}
