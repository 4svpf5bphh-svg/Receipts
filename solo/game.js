// The solo game on one phone. You are in one seat, and NPCs are in the others. There is no server and no database.
// A save is the number that the tour grew from, plus your answers in order. Playing them again always lands in the same place.
import { newTour, page } from '../rules/state.js';
import { tour } from '../rules/tour.js';
import { answer as npc } from '../seats/npc.js';

const KEY = 'receipts-tour-1';
export const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.v === 1 ? s : null; } catch { return null; } };
export const keep = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* a private window. The game still works, and is forgotten */ } };
export const newSave = (seed, name) => ({ v: 1, seed, name, setup: {}, answers: [] });

export class Game {
  constructor(save) {
    this.save = save; this.S = newTour(save.seed, { you: { name: save.name, ...save.setup } }); this.run = tour(this.S); this.seen = 0; this.q = null;
    this.step(this.run.next());
    for (let i = 0; i < save.answers.length; i++) {
      const [ask, a] = save.answers[i];
      if (!this.q || this.q.ask !== ask) { save.answers.length = i; break; }          // the rules have changed since. Carry on from here
      this.go(a);
    }
  }
  step(r) {
    while (!r.done && r.value.seat !== 'you') r = this.run.next(r.value.seat ? npc(r.value) : undefined);
    this.q = r.done ? null : r.value; this.page = this.q?.page || page(this.S, 'you'); this.fresh = this.page.log.filter(e => e.i >= this.seen);
  }
  go(a) { this.seen = this.S.log.length; this.step(this.run.next(a)); }
  answer(a) { this.save.answers.push([this.q.ask, a ?? null]); keep(this.save); this.go(a); }
}
