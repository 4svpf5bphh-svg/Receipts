// Between tours: seven weeks, one thing to do with them, and in July a new reason to come back.
import { breakChoice, REST, restGone, restOff, restPreview } from '../rules/tours.js';
import { tourOf } from '../rules/table.js';
import { OFF, offWords } from '../story/end.js';
import { goneFrom } from '../story/debts.js';
import { letter, LETTER_MINE, LETTER_OWED } from '../story/back.js';
import { fill, obj } from '../story/people.js';
import { aim, soFar, STATS } from '../story/start.js';
import { btn, draw, head, place, ps, row } from './ui.js';
import { did, home, stages } from './play.js';

// What it would do to you, before you choose it.
function changes(S, k) {
  const was = S.people.you, now = restPreview(S, 'you', k);
  return ['over', 'word', 'body', 'burn', 'cash'].filter((s) => now[s] !== was[s]).map((s) => (s === 'cash' ? `$${was.cash} to $${now.cash}` : `${STATS[s][0]} ${was[s]} to ${now[s]}`)).join('. ');
}
// One thing that hasn't been settled comes in the post. It'll still be there in the spring.
const HEAVY = ['turn', 'lie', 'shoot', 'hurt', 'dq', 'favour', 'told', 'buried', 'tale', 'tales', 'royal', 'walk'];
export function post(S) {
  const on = S.receipts.filter((r) => r.on === 'you').sort((a, b) => (HEAVY.indexOf(a.why) + 13) % 13 - (HEAVY.indexOf(b.why) + 13) % 13)[0];
  const mine = S.receipts.find((r) => r.by === 'you'), owed = S.favours.find((f) => f.to === 'you');
  const [t, x] = on ? [letter(on.why), on.by] : mine ? [LETTER_MINE, mine.on] : owed ? [LETTER_OWED, owed.from] : [];
  return t && fill(t, { X: x }).replace(/^./, (c) => c.toUpperCase());
}
stages.home = (S) => {
  home();
  place('town');
  const [t, d] = OFF.t[tourOf(S.show)];
  const belt = S.champ === 'you' ? 'The belt’s in your kitchen. You’re the champion until somebody beats you.' : S.champ ? `The belt’s gone home with ${obj(S.champ)}.` : '';
  const list = Object.keys(REST).map((k) => {
    const off = restOff(S, 'you', k);
    const free = k === 'school' && !breakChoice(S, 'you', k).cash;
    const cost = restGone(S, 'you', k) ? goneFrom(k) : free ? 'No charge' : off && REST[k].cash < 0 && S.people.you.cash < -REST[k].cash ? `It’s $${-REST[k].cash}, and you haven’t got it` : changes(S, k);
    return row('k', offWords(tourOf(S.show))[k][0], `${offWords(tourOf(S.show))[k][1]}<strong>${cost}</strong>`, k, { off });
  });
  draw(head('Between tours', `You’ve got $${S.people.you.cash}`) + `<h2>${t}</h2>` + ps([d, belt, post(S)], 'say') + `<div class="list">${list.join('')}</div>`, { k: (k) => did({ do: 'rest', k }) }, 'full');
};
stages.aim = (S) => {
  place('locker');
  const said = `<p class="say">${offWords(tourOf(S.show))[S.people.you.rested][2]}</p>`;
  if (!S.aims) {
    const [t, d] = aim(S.people.you.agenda);
    return draw(said + `<h2>Halfway there</h2><div class="goal"><p class="lab">What you came for</p><b>${t}</b><p>${d}</p><p>${soFar(S)}</p></div>` + btn('ok', 'Back on the road'), { ok: () => did({ do: 'ok' }) }, 'full');
  }
  const list = S.aims.map((a, i) => row('i', ...aim(a), i));
  draw(said + `<h2>What have you come back for?</h2><p class="dim">Keep one. It lasts until ${S.show < 13 ? 'the end of June' : 'New Year'}. Nobody else knows. They’ve all got new ones as well.</p><div class="list">${list.join('')}</div>`, { i: (i) => did({ do: 'keep', i: +i }) }, 'full');
};
