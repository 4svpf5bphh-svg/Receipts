// How each kind of player in tools/mates-friends.js fills in a sheet. Every one reads only its own view.
import { fillVisit1, fillVisit2 } from '../mates/bots.js';
import { finishOptions, validateSheet } from '../mates/choices.js';
import { fakeStories } from '../mates/facts.js';
import { opponents, tourLength } from '../mates/table.js';

const FAVOURITES = ['vic', 'presidente', 'birdie', 'ox', 'dutch', 'silk'];
const weak = t => t.k === 'errand' || t.do === 'mic' || t.k === 'hang' || ['work', 'vote', 'ride'].includes(t.ask);

const keepIf = (S, seat, sheet, change) => {
  const before = structuredClone(sheet);
  change(sheet);
  try { validateSheet(S, seat, sheet); return true; }
  catch {
    for (const key of Object.keys(sheet)) delete sheet[key];
    Object.assign(sheet, before);
    return false;
  }
};

// One of three: an empty place first, then whatever matters least.
function addThing(S, seat, sheet, thing) {
  const same = sheet.things.findIndex(t => t.do === thing.do && t.k === thing.k && t.who === thing.who);
  if (same >= 0) return true;
  const least = [sheet.things.findLastIndex(weak), sheet.things.findLastIndex(t => t.do === 'env'), 2];
  for (const at of sheet.things.length < 3 ? [sheet.things.length] : least.filter(i => i >= 0)) {
    if (keepIf(S, seat, sheet, s => { s.things[at] = thing; })) return true;
  }
  return false;
}

const canMeet = (v, who) => v.npcs.includes(who) && !v.roster[who].out && !opponents(v.myBout, v.seat).includes(who);
const secure = (v, who) => v.friends[who] === v.seat && v.roster[who].likeMe >= 2;
const talkTo = (S, v, sheet, order) => {
  const who = order.find(id => canMeet(v, id) && !secure(v, id));
  if (who) addThing(S, v.seat, sheet, { do: 'npc', who, k: 'hang' });
};
const ask = (v, order, lead) => {
  const who = order.find(id => v.friendOffers[id]?.targets);
  const targets = who && v.friendOffers[who].targets;
  return who ? { who, on: targets.includes(lead) ? lead : targets[0] || null } : null;
};
const setPal = (sheet, pal) => { if (pal) sheet.pal = pal; else delete sheet.pal; };

const firstVisit = {
  loudest(S, v, sheet) {
    talkTo(S, v, sheet, ['presidente']);
    addThing(S, v.seat, sheet, { do: 'mic', k: 'sell' });
  },
  money(S, v, sheet) {
    for (const thing of sheet.things) if (thing.give?.k === 'cash') thing.give = { k: 'favour', n: 0 };
    sheet.bid = 0;
    if (v.bagOdds !== null) addThing(S, v.seat, sheet, { do: 'booker', k: 'bag' });
    if (v.cards && !v.cards.opponent) addThing(S, v.seat, sheet, { do: 'cards', k: 'call' });
  },
  clean(S, v, sheet) {
    if (sheet.stir && sheet.stir.k !== 'truth') sheet.stir = null;
    if (v.card.ref === 'norris') addThing(S, v.seat, sheet, { do: 'ref' });
  },
  silver(S, v, sheet, { lead, rng }) {
    const who = v.npcs.find(id => canMeet(v, id));
    const stories = who && fakeStories(v, v.seat, who, lead);
    if (stories?.length) keepIf(S, v.seat, sheet, s => { s.stir = { who, about: lead, k: stories[rng % stories.length].k }; });
  },
  friends(S, v, sheet) { talkTo(S, v, sheet, ['ox', 'silk', 'presidente', 'dutch', 'vic']); },
  receipt(S, v, sheet) {
    if (!v.myBout?.title || v.myBout.win !== v.aim.target) return;
    const n = [30, 20, 10].find(cash => v.me.cash >= cash);
    keepIf(S, v.seat, sheet, s => {
      const at = s.things.findIndex(t => t.to === v.aim.target);
      s.things = s.things.filter(t => t.k !== 'finish');
      s.things[at >= 0 ? at : Math.min(2, s.things.length)] = { do: 'env', to: v.aim.target, ask: 'lie', give: n ? { k: 'cash', n } : { k: 'favour', n: 0 } };
    });
    if (v.canBuyRef) addThing(S, v.seat, sheet, { do: 'ref' });
  },
  house(S, v, sheet) {
    const mate = opponents(v.myBout, v.seat).find(id => v.humans.includes(id));
    if (mate) keepIf(S, v.seat, sheet, s => {
      const at = s.things.findIndex(t => t.to === mate);
      s.things[at >= 0 ? at : Math.min(2, s.things.length)] = { do: 'env', to: mate, ask: 'work', val: 'allout', give: { k: 'none', n: 0 } };
    });
    else if (v.myBout) {
      const npc = opponents(v.myBout, v.seat)[0];
      addThing(S, v.seat, sheet, { do: 'npc', who: npc, k: 'work', val: 'allout' });
    }
  },
  unseen(S, v, sheet) {
    if (v.cards && !v.cards.opponent) addThing(S, v.seat, sheet, { do: 'cards', k: 'cheat' });
    if (v.canBuyRef) addThing(S, v.seat, sheet, { do: 'ref' });
  }
};

