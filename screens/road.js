import { place, draw, btn, face } from './ui.js';
import { haul } from '../rules/cars.js';
import { T } from '../rules/table.js';
import { N, town } from '../story/start.js';
import { wheel } from '../story/road.js';
export function road({ pg, go, v, view }) {
  const mate = pg.tonight.cars.you,
    { value, cargo } = haul(pg, 'you');
  const hot = value >= T.ask && mate && pg.day >= T.phone;
  place('drive');
  const blocked = pg.me.caught
    ? 'You were caught.'
    : !pg.me.packed
      ? 'You left your case open.'
      : pg.me.called
        ? 'You used your call.'
        : '';
  const line = '<p class="say">' + wheel(pg, mate) + '</p>';
  draw(
    `<div class="head">The road to ${town(pg.day + 1)}</div><div class="space"></div>
    ${mate ? face(mate, line) : line}
    <button class="check load" data-a="load" aria-expanded="${!!v.details}">${cargo.map((x) => `<p><b>$${x.value}</b>The ${x.k}<span>${N(x.owner)}</span></p>`).join('')}
    <p><b>$${value}</b>In this car<span>${hot ? 'Enough' : mate ? '' : 'Alone'}</span></p></button>
    ${v.details ? '<p>He wants $' + T.ask + ', a passenger and a case packed before tonight. ' + (blocked || 'Your case is packed.') + '</p>' : ''}
    ${btn('stop', hot ? 'Stop at the garage' : 'Drive on')}
    ${hot ? '<p>' + (blocked || 'One job at the National. Either of you could drive away with it. The other gets left here.') + '</p>' : ''}`,
    { load: () => view({ details: !v.details }), stop: () => go(null) },
    'road'
  );
}
