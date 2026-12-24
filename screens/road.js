import { place, draw, btn, face, cargoIcon, item } from './ui.js';
import { haul } from '../rules/cars.js';
import { T } from '../rules/table.js';
import { N, town } from '../story/start.js';
import { carStory, price } from '../story/plain.js';
import { wheel } from '../story/road.js';
import { carWords } from '../story/road-words.js';
import { keepsakeNames } from '../story/keepsakes.js';
export function road({ q, pg, go, v, view }) {
  const mate = pg.tonight.cars.you,
    { value, cargo } = haul(pg, 'you');
  const hot = !pg.tonight.late && value >= T.ask(pg.day, pg.me.over) && mate && pg.day >= T.phone;
  place('drive');
  const story = mate && carWords[mate]?.[q.story];
  if (story && !('reply' in q))
    return draw(
      face(mate, '<p class="say">' + story.line + '</p>') +
      story.choices.map((text, i) => btn('reply', text, '', '', i ? 'right' : 'left')).join(''),
      { reply: (reply) => go({ reply }) }, 'steps'
    );
  const spoken = story && q.reply ? story.answers[Number(q.reply === 'right')] : wheel(pg, mate);
  const gift = story && q.story === T.social.giftRide && pg.me.keepsakes[mate];
  const line = '<p class="say">' + spoken + '</p>' +
    (gift ? '<p class="keepsake">' + item(gift) + ' ' + keepsakeNames[gift] + '</p>' : '');
  const detail = pg.tonight.late ? 'The truck is late. No stop tonight. The company loses $20.' : carStory(pg, 'you', mate, value);
  if (v.details)
    return draw(btn('load', 'Back', '', 'alt') + '<h2>In the car</h2><p>' + detail + '</p><p>' + price + '</p>', {
      load: () => view({ ...v, details: false })
    });
  draw(
    `<div class="head">The road to ${town(pg.day + 1)}</div><div class="space"></div>
    ${mate ? face(mate, line) : line}
    <button class="check load" data-a="load" aria-expanded="${!!v.details}">${cargo.map((x) => `<p><b>$${x.value}</b><span>${cargoIcon(x.k)} The ${x.k}</span><span>${N(x.owner)}</span></p>`).join('')}
    <p><b>$${value}</b>In car · You need $${T.ask(pg.day, pg.me.over)}<span>${hot ? 'Enough' : mate ? '' : 'Alone'}</span></p></button>
    ${btn('stop', hot || (!pg.tonight.late && pg.day >= T.phone && pg.tonight.tin === 'you' && !pg.me.called) ? 'Stop at the garage' : 'Drive on')}
    ${(hot || pg.tonight.late) && !v.details ? '<p>' + detail + '</p>' : ''}`,
    { load: () => view({ ...v, details: !v.details }), stop: () => go(null) },
    'road'
  );
}
