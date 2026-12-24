import { place, draw, btn, face, cargoIcon } from './ui.js';
import { haul } from '../rules/cars.js';
import { T } from '../rules/table.js';
import { N, town } from '../story/start.js';
import { carStory, price } from '../story/plain.js';
import { wheel } from '../story/road.js';
export function road({ pg, go, v, view }) {
  const mate = pg.tonight.cars.you,
    { value, cargo } = haul(pg, 'you');
  const hot = !pg.tonight.late && value >= T.ask(pg.day) && mate && pg.day >= T.phone;
  place('drive');
  const stories = {
    vic: [
      '“I did the bins,” says Vic. “She’s got a dentist doing them now. He puts them out on the wrong day.”',
      '“How do you know?”',
      '“I drive past,” says Vic. “I don’t stop. I slow down.”'
    ],
    silk: [
      '“I was discovered in a hotel,” says Silk. “A man said, who’s that? They said, the porter. He said, not any more.”',
      '“Do you miss it?”',
      '“I can still do hospital corners,” says Silk. “You could bounce a coin on it.”'
    ]
  };
  const story = pg.nights.slice(1).filter((n) => n.cars.you === mate).length === 1 && stories[mate];
  if (story && !v.heard)
    return draw(face(mate, '<p class="say">' + story[0] + '</p>') + btn('hear', story[1]), { hear: () => view({ heard: true }) });
  const line = '<p class="say">' + (story ? story[2] : wheel(pg, mate)) + '</p>';
  const detail = pg.tonight.late ? 'The truck is late. No stop tonight. The company loses $20.' : carStory(pg, 'you', mate, value);
  if (v.details)
    return draw(btn('load', 'Back', '', 'alt') + '<h2>In the car</h2><p>' + detail + '</p><p>' + price + '</p>', {
      load: () => view({ ...v, details: false })
    });
  draw(
    `<div class="head">The road to ${town(pg.day + 1)}</div><div class="space"></div>
    ${mate ? face(mate, line) : line}
    <button class="check load" data-a="load" aria-expanded="${!!v.details}">${cargo.map((x) => `<p><b>$${x.value}</b><span>${cargoIcon(x.k)} The ${x.k}</span><span>${N(x.owner)}</span></p>`).join('')}
    <p><b>$${value}</b>In car · Need $${T.ask(pg.day)}<span>${hot ? 'Enough' : mate ? '' : 'Alone'}</span></p></button>
    ${btn('stop', hot || (!pg.tonight.late && pg.day >= T.phone && pg.tonight.tin === 'you' && !pg.me.called) ? 'Stop at the garage' : 'Drive on')}
    ${(hot || pg.tonight.late) && !v.details ? '<p>' + detail + '</p>' : ''}`,
    { load: () => view({ ...v, details: !v.details }), stop: () => go(null) },
    'road'
  );
}
