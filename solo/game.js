// One person's season, kept on their own phone. The table does the playing. This remembers what they said, and what they've been shown.
import { brain } from '../seats/brain.js';
import { standin } from '../seats/standin.js';
import { setSpring } from '../story/calendar.js';
import { news } from '../story/news.js';
import { replay, Table } from '../table/table.js';

export const KEY = 'receipts-owes-1',
  VERSION = 1; // Change it whenever the same answers might not lead to the same season any more
const ME = 'you';
const options = ({ seed, setup }) => ({ seed, setup, people: [ME], brain, standin });
export const fresh = (seed, setup) => ({ v: VERSION, seed, setup, moves: [], seen: 0, told: 0 });

export class Game {
  constructor(save) {
    this.save = save;
    setSpring(save.setup.carry);
    this.table = save.moves.length ? replay(options(save), save.moves.map(([n, a]) => [ME, n, a])) : new Table(options(save));
  }
  get page() {
    return this.table.page(ME);
  }
  get over() {
    return this.table.over;
  }
  get S() {
    return this.table.S; // Only the last page is allowed to look at this
  }
  get questions() {
    return this.table.questions(ME);
  }
  // Whatever has happened since the last time you looked, told as scenes.
  news() {
    const pg = this.page;
    return news(pg, pg.log.slice(this.save.seen), this.save.told);
  }
  saw() {
    const pg = this.page;
    this.save.seen = pg.log.length;
    this.save.told = pg.day;
  }
  answer(n, a) {
    this.save.moves.push([n, a]);
    this.table.answer(ME, n, a);
  }
}
