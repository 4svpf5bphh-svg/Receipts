// What has just happened, one scene after another. A match plays by itself.
import { btn, call, draw, face, flash, item, mug, place, ps, snd } from './ui.js';
import { film } from './film.js';
import { why } from '../story/tin.js';
import { N, his, names } from '../story/people.js';

const rows = (list) => '<div class="rows">' + list.map(([a, b]) => '<p><span>' + a + '</span><b>' + b + '</b></p>').join('') + '</div>';
const hands = (e, day) =>
  '<div class="hands">' + Object.keys(e.up).map((id, i) => '<p class="' + (e.up[id] ? 'up' : 'down') + '">' + mug(id) + '<span><b>' + N(id) + ' · ' + (e.up[id] ? 'Bank it' : 'Leave it') + '</b>' + why(i, e.why[id], day) + '</span></p>').join('') + '</div>';
const tally = (list) => '<div class="hands">' + list.map(([id, by]) => '<p>' + mug(id) + '<span><b>' + N(id) + ' · ' + by.length + '</b>' + names(by) + '</span></p>').join('') + '</div>';
const jury = (h) =>
  '<div class="jury">' + [['Guilty', true], ['Not guilty', false]].map(([t, up]) => { const ids = Object.keys(h).filter((id) => h[id] === up); return '<p><b>' + t + '</b><span>' + (ids.length ? ids.map((id) => mug(id)).join('') : 'Nobody') + '</span></p>'; }).join('') + '</div>';
const cars = (e) =>
  '<div class="cars">' + [...e.pairs, ...e.alone.map((id) => [id])].map((p) => p.slice().sort((a, b) => Number(b === 'you') - Number(a === 'you'))).map((p) => '<p>' + p.map((id) => mug(id)).join('') + '<span>' + names(p) + (p.length < 2 ? ', on ' + his(p[0]) + ' own' : '') + '</span></p>').join('') + '</div>';
const things = (list) => '<div class="things">' + list.map(([k, t, hint]) => '<p>' + item(k === 'tin' ? 'tin-open' : k) + '<span><b>' + t + '</b>' + (hint || '') + '</span></p>').join('') + '</div>';

export function body(s) {
  const text = (s.h ? '<h2>' + s.h + '</h2>' : '') + ps(s.lines || [], 'say');
  return (
    (s.sub ? '<p class="sub">' + s.sub + '</p>' : '') +
    (s.who ? face(s.who, text) : s.item ? '<div class="who">' + item(s.item, 'big') + '<div>' + text + '</div></div>' : text) +
    (s.who && s.item ? '<div class="extra">' + item(s.item, 'big') + '</div>' : '') +
    (s.mugs?.length ? '<div class="mugs">' + s.mugs.map((id) => mug(id)).join('') + '</div>' : '') +
    (s.votes ? hands(s.votes, s.votes.day) : '') + (s.tally ? tally(s.tally) : '') + (s.hands ? jury(s.hands) : '') + (s.pairs ? cars(s.pairs) : '') + (s.things ? things(s.things) : '') + (s.rows ? rows(s.rows) : '')
  );
}
export async function play(list, then) {
  if (!list.length) return then();
  const [s, ...rest] = list,
    on = () => {
      call('');
      return play(rest, then);
    };
  await place(s.place);
  if (s.film) film(s.film, s.film === 'phonebox-rain');
  if (s.sound) snd.signal(s.sound);
  call(s.call, s.hit || s.bad || (s.call && s.votes));
  if (s.beats) return match(s, on);
  draw(body(s) + btn('on', s.go || 'Go on'), { on }, s.votes || s.pairs || s.tally ? 'steps' : 'low');
}
// The bell, the landings and the count. How long each line takes only depends on how long it is to read.
function match(s, then) {
  const shown = [];
  let i = 0,
    timer;
  const top = '<p class="sub">' + s.sub + '</p><div class="pair">' + s.pair.map((id) => '<div>' + mug(id) + '<b>' + N(id) + '</b></div>').join('<span>v</span>') + '</div>' + (s.ref ? '<p class="shirt">' + (s.ref === 'you' ? 'You’ve got the shirt' : N(s.ref) + ' has got the shirt') + '</p>' : '');
  const paint = () => {
    const done = i >= s.beats.length;
    draw(top + '<div class="beats">' + shown.slice(-3).map((b) => '<p>' + b.text + '</p>').join('') + '</div>' + (done ? btn('on', 'Go on') : ''), done ? { on: then } : { tap: next }, 'match' + (done ? ' over' : ''));
  };
  function next() {
    clearTimeout(timer);
    const b = s.beats[i++];
    shown.push(b);
    if (b.count) {
      snd.hit('count');
      call(b.text.split(/[.] /)[0].replace(/[.]$/, '').length < 12 ? b.text.split(/[.] /)[0] : '');
    } else call('');
    if (b.hit) flash();
    paint();
    if (i < s.beats.length) timer = setTimeout(next, 900 + 38 * b.text.length);
  }
  next();
}
