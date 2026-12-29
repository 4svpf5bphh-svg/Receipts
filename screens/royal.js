// The battle royal: who's still in, what just happened, and what you do about it.
import { royalChoices } from '../rules/royal.js';
import { inTen } from '../story/match.js';
import { N } from '../story/people.js';
import { royalBeats, royalLabel, royalSays } from '../story/royal.js';
import { btn, draw, head, mug, place, row, snd } from './ui.js';
import { did, stages, view } from './play.js';

stages.royal = (S) => {
  const R = S.royal;
  place('royal');
  if (view.royal?.show !== S.show || view.royal.at > R.log.length) view.royal = { show: S.show, from: 0, at: 0 };
  const v = view.royal;
  if (v.at !== R.log.length) Object.assign(v, { from: v.at, at: R.log.length });
  if (v.from) snd.land([{ kind: 'bump', at: 150, loud: R.done && 'roar' }]);
  const all = [...R.in, ...R.out.map((o) => o.who)].sort();
  draw(head('The battle royal', R.done ? '' : 'For a shot at the belt') +
    `<div class="royal">${all.map((x) => `<span class="${R.in.includes(x) ? (x === R.ally ? 'pal' : '') : 'out'}">${mug(x)}<b>${N(x)}</b></span>`).join('')}</div>` +
    `<div class="beats">${royalBeats(S, v.from).map((t) => `<p>${t}</p>`).join('')}</div>` +
    (R.done ? btn('ok', 'Back through the curtain')
      : `<h3 class="later">${royalSays(S)}</h3><div class="list later">${royalChoices(S, 'you').map((o) => row('r', ...royalLabel(S, o), o.k, { end: o.p ? inTen(o.p).replace('About ', '') : '' })).join('')}</div>`), {
    r: (k) => did({ do: 'do', k }), ok: () => did({ do: 'ok' })
  });
};
