// Who is sitting where, and who it's waiting for. The rules don't know any of this.
// Seven seats, and any of them can be a person or the computer. People don't have to be here at the same time.
import { newSeason, page, season } from '../rules/season.js';
import { lot } from '../rules/state.js';

const ACTS = 14; // the most times that a computer can do something in a day before it has to get changed
export class Table {
  // people: seats with somebody in them. brain and standin: (page, question) => answer.
  constructor({ seed, setup = {}, people = [], brain, standin, watch }) {
    Object.assign(this, { seed, setup, brain, standin, people: people.slice(), away: new Set(), moves: [], owed: 0 });
    this.S = newSeason(seed, setup);
    watch?.(this.S); // for the tools, which are allowed to know everything
    this.game = season(this.S);
    this.step(this.game.next());
    this.run();
  }
  step({ value, done }) {
    const fresh = done || value.mode !== 'open' || this.stage?.mode !== 'open';
    this.stage = done ? null : value;
    if (!fresh || done) return;
    this.got = {};
    if (value.mode !== 'open') return;
    // Everybody who isn't a person has a bit of a wander first.
    this.order = lot(this.S, this.S.cast.filter((id) => !this.sits(id)), 'order');
    this.acts = {};
    this.credit = this.order.length;
  }
  sits(id) {
    return this.people.includes(id) && !this.away.has(id);
  }
  // What one person has in front of them. Never anything about anybody else.
  questions(id) {
    const { stage } = this;
    if (!stage?.asks[id]) return [];
    if (stage.mode === 'open') return stage.asks[id].map((q) => ({ ...q }));
    return id in this.got ? [] : [{ id: 0, ...stage.asks[id] }];
  }
  waiting() {
    return this.people.filter((id) => this.sits(id) && this.questions(id).length);
  }
  page(id) {
    return page(this.S, id);
  }
  get over() {
    return !this.stage;
  }
  answer(id, n, a) {
    if (!this.sits(id) || !this.questions(id).some((q) => q.id === n)) return false;
    this.moves.push([id, n, a]);
    this.take(id, n, a);
    this.run();
    return true;
  }
  // Somebody hasn't turned up. The game keeps their word for them until they're back.
  leave(id) {
    if (!this.sits(id)) return;
    this.moves.push([id, 'away']);
    this.away.add(id);
    if (this.stage?.mode === 'open') this.order.push(id);
    this.run();
  }
  back(id) {
    if (!this.away.has(id)) return;
    this.moves.push([id, 'back']);
    this.away.delete(id);
    if (this.stage?.mode === 'open') this.order = this.order.filter((x) => x !== id);
    this.run();
  }
  take(id, n, a) {
    if (this.stage.mode === 'open') {
      this.credit++;
      this.step(this.game.next({ seat: id, id: n, a }));
    } else this.got[id] = a;
  }
  think(id, q) {
    return (this.people.includes(id) ? this.standin : this.brain)(this.page(id), q) || {};
  }
  run() {
    while (this.stage && (this.stage.mode === 'open' ? this.wander() : this.collect()));
  }
  // Nothing in a sealed stage happens until everybody has answered. So it makes no difference who was first.
  collect() {
    const { asks } = this.stage,
      left = Object.keys(asks).filter((id) => !(id in this.got));
    if (left.some((id) => this.sits(id))) return false;
    for (const id of left) this.got[id] = this.think(id, asks[id]);
    this.step(this.game.next(this.got));
    return true;
  }
  wander() {
    const { asks } = this.stage;
    for (const id of this.S.cast) {
      const q = !this.sits(id) && asks[id]?.find((x) => x.id);
      if (!q) continue;
      this.step(this.game.next({ seat: id, id: q.id, a: this.think(id, q) }));
      return true;
    }
    const free = this.order.filter((id) => asks[id]?.some((q) => !q.id));
    const busy = this.people.some((id) => this.sits(id) && asks[id]?.some((q) => !q.id));
    if (!free.length || (busy && this.credit <= 0)) return false;
    // Whoever has done the least goes next.
    const id = free.reduce((a, b) => ((this.acts[b] || 0) < (this.acts[a] || 0) ? b : a));
    this.acts[id] = (this.acts[id] || 0) + 1;
    this.credit--;
    const a = this.acts[id] > ACTS ? { card: this.standin(this.page(id), { ask: 'day' }).card || {} } : this.think(id, { id: 0, ask: 'day' });
    this.step(this.game.next({ seat: id, id: 0, a }));
    return true;
  }
}
// The same people, saying the same things in the same order, always get the same season.
export function replay(options, moves) {
  const table = new Table(options);
  for (const [id, n, a] of moves) {
    if (n === 'away') table.leave(id);
    else if (n === 'back') table.back(id);
    else table.answer(id, n, a);
  }
  return table;
}
