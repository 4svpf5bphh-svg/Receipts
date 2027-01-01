// The private "About you" page for six shows: one tap from both visits, only your own numbers.
import { aimCard } from './aims.js';
import { burnout } from '../../rules/table.js';
import { BURDENS, BURNOUT_NAME, STATS } from '../../story/start.js';
import { plan } from '../../story/debts.js';
import { youSummary } from '../../story/mates/info.js';
import { backButton, labels, p, page, portrait, text } from './ui.js';

export function aboutYou({ v, draft, back }) {
  const me = v.me;
  const level = BURNOUT_NAME[burnout(me.burn).key];
  const sum = youSummary(v);
  const side = me.side === 'heel'
    ? 'A heel. Dirty tricks get Over +3.'
    : 'A babyface. Dirty tricks cost you 4 Over.';
  const burdenPerk = me.burden === 'business'
    ? 'One Office after every match.'
    : plan(me.burden)[1];
  const burdenStatus = me.terms.lost
    ? 'It’s gone, for the rest of the tour.'
    : me.terms.warned ? 'You’ve had your warning. Miss again and it happens.' : 'You get one warning if you can’t pay.';
  const stats = Object.entries(STATS).map(([k, [label, desc]]) =>
    `<p><b>${k === 'cash' ? '$' : ''}${me[k]}</b><span><strong>${text(label)}</strong>. ${text(desc)}</span><em></em></p>`
  ).join('');
  const hurtLine = sum.hurt.length
    ? `<p class="lab">Hurt: ${text(sum.hurt.join(', '))}${draft?.strap ? ' (strapped tonight)' : ''}</p>`
    : '';
  const owed = [...sum.money, ...sum.favours, ...sum.receipts];
  page('you', 'About you',
    backButton() +
    portrait(v, v.seat, `${side} Champion for ${me.nights} ${me.nights === 1 ? 'night' : 'nights'}.`) +
    (level ? `<p class="lab">${text(level)}</p>` : '') +
    hurtLine + aimCard(v) +
    `<div class="table">${stats}</div>` +
    `<div class="goal"><p class="lab">${me.terms.lost ? 'What you’ve lost' : 'Why you need the money'}</p><b>${text(BURDENS[me.burden][0])}</b>${p(burdenPerk)}${p(burdenStatus)}</div>` +
    (sum.bag.length ? `<h3>In your bag</h3>${labels(sum.bag)}` : '') +
    (sum.bills.length ? `<h3>Bills</h3>${labels(sum.bills)}` : '') +
    (owed.length ? `<h3>Who owes whom</h3>${labels(owed)}` : '') +
    (sum.facts.length ? `<h3>What you’ve found out</h3>${labels(sum.facts)}` : ''),
    { back },
    'mirror'
  );
}
