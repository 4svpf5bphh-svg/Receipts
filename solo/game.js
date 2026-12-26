import { record } from './years.js';
// The year in progress, kept on this phone and nowhere else. A game with friends would swap this file for one that sends the same acts to them.
import { act, newGame } from '../rules/flow.js';
import { mend } from '../rules/mend.js';
import { VERSION } from '../rules/state.js';

const KEY = 'receipts-belt-1';
export const G = { S: null };
export function load() {
  try {
    const S = JSON.parse(localStorage.getItem(KEY));
    if (S?.v === VERSION) G.S = mend(S);
  } catch {
    // No storage, or something that isn't ours. Start again.
  }
  return G.S;
}
export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(G.S));
  } catch {
    // Private browsing. The game still works until the page is shut.
  }
}
export function start(setup) {
  G.S = newGame(setup);
  save();
}
export function play(a) {
  // If something goes wrong halfway through, nothing has happened.
  const next = act(JSON.parse(JSON.stringify(G.S)), a);
  G.S = next;
  record(next);
  save();
  return next;
}
export const newSeed = () => (Math.random() * 2 ** 31) | 0;
