import { secret } from '../rules/state.js';
// The solo game on one phone. You are in one seat, and NPCs are in the others. There is no server and no database.
// A save is the number that the tour grew from, plus your answers in order. Playing them again always lands in the same place.
import { newTour, page } from '../rules/state.js';
import { tour } from '../rules/tour.js';
import { reviewWords } from './social-review.js';
import { answer as npc } from '../seats/npc.js';
import { setSpring } from '../story/calendar.js';

const KEY = 'receipts-call-11';
export const newCompany = 'That season is from an older game. Start a new season.';

export const load = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s?.v === 11) return s;
    return s ||
      localStorage.getItem('receipts-call-10') ||
      localStorage.getItem('receipts-call-9') ||
      localStorage.getItem('receipts-call-8') ||
      localStorage.getItem('receipts-call-7') ||
      localStorage.getItem('receipts-call-6') ||
      localStorage.getItem('receipts-call-5') ||
      localStorage.getItem('receipts-call-4') ||
      localStorage.getItem('receipts-call-3') ||
      localStorage.getItem('receipts-call-2') ||
      localStorage.getItem('receipts-call-1')
      ? { restart: newCompany }
      : null;
  } catch {
    return null;
  }
};
export const keep = (s) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* a private window. The game still works, and is forgotten */
  }
};
export const newSave = (seed, name) => ({ v: 11, seed, name, setup: {}, answers: [] });

export class Game {
  constructor(save) {
    this.save = save;
    setSpring(save.setup.carry);
    this.S = newTour(save.seed, { carry: save.setup.carry, you: { name: save.name, ...save.setup } });
    this.run = tour(this.S);
    this.seen = 0;
    this.q = null;
    this.trail = [];
    this.step(this.run.next());
    for (let i = 0; i < save.answers.length; i++) {
      const [ask, a] = save.answers[i];
      if (!this.q || this.q.ask !== ask) {
        save.answers.length = i;
        break;
      } // the rules have changed since. Carry on from here
      this.go(a);
    }
  }
  step(r) {
    while (!r.done && r.value.seat !== 'you') {
      const q = r.value;
      const answer = q.seat ? npc(q) : undefined;
      if (q.ask === 'approach') {
        const seen = q.page.log.filter((e) => e.packed && e.day >= q.page.day - 1 && ['case', 'sight'].includes(e.k));
        for (const who of new Set(seen.map((e) => e.who))) {
          const reply = npc({ ...q, ask: 'question', k: 'case', who, from: 'you' });
          if (reply?.v === true && reply.src === 'saw')
            secret(this.S, 'wouldTell', { by: q.seat, who });
        }
      }
      // Re-run a computer juror's actual decision without each statement.
      // Only the ending reads these comparisons. Never guess a human's motive.
      if (q.jury)
        for (const e of q.page.log)
          if (e.day === q.page.day && e.k === 'witness') {
            const without = npc({ ...q, page: { ...q.page, log: q.page.log.filter((x) => x !== e) } });
            if (without.jury !== answer.jury) secret(this.S, 'influence', { by: e.by, voter: q.seat });
          }
      if (q.seat) reviewWords(this.S, q, answer, npc);
      r = this.run.next(answer);
    }
    this.q = r.done ? null : r.value;
    this.page = this.q?.page || page(this.S, 'you');
    this.fresh = this.page.log.slice(this.seen);
  }
  /* the trail is every question and what you answered, with what you could see happen next. The last page is made from it */
  go(a) {
    const x = { ...this.q, a };
    this.trail.push(x);
    this.seen = this.page.log.length;
    this.step(this.run.next(a));
    x.events = this.fresh;
  }
  answer(a) {
    this.save.answers.push([this.q.ask, a ?? null]);
    keep(this.save);
    this.go(a);
  }
}

/* a tour as a short piece of text, so that somebody else can play exactly the same one back. It has no name in it */
const b64 = (u) =>
    btoa(String.fromCharCode(...u))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, ''),
  un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const through = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
export async function toCode({ seed, setup, answers }) {
  if (setup.print) setup = { ...setup, print: { move: setup.print.move } };
  const u = new TextEncoder().encode(JSON.stringify([seed, setup, answers]));
  try {
    return 'C11.' + b64(await through(u, new CompressionStream('deflate-raw')));
  } catch {
    return 'R11.' + b64(u);
  } // an old phone can't squash it
}
export async function fromCode(code) {
  if (!/^[CR]11\./.test(code.trim())) throw new Error(newCompany);
  const u = un64(code.trim().slice(4)),
    [seed, setup, answers] = JSON.parse(
      new TextDecoder().decode(code.trim().startsWith('C') ? await through(u, new DecompressionStream('deflate-raw')) : u)
    );
  return { ...newSave(seed, 'Replay'), setup, answers };
}
