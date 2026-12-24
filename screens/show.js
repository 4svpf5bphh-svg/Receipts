import { promoOf, promoLines, promoEffect } from '../story/promos.js';
import { face, esc, place, draw, btn, small, snd, $, held } from './ui.js';
import { beats } from '../story/match.js';
import { bar } from './room.js';
import { N, burdens, dueLine } from '../story/start.js';
import { VOICE } from '../story/voices/index.js';
import { referee, role } from '../story/plain.js';
import { outcome } from '../story/said.js';
import { T } from '../rules/table.js';
import { holidayName } from '../story/calendar.js';
import { others } from '../rules/state.js';

export function show({ pg, v, go, view }) {
  const list = beats(pg),
    i = v.i || 0,
    b = list[i],
    n = pg.nights.at(-1);
  if (!b) {
    place(n.results.some((r) => r.title && r.win === 'you') ? 'beltUp' : 'count');
    const slips = pg.log.filter((e) => e.day === pg.day && e.k === 'word');
    return draw(
      '<h2>The house</h2>' +
        bar(n.total + n.bank, pg.day, n.before) +
        btn('next', 'Go on') +
        slips.map((e) => '<p>' + outcome(e.from, e.to, e.term, e.fate) + '</p>').join('') +
        [...new Set(slips.filter((e) => e.from === 'you' && ['kept', 'broken'].includes(e.fate)).map((e) => e.to))]
          .map(
            (id) =>
              '<p class="say">' +
              (slips.some((e) => e.to === id && e.fate === 'broken')
                ? VOICE[id].broke[pg.day % VOICE[id].broke.length]
                : VOICE[id].kept) +
              '</p>'
          )
          .join(''),
      { next: () => go(null) }
    );
  }
  const kind = b.kind || n.results.find((r) => r.necks.you)?.kind;
  place(['barn', 'cage', 'collar'].includes(kind) ? kind : 'ring');
  const reveal = () => {
    snd.hit(b.count ? 'count' : 'big');
    draw(
      `<p class="lab">${b.second ? 'On the same bill' : 'The show · ' + (i + 1) + ' / ' + list.filter((x) => !x.second).length}</p>${b.count && !b.barn && !b.cage ? '<p>' + referee(pg.tonight) + '</p>' : ''}<h2>${esc(b.text)}</h2>${b.second ? '<p>' + esc(b.second) + '</p>' : ''}
    ${btn('beat', i === list.length - 1 ? 'Count the house' : 'Go on')}`,
      { beat: () => view({ i: i + 1 }) }
    );
  };
  if (b.delay) {
    draw('');
    setTimeout(reveal, 1000);
  } else reveal();
}
function heard({ pg, view }, e) {
  place('arena');
  const lines = '<p class="say">' + promoLines(e).join(' ') + '</p>';
  draw((e.by === 'you' ? lines : face(e.by, lines)) + '<p>' + promoEffect(e) + '</p>' + btn('on', 'Open the envelope'),
    { on: () => view({ heard: true }) }, 'steps');
}
export function money({ pg, q, v, view, go }) {
  const promo = q.ask === 'envelope' && !v.heard && promoOf(pg);
  if (promo) return heard({ pg, view }, promo);
  const p = pg.me,
    yes = (label, can) => (can ? btn('yes', label) : '');
  place('office');
  if (q.ask === 'debt') {
    place('collector');
    if (v.ask)
      return draw(
        '<h2>Who has $' +
          q.short +
          '?</h2><div class="crew">' +
          others('you')
            .filter((x) => !pg.tonight.home.includes(x))
            .map(
              (x) =>
                '<button data-a="ask" data-v="' +
                x +
                '">' +
                small(x) +
                N(x) +
                '<span>' +
                role(pg.tonight, x) +
                '</span>' +
                '</button>'
            )
            .join('') +
          '</div><p>They can ask for anything once. A refusal means the hammer.</p>' +
          btn('back', 'Back'),
        { ask: (x) => go(x), back: () => view({}) }
      );
    return draw(
      `<h2>${burdens[p.burden][1]}</h2><p class="say">${dueLine(pg.day, p.burden)}</p>
      <div class="paper"><h3>$${p.arrears} due · $${q.short} short</h3></div>
      <div class="two">${btn('ask', 'Ask for help')}${btn('hammer', 'Take the hammer', 'Lose both knee boxes', 'red')}</div>
      ${q.tin ? btn('tin', 'Reach into the tin', 'The tin will be $20 short') : ''}`,
      { ask: () => view({ ask: true }), hammer: () => go('hammer'), tin: () => go('tin') }
    );
  }
  if (q.ask !== 'envelope')
    return draw(
      `<div class="got">${small(q.to || q.who)}<h2>${N(q.to || q.who)} · $${q.n}</h2></div>
    <p>${q.ask === 'help' ? 'They’re short. Pay it and they owe you one.' : 'You shook on this.'} You have $${p.cash}.</p>
    <div class="two">${yes('Hand it over', q.can)}${btn('no', q.can ? 'Keep it' : 'Empty pockets')}</div>`,
      { yes: () => go(true), no: () => go(false) }
    );
  const pay = p.changes.find((e) => e.day === pg.day && e.why === 'pay');
  const receipt = pg.log.find((e) => e.day === pg.day && e.k === 'payment');
  if (receipt && !receipt.paid) place('collector');
  const pictures = p.changes.find((e) => e.day === pg.day && e.why === 'pictures');
  const over = pg.seats.find((x) => x.id === 'you').over;
  const full = T.pay + T.payOver * over;
  const repayment = pg.log.find((e) => e.day === pg.day && e.k === 'slatePay');
  draw(
    `<div class="paper"><h3>Your envelope · $${pay.n}</h3><p>$${T.pay} for turning up, and $${T.payOver} for each point of Over${pay.n < full * 0.75 ? '. Half pay tonight' : pay.n > full * 1.5 ? '. Double at ' + holidayName() : ''}</p>${pictures ? '<p>Pictures signed · $' + pictures.n + '</p>' : ''}${receipt ? '<p>' + burdens[p.burden][1] + (receipt.paid ? ' · $' + receipt.n + ' paid' : ' · $' + p.arrears + ' next time') + '</p>' : ''}
    ${repayment ? '<p>Off the slate · $' + repayment.n + '</p>' : ''}<p>In your pocket · $${p.cash}</p></div>${receipt ? '<p class="say">' + (receipt.paid ? dueLine(pg.day, p.burden) : 'He shuts the door. Two knocks. Your knee won’t bend.') + '</p>' : ''}
    ${btn('next', pg.tin < 0 ? 'Close the doors' : 'Collect your things')}`,
    { next: () => go(null) },
    'low'
  );
}
