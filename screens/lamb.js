// Mrs Lamb's table. One thing in the tin, for whoever puts the most in an envelope, and one ordinary thing beside it.
import { interested } from '../rules/dirt.js';
import { most } from '../rules/lots.js';
import { GOODS, stock } from '../rules/shop.js';
import { GOOD } from '../story/office.js';
import { ENOUGH, hello, looked, lotText, RULE } from '../story/shop.js';
import { back, btn, draw, face, item, place, ps, row, snd } from './ui.js';
import { did, go, view } from './play.js';

const STEPS = [-5, -1, 1, 5];
const paid = (a) => { snd.signal('coin'); return did(a); };
// [the page, what its buttons do]
function envelope(S) {
  const l = S.lot, max = most(S, 'you'), sealed = l.bids.you || 0;
  const [t, d, pic] = lotText(S, l), champ = S.champ === 'you' && l.who !== 'you';
  const top = `<div class="goal lot"><div>${item(pic)}</div><div><b>${t}</b><p>${d}.</p></div></div>` + `<p>${looked(l)}${champ ? '' : ` It starts at $${l.min}.`}</p>`;
  if (champ) return [top + ps([ENOUGH[1]], 'dim'), {}];
  if (!interested(S, 'you', l.who)) return [top + '<p class="dim">Too far apart in the line. You’ve no business with this one.</p>', {}];
  if (sealed) return [top + `<div class="goal yes"><p class="lab">Your envelope’s in the tin</p><b>$${sealed}</b><p>She opens them after the last match. If somebody else gets it, you get your money back.</p></div>` + btn('out', 'Take it out again', '', 'alt'), {
    out: () => { view.bid = sealed; return did({ do: 'bid', n: 0 }); }
  }];
  if (max < l.min) return [top + '<p class="dim">You haven’t got enough to put in.</p>', {}];
  const n = (view.bid = Math.max(l.min, Math.min(max, view.bidOn === S.show ? view.bid : l.min)));
  view.bidOn = S.show;
  const step = (i) => { const to = Math.max(l.min, Math.min(max, n + STEPS[i])); return `<button data-a="by" data-v="${STEPS[i]}"${to === n ? ' disabled' : ''}>${STEPS[i] > 0 ? '+' : '−'}${Math.abs(STEPS[i])}</button>`; };
  return [top + `<div class="bid">${step(0)}${step(1)}<b>$${n}</b>${step(2)}${step(3)}</div>` + btn('seal', `Put $${n} in an envelope`, max - n < 15 ? `It leaves you $${max - n} for tonight` : '') + ps([RULE], 'dim small'), {
    by: (v) => { view.bid = n + +v; return lamb(S); }, seal: () => paid({ do: 'bid', n })
  }];
}
function goods(S) {
  const p = S.people.you, list = stock(S);
  return list.map((k) => {
    const got = p.items[k] || (k === 'dog' && p.dog) || (k === 'strap' && p.strapped === S.show), g = GOODS[k];
    return row('buy', GOOD[k][0], GOOD[k][1], k, { pic: GOOD[k][2] && item(GOOD[k][2]), off: got || p.cash < g.price, end: got ? 'Got it' : '$' + g.price });
  }).join('');
}
function yours(S) {
  const p = S.people.you, papers = (p.papers || []).map((q) => lotText(S, q)[0]);
  if (!papers.length && !p.items.coach && !p.dog) return '';
  return '<p class="lab">What you’ve got</p>' + ps(papers) + '<div class="list">' +
    (p.items.coach ? row('coach', 'Send for the coach', S.coach ? 'There’s one outside already. There isn’t room for two' : 'Tonight. You go up 6 Over, and they’ll be shouting for you from the start', '', { off: !!S.coach }) : '') +
    (p.dog ? row('dog', 'Find the dog a home', 'Dot might have him. You could sleep in a bed again') : '') + '</div>';
}
export function lamb(S) {
  place('lambs-table');
  const [tin, acts] = S.lot ? envelope(S) : ['', {}], sold = goods(S), busy = S.lot && S.champ === 'you' && S.lot.who !== 'you';
  draw(`<div class="head">${back('Everybody', 'home')}<span>You’ve got $${S.people.you.cash}</span></div>` + `<div class="lamb">${face('lamb', `<p class="say">${busy ? ENOUGH[0] : hello(S)}</p>`)}</div>` +
    (tin ? '<p class="lab">In the tin tonight</p>' + tin : '') +
    (sold ? `<p class="lab">For sale tonight. It doesn’t take any time</p><div class="list">${sold}</div>` : '') + yours(S), {
    home: () => { view.page = null; return go(); }, ...acts, buy: (k) => paid({ do: 'buy', item: k }), coach: () => did({ do: 'coach' }), dog: () => did({ do: 'dog' })
  }, 'full');
}
