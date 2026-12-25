// The cupboard and the tin.
import { GOODS, T } from '../rules/table.js';
import { goods, picturesWorth, tapes } from '../story/shop.js';
import { reasons } from '../rules/record.js';
import { date } from '../story/calendar.js';
import { holds } from '../story/tin.js';
import { N, has, num, obj } from '../story/people.js';
import { answer, app, page, save } from './app.js';
import { day } from './day.js';
import { ask, people, read, tell } from './steps.js';
import { mem } from './ui.js';

const picture = (k) => (k === 'tape' ? 'tape-slow' : k);
export function cupboard(back) {
  const pg = page(),
    bag = Object.keys(pg.me.bag);
  ask({
    place: 'cupboard', h: 'The cupboard', back, lines: ['You’ve got $' + pg.me.cash + '.' + (bag.length ? ' In your bag: ' + new Intl.ListFormat('en-GB').format(bag.map((k) => goods[k][0].toLowerCase())) + '.' : '')],
    options: pg.shelf.map((k) => ({ v: k, t: goods[k][0], hint: pg.me.bag[k] ? 'You’ve got one' : pg.me.cash < GOODS[k].price ? 'You haven’t got $' + GOODS[k].price : '', end: '$' + GOODS[k].price, thing: picture(k) })),
    done: (k) => thing(k, () => cupboard(back))
  });
}
function thing(k, back) {
  const pg = page(),
    p = pg.me,
    { price } = GOODS[k],
    full = k !== 'cigars' && Object.keys(p.bag).length >= T.shop.bag,
    cant = p.cash < price ? 'You haven’t got $' + price : '';
  const buy = (more = {}) => {
    answer(0, { buy: k, ...more });
    app.game.take((e) => ['bought', 'gear', 'gift', 'standing'].includes(e.k) && [e.who, e.by, e.id, 'you'].includes('you'));
    save();
    tell({ place: 'cupboard', item: '', h: goods[k][0], lines: [more.to ? N(more.to) + ' says thank you. It’s wrapped in a programme.' : '$' + price + '. The man at the cupboard counts it, and then he shuts the hatch.'], then: day });
  };
  const which = (to) => (k === 'tape' ? ask({ h: 'What sort of music?', back: () => thing(k, back), options: T.shop.tapes.map((t) => ({ v: t, t: tapes[t][0], hint: tapes[t][1], thing: 'tape-' + t })), done: (tape) => buy({ tape, ...(to ? { to } : {}) }) }) : buy(to ? { to } : {}));
  ask({
    place: 'cupboard', h: goods[k][0], back, lines: [goods[k][1], k === 'pictures' ? picturesWorth(pg.seats.find((x) => x.id === 'you').over) : ''],
    options: [
      { v: 'buy', t: 'Buy it', hint: cant || (p.bag[k] ? 'You’ve got one already' : full ? 'Your bag’s full. It holds ' + num(T.shop.bag) + ' things' : ''), end: '$' + price, off: !!cant || !!p.bag[k] || full },
      T.shop.gifts.includes(k) && { v: 'give', t: 'Buy it for somebody', hint: cant || 'They’ll remember it', end: '$' + price, off: !!cant }
    ].filter(Boolean),
    done: (v) => (v === 'buy' ? which() : people({ h: 'Who’s it for?', back: () => thing(k, back), ids: pg.here.filter((x) => x !== 'you'), done: which }))
  });
}

// What's written on the lid is what ought to be in it. Only whoever has got it knows what is.
export function tin(back) {
  const pg = page(),
    mine = pg.has.tin === 'you',
    p = pg.me,
    again = () => tin(back);
  const had = pg.held.map((h) => N(h.id) + ', from ' + date(h.day) + '.');
  const lines = mine
    ? ['You’ve got the tin. It says $' + pg.lid + ' on the lid, and there’s $' + pg.tin + ' in it.', p.tinDebt ? 'You owe it $' + p.tinDebt + '.' : 'Whatever you take out, you owe.']
    : [holds(pg), 'Nobody else knows what’s in it.' + (p.tinDebt ? ' You owe it $' + p.tinDebt + '.' : '')];
  if (pg.bank) lines.push('There’s $' + pg.bank + ' in the bank.');
  const options = [
    mine && { v: 'out', t: 'Take some out', hint: 'Somebody might see you with the lid off', off: pg.tin < T.dip[0] },
    mine && p.tinDebt > 0 && { v: 'in', t: 'Put some back', off: p.cash < 10 },
    mine && { v: 'light', t: 'Tell everybody that it’s light', hint: 'It might even be true' },
    { v: 'who', t: 'Who’s had it', hint: had.length ? 'Since it was last counted' : 'It’s only just been counted' },
    pg.log.some((e) => e.k === 'bankVote') && { v: 'votes', t: 'Who wanted it banked', hint: 'And what they said' }
  ].filter(Boolean);
  const finish = (move, h, line) => {
    answer(0, move);
    app.game.take((e) => ['dip', 'light', 'standing'].includes(e.k) && [e.who, e.by].includes('you'));
    save();
    tell({ place: 'tin', h, lines: [line], then: day });
  };
  ask({
    place: 'tin', h: 'The tin', back, lines, options,
    done(k) {
      if (k === 'who') return read({ h: 'Who’s had it', back: again, lines: had, empty: 'It’s only just been counted.' });
      if (k === 'votes') return read({ h: 'Who wanted it banked', back: again, limit: 7, lines: pg.cast.filter((id) => id !== 'you').flatMap((id) => reasons(pg, id).map((r) => [date(r.day), N(id) + (r.up ? ' wanted it banked. ' : ' didn’t. ') + said[r.why] + (r.so === false ? ' There wasn’t any trouble.' : '')])).reverse() });
      const sums = k === 'out' ? T.dip.filter((n) => n <= pg.tin) : k === 'in' ? [10, 20, 40].filter((n) => n < Math.min(p.cash, p.tinDebt)).concat(Math.min(p.cash, p.tinDebt)) : [10, 20, 30, 40, 60];
      ask({
        place: 'tin', h: { out: 'How much do you take?', in: 'How much do you put back?', light: 'How much do you say is missing?' }[k], back: again,
        options: sums.map((n) => ({ v: n, t: '$' + n, hint: k === 'light' && n === pg.lid - pg.tin ? 'That’s the truth' : '' })),
        done: (n) => (k === 'out' ? finish({ dip: n }, 'You put the lid back on', '$' + n + '. The lid still says $' + pg.lid + '.') : k === 'in' ? finish({ dip: -n }, 'It’s back', '$' + n + ' goes back in.') : finish({ light: n }, 'You tell everybody', 'The tin’s light, by $' + n + '. Nobody says anything. Then everybody does.'))
      });
    }
  });
}
const said = { need: '“I might need to borrow from it.”', trouble: '“Something always goes wrong on that road.”', who: '“I don’t like whose bag it’s in.”', quiet: 'No reason given.', safe: '“It can’t drive off if it’s in the bank.”', share: '“The more that goes in, the more we all get.”', light: '“Let’s see it counted.”' };
export { has, mem, obj };
