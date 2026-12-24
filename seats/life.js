// What the six do between the shows.
import { others } from '../rules/state.js';
import { T } from '../rules/table.js';
import { W } from './temper.js';
import { roll } from './worth.js';

export function lifeAnswer(q, t) {
  const pg = q.page,
    p = pg.me,
    liked = others(p.id).sort((a, b) => p.trust[b] - p.trust[a]);
  switch (q.ask) {
    case 'mic': {
      const foe = q.targets.sort((a, b) => p.trust[a] - p.trust[b])[0];
      if (foe && roll(pg, 'shoot') < t.grudge * W.shoot) return { kind: 'shoot', who: foe };
      const friend = ['kingmaker', 'shepherd'].includes(p.aim) ? p.pick : liked[0];
      return roll(pg, 'putOver') < W.putOver ? { kind: 'over', who: friend } : { kind: 'sell' };
    }
    case 'rib': {
      const who = liked.at(-1),
        sore = p.trust[who] < W.angry / T.pair;
      return roll(pg, 'rib') < (sore ? W.ribGrudge : W.rib * (1 - t.honest)) ? { who } : null;
    }
    case 'trouble':
      // Whoever has something to hide is the quickest to pay.
      return { self: !('chose' in q) && roll(pg, 'pays') < t.honest * W.pays - t.greed * W.mean + (p.packed || p.aim === 'company' ? W.mean : 0) };
    case 'boot':
      return q.opened ? null : p.packed ? 'theirs' : roll(pg, 'boot') < t.honest ? 'mine' : 'theirs';
    case 'fire':
      return q.left ? null : { bring: roll(pg, 'fire') < (p.packed ? W.carryPacked : W.carryOpen) };
    case 'scene':
      return 'reply' in q ? null : { reply: Math.floor(roll(pg, 'scene') * T.life.scene[q.key].does.length) };
    case 'bar':
      return { show: roll(pg, 'dare') < t.nerve };
    default:
      return null;
  }
}
