// Find ordinary deals of the two envelopes. No test fixtures or state injection in the browser.
import { Game, newSave } from '../solo/game.js';
import { choices } from '../rules/state.js';
export function routes() {
  const found = {};
  for (let i = 1; i < 500 && Object.keys(found).length < 4; i++) {
    const seed = String(i),
      setup = { ...choices(seed, 'you')[0], burden: 'family' };
    for (const ring of [false, true]) {
      const game = new Game({ ...newSave(seed, 'You'), setup });
      let offered = false,
        met = false;
      while (game.q) {
        const { ask, allowed, offer, pack, page } = game.q;
        const card = allowed && Object.fromEntries(Object.entries(allowed).map(([k, x]) => [k, k === 'neck' ? x.at(-1) : k === 'finish' && x.includes('other') ? 'other' : x[0]]));
        if (ask === 'ring' && game.q.can) offered = true;
        const to = ask === 'room' && !met ? 'vic' : null;
        if (to) met = true;
        game.go(
          {
            approach: { wait: true },
            room: to ? { to } : null,
            talk: offer ? { yes: true } : null,
            card,
            night: { bed: 'car', pack: !!pack },
            ring: ring && game.q.can,
            debt: 'hammer'
          }[ask] ?? null
        );
      }
      const S = game.S;
      if (!offered) continue;
      const kind = S.log.some((x) => x.event.k === 'engaged' && x.event.rang.includes('you'))
        ? 'engaged'
        : S.gone === 'you'
          ? 'gone'
          : S.left === 'you'
            ? 'left'
            : S.end === 'stayed'
              ? 'quiet'
              : null;
      if (kind && !found[kind]) found[kind] = { seed, ring, day: S.day };
    }
  }
  return found;
}
