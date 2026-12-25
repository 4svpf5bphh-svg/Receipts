// Where you sleep, who you ride with, and what happens on the way.
import { T } from '../rules/table.js';
import { crossed, wakeUp } from '../rules/night.js';
import { shape } from '../story/after.js';
import { PART } from '../story/moves.js';
import { ALONE, DRIVE, WORDS } from '../story/scenes.js';
import { and, fill, N, names, turn, WHO } from '../story/people.js';
import { BIG } from '../story/company.js';
import { btn, draw, face, head, item, mug, place, ps, row } from './ui.js';
import { did, stages } from './play.js';
import { look } from './town.js';
import { nextTown } from './after.js';

const S2 = { where, ride, scene, told };
stages.night = (S) => S2[S.night.step](S);
function where(S) {
  const n = S.night, p = S.people.you;
  place('motel');
  const opt = (k, t, sub) => {
    const w = wakeUp(S, k), low = w.body < T.doctor;
    return row('k', t, `${sub}<strong class="${low ? 'bad' : ''}">Body ${p.body} to ${w.body}. Burnout ${p.burn} to ${w.burn}</strong>`, k, { off: p.cash < T.cost[k], end: T.cost[k] ? '$' + T.cost[k] : 'Free' });
  };
  const hurt = Object.keys(p.hurt).filter((k) => p.hurt[k]).map((k) => PART[k]);
  draw(head('After the show', `You’ve got $${p.cash}`) + `<h2>Where are you sleeping?</h2><div class="shape"><p class="small">${shape(p.body)}${hurt.length ? ` Your ${and(hurt)} ${hurt.length > 1 || hurt[0] === 'knees' ? 'are' : 'is'} hurt.` : ''}${p.pilled ? ' The pill wears off by the morning.' : ''}</p><div class="meter body"><i style="width:${Math.max(2, p.body)}%"></i></div><p class="small dim">A match takes 10 to 20 off your body. Under ${T.doctor}, the doctor stops you.</p></div><div class="list">` +
    opt('bar', 'You aren’t. The bar’s open', `${n.bar.length ? names(n.bar.slice(0, 4)) + ` ${n.bar.length > 1 ? 'are' : 'is'} going. ` : ''}${S.burden === 'drink' ? 'You’d be on lemonade, and it’s a long night. Good for your friendships' : 'Good for your head and your friendships, and bad for your body'}`) +
    opt('motel', 'The motel', 'A bed. It’s the best thing for your body, and for anything that’s hurt') +
    opt('car', 'The car', 'It saves the money. You’ll feel it') + '</div>', { k: (k) => did({ do: 'sleep', k }) });
}
function ride(S) {
  const n = S.night;
  place(n.where === 'bar' ? 'bar' : 'drive');
  const lines = { bar: `${names(n.with || [])} ${n.with?.length > 1 ? 'were' : 'was'} there until they put the chairs up.`, motel: 'You slept. It was like being switched off.', car: 'You slept with the gear stick in your ribs.' }[n.where];
  draw(head('The road', `Next: ${nextTown(S)}`) + `<p class="say">${lines}</p><h2>Who are you riding with?</h2><div class="list">` +
    n.rides.map((x) => row('r', N(x), crossed(S, x) ? `${S.people[x].side === 'heel' ? 'A heel' : 'A babyface'}. If anybody sees you together, there’ll be trouble` : 'On your side. You can be seen together', x, { pic: mug(x), end: '$' + T.petrol })).join('') +
    row('r', 'On your own', 'Nobody to talk to, and all the petrol to pay for', 'alone', { end: '$' + T.petrol * 2 }) + '</div>', { r: (who) => did({ do: 'ride', who }) });
}
const who = (n, w) => (w.who === 'mate' ? n.mate : w.who === 'bar' ? n.with?.[0] : w.who);
const say = (t, x) => fill(t.replaceAll('{BIG}', BIG.short), { X: x }).replace(/^./, (c) => c.toUpperCase());
function scene(S) {
  const n = S.night, w = WORDS[n.scene], x = who(n, w);
  place(w.place);
  const moving = ['drive', 'driveday'].includes(w.place);
  const drive = n.mate ? turn(DRIVE[n.mate], S.show + S.seen.length) : turn(ALONE, S.show);
  const text = `<p class="say">${say(w.t, x)}</p>`;
  draw(head(moving || ['roadblock', 'breakdown', 'diner'].includes(w.place) ? 'The road' : 'That night', `Next: ${nextTown(S)}`) + (moving ? `<p class="dim">${drive}</p>` : '') + (WHO[x] ? face(x, text, look(S, x)) : text) + (w.item ? `<div class="prop">${item(w.item)}</div>` : '') +
    `<div class="list">${w.a.map(([t, h], i) => row('i', say(t, x), say(h, x), i)).join('')}</div>`, { i: (i) => did({ do: 'scene', i: +i }) });
}
function told(S) {
  const n = S.night, w = WORDS[n.scene], x = who(n, w), o = w.o[n.answer];
  place(w.place);
  draw(head('The road', `Next: ${nextTown(S)}`) + ps([say(Array.isArray(o) ? o[n.lucky ? 0 : 1] : o, x)], 'say') + btn('ok', `On to ${nextTown(S)}`), { ok: () => did({ do: 'ok' }) });
}
