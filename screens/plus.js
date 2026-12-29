import { bagPage } from './bag.js';
import { cardPage } from './cards.js';
import { stages } from './play.js';

stages.plus = S => S.plus.page.kind === 'cards' ? cardPage(S) : bagPage(S);
