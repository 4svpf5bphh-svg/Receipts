// The corkboard. Five posters, and whatever you know about each of them.
import { back as known, posters, promise, tally } from '../story/board.js';
import { N } from '../story/people.js';
import { page } from './app.js';
import { paper } from './deal.js';
import { btn, call, draw, link, mug, place, ps } from './ui.js';
import { whoSaid } from './wall.js';

const sheet = (p) =>
  '<button class="poster' + (p.stamp ? (p.bad ? ' fell' : ' off') : '') + '" data-a="open" data-v="' + p.day + '"><small>' + p.date + '</small><b>' + p.town + '</b>' +
  (p.pair ? '<span>' + p.pair.map((id) => mug(id)).join('') + '</span><em>' + p.pair.map(N).join(' v ') + '</em>' : '<span class="bare">?</span><em>Nobody yet</em>') + (p.stamp ? '<i>' + p.stamp + '</i>' : '') + '</button>';
export function board(back) {
  const pg = page(),
    all = posters(pg);
  place('board');
  call('');
  draw(link('back', '‹ Back') + '<h2>Big nights</h2><p class="say">' + tally(pg) + '</p><div class="posters">' + all.map(sheet).join('') + '</div>' + btn('faces', 'Who said what', 'Everybody, and which night they say he asked them about', 'alt'), { back, faces: () => whoSaid(() => board(back)), open: (d) => one(all.find((p) => p.day === +d), () => board(back)) }, 'steps cork');
}
function one(p, back) {
  const pg = page(),
    vow = promise(p.x);
  place('board');
  draw(
    link('back', '‹ The board') + '<p class="sub">' + p.date + ' · ' + p.town + (p.stamp ? ' · ' + p.stamp : '') + '</p><h2>' + (p.pair ? p.pair.map(N).join(' v ') : 'Nobody yet') + '</h2>' +
      (vow && !p.stamp ? '<p class="hint">On the back of the poster</p>' + paper(vow.by, [vow.text]) : '') + '<div class="read">' + ps(known(pg, p.day)) + '</div>',
    { back },
    'steps'
  );
}
