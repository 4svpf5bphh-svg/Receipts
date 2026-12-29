import { bagPage } from './bag.js';
import { cardPage } from './cards.js';
import { studioPage } from './studio.js';
import { afternoonPage } from './afternoon.js';
import { stages } from './play.js';

const pages = { cards: cardPage, studio: studioPage, afternoon: afternoonPage };
stages.plus = S => (pages[S.plus.page.kind] || bagPage)(S);
