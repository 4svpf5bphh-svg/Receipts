// One person's season, kept on their own phone. The table does the playing. This remembers what they said, and what they've been shown.
import { brain } from '../seats/brain.js';
import { standin } from '../seats/standin.js';
import { setSpring } from '../story/calendar.js';
import { news } from '../story/news.js';
import { replay, Table } from '../table/table.js';

export const KEY = 'receipts-owes-1',
  VERSION = 2; // Change it whenever the same answers might not lead to the same season any more
const ME = 'you';
const options = ({ seed, setup }) => ({ seed, setup, people: [ME], brain, standin });
// seen: how much of what's been written down they've been shown. later: things they haven't been shown yet. told: the last morning.
export const fresh = (seed, setup) => ({ v: VERSION, seed, setup, moves: [], seen: 0, later: [], told: 0, aside: [] });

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
  get unread() {
    const { later, seen } = this.save;
    return [...later, ...Array.from({ length: this.page.log.length - seen }, (_, i) => seen + i)];
  }
  // Whatever has happened since the last time you looked, told as scenes.
  news() {
    const pg = this.page;
    return news(pg, this.unread.map((i) => pg.log[i]), this.save.told);
  }
  saw() {
    const pg = this.page;
    Object.assign(this.save, { seen: pg.log.length, later: [], told: pg.day });
  }
  // Take out whatever this screen is about to show, and leave the rest for afterwards.
  take(test) {
    const { log } = this.page,
      all = this.unread,
      mine = all.filter((i) => test(log[i]));
    Object.assign(this.save, { seen: log.length, later: all.filter((i) => !mine.includes(i)) });
    return mine.map((i) => log[i]);
  }
  answer(n, a) {
    this.save.moves.push([n, a]);
    this.table.answer(ME, n, a);
  }
}
export function load() {
  try {
    const save = JSON.parse(localStorage.getItem(KEY));
    return save?.v === VERSION && save.setup?.you?.aim ? save : null;
  } catch {
    return null;
  }
}
export function keep(save) {
  try {
    if (save) localStorage.setItem(KEY, JSON.stringify(save));
    else localStorage.removeItem(KEY);
  } catch {
    /* a private window, or a full phone. They can still play until they close it */
  }
}
