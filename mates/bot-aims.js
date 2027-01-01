// The aim is private. Changes are picked from the same options the seat can see.
import { envKey, finishOptions } from './choices.js';
import { fakeStories } from './facts.js';
import { AIMS, hasFriends } from './plus.js';
import { MT, T, opponents, tourLength } from './table.js';

const PREFER = {
  straight: ['clean', 'friends', 'house', 'loudest', 'receipt', 'money', 'silver', 'unseen'],
  dealer: ['money', 'friends', 'loudest', 'receipt', 'house'],
  snake: ['silver', 'unseen', 'receipt', 'loudest', 'money']
};
const FAVOURITES = ['vic', 'presidente', 'birdie', 'ox', 'dutch', 'silk'];
const START = { money: 4, loudest: 4, unseen: 4 };
const STAYS_DONE = ['silver', 'house', 'receipt', 'unseen'];

function pursues(v, aim) {
  if (!aim || v.show < (START[aim.key] || 1) || v.me.out) return false;
  if (aim.key === 'money') return aim.n < 110 || !!aim.owing;
  if (aim.key === 'loudest') return aim.n < 80;
  // No use in tearing the house down once there aren't enough nights left to do it.
  if (aim.key === 'house' && aim.n + tourLength(v) - v.show + 1 < AIMS.matches) return false;
  return !aim.done || !STAYS_DONE.includes(aim.key);
}

function cost(v, thing) {
  if (thing.do === 'ref' && v.canBuyRef) return MT.refCost;
  if (thing.do === 'cards') return v.cards.stake;
  return thing.give?.k === 'cash' ? thing.give.n : 0;
}

function canAfford(v, stuff, funds) {
  return stuff.reduce((total, thing) => total + cost(v, thing), 0) <= funds;
}

const weak = t => t.k === 'errand' || t.do === 'mic' || t.k === 'hang' || ['work', 'vote', 'ride'].includes(t.ask);

function addThing(v, sheet, thing, funds) {
  const things = sheet.things;
  const same = things.findIndex(t => t.do === thing.do && t.k === thing.k && t.who === thing.who);
  if (same >= 0) return;
  // A different answer at the table or a different use of the microphone takes the same slot.
  const swap = ['cards', 'mic'].includes(thing.do) ? things.findIndex(t => t.do === thing.do) : -1;
  const slots = swap >= 0 ? [swap] : things.length < T.things ? [things.length] : [
    things.findLastIndex(weak), things.findLastIndex(t => t.do === 'env'), T.things - 1
  ];
  for (const at of new Set(slots)) {
    if (at < 0 || (things[at]?.do === 'booker' && ['belt', 'finish'].includes(things[at].k))) continue;
    const next = things.slice();
    next[at] = thing;
    if (canAfford(v, next, funds - sheet.bid)) {
      sheet.things = next;
      return;
    }
  }
}

function send(v, sheet, to, ask, val, give, funds) {
  if (!v.envelopeChoices[to]?.some(option => option.ask === ask && !option.blocked)) return;
  // With one rival, keep the booker’s chance to change a title finish.
  const things = sheet.things.filter(t => ask !== 'lie' || v.humans.length === 2 || t.k !== 'finish');
  const same = things.findIndex(t => t.do === 'env' && t.to === to);
  const thing = { do: 'env', to, ask, val, give };
  if (same < 0) {
    const trial = { ...sheet, things };
    addThing(v, trial, thing, funds);
    if (trial.things !== things) sheet.things = trial.things;
  } else {
    things[same] = thing;
    if (canAfford(v, things, funds - sheet.bid)) sheet.things = things;
  }
}

const canMeet = (v, who) => !v.roster[who].out && !opponents(v.myBout, v.seat).includes(who);
const secure = (v, who) => v.friends[who] === v.seat && v.roster[who].likeMe >= 2;
const lead = v => v.humans.filter(id => id !== v.seat)
  .sort((a, b) => v.roster[b].nights - v.roster[a].nights || v.roster[b].over - v.roster[a].over)[0];

function talkTo(v, order, add) {
  const who = order.find(id => v.npcs.includes(id) && canMeet(v, id) && !secure(v, id));
  if (who) add({ do: 'npc', who, k: 'hang' });
}

function ask(v, sheet, order) {
  const who = order.find(id => v.friendOffers[id]?.targets);
  if (!who) {
    delete sheet.pal;
    return;
  }
  const { targets } = v.friendOffers[who];
  const rival = lead(v);
  sheet.pal = { who, on: targets.includes(rival) ? rival : targets[0] || null };
}

