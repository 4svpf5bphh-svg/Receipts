import { carChoices } from '../rules/car.js';
import { words, option } from '../story/car.js';
import { btn, draw, face, head, place, ps } from './ui.js';
import { did, stages } from './play.js';
import { look } from './town.js';

stages.car = S => {
  const x = S.night?.mate || S.trips?.at(-1)?.x, [title, lines] = words(S);
  place(['police','result'].includes(S.car) ? 'roadblock' : 'drive');
  const keys = carChoices(S).map(k => {
    const [text, sub] = option(S,k);
    return btn('drive', text, sub, '', k);
  });
  draw(head('The road', '') + '<h2>' + title + '</h2>' +
    face(x, ps(lines.slice(0,1),'say'), look(S,x)) + ps(lines.slice(1)) +
    keys.join(''), { drive:k => did({do:'drive', k}) });
};
