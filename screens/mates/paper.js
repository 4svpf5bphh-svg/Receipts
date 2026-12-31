import { bagAttempt, bagClawLine } from '../../story/mates/bag.js';
import { aimCard } from './aims.js';
import { birdiePay } from '../../story/mates/friends.js';
import { changeLines } from '../../story/mates/changes.js';
import { tourLength, boutSeats } from '../../mates/table.js';
import { threatSays } from '../../story/debts.js';
import { billed } from '../../story/mates/three.js';
import { replyLine } from '../../story/mates/info.js';
import { payProse } from '../../story/mates/title.js';
import { BED, LOT, TOWNS, claim, name, report, resultLabel, vb, who } from '../../story/mates/words.js';
import { copy, pasted } from '../copied.js';
import { backButton, control, goButton, head, mug, p, page, text } from './ui.js';

export function stars(value) {
  const number = Number(value) || 0;
  return `<span class="stars" role="img" aria-label="${number} stars">${'★'.repeat(Math.floor(number))}${number % 1 >= 0.5 ? '½' : ''}</span>`;
}

const money = (label, value) => `<p><span>${text(label)}</span><b>${value < 0 ? '−' : ''}$${Math.abs(value)}</b></p>`;
const account = (title, lines) => lines.length ?
  `<div class="goal"><p class="lab">${text(title)}</p>${lines.map(line => p(line)).join('')}</div>` : '';

export function payPage(v, next) {
  const last = v.last;
  const lost = last.myBills.find(b => b.how === 'lost' || b.how === 'warn');
  const bills = last.myBills.map(b => `$${b.n} · ${{ lost: 'the warning came due', warn: 'warning', part: 'part paid', paid: 'paid', booker: 'booker paid', missed: 'missed' }[b.how]}`);
  const read = last.myNight?.learned;
  const facts = read?.fact ? [claim(v, read.fact)] : read?.detail ? [claim(v, { ...read.detail, about: read.about })] : [];
  const company = last.myNight?.company?.map(id => name(v, id)).join(', ');
  const tender = last.tin?.sold ? [LOT[last.tin.item], `It went for $${last.tin.price}. ${last.tin.wonByMe ? 'You bought it.' : 'Not to you.'}`] : [];
  const court = last.court ? [`${who(v, last.court.who, true)} · ${last.court.guilty ? 'guilty' : 'dismissed'}${last.court.forGuilty + last.court.forNot ? ` · ${last.court.forGuilty} to ${last.court.forNot}` : ''}`] : [];
  const title = last.results.find(r => r.title);
  const champ = who(v, last.champAfter, true);
  const headline = last.champAfter ? `${champ} ${title?.beltChanged ? vb(champ, 'takes', 'take') : vb(champ, 'keeps', 'keep')} the belt` : 'The belt is vacant';
  const paper = `<div class="paper"><h2>${text(headline)}</h2>${last.results.map(r => {
    const line = text(resultLabel(v, r, true).replace(/ · [\d.]+ stars$/, ''));
    return `<p>${boutSeats(r).includes(v.seat) ? `<b>${line}</b>` : line} ${stars(r.stars)}</p>`;
  }).join('')}</div>`;
  const pay = last.myPay || {};
  const wages = [['Your wage', pay.base], ['For the stars', pay.stars], ['Champion’s share', pay.champ],
    ['Docked', pay.dock], ['Taken from your wage', pay.half]].filter(([, amount]) => amount);
  const sum = `<div class="sum">${wages.map(([label, value]) => money(label, value)).join('')}
    <div class="tot">${money('Your pay', pay.total || 0)}</div></div>
    <div class="goal sum">${money('In your pocket', v.me.cash)}</div>`;
  return page('pay', '', head(`Six shows, show ${last.show}`, last.date) + paper + p(payProse(v), 'say') + p(birdiePay(v)) + p(bagAttempt(v)) + p(bagClawLine(v)) + sum +
    account('What it did to you', changeLines(last.changes)) +
    account('What they said', last.myReplies.map(r => replyLine(v, r))) +
    account('Wrestlers’ court', court) + account('Mrs Lamb opens the tin', tender) +
    account('Tonight', [last.myNight && `${BED[last.myNight.bed]} · $${last.myNight.cost} with petrol`, company && `Your car · ${company}`, ...(last.myNight?.cameAnyway || []).map(id => `${name(v, id)} said no, and then got in.`)].filter(Boolean)) +
    account('Bills', [...bills, ...(lost ? threatSays({ burden: v.me.burden }, { what: lost.how }) : [])]) +
    account('What you learned', facts) + goButton('The Board'), { next }, 'office');
}

export const standings = (v, all = false) => `<div class="stands">${[...v.humans, ...v.npcs.filter(id => all || v.roster[id].nights)].sort((a, b) => v.roster[b].nights - v.roster[a].nights)
  .map(id => `<p>${mug(v, id, 'tiny')}<span>${text(name(v, id))}</span><b>${v.roster[id].nights}</b></p>`).join('')}</div>`;

export const lineTable = v => `<div class="table">${v.line.map(({ place, id }) =>
  `<p${id === v.seat ? ' class="me"' : ''}><b>${place}</b><span>${text(name(v, id))}</span></p>`).join('')}</div>`;

export function boardPage(v, move, leave) {
  const last = v.last;
  const next = !v.done && v.card;
  const title = next && next.bouts.find(b => b.title);
  const forecast = next ? `<div class="goal next"><p class="lab">${text(next.date)} · ${text(TOWNS[next.town].n)}</p>` +
    (title ? p(`${billed(v, title)} for the belt.`) : '') + '</div>' : '';
  return page('board', 'The Board', backButton('Multiplayer', 'leave') + head(TOWNS[last.town].n, `Show ${last.show} of ${tourLength(v)}`) +
    p('Nights as champion', 'lab') + standings(v) + forecast + aimCard(v) +
    '<h3>The line</h3>' + p('Over, Office, recent wins, a call out and a word with the booker decide the line. Refusing to lose drops you back for two shows.'.replace('drops you back for two shows.', v.rules >= 2 ? 'keeps you out of the next title match. It costs 24 line points for two shows.' : 'drops you back for two shows.'), 'dim small') +
    lineTable(v) + control('copy', 'Copy the show') + pasted +
    goButton(v.done ? 'The last page' : 'Tonight’s card'), {
    copy: () => copy(report(v)), next: () => move(v.done ? 'ending' : 'card'), leave
  }, 'board');
}
