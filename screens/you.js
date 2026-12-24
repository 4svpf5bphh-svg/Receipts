import { read, back, row } from './steps.js';
import { draw, btn, item } from './ui.js';
import { keepsakeNames } from '../story/keepsakes.js';
import { T, PARTS } from '../rules/table.js';
import { balance, hurts } from '../rules/state.js';
import { N, date, aimName, target, progress } from '../story/start.js';
import { help } from '../story/plain.js';
import { proof } from '../story/morning.js';
const info = {
  tin: 'The boys write one name tonight. Most votes win. Two free beds.',
  keys: 'Highest Office gets the keys and petrol money. The truck is worth $' + T.keys + '.',
  belt: 'Win the title match. The belt travels with you. It’s worth $' + T.belt + '.',
  over: 'The crowd. Each point is $' + T.payOver + ' in every envelope and $' + T.star + ' off what the National wants from you.',
  word: 'What they believe about you. Break a deal in public and they’ll remember.',
  office: 'Lose as booked and the office takes note. Steal a win and it costs you.',
  cash: 'Yours to keep, spend or give away. Only you know how much.',
  body: 'A bed mends one box on each of the two worst parts.',
  arrears: 'If you fall behind they come back with a hammer.'
};
const reason = {
  slate: 'Borrowed',
  slatePay: 'Off the slate',
  officeDeclined: 'Turned down the office',
  putInWord: 'Put in a word',
  hat: 'Into the hat',
  truck: 'Truck on time',
  paid: 'Payment',
  gave: 'Given away',
  given: 'Received',
  due: 'Due',
  late: 'Late fee',
  robbed: 'Stolen finish',
  booked: 'As booked',
  deal: 'Kept a deal',
  danger: 'A drop',
  fell: 'You were dropped',
  quiet: 'Two safe matches',
  cigars: 'Cigars',
  pictures: 'Pictures',
  big: 'Big landing',
  win: 'Win',
  twice: 'Two losses',
  bed: 'Room',
  tin: 'From the tin',
  keys: 'Petrol',
  pay: 'Envelope',
  bent: 'Bent count',
  caught: 'Caught',
  wall: 'On the wall',
  dropped: 'Dropped them',
  mic: 'The microphone',
  shoot: 'Said into a microphone',
  promo: 'Talked up',
  rib: 'A rib',
  motel: 'On the radio',
  bar: 'Showed a man',
  out: 'A night out',
  road: 'Trouble on the road'
};
const effect = ['Next time out', 'Nothing big', 'Half go wrong', 'No holding', 'Stay down'];
export function account(ctx, close) {
  const { pg } = ctx,
    p = pg.me,
    d = pg.day;
  const details = (k) => {
    const list = p.changes
      .filter((e) => e.k === k)
      .reverse()
      .map((e) => date(e.day) + ' · ' + (reason[e.why] || N(e.why)) + ' ' + (e.n > 0 ? '+' : '') + e.n);
    if (k === 'body')
      return draw(
        back() +
          '<h2>Hurts</h2><div class="rows">' +
          PARTS.map(
            (x, i) => '<p>' + N(x) + ' · ' + p.body[x] + '/' + T.start.box + '<span>' + effect[i] + ' at zero</span></p>'
          ).join('') +
          '</div>' +
          row('more', 'History'),
        { back: you, more: () => read('Hurts', list, () => details(k)) },
        'steps'
      );
    if (k === 'arrears' && p.slate) list.unshift('On the slate · $' + p.slate);
    if (k === 'arrears') list.unshift(...Object.entries(T.due).map(([d, n]) => date(+d) + ' · $' + n));
    read(N(k), [info[k], ...list], you, 5);
  };
  const you = () => {
    const stats = { over: p.over, word: p.word, office: p.office, body: hurts(p) };
    const receipts = pg.receipts.filter((r) => r.by === 'you' && r.open);
    const gifts = Object.entries(p.keepsakes);
    draw(
      back('Room', 'close') +
        '<h2>' +
        aimName(p) +
        '</h2><p>' +
        target(p) +
        ' ' +
        progress(pg) +
        '</p><p>Do that, owe nobody and finish on your feet, and it’s a major victory.</p><div class="stat">' +
        Object.entries(stats)
          .map(
            ([k, n]) => '<button data-a="stat" data-v="' + k + '"><b>' + n + '</b>' + (k === 'body' ? 'Hurts' : N(k)) + '</button>'
          )
          .join('') +
        '</div>' +
        '<div class="account"><button data-a="stat" data-v="cash">Pocket · $' +
        p.cash +
        '</button><button data-a="stat" data-v="arrears">Owe · $' +
        balance(p, d - 1) +
        '</button></div><p>' +
        (p.caught ? 'Caught' : p.packed ? 'Packed' : 'Unpacked') +
        ' · ' +
        (p.called ? 'Call spent' : 'One call left') +
        '</p>' +
        '<div class="account"><button data-a="receipts">' +
        receipts.length +
        ' receipts</button><button data-a="help">How it works</button><button data-a="restart">Start a new season</button></div>' +
        (gifts.length
          ? '<div class="things">' +
            gifts.map(([from, gift]) => '<p class="keepsake">' + item(gift) + '<span>' + N(from) + '’s ' + keepsakeNames[gift].toLowerCase() + '</span></p>').join('') +
            '</div>'
          : ''),
      {
        close,
        stat: details,
        receipts: () => read('In your pocket', receipts.map(proof), you),
        help: () =>
          draw(
            back('You', 'close') +
              '<h2>How it works</h2>' +
              Object.entries(help)
                .map(([k, t]) => '<h3>' + k + '</h3><p>' + t + '</p>')
                .join(''),
            { close: you },
            'scroll'
          ),
        restart: () =>
          draw(
            '<h2>Leave this season?</h2><p>Choosing another envelope replaces this season.</p>' +
              btn('close', 'Keep playing') +
              btn('again', 'Start a new season'),
            { close: you, again: ctx.again }
          )
      },
      'steps'
    );
  };
  you();
}
