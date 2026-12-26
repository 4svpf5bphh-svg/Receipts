// Mrs Lamb's tin. One thing, one envelope, and nobody tells you what the others put in theirs.
import { interested } from '../rules/dirt.js';
import { most } from '../rules/lots.js';
import { ENOUGH, hello, looked, lotText, RULE } from '../story/shop.js';
import { back, btn, draw, face, head, item, place, ps, snd } from './ui.js';
import { did, go, view } from './play.js';

const STEPS = [-5, -1, 1, 5];
export function tin(S) {
  const l = S.lot, max = most(S, 'you'), sealed = l.bids.you || 0, home = () => { view.page = null; return go(); };
  place('corridor');
  const [t, d, pic] = lotText(S, l), champ = S.champ === 'you' && l.who !== 'you';
  const top = back('Everybody', 'home') + head('Mrs Lamb’s tin', `You’ve got $${S.people.you.cash}`) + `<div class="lamb">${face('lamb', `<p class="say">${champ ? ENOUGH[0] : hello(S)}</p>`)}</div>` +
    `<div class="goal lot"><div>${item(pic)}</div><div><b>${t}</b><p>${d}.</p></div></div>` + `<p>${looked(l)}${champ ? '' : ` It starts at $${l.min}.`}</p>`;
  if (champ) return draw(top + ps([ENOUGH[1]], 'dim'), { home }, 'full');
  if (!interested(S, 'you', l.who)) return draw(top + '<p>Too far apart in the line. You’ve no business with this one.</p>', { home }, 'full');
  if (sealed) return draw(top + `<div class="goal yes"><p class="lab">Your envelope’s in the tin</p><b>$${sealed}</b><p>She opens them after the last match. If somebody else gets it, you get your money back.</p></div>` + btn('back', 'Take it out again', '', 'alt'), {
    home, back: () => { view.bid = sealed; return did({ do: 'bid', n: 0 }); }
  }, 'full');
  if (max < l.min) return draw(top + '<p class="dim">You haven’t got enough to put in.</p>', { home }, 'full');
  const n = (view.bid = Math.max(l.min, Math.min(max, view.bidOn === S.show ? view.bid : l.min)));
  view.bidOn = S.show;
  const step = (i) => { const to = Math.max(l.min, Math.min(max, n + STEPS[i])); return `<button data-a="by" data-v="${STEPS[i]}"${to === n ? ' disabled' : ''}>${STEPS[i] > 0 ? '+' : '−'}${Math.abs(STEPS[i])}</button>`; };
  draw(top + `<div class="bid">${step(0)}${step(1)}<b>$${n}</b>${step(2)}${step(3)}</div>` + btn('seal', `Put $${n} in an envelope`, max - n < 15 ? `It leaves you $${max - n} for tonight` : '') + ps([RULE], 'dim small'), {
    home, by: (v) => { view.bid = n + +v; return tin(S); }, seal: () => { snd.signal('coin'); return did({ do: 'bid', n }); }
  }, 'full');
}
