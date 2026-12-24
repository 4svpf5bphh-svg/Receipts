import { moveName } from './cupboard.js';
import { printed } from './programme.js';
import { names, obj } from './plain.js';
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
function fall(pg, history, actor, victim, k, learned) {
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
        : landings[k];
  const line = cycle(lines, previous.filter((x) => x === k).length);
  const pain = ['small', 'big'].includes(k)
    ? ''
    : ' ' + (victim === 'you' ? 'Your' : N(victim) + '’s') + (big(k) ? ' back hurts.' : ' neck hurts.');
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
    (r.lean ? ' Wrong count for ' + obj(r.lean) + '.' : '')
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
  const count = (text, delay = false) => list.push({ text, count: true, delay });
  if (bout) {
    const { w, l, necks, win, hold, lean, robbed } = bout;
    const x = w === 'you' ? l : w;
    const history = pg.nights.slice(0, -1).flatMap((n) => n.results);
    list.push(
      { text: cycle(opening, history.filter((r) => r.necks.you).length) },
      { text: fall(pg, history, x, 'you', necks.you, bout.moves?.you) },
      { text: fall(pg, history, 'you', x, necks[x], bout.moves?.[x]) },
      cover(pg, w, l, hold)
    );
    const fast = lean === w,
      restart = lean === l;
    count(restart ? 'One. The hand stops.' : 'One.');
    if (!fast) count(restart ? 'Start again. One. Two.' : 'Two.');
    if (robbed) {
      const promised = pg.deals.some(
        (d) =>
          d.day === pg.day && [d.a, d.b].includes(w) && [d.a, d.b].includes(l) && (d.a === l ? d.give : d.want).includes('stay')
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
      count('One. Two.');
    }
    const end = hold && !robbed ? ' Nobody claps.' : robbed ? ' Stolen.' : bout.bonus ? ' Both kept faith.' : '';
    count(
      (fast ? 'Two! ' : '') + 'Three. ' + (win === 'you' ? 'You win.' : N(win) + ' wins.') + (bout.title ? ' The belt.' : '') + end,
      !fast && !robbed
    );
  }
  for (const r of n.results)
    if (r !== bout) {
      const hurt = Object.keys(r.necks).filter((id) => !['small', 'big'].includes(r.necks[id]));
      list.push({ text: N(r.w) + ' v ' + N(r.l), second: result(pg, r) + (hurt.length ? ' ' + names(hurt) + ' got hurt.' : '') });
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
