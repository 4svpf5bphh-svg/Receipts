import { moveName, tapeNames } from './cupboard.js';
import { printed } from './programme.js';
import { names, obj } from './plain.js';
import { loserResult, loserStart, missed, misses, tagBeats } from './season.js';
import { N } from './start.js';

const opening = [
  'The bell goes. Somebody shuts the fire door.',
  'The boy takes your coat. He puts it on.',
  'Both of you wipe your boots. The bell goes.',
  'Somebody shouts your name. It sounds different out here.',
  'There is a dog under the timekeeper’s table.',
  'The front row moves its chairs back a foot.'
];

const landings = {
  small: ['Both feet down quietly.', 'Soft as a pillow.', 'Barely a sound.', 'Nobody spills a drink.'],
  big: ['A safe landing. They stand.', 'The boards sing. Safe.', 'A clean landing. Chairs scrape.', 'Perfect. Even the boys clap.'],
  wrong: [
    'It lands wrong. The hall hushes.',
    'A bad landing. Nobody moves.',
    'It goes wrong. Chairs scrape.',
    'A hard landing. Bells rattle.'
  ],
  dropped: [
    'No care taken. Everybody sees.',
    'Careless. The front row whistles.',
    'No protection. Everybody sees.',
    'Careless. The shirt sees it.'
  ],
  hurt: ['Deliberate. No question.', 'That was meant.', 'On purpose. A chair flies.', 'No mistake. That was deliberate.'],
  bigHurt: [
    'Cruel, and deliberate.',
    'Meant to hurt. Somebody shouts.',
    'On purpose. Children look away.',
    'That was meant. The hall roars.'
  ]
};
const big = (k) => ['big', 'wrong', 'bigHurt'].includes(k);
const cycle = (xs, n) => xs[n % xs.length];
function fall(pg, history, actor, victim, k, learned, boots) {
  const previous = history.filter((r) => r.necks[actor]).map((r) => r.necks[r.w === actor ? r.l : r.w]);
  const moves = printed(pg, actor)[big(k) ? 'big' : 'small'];
  const move = learned ? moveName(pg, victim, learned).replace(/^The big/, 'Big').toLowerCase() : cycle(moves, previous.filter((x) => big(x) === big(k)).length);
  const hold = /lock|bear hug|headscissors/.test(move),
    strike = /knee|chop|block|dropkick/.test(move);
  const lines =
    k === 'small' && hold
      ? ['A clean break.', 'The grip eases.']
      : k === 'small' && strike
        ? ['Just a touch.', 'The crowd flinches.']
        : landings[k] || landings.wrong;
  const line = cycle(lines, previous.filter((x) => x === k).length);
  const pain = ['small', 'big'].includes(k)
    ? ''
    : boots ? ' The boots take it.' : ' ' + (victim === 'you' ? 'Your' : N(victim) + '’s') + (big(k) ? ' back hurts.' : ' neck hurts.');
  const lead = actor === 'you' ? 'Your' : N(actor) + '’s';
  const describe = (name) => lead + ' ' + name + '. ' + line + pain;
  const full = describe(move);
  return full.split(/\s+/).length <= 16 ? full : describe(move.split(',')[0]);
}
function fin(pg, id) {
  const move = printed(pg, id);
  if (id === 'you' && move.fin === move.detail) return move.fin === 'DDT' ? 'a DDT' : 'a ' + move.fin.toLowerCase();
  return move.fin.replace(/^The /, 'the ');
}
export function result(pg, r) {
  if (r.kind === 'loser') return 'Loser Leaves Town. ' + loserResult(r);
  if (r.kind === 'barn') {
    if (!r.win) return 'Forty minutes in the barn. Nobody wins.';
    return N(r.win) + (r.win === 'you' ? ' win' : ' wins') +
      (r.fight ? ' the fight in the barn.' : ' by agreement in the barn.');
  }
  const loser = r.robbed ? r.w : r.l;
  return (
    N(r.win) +
    (r.robbed ? ' kicked out of ' + fin(pg, r.w) + ' and' : '') +
    ' pinned ' +
    obj(loser) +
    ' with ' +
    fin(pg, r.win) +
    '.' +
    (r.hold && !r.robbed ? ' Nobody clapped.' : '') +
    (r.lean ? ' Wrong count for ' + obj(r.lean) + '.' : '') +
    (r.kind === 'cage' ? ' In the cage.' : r.kind === 'collar' ? ' In the dog collar.' : '')
  );
}
function cover(pg, a, b, hold) {
  const mine = a === 'you';
  const move = printed(pg, a);
  const hit = mine ? 'You hit ' : N(a) + ' hits ';
  const shoulders = move.detail === 'Figure-four leglock' ? ' Both shoulders touch.' : '';
  return {
    text:
      hit +
      fin(pg, a) +
      '.' +
      shoulders +
      ' ' +
      (mine ? 'You cover ' : N(a) + ' covers ') +
      obj(b) +
      (hold ? (mine ? ' and lean.' : ' and leans.') : '.'),
    covering: a
  };
}
export function beats(pg) {
  const n = pg.nights.at(-1),
    bout = n.results.find((r) => r.necks.you),
    list = [];
  const count = (text, delay = false, extra = {}) => list.push({ text, count: true, delay, ...extra });
  if (bout) {
    const { w, l, necks, win, hold, lean, robbed } = bout;
    const x = w === 'you' ? l : w;
    const history = pg.nights.slice(0, -1).flatMap((n) => n.results);
    const tape = pg.log.findLast((e) => e.k === 'gear' && e.item === 'tape' && [w, l].includes(e.who));
    const start = bout.kind === 'loser' ? loserStart
      : bout.kind === 'barn' ? 'The tractor takes up one corner. The dog goes to sleep.'
      : bout.kind === 'collar' ? 'The chain lies between you. The bell goes.'
      : bout.kind === 'cage' ? 'The door shuts. The shirt stays outside.'
      : tape ? tapeNames[tape.tape] + ' music over the loudspeaker. ' + N(tape.who) + ' comes through the curtain.'
      : cycle(opening, history.filter((r) => r.necks.you).length);
    list.push({ text: start });
    if (bout.colour?.length) list.push({ text: 'There’s blood on the towel. Rev looks at it and says nothing.' });
    if (bout.kind === 'collar') list.push({ text: 'The chain pulls tight. You both go down.' }, { text: 'You both get to your feet.' });
    else list.push(
      { text: fall(pg, history, x, 'you', necks.you, bout.moves?.you, bout.boots?.includes('you')) },
      { text: fall(pg, history, 'you', x, necks[x], bout.moves?.[x], bout.boots?.includes(x)) }
    );
    if (bout.kind === 'loser') {
      list.push({ text: bout.coin ? 'Neither of you will win it. The man from the office climbs in with a coin.' : bout.fight ? 'Nobody’s staying down. It stops looking like a match. The hall goes quiet.' : 'You both know how it goes. You take your time over it.' });
      if (!bout.coin) for (const n of ['One.', 'Two.']) count(n);
      list.push({ text: loserResult(bout) + (bout.title ? ' The belt too.' : ''), count: !bout.coin, delay: true });
    } else if (bout.kind === 'barn') {
      list.push({ text: bout.fight ? 'Both come up swinging beside the hay bales.' : 'The hay bales move. The dog stays where it is.' });
      if (win) {
        count('One. Straw sticks to the hand.', false, { barn: true });
        count('Two. The dog lifts its head.', false, { barn: true });
        count('Three. ' + result(pg, bout), true, { barn: true });
      } else list.push({ text: result(pg, bout) });
    } else {
      for (const text of tagBeats(pg, n)) list.push({ text });
      list.push(cover(pg, w, l, hold));
      const fast = lean === w,
        restart = lean === l;
      const scene = { cage: bout.kind === 'cage' };
      count(restart ? 'One. The hand stops.' : 'One.', false, scene);
      if (!fast) count(restart ? 'Start again. One. Two.' : 'Two.', false, scene);
      if (robbed) {
        const promised = pg.deals.some(
          (d) =>
            !d.row && d.day === pg.day && [d.a, d.b].includes(w) && [d.a, d.b].includes(l) && (d.a === l ? d.give : d.want).includes('stay')
        );
        list.push(
          {
            text:
              (l === 'you' ? 'You kick' : N(l) + ' kicks') +
              ' out.' +
              (promised ? ' ' + N(x) + ' eyes the shirt, then you. You’d agreed otherwise.' : ' The front row stands up.'),
            delay: true
          },
          cover(pg, l, w, false)
        );
        count('One. Two.', false, scene);
      }
      const end = hold && !robbed ? ' Nobody claps.' : robbed ? ' Stolen.' : bout.bonus ? ' Both kept faith.' : '';
      count(
        (fast ? 'Two! ' : '') + 'Three. ' + (win === 'you' ? 'You win.' : N(win) + ' wins.') + (bout.title ? ' The belt.' : '') + end,
        !fast && !robbed, scene
      );
    }
  }
  for (const r of n.results)
    if (r !== bout) {
      const hurt = Object.keys(r.necks).filter((id) => !['small', 'big'].includes(r.necks[id]));
      list.push({ kind: r.kind, text: N(r.w) + ' v ' + N(r.l), second: result(pg, r) + (hurt.length ? ' ' + names(hurt) + ' got hurt.' : '') +
        (r.kind === 'tag' ? misses(pg).filter((e) => [r.w, r.l].includes(e.near[0]) && e.victim !== 'you').map((e) => ' ' + missed(e)).join('') : '') });
    }
  return list;
}
export const sandwich = 'a toasted sandwich';
const notices = [
  'Room 6 against Room 7, in the matter of a wall.',
  'The boys against the city over eleven car radios.',
  'The night porter against persons unknown over a mirror.',
  'The motel against a person unknown over eleven fish.',
  'The Anchor against everybody over a bill.',
  'The motel against the night porter over ' + sandwich + '.',
  'Colt against himself over a name.',
  'The motel against a guest over the snoring.',
  'The boys against a motor car that does not exist.'
];
export function paperLines(pg) {
  const n = pg.nights.at(-1),
    caught = pg.log.find((e) => e.day === pg.day - 1 && e.k === 'engaged');
  const dropped = n.results.flatMap((r) => Object.keys(r.necks).filter((x) => !['small', 'big'].includes(r.necks[x])));
  const plural = (xs) => (xs.length > 1 || xs.includes('you') ? ' were ' : ' was ');
  return [
    ...(n.results.length ? n.results.map((r) => result(pg, r)) : ['No matches last night.']),
    dropped.length ? names(dropped) + plural(dropped) + 'hurt last night.' : 'Nobody was hurt.',
    'There is $' +
      n.total +
      ' in the tin. ' +
      (n.belt ? N(n.belt) + (n.belt === 'you' ? ' have' : ' has') + ' the belt.' : 'The belt is vacant.'),
    ...(caught ? [names(caught.rang) + plural(caught.rang) + 'caught ringing.'] : [])
  ];
}
export const notice = (d) => notices[d - 2];
