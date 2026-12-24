import { slate } from './office.js';
import { GOODS, TAPES, LESSONS, T } from '../rules/table.js';
import { later } from '../rules/state.js';
import { goods, tapeNames, pictureText } from '../story/cupboard.js';
import { N, date } from '../story/start.js';
import { draw, btn, face, item, place } from './ui.js';
import { back, pages, row } from './steps.js';

const why = { owned: 'Already in your bag', cash: 'You’re short', full: 'Your bag is full' };
const tile = (action, image, name, detail, price, value, disabled) =>
  '<button data-a="' + action + '" data-v="' + value + '"' + (disabled ? ' disabled' : '') + '>' +
  item(image) + '<span>' + name + '<small>' + detail + '</small></span><u>$' + price + '</u></button>';
export function cupboard({ pg, q, v, view, go }) {
  place('cupboard');
  const item = v.item;
  if (v.loan) return slate({ q: { short: item ? GOODS[item].price - pg.me.cash : Math.max(0, (T.due[pg.day + 1] || 0) + pg.me.arrears - pg.me.cash) },
    go: () => go({ borrow: true }), close: () => view(item ? { item } : {}) });
  const shelf = () => view({});
  if (item === 'tape')
    return draw(back('Shelf') + '<h2>Which one is you?</h2><div class="shelf">' +
      TAPES.map((tape) => tile('buy', 'tape-' + tape, tapeNames[tape], 'Up 1 Over', GOODS.tape.price, tape)).join('') + '</div>',
    { back: shelf, buy: (tape) => go({ item, tape }) });
  if (item)
    return draw(back('Shelf') + '<h2>' + goods[item][0] + '</h2><p class="say">' + goods[item][1] + '</p>' +
      (GOODS[item].anonymous ? '<p>They’ll see that it’s gone from the shelf.</p>' : '') +
      (q.blocked[item] === 'cash' ? btn('loan', 'Ask him to lend you it') : btn('buy', 'Buy it for $' + GOODS[item].price)),
      { back: shelf, buy: () => go({ item }), loan: () => view({ item, loan: true }) });
  const due = Object.keys(T.due).map(Number).find((d) => d > pg.day);
  const debt = due ? ' You owe $' + (pg.me.arrears + later(pg.day)[0]) + ' on ' + date(due) + '.' : '';
  draw('<div class="head">After the show<span>You have $' + pg.me.cash + '</span></div>' +
    '<h2>The cupboard is open</h2><p>One thing a night.' + debt + '</p><div class="shelf">' +
    q.shelf.map((k) => tile('item', k === 'tape' ? 'tape-slow' : k, goods[k][0],
      why[q.blocked[k]] || ({
        boots: 'Four drops', tape: 'Up 1 Over', robe: 'Up 1 Over', razor: 'Works twice',
        padlock: 'Keeps your case shut', case: 'One clean shirt', camera: 'One picture'
      }[k]), GOODS[k].price, k, !!q.blocked[k] && !(q.loan && q.blocked[k] === 'cash' && k !== 'tape'))).join('') +
    '</div><div class="shop-links"><button class="link" data-a="pass">Keep your money</button>' +
    (q.loan ? '<button class="link" data-a="loan">Ask him to lend you it</button>' : '') + '</div>',
  { item: (k) => view({ item: k }), pass: () => go(null), loan: () => view({ loan: true }) }, 'shop');
}

export function purchase({ q, go }) {
  place('cupboard');
  const line = q.bought
    ? 'He writes it in a book, and turns the book round.'
    : '“Gone,” he says. “Somebody got here first.”';
  draw(face('office', '<p class="say">' + line + '</p>') +
    btn('next', q.bought ? 'Put it in your bag' : 'Keep your $' + GOODS[q.item].price), { next: () => go(null) });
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
