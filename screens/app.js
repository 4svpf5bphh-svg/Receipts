// The season that's being played, and how every screen says what you've decided.
import { keep } from '../solo/game.js';

export const app = { game: null, next: null, day: null };
export const page = () => app.game.page;
export function answer(n, a) {
  app.game.answer(n, a);
  keep(app.game.save);
}
// Something that finishes a screen. Whatever comes next is somebody else's business.
export const done = (n, a) => {
  answer(n, a);
  return app.next();
};
export const save = () => keep(app.game.save);