const secondVisit = {
  loudest(S, v, sheet, { lead }) {
    setPal(sheet, ask(v, ['presidente', 'vic', 'dutch'], lead));
    if (sheet.plan) keepIf(S, v.seat, sheet, s => { s.plan.work = 'allout'; });
  },
  money(S, v, sheet) {
    if (v.me.body >= 50) sheet.bed = 'car';
    for (const e of v.incoming) if (e.ask === 'lend') keepIf(S, v.seat, sheet, s => { s.replies[e.id] = 'no'; });
  },
  clean(S, v, sheet, { lead }) { setPal(sheet, ask(v, FAVOURITES, lead)); },
  silver(S, v, sheet) {
    for (const e of v.incoming) if (e.options.includes('fake')) keepIf(S, v.seat, sheet, s => { s.replies[e.id] = 'fake'; });
  },
  friends(S, v, sheet) { if (v.show >= tourLength(v) - 1) delete sheet.pal; },
  receipt(S, v, sheet) {
    for (const e of v.incoming) if (['stay', 'work'].includes(e.ask)) keepIf(S, v.seat, sheet, s => { s.replies[e.id] = 'no'; });
    if (v.myBout?.title && opponents(v.myBout, v.seat).includes(v.aim.target) && finishOptions(v, sheet.replies).includes('kick')) {
      keepIf(S, v.seat, sheet, s => { s.plan.finish = 'kick'; });
    }
  },
  house(S, v, sheet) { if (sheet.plan && v.me.body >= 30) keepIf(S, v.seat, sheet, s => { s.plan.work = 'allout'; }); },
  unseen(S, v, sheet) {
    if (v.bagCanTake) sheet.bagTake = true;
    if (sheet.plan && v.card.ref !== 'norris') keepIf(S, v.seat, sheet, s => { s.plan.rough = 'dirty'; });
  }
};

export function choose(S, v, strategy, target, trying, baseBots) {
  const one = S.visit === 1, own = v.seat === target;
  const fill = one ? baseBots?.fillVisit1 ?? fillVisit1 : baseBots?.fillVisit2 ?? fillVisit2;
  const aim = own && strategy.startsWith('aim:') ? strategy.slice(4) : '';
  if (own && (!aim || !trying)) v = { ...v, aim: null };
  const style = own && strategy === 'idle' ? 'idle' : aim === 'clean' && trying && !one ? 'honest' : 'mate';
  const sheet = fill(v, style, { sort: S.people[v.seat].sort, pursue: !own });
  if (!own || ['ordinary', 'idle', 'plain', 'mates'].includes(strategy)) return sheet;
  const lead = v.humans.filter(id => id !== target).slice()
    .sort((a, b) => v.roster[b].nights - v.roster[a].nights || v.roster[b].over - v.roster[a].over)[0];
  if (one && aim && v.aimOptions?.length) sheet.aim = v.aimOptions.findIndex(option => option.key === aim);
  const home = v.me.out || sheet.doctor === 'out' || sheet.funeral === 'go';
  if (aim) {
    // Once it can't be taken off them, or there's plenty in hand, they go back to the belt.
    const safe = ['receipt', 'house', 'unseen'].includes(aim) && v.aim?.done || aim === 'money' && v.me.cash >= 110 && !v.aim?.owing
      || aim === 'loudest' && v.me.over >= 80;
    if (trying && !home && !safe && (sheet.things || !one)) (one ? firstVisit : secondVisit)[aim](S, v, sheet, { lead, rng: v.turn });
    if (trying && one && v.studio && !v.studio.forced && aim === 'loudest') sheet.studio = { k: 'attack', on: lead };
    return sheet;
  }
  const fixed = strategy.split(':')[1];
  const order = fixed ? [fixed] : FAVOURITES;
  if (!one) {
    if (strategy === 'take' && v.bagCanTake) sheet.bagTake = true;
    if (strategy === 'friend-no-ask') delete sheet.pal;
    else if (strategy.startsWith('friend')) setPal(sheet, ask(v, order, lead));
    return sheet;
  }
  if (v.studio && !v.studio.forced) {
    if (strategy === 'attack') sheet.studio = { k: 'attack', on: lead };
    if (strategy === 'bed') sheet.studio = { k: 'bed', on: null };
  }
  if (!sheet.things || home) return sheet;
  if (strategy.startsWith('friend')) talkTo(S, v, sheet, order);
  if (['cheat', 'call'].includes(strategy) && v.cards && !v.cards.opponent) {
    sheet.things = sheet.things.filter(t => t.do !== 'cards');
    addThing(S, target, sheet, { do: 'cards', k: strategy });
  }
  if (strategy === 'hold' && v.bagOdds !== null) addThing(S, target, sheet, { do: 'booker', k: 'bag' });
  return sheet;
}
