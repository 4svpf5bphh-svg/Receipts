import { helpOn, helpWords } from '../story/car-help.js';
import { reception } from '../story/halls.js';
import { beltOwed } from '../rules/bag.js';
import { beltWageLines } from '../story/bag.js';
// The paper, court, and whoever's waiting for their money.
import { pressure } from '../story/chase.js';
import { SHOWS } from '../rules/table.js';
import { pleas } from '../rules/court.js';
import { billOffers, dueNow } from '../rules/debts.js';
import { billLabel, billPaid, billText, billWho, claimSays, result, review, starText, turned } from '../story/after.js';
import { bench, charge, plea, ruling } from '../story/court.js';
import { fill, N } from '../story/people.js';
import { scout } from '../story/end.js';
import { raceSays, tally } from '../story/eve.js';
import { billPlace, FUNERAL } from '../story/debts.js';
import { outside } from '../story/homes.js';
import { royalResult } from '../story/royal.js';
import { opened } from '../story/shop.js';
import { cameText } from '../story/stir.js';
import { TOWNS } from '../story/start.js';
import { btn, draw, face, head, mug, place, ps, row } from './ui.js';
import { did, stages } from './play.js';
import './requests.js';
import { news as homeNews } from '../story/requests.js';
import { look, showHead } from './town.js';

