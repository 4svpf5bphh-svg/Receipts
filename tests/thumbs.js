// Somebody who presses things without reading them. They still get through a whole season, which finds the screens that break.
import { hash } from '../rules/dice.js';

const BROWSE = /^(back|prev|more|told|known|help|nights|board|seen|sound|copy|past|later|quiet)$/;
const ON = /^(on|send|seal|sign|go)$/;
export async function thumbs(phone, { salt = '', visits = 6, most = 4000, see = () => {} } = {}) {
  let n = 0,
    idle = 0,
    today = '',
    seen = 0;
  const pick = (list) => list[Math.floor(hash(salt + '|' + n) * list.length)];
  for (; n < most; n++) {
    const all = phone.buttons.filter((b) => !b.off);
    see(phone, n);
    if (!all.length) throw new Error('Nothing to press:\n' + phone.screen);
    if (all.some((b) => b.a === 'again')) return n;
    const card = all.find((b) => b.a === 'card'),
      fresh = all.filter((b) => !BROWSE.test(b.a));
    let b = pick(all);
    if (card) {
      const day = /Show \d+/.exec(phone.screen)?.[0];
      if (day !== today) [today, seen] = [day, 0];
      idle = 0;
      if (++seen > visits) b = card;
    } else {
      idle++;
      if (BROWSE.test(b.a) && hash('b' + salt + n) < 0.8 && fresh.length) b = pick(fresh);
      if (idle > 12) b = all.find((x) => ON.test(x.a)) || pick(fresh.length ? fresh : all);
      if (idle > 40 && idle % 9 === 0) b = all.find((x) => x.a === 'back') || b;
    }
    await phone.press(b);
  }
  throw new Error('It never finished. The last thing on the screen was:\n' + phone.screen);
}