export function firstAim(v, sheet, sort, me, enabled) {
  if (!enabled || !hasFriends(v)) return sheet;
  if (v.aimOptions.length) {
    const order = PREFER[sort] || PREFER.straight;
    sheet.aim = order.map(key => v.aimOptions.findIndex(aim => aim.key === key)).find(i => i >= 0) ?? 0;
  }
  const aim = v.aimOptions[sheet.aim] || v.aim;
  if (sheet.doctor === 'out' || sheet.funeral === 'go' || !pursues(v, aim)) return sheet;
  const funds = me.cash - (sheet.doctor === 'pill' ? T.pill.cost : 0) - (sheet.strap ? MT.strapPrice : 0);
  const add = thing => addThing(v, sheet, thing, funds);
  switch (aim.key) {
    case 'loudest':
      talkTo(v, ['presidente'], add);
      add({ do: 'mic', k: 'sell' });
      if (v.studio && !v.studio.forced) sheet.studio = { k: 'attack', on: lead(v) };
      break;
    case 'money':
      for (const thing of sheet.things) if (thing.give?.k === 'cash') thing.give = { k: 'favour', n: 0 };
      sheet.bid = 0;
      if (v.bagOdds !== null) add({ do: 'booker', k: 'bag' });
      if (v.cards && !v.cards.opponent) add({ do: 'cards', k: 'call' });
      break;
    case 'clean':
      if (sheet.stir?.k !== 'truth') sheet.stir = null;
      for (const thing of sheet.things) if (thing.do === 'cards' && thing.k === 'cheat') thing.k = 'straight';
      if (v.card.ref === 'norris') add({ do: 'ref' });
      break;
    case 'silver': {
      const who = v.npcs.find(id => canMeet(v, id));
      const about = lead(v);
      const stories = who && fakeStories(v, v.seat, who, about);
      if (stories?.length) sheet.stir = { who, about, k: stories[v.turn % stories.length].k };
      break;
    }
    case 'friends':
      talkTo(v, ['ox', 'silk', 'presidente', 'dutch', 'vic'], add);
      break;
    case 'receipt': {
      if (!v.myBout?.title || v.myBout.win !== aim.target || v.myBout.kind === 'rope') break;
      const n = [30, 20, 10].find(cash => v.me.cash >= cash);
      send(v, sheet, aim.target, 'lie', null, n ? { k: 'cash', n } : { k: 'favour', n: 0 }, funds);
      if (v.canBuyRef) add({ do: 'ref' });
      break;
    }
    case 'house': {
      const rivals = opponents(v.myBout, v.seat);
      const mate = rivals.find(id => v.humans.includes(id));
      if (mate) send(v, sheet, mate, 'work', 'allout', { k: 'none', n: 0 }, funds);
      else if (rivals.length) add({ do: 'npc', who: rivals[0], k: 'work', val: 'allout' });
      break;
    }
    case 'unseen':
      if (v.cards && !v.cards.opponent && !aim.what.includes('cards')) add({ do: 'cards', k: 'cheat' });
      if (v.canBuyRef && !aim.what.includes('ref')) add({ do: 'ref' });
      break;
  }
  return sheet;
}

function workAllOut(v, sheet) {
  const locked = v.incoming.some(e => sheet.replies[e.id] === 'yes' && envKey(e).k === 'work');
  if (!locked) sheet.plan.work = 'allout';
}

export function secondAim(v, sheet, enabled) {
  if (!enabled || !hasFriends(v) || !pursues(v, v.aim)) return sheet;
  switch (v.aim.key) {
    case 'loudest':
      ask(v, sheet, ['presidente', 'vic', 'dutch']);
      workAllOut(v, sheet);
      break;
    case 'money':
      if (v.me.body >= 50) sheet.bed = 'car';
      for (const e of v.incoming) if (e.ask === 'lend') sheet.replies[e.id] = 'no';
      break;
    case 'clean':
      ask(v, sheet, FAVOURITES);
      break;
    case 'silver':
      for (const e of v.incoming) if (e.options.includes('fake')) sheet.replies[e.id] = 'fake';
      break;
    case 'friends':
      if (v.show >= tourLength(v) - 1) delete sheet.pal;
      break;
    case 'receipt':
      for (const e of v.incoming) if (['stay', 'work'].includes(e.ask)) sheet.replies[e.id] = 'no';
      if (v.myBout?.title && v.myBout.kind !== 'rope' && opponents(v.myBout, v.seat).includes(v.aim.target) &&
          finishOptions(v, sheet.replies).includes('kick')) sheet.plan.finish = 'kick';
      break;
    case 'house':
      if (v.me.body >= 30) workAllOut(v, sheet);
      break;
    case 'unseen':
      if (v.bagCanTake && !v.aim.what.includes('belt')) sheet.bagTake = true;
      if (v.card.ref !== 'norris' && !v.aim.what.includes('trick')) sheet.plan.rough = 'dirty';
      break;
  }
  return sheet;
}
