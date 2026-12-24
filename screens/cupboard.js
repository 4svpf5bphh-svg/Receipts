import { slate } from './office.js';
import { GOODS, TAPES, LESSONS, T } from '../rules/table.js';
import { later, others } from '../rules/state.js';
import { apart } from '../rules/rows.js';
import { helps } from '../rules/cupboard.js';
import { goods, tapeNames, pictureText, picturesWorth } from '../story/cupboard.js';
import { N, date } from '../story/start.js';
import { draw, btn, face, item, place } from './ui.js';
import { back, crew, pages, portrait, row } from './steps.js';

const why = { owned: 'Already in your bag', cash: 'You’re short', full: 'Your bag is full' };
const short = {
  boots: 'Four drops won’t hurt your back', tape: 'Up 1 Over, for good', robe: 'Up 1 Over', razor: '$20 in the house, twice',
  padlock: 'Keeps your case shut', case: 'One clean shirt', camera: 'One picture. Proof',
  pictures: '$2 a night for each Over', cigars: 'For the man from the office', coins: 'Get up, even when you’re held down'
};
const tile = (action, image, name, detail, price, value, disabled, useful) =>
  '<button data-a="' + action + '" data-v="' + value + '"' + (disabled ? ' disabled' : '') + '>' +
  item(image) + '<span>' + name + '<small>' + detail + '</small></span><u>$' + price + (useful ? '<em>for your aim</em>' : '') + '</u></button>';
export function cupboard({ pg, q, v, view, go }) {
  place('cupboard');
  const p = pg.me, item = v.item;
  const afford = (k) => q.blocked[k] !== 'cash';
  if (v.loan) return slate({ q: { short: item ? GOODS[item].price - p.cash : Math.max(0, (T.due[pg.day + 1] || 0) + p.arrears - p.cash) },
    go: () => go({ borrow: true }), close: () => view(item ? { item } : {}) });
  const shelf = () => view({});
  if (item && v.gift && !v.to) {
    const free = others('you').filter((id) => !apart(pg, 'you', id));
    return draw(back('Shelf') + '<h2>Who is it for?</h2><p>They’ll know it was you.' + (GOODS[item].public ? ' Everybody will see it.' : '') + '</p>' +
      crew(free, (id) => portrait(id, 'to', id === p.pick ? 'who you came for' : pg.seats.find((x) => x.id === id).over + ' Over')),
    { back: () => view({ item }), to: (to) => view({ item, gift: true, to }) }, 'steps');
  }
  if (item === 'tape' && (v.mine || v.to))
    return draw(back('Shelf') + '<h2>Which one is ' + (v.to ? N(v.to) : 'you') + '?</h2><div class="shelf">' +
      TAPES.map((tape) => tile('buy', 'tape-' + tape, tapeNames[tape], 'Up 1 Over', GOODS.tape.price, tape)).join('') + '</div>',
    { back: shelf, buy: (tape) => go({ item, tape, ...(v.to ? { to: v.to } : {}) }) });
  if (v.to)
    return draw(back('Shelf') + face(v.to, '<h2>' + goods[item][0] + ' for ' + N(v.to) + '</h2><p>They’ll think better of you.</p>') +
      btn('buy', 'Buy it for $' + GOODS[item].price), { back: shelf, buy: () => go({ item, to: v.to }) });
  if (item)
    return draw(back('Shelf') + '<h2>' + goods[item][0] + '</h2><p class="say">' + (item === 'pictures' ? picturesWorth(p.over) : goods[item][1]) + '</p>' +
      (GOODS[item].anonymous ? '<p>They’ll see that it’s gone from the shelf.</p>' : '') +
      (!afford(item) ? btn('loan', 'Ask him to lend you it')
        : (q.blocked[item] ? '' : btn('buy', 'Buy it for $' + GOODS[item].price)) +
          (T.gifts.includes(item) ? row('gift', 'Buy it for somebody else', 'They get it, and they know who paid', '$' + GOODS[item].price) : '')),
      { back: shelf, buy: () => item === 'tape' ? view({ item, mine: true }) : go({ item }), gift: () => view({ item, gift: true }),
        loan: () => view({ item, loan: true }) });
  const due = Object.keys(T.due).map(Number).find((d) => d > pg.day);
  const debt = due ? ' You owe $' + (p.arrears + later(pg.day)[0]) + ' on ' + date(due) + '.' : '';
  const shut = (k) => q.blocked[k] && !(q.blocked[k] !== 'cash' && T.gifts.includes(k)) && !(q.loan && q.blocked[k] === 'cash' && k !== 'tape');
  draw('<div class="head">After the show<span>You have $' + p.cash + '</span></div>' +
    '<h2>The cupboard is open</h2><p>One thing a night.' + debt + '</p><div class="shelf">' +
    q.shelf.map((k) => tile('item', k === 'tape' ? 'tape-slow' : k, goods[k][0],
      why[q.blocked[k]] || short[k], GOODS[k].price, k, shut(k), helps(p, k))).join('') +
    '</div><div class="shop-links"><button class="link" data-a="pass">Keep your money</button>' +
    (q.loan ? '<button class="link" data-a="loan">Ask him to lend you it</button>' : '') + '</div>',
  { item: (k) => view({ item: k }), pass: () => go(null), loan: () => view({ loan: true }) }, 'shop');
}

export function purchase({ q, go }) {
  place('cupboard');
  const line = q.bought && q.item === 'cigars'
    ? '“You shouldn’t have,” he says. He has already put them in his coat.'
    : q.bought
    ? 'He writes it in a book, and turns the book round.'
    : '“Gone,” he says. “Somebody got here first.”';
  draw(face('office', '<p class="say">' + line + '</p>') +
    btn('next', q.bought ? (q.to || q.item === 'cigars' ? 'Back to the others' : 'Put it in your bag') : 'Keep your $' + GOODS[q.item].price), { next: () => go(null) });
}
export function mattress({ pg, q, go }) {
  place('mattress');
  const details = {
    top: ['Off the top', 'With Rev. If you fall wrong, you miss the next show.'],
    lift: ['The big lift', 'With Dutch. If it goes wrong, both backs take it.']
  };
  draw('<h2>Rev has put a mattress down</h2><div class="options">' +
    q.choices.map((k) => row('learn', details[k][0],
      pg.me.cash < LESSONS[k] ? 'You’re short' : details[k][1], '$' + LESSONS[k], k, false, pg.me.cash < LESSONS[k])).join('') +
    '</div><button class="link" data-a="pass">Leave it</button>',
  { learn: go, pass: () => go(null) });
}
export function alley({ q, go }) {
  place('alley');
  pages(back('Leave it', 'pass') + '<h2>There’s a man in the alley</h2><p>It works tonight. You won’t get the box back.</p>',
    q.choices, (k) => row('pick', N(k), '', '$' + T.alley, k), { pick: go, pass: () => go(null) }, 3, 'options');
}
export function picture({ q, go }) {
  place('arena');
  draw('<h2>One picture</h2>' + face(q.picture.who, '<p class="say">' + pictureText(q.picture) + '</p>') +
    btn('next', Object.hasOwn(q.picture, 'key') ? 'Keep the receipt' : 'Put it away'), { next: () => go(null) });
}
