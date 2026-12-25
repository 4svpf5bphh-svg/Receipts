// The booker's door. He asks everybody once, he lends to anybody, and he never forgets that you owe him.
import { T } from '../rules/table.js';
import * as words from '../story/office.js';
import { the } from '../story/calendar.js';
import { poster } from '../story/board.js';
import { cap, names, num } from '../story/people.js';
import { answer, app, page, save } from './app.js';
import { day } from './day.js';
import { ask, row, tell } from './steps.js';
import { btn, call, draw, face, link, place, ps } from './ui.js';

const quiet = ['signed', 'saidNo', 'loan', 'slatePaid', 'favourYes', 'calledItIn'];
const act = (n, a) => {
  answer(n, a);
  const got = app.game.take((e) => quiet.includes(e.k));
  save();
  return got;
};
const say = (lines, then, go) => tell({ place: 'office', who: 'office', sub: 'The booker', lines, then, go });
// He tells each of you that you're the only one.
export function calledIn(q) {
  const x = poster(page(), q.night),
    [one, two, three] = words.calledIn(q.night);
  call('');
  const on = x.pair ? (x.pair.includes('you') ? 'You’re on that one. It’s you v ' + names(x.pair.filter((id) => id !== 'you')) + '.' : names(x.pair) + ' are on that one.') : 'Nobody’s on the poster for it yet.';
  const second = () => say([two], () => say([three, on], () => pen(q.night, (yes) => {
    act(q.id, { sign: yes });
    say([yes ? words.signed(q.night) : words.refused], day);
  })));
  tell({ place: 'office', who: 'office', sub: 'The booker wants a word', lines: [one], then: second });
}
function pen(night, then, back) {
  place('office');
  draw((back ? link('back', '‹ Back') : '') + '<h2>There’s a pen on the desk</h2>' + '<div class="read">' + ps(words.ifYouSign(night)) + '</div>' + btn('sign', 'Sign it', '', 'red') + btn('no', 'Give him his pen back', 'You can change your mind later. If you sign, you can’t', 'alt'), { sign: () => then(true), no: () => (back ? back() : then(false)), back }, 'steps');
}
export function favour(q) {
  const [a, b] = words.favour(q);
  call('');
  place('office');
  draw(face('office', '<p class="sub">The booker wants a favour</p>' + ps([a], 'say')) + ps([b], 'say') + '<div class="list">' + row('yes', words.favourAsk(q), 'Do it, and you owe him nothing. Say that you will and don’t, and it’s on your bill') + row('no', 'Say no', 'You owe $' + q.owe + ' at the door instead') + '</div>', {
    yes: () => (act(q.id, { yes: true }), say(['“I knew that I could ask you,” says the booker.'], day)),
    no: () => (act(q.id, { yes: false }), say([words.slate.called(page().me.arrears)], day))
  }, 'steps');
}
const likes = (n) => (n >= 6 ? 'He likes you.' : n >= 4 ? 'He doesn’t mind you.' : n >= 2 ? 'He puts up with you.' : 'He can’t stand you.');
export function office(back) {
  const pg = page(),
    p = pg.me,
    again = () => office(back),
    next = p.asked && !p.signed && !pg.gone ? night(pg) : 0;
  const lent = p.lentOn === pg.day,
    full = p.slate + T.slate.advance > T.slate.limit;
  ask({
    place: 'office', who: 'office', sub: 'The booker', back,
    lines: ['He decides who has the truck, and who wins when it isn’t on a poster. ' + likes(p.office), 'There’s always somebody in the corridor.' + (p.slate ? ' You owe him $' + p.slate + '.' : '')],
    options: [
      next && { v: 'sign', t: 'Talk about ' + the(next), hint: 'He has kept your page' },
      { v: 'borrow', t: 'Borrow $' + T.slate.advance, hint: lent ? 'He has already lent you some today' : full ? 'That’s as far as he’ll go' : p.favour ? 'You’ve got something to do for him first' : 'He’ll want a favour for it', off: lent || full || !!p.favour },
      p.slate && { v: 'pay', t: 'Pay him back', hint: lent ? 'Not on the same day' : '$' + p.slate, off: lent || p.cash < p.slate }
    ].filter(Boolean),
    done(k) {
      if (k === 'sign') return tell({ place: 'office', who: 'office', sub: 'The booker', lines: [words.signLater(next)], back: again, then: () => pen(next, () => (act(0, { office: 'sign' }), say([words.signed(next)], day)), again) });
      if (k === 'pay') return act(0, { office: 'pay' }), say([words.slate.paid], day);
      tell({ place: 'office', who: 'office', sub: 'The booker', lines: [words.slate.terms], back: again, go: 'Take the $' + T.slate.advance, then: () => (act(0, { office: 'borrow' }), say([words.slate.lend], day)) });
    }
  });
}
// Whichever one he has got a ring round now.
const night = (pg) => (pg.me.night >= pg.day && !pg.fell.some((f) => f.day === pg.me.night) ? pg.me.night : [4, 5, 6, 8, 9].find((d) => d >= pg.day && !pg.fell.some((f) => f.day === d)) || 0);
export { cap, num };
