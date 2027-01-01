import { goals, strip } from '../rules/history.js';
import { memories, nightText, debts } from '../story/memories.js';
import { wildMemory } from '../story/wild.js';
import { layMemory } from '../story/lay.js';
import { wall } from '../story/race.js';
import { showYears } from './years.js';
import { order } from '../rules/year.js';
import { RECORD, scores, seats, start, TOURS, TOUR } from '../rules/table.js';
import { got } from '../rules/agendas.js';
import { YEAR_LEVEL, MIDNIGHT, holder, verdict, notebook, lines, terms, offerLine, CHOICE, account, last } from '../story/year.js';
import { BIG } from '../story/company.js';
import { level, span, yearText } from '../story/copy.js';
import { homeLine } from '../story/home.js';
import { STATS, aim, aimSeen, BURDENS } from '../story/start.js';
import { N, WHO } from '../story/people.js';
import { esc, snd, btn, draw, head, mug, place, ps } from './ui.js';
import { did, stages } from './play.js';
import { begin, title } from './start.js';
import { copy, pasted } from './copied.js';

const next = () => did({ do: 'ok' });
function page(photo, label, h, body, button) {
  place(photo);
  draw(`<p class="lab">${label}</p><h2>${h}</h2>${body}` + btn('ok', button), { ok: next }, 'full');
}
export function marks(S) {
  const { h, text } = lines(S);
  return `<div class="goal">${head(notebook, h)}${ps(text, 'small')}<p>${terms}</p></div>`;
}
stages.midnight = S => page('belt-up', 'Halloway · Midnight', holder(S), ps([MIDNIGHT], 'say'), 'Count the nights');
stages.year = (S, selected = 23) => {
  place('board');
  const table = scores(S), dates = strip(S);
  const rows = order(S).map(x => `<p class="${x === 'you' ? 'me' : ''}"><b>${table[x].nights}</b><span>${N(x)}</span></p>`).join('');
  const squares = dates.map(({who,show}, i) => {
    const name = who ? WHO[who].full : 'Vacant';
    return `<button class="${who === 'you' ? 'mine' : ''}" data-a="square" data-v="${i}" aria-label="Show ${show}, ${name}" aria-pressed="${i === selected}">${show}${who ? mug(who, 'tiny') : '<span>–</span>'}</button>`;
  });
  const groups = TOURS.map((_,i) => '<div>' + squares.slice(i*TOUR,(i+1)*TOUR).join('') + '</div>').join('');
  draw('<p class="lab">Nights as champion</p><h2>' + verdict(S) + '</h2><div class="dates">' + groups +
    '</div><p class="small">' + esc(nightText(S, dates[selected])) + '</p><div class="table standings">' + rows +
    '</div>' + btn('ok', 'The man in the balcony'), { square: i => stages.year(S, Number(i)), ok: next }, 'full');
};
stages.offer = S => {
  place('balcony');
  const mine = S.year.offer === 'you';
  const buttons = mine ? btn('sign', 'Sign it') + btn('stay', 'Stay here', '', 'alt') : btn('ok', 'Go home');
  draw(`<h2>${BIG.full}</h2>` + marks(S) + ps([offerLine(S)], 'say') + buttons, {
    sign: () => did({ do: 'sign' }), stay: () => did({ do: 'stay' }), ok: next
  }, 'full');
};
stages.answer = S => {
  const [h, t] = CHOICE[S.year.choice];
  page('curtain', BIG.short, h, ps([t], 'say'), 'Go home');
};
stages.homecoming = S => {
  const list = Object.entries(goals(S)).map(([i,g]) => {
    const [name, what] = aim(g.aim);
    return `<div class="goal${g.got ? ' yes' : ''}"><b>${span(g.aim, +i)} · ${name}</b><p>${what} ${g.got ? 'Yes.' : 'No.'}</p></div>`;
  });
  page('phonebox', 'Home', BURDENS[S.burden][0], ps([homeLine(S)], 'say') + list.join(''), 'The year you had');
};
stages.memories = S => {
  const won = S.year.winner === 'you';
  if (won) {
    snd.amb('ring', 0.5);
    snd.hit('bell');
    snd.hit('big');
  }
  page(won ? 'belt-up' : 'curtain', won ? 'Winner of the year' : 'January to midnight', 'The year you had',
    memories(S).map(m => `<div class="receipt">${mug(m.who)}<p>${esc(m.text)}</p></div>`).join(''), 'Everybody else');
};
stages.accounts = S => {
  const rows = seats(S).filter(x => x !== 'you').map(x =>
    `<p><b>${got(S,x) ? '✓' : '–'}</b><span>${aimSeen(x,S.people[x].agenda)}</span></p>`).join('');
  const list = debts(S).map(e => `<div class="receipt">${mug(e.by)}<p>${account(e)}</p></div>`);
  page('locker',span(S.people.you.agenda, 3) + ' · ✓ got it','Everybody else', '<div class="table standings">' + rows + '</div>' +
    (list.length ? '<h3>Who kept their word</h3>' : '') + list.slice(0,3).join('') +
    (list.length > 3 ? '<details><summary>The rest</summary>' + list.slice(3).join('') + '</details>' : ''), 'Turn the light out');
};
import { studioLocals } from '../rules/studio.js';
import { studioMemory } from '../story/studio.js';

export function finishYear(S) {
  const [h, t] = YEAR_LEVEL[level(S)], p = S.people.you;
  const stats = Object.keys(start).map(k => `<tr><th>${STATS[k][0]}</th><td>${start[k]}</td><td>${p[k]}</td></tr>`).join('');
  const id = S.year.winner, n = scores(S)[id].nights;
  const record = n > RECORD.nights;
  place(record ? 'record' : 'driveday');
  draw(`<p class="lab">New Year’s Day</p><h2 class="wide">${h}</h2>` + ps([t], 'say') +
    '<table class="change"><tr><th></th><th>January</th><th>Now</th></tr>' + stats + '</table>' +
    ps([record ? wall(n,id) : p.nights >= RECORD.near ? wall(p.nights,'you') : '', wildMemory(S)?.text || '', layMemory(S)?.text || '', studioMemory(studioLocals(S, 'you')), last].filter(Boolean), 'say') +
    btn('copy', 'Copy this year', 'All four tours, to paste in the project') + btn('new', 'Start another year', '', 'alt') +
    btn('past', 'Past years', '', 'alt') + pasted,
    { copy: () => copy(yearText(S)), new: begin, past: () => showYears(title) }, 'full');
}
