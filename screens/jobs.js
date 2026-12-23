import { place, draw, btn, small } from './ui.js';
import { haul } from '../rules/cars.js';
import { N } from '../story/start.js';
import { names } from '../story/plain.js';
export function dip({ q, go }) {
  place('drive');
  draw(
    '<h2>' +
      N(q.owner) +
      ' has the tin.</h2><p>Only the two of you are near it. If it comes up short, everybody will know who rode together.</p>' +
      btn('pass', 'Leave it alone') +
      btn('take', 'Pocket $20'),
    { pass: () => go(false), take: () => go(true) }
  );
}
export function route({ pg, go }) {
  place('drive');
  const cars = Object.entries(pg.tonight.cars)
    .filter(([a, b]) => a < b)
    .map(([a, b]) => '<p class="got">' + small(a) + small(b) + names([a, b]) + ' carry $' + haul(pg, a).value + '.</p>');
  draw(
    '<h2>You have the keys</h2><p>On time earns 1 Office. If the truck is late, nobody stops at the garage. It costs the company $20. Snow can do it too.</p>' +
      btn('short', 'Go straight there') +
      cars.join('') +
      btn('long', 'Take the long way'),
    { short: () => go(false), long: () => go(true) }
  );
}
