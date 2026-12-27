import { carChoices } from '../rules/car.js';
import { words, option } from '../story/car.js';
import { btn, draw, face, head, item, place, ps } from './ui.js';
import { did, stages } from './play.js';
import { look } from './town.js';

stages.car = S => {
  const x = S.night?.mate || S.trips?.at(-1)?.x, [title, lines] = words(S);
  place(['police','result'].includes(S.car) ? 'roadblock' : S.car === 'box' ? 'glovebox' : 'drive');
  const keys = carChoices(S).map(k => {
    const [text, sub] = option(S,k);
    return btn('drive', text, sub, '', k);
  });
  draw(head('The road', '') + '<h2>' + title + '</h2>' +
    face(x, ps(lines.slice(0,1),'say'), look(S,x)) + ps(lines.slice(1)) +
    keys.join(''), { drive:k => did({do:'drive', k}) });
};

import { parting } from '../story/parting.js';

stages.parting = S => {
  const { title, x, lines, lift } = parting(S);
  const driver = S.trips.at(-1).lift;
  place('stagedoor');
  draw(head(title, '') + '<div class="prop boxed">' + item('key') + '</div>' + face(x, ps(lines.slice(0, 1)), look(S, x)) + ps(lines.slice(1)) +
    (lift ? face(driver, ps([lift], 'say'), look(S, driver)) : '') +
    btn('ok', 'Go on'), { ok: () => did({ do: 'ok' }) });
};