stages.after = (S) => {
  const all = S.results.filter((r) => r.show === S.show), mine = all.find((r) => r.a === 'you' || r.b === 'you');
  const crown = S.log.find((e) => e.k === 'crown' && e.show === S.show), title = all.find((r) => r.title);
  place(crown?.who === 'you' ? 'belt-up' : mine?.scout ? 'balcony' : 'curtain');
  const head1 = crown ? `${crown.who === 'you' ? 'You’re' : N(crown.who) + ' is'} the new champion` : S.champ === 'you' ? 'You’re still the champion' : S.champ ? `${N(S.champ)} keeps the belt` : 'Nobody has the belt';
  const others = all.filter((r) => r !== mine && !r.tagged).sort((a, b) => b.pos - a.pos);
  const p = S.pay, sum = [['Your wage', p.base], ['For the stars', p.stars], ['The champion’s share', p.champ], ['Pictures sold', p.pictures], ['For the television spot', p.studio], ['The booker’s kept half back', p.dock], ['Office shortfall', p.fine], ['The solicitor’s half', p.half], ['The booker took it back', -p.beltBack]].filter(([, n]) => n);
  const owed = beltOwed(S, 'you'), settled = [p.beltSettle && ['What he owed you', p.beltSettle], p.beltSettle && owed && ['He still owes you', owed]].filter(Boolean);
  const tin = opened(S), came = cameText(S), bodyHelp = helpOn(S, 'body'), helped = bodyHelp || helpOn(S, 'cash');
  draw(showHead(S) + `<div class="paper"><h2>${head1}</h2>` +
    (mine ? `<p><b>${result(S, mine)}</b> <span class="stars">${starText(mine.stars)}</span></p><p>${review(S, mine)}</p>` : `<p>You weren’t on. ${title && !crown ? 'Nobody asked where you were.' : 'The crowd noticed, for a minute or two.'}</p>`) +
    ps(reception(mine)) + ps(homeNews(S)) + S.log.filter((e) => e.k === 'turn' && e.show === S.show).map((e) => `<p><b>${turned(e)}</b></p>`).join('') +
    (claimSays(S) ? `<p>${claimSays(S)}</p>` : '') +
    (royalResult(S) ? `<p><b>${royalResult(S)}</b></p>` : '') +
    others.map((r) => `<p>${result(S, r)} <span class="stars">${starText(r.stars)}</span></p>`).join('') + '</div>' +
    (mine && outside(S) ? `<p class="dim">${outside(S)}</p>` : '') +
    (came ? `<div class="goal"><p class="lab">What you started</p><b>${came.h}</b>${ps([came.t, came.out])}</div>` : '') +
    (mine && mine.scout ? `<p class="say">${scout(mine.stars, S.show)}</p>` : '') +
    (sum.length || settled.length ? `<div class="sum">${sum.map(([t, n]) => `<p><span>${t}</span><b>${n < 0 ? '−' : ''}$${Math.abs(n)}</b></p>`).join('')}${sum.length ? `<p class="tot"><span>In your envelope</span><b>$${p.total}</b></p>` : ''}${settled.map(([t, n], i) => `<p${!i && sum.length ? ' class="tot"' : ''}><span>${t}</span><b>$${n}</b></p>`).join('')}</div>` : '<p class="dim">There’s no envelope for you tonight.</p>') +
    ps(beltWageLines(S), 'say') +
    (S.paid || []).map((b) => `<div class="goal"><p class="lab">${billWho(S, b)}</p>${b.helped ? `<b>$${b.n}, paid between you</b>${ps([helpWords(b.helped, S)])}` : `<b>$${b.n}, out of your envelope</b>${ps(billPaid(S, b))}`}</div>`).join('') +
    (bodyHelp ? `<div class="goal"><p class="lab">By the car</p>${ps([helpWords(bodyHelp, S)])}</div>` : '') +
    (tin ? `<div class="goal${S.sold.to === 'you' ? ' yes' : ''}"><p class="lab">Mrs Lamb opens the tin</p><b>${tin.h}</b>${ps([tin.bids, tin.t])}</div>` : '') +
    `<div class="goal"><p class="lab">Nights as champion this year</p><b>${tally(S)}</b><p>${raceSays(S)}</p>${ps(pressure(S))}</div>` +
    btn('ok', sum.length ? 'Take the envelope' : 'Go on'), { ok: () => did({ do: 'ok' }) },
    helped || all.some(r => r.qualifier) ? 'keep-action' : '');
};
stages.court = (S) => {
  const c = S.court, ch = charge(S, c);
  place('court');
  const f = (t) => fill(t, { X: c.who, T: c.by }).replace(/^./, (a) => a.toUpperCase());
  const top = head('Wrestlers’ court', c.silly ? '' : N(c.judge) + (c.judge === 'you' ? '’re the judge' : ' is the judge'));
  if (c.step === 'done') return draw(top + `<p class="wide">${c.guilty ? 'Guilty' : 'Let off'}</p>` + ps(ruling(S, c), 'say') + btn('ok', 'Go on'), { ok: () => did({ do: 'ok' }) });
  const who = c.who === 'you' ? mug('you') : '';
  draw(top + (who ? `<div class="who">${who}<div><h2>${ch.h}</h2></div></div><p class="say">${ch.t}</p>` : face(c.who, `<h3>${ch.h}</h3><p class="say">${ch.t}</p>`, look(S, c.who))) + ps([c.silly ? '' : bench(c.judge, S.show)], 'dim') +
    `<div class="list">${pleas(S).map((k) => row('k', ...plea(c, k).map(f), k)).join('')}</div>`, { k: (k) => did({ do: 'plead', k }) });
};
stages.funeral = (S) => {
  place('funeral');
  const lose = S.champ === 'you' ? ', and they’ll take the belt off you' : '';
  draw(`<h2>${FUNERAL.h}</h2>` + ps([FUNERAL.t], 'say') + `<div class="list">${row('go', FUNERAL.go[0], FUNERAL.go[1] + lose)}${row('stay', ...FUNERAL.stay)}</div>`, { go: () => did({ do: 'go' }), stay: () => did({ do: 'stay' }) });
};
stages.bill = (S) => {
  const b = dueNow(S);
  place(billPlace(S, b.who));
  draw(head(billWho(S, b), `$${b.n}${b.late ? ', and it’s late' : ''}`) + ps([billText(S, b)[0]], 'say') +
    `<div class="list">${billOffers(S, b, 'you').map((o) => row('k', ...billLabel(S, o), o.k, { off: o.off })).join('')}</div><p class="dim">You’ve got $${S.people.you.cash}.</p>`, { k: (k) => did({ do: 'pay', k }) });
};
export const nextTown = (S) => TOWNS[SHOWS[S.show]?.town]?.n;
