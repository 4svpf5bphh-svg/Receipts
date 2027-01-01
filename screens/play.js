// What's on the screen at the moment. Each stage of the night has one function, and go() calls it.
import { G, play } from '../solo/game.js';
import { BURNOUT_NAME, STATS } from '../story/start.js';
import { burnout, SHOWS, tourOf } from '../rules/table.js';
import { season, summer, wear } from './art.js';
import { list } from './tunes.js';
import { $, crown, snd } from './ui.js';

export const stages = {};
export const view = { page: null, who: null, group: null, seen: 0 };
export const home = () => Object.assign(view, { page: null, who: null, group: null });
const order = ['over', 'office', 'word', 'body', 'burn', 'cash'];
let told = null;
export function top(S) {
  if (!S) return ($('#top').innerHTML = '');
  const p = S.people.you, tired = burnout(p.burn).key;
  const style = { body: p.body < 35 ? 'bad' : '', burn: tired, cash: p.cash < 12 ? 'bad' : '' };
  const level = BURNOUT_NAME[tired];
  // A change is shown once, and not again when you come back to the same page.
  const d = told === S.delta ? {} : S.delta || {};
  told = S.delta;
  $('#top').innerHTML = `<button class="stats" data-a="you" aria-label="About you"${level ? ` aria-description="Burnout ${level}"` : ''}>${order.map((k) => `<i class="${style[k] || ''}"><span>${STATS[k][0]}</span><b>${k === 'cash' ? '$' : ''}${p[k]}</b>${d[k] ? `<u class="${(d[k] > 0) === (k !== 'burn') ? '' : 'down'}">${d[k] > 0 ? '+' : '−'}${Math.abs(d[k])}</u>` : ''}</i>`).join('')}</button>`;
}
export function go() {
  const S = G.S;
  // Nothing plays over the telephone, or a funeral.
  snd.hold(!S.said && ['notice', 'request', 'funeral'].includes(S.stage));
  snd.tune(list(S));
  season(SHOWS[S.show - 1].snow ? 1 : tourOf(S.show));
  document.body.dataset.summer = summer();
  crown(S.champ);
  wear(S.people.you.face);
  top(S);
  return S.said ? stages.said(S) : stages[S.stage](S);
}
export function did(a) {
  play(a);
  return go();
}
