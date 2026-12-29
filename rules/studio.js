import { chance } from './dice.js';
import { doctorAt } from './debts.js';
import { change, fit, grudge, log, warm } from './state.js';
import { tourOf } from './table.js';
import { PLUS, plusDraw, plusOn, plusState, tourDay } from './plus.js';
import { micChance } from './backstage.js';

const TV = PLUS.studio;
const data = (S, id) => ((plusState(S).studios ??= {})[id] ??= {});
export function openStudio(S, id) {
  if (!plusOn('tv') || S.stage !== 'town' || tourDay(S) !== PLUS.clock.studio) return;
  const p = S.people[id];
  if (p.out || p.away || p.body < doctorAt(S, id)) return;
  const winning = S.champ === id || p.over >= TV.winning;
  const other = winning ? null : [...S.line.map(l => l.id), S.champ]
    .find(x => x && x !== id && fit(S, x) && !S.people[x].away);
  if (!winning && !other) return;
  plusState(S).page = { kind: 'studio', step: 'match', show: S.show, tour: tourOf(S.show), winning, other, back: 'town' };
  S.stage = 'plus';
}

export function studioChoices(S, q) {
  if (q.step === 'match') return [...(q.winning ? ['look', 'sheet', 'hurt'] : ['lose', 'shoulder']), 'bed'];
  return ['sell', 'speak', ...(q.tour > 1 ? ['titan'] : [])];
}
export const studioOdds = (S, id) => micChance(S.people[id]);

export function studioAct(S, id, k, close) {
  const q = S.plus.page;
  if (!studioChoices(S, q).includes(k)) throw new Error('That’s not on at the studio');
  const apply = fx => Object.entries(fx).forEach(([stat, n]) => change(S, id, stat, n));
  const s = data(S, id);
  if (q.step === 'match') {
    q.match = k;
    apply(TV.match[k]);
    if (k === 'hurt') TV.offended.forEach(x => warm(S, x, id, -TV.dislike));
    if (k === 'shoulder') grudge(S, q.other, id, 'studio');
    if (k === 'look' || k === 'hurt') (s.locals ??= []).push({ tour: q.tour, match: k });
    if (k !== 'bed') {
      q.step = 'mic';
      return;
    }
  } else {
    q.mic = k;
    q.good = chance(plusDraw(S, TV.salt), studioOdds(S, id));
    const fx = TV.mic[k];
    apply({ over: q.good ? fx.good : fx.bad, office: fx.office, burn: TV.burn, cash: q.winning ? TV.pay : 0 });
    if (k === 'sell') s.bonus = S.show + 1;
  }
  log(S, { k: 'studio', by: id, match: q.match, mic: q.mic, good: q.good,
    cash: q.winning && q.mic ? TV.pay : q.match === 'lose' ? TV.match.lose.cash : 0 });
  s.result = { ...q };
  close();
}
export const studioResult = (S, id) => plusOn('tv') && S.plus?.studios?.[id]?.result?.show === S.show
  ? S.plus.studios[id].result : null;
export const studioLocals = (S, id) => plusOn('tv') ? S.plus?.studios?.[id]?.locals || [] : [];
export function studioBonus(S, id, w) {
  return plusOn('tv') && S.plus?.studios?.[id]?.bonus === S.show
    ? Math.round((w.base + w.stars + w.champ + w.pictures) * TV.bonus) : 0;
}
