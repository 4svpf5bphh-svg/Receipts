import { helpOn, helpWords } from '../story/car-help.js';
import { cageRoad } from '../story/cage.js';
import { hint } from '../story/tricks.js';
import { closing, qualifierRoad } from '../story/july.js';
// Where you sleep, who you ride with, and what happens on the way.
import './car.js';
import { sleeping } from '../story/car.js';
import { partner, room, fuel, T } from '../rules/table.js';
import { crossed, wakeUp } from '../rules/night.js';
import { beltMotel, beltReturned } from '../rules/bag.js';
import { PLUS } from '../rules/plus.js';
import { beltMorning, beltMotelText } from '../story/bag.js';
import { doctorAt, lost } from '../rules/debts.js';
import { road, short, waiting } from '../rules/later.js';
import { SCENES } from '../rules/scenes.js';
import { boutOf, rival } from '../rules/booker.js';
import { debt, favour, receipt } from '../rules/state.js';
import { WHY } from '../story/talk.js';
import { bailed, billed, carBooking, facingMate, lastNight, lineSays, seatWord, stake, tagMate, tagRoad, there, trouble, waitingThere, when } from '../story/eve.js';
import { coming } from '../story/stir.js';
import { bedside, slept } from '../story/homes.js';
import { shape } from '../story/after.js';
import { sleepBurnout } from '../story/start.js';
import { PART } from '../story/moves.js';
import { tagLineup } from '../rules/tag.js';
import { heardFromOpponent, heardFromTag } from '../story/back.js';
import { ALONE, DRIVE, WORDS } from '../story/scenes.js';
import { and, fill, N, names, turn, WHO } from '../story/people.js';
import { BIG } from '../story/company.js';
import { btn, draw, face, head, item, mug, place, ps, row, snd } from './ui.js';
import { did, stages } from './play.js';
import { look } from './town.js';
import { nextTown } from './after.js';

const S2 = { where, ride, scene, told };
stages.night = (S) => S2[S.night.step](S);
function where(S) {
  const n = S.night, p = S.people.you;
  place('motel');
  const opt = (k, t, sub) => {
    const w = wakeUp(S, k), low = w.body < doctorAt(S, 'you'), warn = sleepBurnout(p.burn, w.burn);
    return row('k', t, `${sub}${warn ? `<strong>${warn}</strong>` : ''}<strong class="${low ? 'bad' : ''}">Body ${p.body} to ${w.body}. Burnout ${p.burn} to ${w.burn}</strong>`, k, { off: p.cash < room(S,k) || (p.dog && k === 'motel'), end: room(S,k) ? '$' + room(S,k) : 'Free' });
  };
  const hurt = Object.keys(p.hurt).filter((k) => p.hurt[k]).map((k) => PART[k]);
  draw(head('After the show', `You’ve got $${p.cash}`) + `<h2>Where are you sleeping?</h2><div class="shape"><p class="small">${shape(p.body)}${hurt.length ? ` Your ${and(hurt)} ${hurt.length > 1 || hurt[0] === 'knees' ? 'are' : 'is'} hurt.` : ''}${p.pilled ? ' The pill wears off by the morning.' : ''}</p><div class="meter body"><i style="width:${Math.max(2, p.body)}%"></i></div><p class="small dim">A match takes 10 to 20 off your body. Under ${doctorAt(S, 'you')}, the doctor stops you.</p>${bedside(S) ? `<p class="small">${bedside(S)}</p>` : ''}</div><div class="list">` +
    opt('bar', 'You aren’t. The bar’s open', `${n.bar.length ? names(n.bar.slice(0, 4)) + ` ${n.bar.length > 1 ? 'are' : 'is'} going. ` : ''}${S.burden === 'drink' && !lost(S, 'you', 'drink') ? 'You’d be on lemonade, and it’s a long night. Good for your friendships' : 'Good for your head and your friendships, and bad for your body'}`) +
    opt('motel', 'The motel', p.dog ? 'They don’t take dogs' : sleeping(S) || 'A bed. It’s the best thing for your body, and for anything that’s hurt') +
    (beltMotel(S, 'you') ? row('k', 'Put the belt on the desk', `The room’s free, or it’s $${room(S, 'motel') * PLUS.belt.double}`, 'beltDesk') : '') +
    opt('car', 'The car', p.dog ? 'He’s warm, and he snores' : p.items.blanket ? 'You’ve got a flask and a blanket. They’ll do for one night' : 'It saves the money. You’ll feel it') + '</div>', { k: (k) => did({ do: 'sleep', k }) });
}
function ride(S) {
  const n = S.night, p = S.people.you;
  place(n.where === 'bar' ? 'bar' : 'drive');
  const lines = { bar: `${names(n.with || [])} ${n.with?.length > 1 ? 'were' : 'was'} there until they put the chairs up.`, motel: slept(S, 'motel'), car: n.snug === 'blanket' ? 'You slept under the blanket. The soup was still warm at four.' : p.dog ? 'You slept in the back, and the dog had the front.' : slept(S, 'car') }[n.where];
  draw(head('The road', `Next: ${nextTown(S)}`) + `<p class="say">${n.beltDesk === undefined ? lines : beltMotelText(n.beltDesk, S.show)}</p><h2>Who are you riding with?</h2><div class="list">` +
    n.rides.map((x) => row('r', x === partner(S) ? 'Same car? ' + N(x) : N(x), seat(S, x), x, { pic: mug(x), end: short(S, x) ? '' : '$' + fuel(S,x) })).join('') +
    row('r', 'On your own', short(S) ? 'You can’t pay for the petrol. You’ll be pushing it the last few miles' : 'Nobody to talk to, and all the petrol to pay for', 'alone', { end: short(S) ? '' : '$' + T.petrol * 2 }) + '</div>', { r: (who) => { snd.land([{ kind: 'door', at: 0 }]); return did({ do: 'ride', who }); } });
}
// Why you'd want to be in a car with them, or wouldn't.
function seat(S, x) {
  const f = (t, n) => fill(t, { X: x, n }).replace(/^./, (c) => c.toUpperCase()), owe = debt(S, 'you', x), owed = debt(S, x, 'you');
  const why = receipt(S, x, 'you') ? '{He} has a receipt for you, and it’s a long way' : waiting(S, x) ? '{He}’s got something to say to you' : owed ? '{He} owes you ${n}' : owe ? 'You owe {him} ${n}' : favour(S, x, 'you') ? '{He} owes you one' : favour(S, 'you', x) ? 'You owe {him} one' : S.champ === x ? '{He}’s got the belt on {his} knee' : S.like[x].you >= 3 ? '{He} was hoping you’d ask' : '';
  const side = crossed(S, x) ? `${S.people[x].side === 'heel' ? 'A heel' : 'A babyface'}. If you’re seen together, there’ll be trouble` : why ? '' : 'On your side. You can be seen together';
  return [why && f(why, owed || owe), side, short(S, x) && f('{He}’ll have to pay for the petrol')].filter(Boolean).join('. ');
}
const who = (n, w) => (w.who === 'mate' ? n.mate : w.who === 'bar' ? n.with?.[0] : w.who);
const say = (t, x, why = '') => fill(t.replaceAll('{BIG}', BIG.short).replace('{why}', fill(WHY[why] || 'you did {him} wrong', { X: x })), { X: x }).replace(/^./, (c) => c.toUpperCase());
function scene(S) {
  const n = S.night, w = WORDS[n.scene], x = who(n, w);
  place(w.place);
  const moving = ['drive', 'driveday'].includes(w.place);
  const drive = n.mate ? turn(DRIVE[n.mate], S.show + S.seen.length) : turn(ALONE, S.show);
  const text = `<p class="say">${say(turn([].concat(w.t), S.seen.filter((k) => k === n.scene).length - 1), x, receipt(S, x, 'you')?.why)}</p>`;
  draw(head(moving || ['roadblock', 'breakdown', 'diner'].includes(w.place) ? 'The road' : 'That night', `Next: ${nextTown(S)}`) + (moving ? `<p class="dim">${drive}</p>` : '') + (WHO[x] ? face(x, text, look(S, x)) : text) + (w.item ? `<div class="prop">${item(w.item)}</div>` : '') +
    `<div class="list">${w.a.map(([t, h], i) => {
      const need = road(S, SCENES[n.scene].choices[i]);
      return row('i', say(t, x), need ? `It’s $${need}, and you’ve got $${S.people.you.cash}` : say(h, x), i, { off: !!need });
    }).join('')}</div>`, { i: (i) => did({ do: 'scene', i: +i }) });
}
// What came of it, for a year that was saved on the old last page.
function told(S) {
  const n = S.night;
  place(WORDS[n.scene].place);
  draw(head('The road', `Next: ${nextTown(S)}`) + ps([came(S, n)], 'say') + btn('ok', `On to ${nextTown(S)}`), { ok: () => did({ do: 'ok' }) });
}
function came(S, n) {
  const w = WORDS[n.scene], o = w.o[n.answer];
  if (n.scene === 'heard' && n.answer === 0 && n.mate) {
    if (facingMate(S) === n.mate) return say(heardFromOpponent, n.mate);
    if (tagMate(S) === n.mate) return say(heardFromTag, n.mate);
  }
  return say(Array.isArray(o) ? o[n.lucky ? 0 : 1] : o, who(n, w));
}
// The last page of the night. You find out who you've got before you decide to stop.
stages.eve = (S) => {
  const returned = beltReturned(S, 'you');
  const n = S.eve, b = boutOf(S, 'you'), tag = tagLineup(S, 'you'), mate = facingMate(S, b) || tagMate(S, tag);
  const x = mate || (b && rival(b, 'you'));
  place(WORDS[n.scene].place);
  const car = tagRoad(S, tag) || carBooking(S, b), word = seatWord(S), between = trouble(S);
  const helped = helpOn(S, 'office');
  const cage = cageRoad(S);
  const more = [cage, helped?.road && helpWords(helped), !b?.qualifier && qualifierRoad(S), word, mate && between, !mate && partner(S) && n.mate === partner(S) && hint(S), closing(S), bailed(S), coming(S), !mate && between, stake(S), lineSays(S),
    ...waitingThere(S).filter(t => t !== word), !cage && lastNight(S)].filter(Boolean).slice(0, 3);
  const lines = `<p class="lab">${when(S.show)}, at ${there(S)}</p><h3>${car ? car[0] : billed(S)}</h3>${car ? `<p><strong>${car[1]}</strong></p>${ps(car.slice(2))}` : ''}${ps(more)}`;
  draw(ps([returned?.show === S.show - 1 && beltMorning(returned)], 'say') + head('The road', '') + ps([came(S, n)], 'say') + `<div class="goal next">${x ? face(x, lines, look(S, x)) : lines}</div>` + btn('ok', `On to ${there(S)}`), { ok: () => did({ do: 'ok' }) }, cage || qualifierRoad(S) ? 'keep-action' : '');
};
