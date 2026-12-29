// Players for testing with. Each one plays the winter, or as many shows as you ask for, the way that a certain sort of person would.
import { carChoices } from '../rules/car.js';
import { interested, price } from '../rules/dirt.js';
import { boutOf } from '../rules/booker.js';
import { holds } from '../rules/quit.js';
import { fightOdds } from '../rules/endings.js';
import { options } from '../rules/scrap.js';
import { act, newGame, offers } from '../rules/flow.js';
import { hurting } from '../rules/backstage.js';
import { replies } from '../rules/approach.js';
import { road } from '../rules/later.js';
import { pleas } from '../rules/court.js';
import { billOffers, dueNow } from '../rules/debts.js';
import { SCENES } from '../rules/scenes.js';
import { answers, endings, kit, preview } from '../rules/match.js';
import { npcs, T, WORK } from '../rules/table.js';
import { deal, got } from '../rules/agendas.js';
import { SLOTS } from '../rules/moves.js';
import { GOODS, LOTS, stock } from '../rules/shop.js';
import { most } from '../rules/lots.js';
import { twoAgendas, me, promised } from '../rules/state.js';
import { place } from '../rules/booker.js';
import { ear } from '../rules/stir.js';
import { TEMPER } from '../seats/temper.js';
import { floorPop, floors } from '../rules/jacks.js';
import { corners, trust } from '../rules/tag.js';
import { choices, routes } from '../rules/falls.js';
import { pulls } from '../rules/rope.js';
import { royalChoices } from '../rules/royal.js';
import { REST, restOff } from '../rules/tours.js';
import { wildChoices } from '../rules/wild.js';
import { room } from '../rules/table.js';
import { layFor, tryLay } from './work-play.js';
import { beltOffice } from '../rules/bag.js';
import { acts } from './bot-offers.js';
import { cardBest, cardChoices, cardOffer } from '../rules/cards.js';

const rnd = (r, l) => l[Math.floor(r() * l.length)];
const O = { yes: 3, maybe: 1.4, doubt: 0.4, no: 0 };
// goes for the belt, and uses what's put in front of it
function climber(S, r) {
  const p = me(S), n = place(S, 'you');
  return acts(S).map((a) => {
    let w = r() * 0.8;
    const od = a.o?.odds ? O[a.o.odds] : 2;
    if (a.k === 'help') w += 8 + od;
    if (a.k === 'learn') w += od * 1.2;
    if (a.k === 'word') w += od;
    if (a.k === 'hang') w += 1.6;
    if (a.k === 'truth') w += od * 1.2;
    if (a.k === 'tale') w -= 9;
    if (a.k === 'challenge' && n <= 6) w += 4;
    if (a.k === 'belt' && n <= 3) w += 2.5;
    if (a.k === 'call') w += 3;
    if (a.k === 'sell') w += 2;
    if (a.k === 'repay') w += 4;
    if (a.k === 'errand') w += 1.8;
    if (a.k === 'finish') w += od * (a.o.hot ? 2.4 : 0.6);
    if (a.k === 'lie') w += od * 2;
    if (a.k === 'watch') w += S.card.bouts.at(-1).lose === 'you' ? 9 : -9;
    if (a.k === 'photo') w += S.card.bouts.at(-1).lose === 'you' && a.who === S.card.bouts.at(-1).win ? 9 : a.who === S.champ && n > 1 && n < 6 ? 3 : -9;
    if (a.k === 'stay') w += S.card.bouts.at(-1).a === 'you' || S.card.bouts.at(-1).b === 'you' ? 4 : 0.6;
    if (a.do === 'ref' && S.card.ref === 'teddy') w += S.card.bouts.at(-1).b === 'you' || S.champ === 'you' ? 3 : 0;
    return [a, w, p];
  }).filter(([, w]) => w > -5).sort((a, b) => b[1] - a[1])[0]?.[0];
}
// Spends one thing a night on turning them against each other: listens first, and only lies to somebody who'll believe it.
function schemer(S, r) {
  if (S.did?.told || S.show % 6 === 0) return climber(S, r);
  const all = acts(S), good = all.filter((a) => a.k === 'truth' && O[a.o.odds] > 1)[0];
  if (good) return good;
  if (S.time > 2) return all.filter((a) => a.k === 'hang').sort((a, b) => S.like[b.who].you - S.like[a.who].you)[Math.floor(r() * 3)];
  return all.filter((a) => a.k === 'tale' && a.o.odds === 'yes' && TEMPER[a.who].way !== 'ask' && !['tells', 'asks'].includes(ear(S, 'you', a.who, a.o.y)?.how))[0] || climber(S, r);
}
export const KINDS = {
  random: { pick: (S, r) => (r() < 0.15 ? null : rnd(r, acts(S))) },
  climber: { pick: climber },
  holdout: { pick: climber, holdout: true },
  sharp: { pick: climber, sharp: true },
  telly: { pick: climber, telly: true },
  afternoons: { pick: climber, afternoons: true },
  gambler: { pick: climber, gambler: true },
  keeper: { pick: climber, keeps: true },
  breaker: { pick: climber, breaks: true },
  layer: { pick: climber, lays: true },
  favours: { pick: (S, r) => acts(S).find(a => a.o?.lead === 'owed') || climber(S, r) },
  schemer: { pick: schemer },
  casual: { pick: (S, r) => acts(S).map((a) => [a, r() * 2 + (a.o?.hot ? 1.5 : 0) + (a.o?.odds ? O[a.o.odds] * 0.4 : 0.4)]).sort((a, b) => b[1] - a[1])[0]?.[0] },
  company: { pick: climber, honest: 1 },
  shooter: { pick: climber, shoots: 1 },
  wild: { pick: climber, wild: 1 },
  clean: { pick: climber, clean: 1 },
  idle: { pick: () => null, honest: 1 }
};
export function play(seed, kind, more = {}) {
  let q = seed * 7919 + 13;
  const r = () => ((q = (q * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const kindly = KINDS[kind], random = kind === 'random';
  let K = kindly;
  const burden = more.burden || ['family', 'parents', 'ex', 'pills', 'drink', 'business'][seed % 6];
  const S = more.resume || newGame({ seed, burden, side: seed % 2 ? 'face' : 'heel', agenda: more.aim ? deal({ rng: seed ^ 0x5bd1e995, show: 1 }, 'you', more.aim) : twoAgendas(seed)[0] });
  const trail = [];
  let asked = 0, nights = 0;
  for (let i = 0; S.stage !== 'end' || S.show < (more.shows || 6); i++) {
    if (i > 1700) throw new Error('Stuck at ' + S.stage);
    more.each?.(S);
    const a = answer(S);
    trail.push(a);
    act(S, a);
    if (more.reload && i % 3 === 0) Object.assign(S, JSON.parse(JSON.stringify(S)));
  }
  S.trail = trail;
  return S;
  function answer(S) {
    const p = me(S), a = p.agenda, after = S.match && a.who === S.match.x;
    // more.aim: this is the aim, both times, and this is what somebody would do about it.
    K = !more.aim || got(S, 'you') && !['company', 'money', 'stop'].includes(a.k) ? kindly
      : { ...kindly, honest: a.k === 'company' || kindly.honest, shoots: a.k === 'steal' || a.k === 'receipt' && after || a.k === 'stop' && after || kindly.shoots };
    const saving = more.aim === 'money';
    if (S.stage === 'aim' && S.aims && more.aim) {
      S.aims[0] = deal(S, 'you', more.aim);
      return { do: 'keep', i: 0 };
    }
    if (more.aim === 'maker' && after && S.stage === 'match' && S.match.title && S.champ !== a.who) {
      const k = ['give', 'stay'].find((q) => S.match.phase === (q === 'give' ? 'cover' : 'under') && endings(S).some((o) => o.k === q));
      if (k) return { do: 'last', k };
    }
    if (S.stage === 'request') {
      const q=S.request;
      const k=q.to==='missed' ? 'visit' : ({pills:!boutOf(S,'you')?.title && !boutOf(S,'you')?.contract ? 'rewrite' : q.beat==='you' ? 'no':'change',ex:p.items.card?'card':'late',family:'late',business:'show',drink:'shift',parents:'drive'})[q.k];
      return {do:'answer',k:more.refuse || kind==='idle' ? 'no' : k};
    }
    if (S.stage === 'car') {
      const k = S.car === 'clue' ? 'ask' : S.car === 'agree' ? 'mine' : S.car === 'offer' ? more.partner && more.partner !== 'never' ? 'yes' : 'no'
        : S.car === 'police' ? S.stopped.owner === 'you' ? 'watch' : 'quiet'
        : S.car === 'box' && more.partner === 'turn' ? carChoices(S)[1] || 'onward' : 'onward';
      return { do: 'drive', k };
    }
    if (S.stage === 'receipt') return { do: 'answer', k: S.returning.where === 'chip' ? 'owed' : S.returning.by === 'you' ? 'stiff' : 'take' };
    if (S.stage === 'offer' && S.year.offer === 'you') return { do: 'sign' };
    if (S.said) return { do: 'ok' };
    if (S.stage === 'end') return { do: 'on' };
    if (S.stage === 'home') {
      const l = Object.keys(REST).filter((k) => !restOff(S, 'you', k));
      return { do: 'rest', k: random || kind === 'idle' ? rnd(r, l) : p.cash < 30 || saving ? 'docks' : p.burn > 40 && l.includes('home') ? 'home' : rnd(r, l) };
    }
    if (S.stage === 'aim') return !S.aims ? { do: 'ok' } : { do: 'keep', i: random ? Math.floor(r() * 2) : 0 };
    if (S.stage === 'doctor') return p.cash >= T.pill.cost && r() < 0.5 ? { do: 'pill' } : r() < 0.7 ? { do: 'strap' } : { do: 'out' };
    if (S.stage === 'missed') return { do: 'pass', k: random ? rnd(r, ['who', 'ring', 'rest']) : 'rest' };
    if (S.stage === 'funeral') return { do: random ? rnd(r, ['go', 'stay']) : S.champ === 'you' ? 'stay' : 'go' };
    if (S.stage === 'shirt') return { do: 'count', k: random ? rnd(r, ['straight', 'fast', 'slow']) : 'straight' };
    if (S.stage === 'plus') {
      const q = S.plus.page;
      if (q.kind === 'afternoon') return { do: 'plus', k: K.afternoons ? p.body >= 65 ? 'proper' : 'through' : kind === 'casual' && p.cash < 30 ? 'through' : 'no' };
      if (q.kind === 'studio') return { do: 'plus', k: q.step === 'mic' ? K.telly ? 'speak' : 'sell' : !K.telly && p.burn > 50 ? 'bed' : q.winning ? K.telly ? 'look' : 'sheet' : 'lose' };
      if (q.kind === 'cards' && !q.answer) return { do: 'plus', k: q.step === 'table' ? 'sit' : K.sharp ? cardBest(S, 'you', q) : rnd(r, cardChoices(S, 'you', q)) };
      return q.answer ? { do: 'ok' } : { do: 'plus', k: q.kind === 'beltHold' ? 'hold' : 'booker' };
    }
    if (S.stage === 'town') return { do: 'in' };
    if (S.stage === 'approach') return { do: 'reply', v: random ? rnd(r, replies(S, S.asks)) : more.partner && S.asks.k.startsWith('turn') ? more.partner==='turn'?'yes':'no' : S.asks.k === 'letme' || S.asks.k === 'lastnight' || S.asks.k === 'nephew' ? (S.asks.k === 'nephew' ? 'yes' : 'no') : replies(S, S.asks)[0] };
    if (S.stage === 'back') {
      if ((K.sharp || K.gambler) && cardOffer(S, 'you')) return { do: 'cards' };
      if (K.holdout && S.time > 0 && beltOffice(S, 'you').some(o => o.k === 'beltHold')) return { do: 'booker', k: 'beltHold' };
      const lay = WORK.on && K.lays && !S.did.pinme && S.time > 0 && layFor(S);
      if (lay && offers(S, lay).business.some(o => o.k === 'pinme')) return { do: 'talk', who: lay, k: 'pinme' };
      if (!random && kind !== 'idle' && !saving) {
        const extra = (more.buys || []).filter((it) => p.cash >= GOODS[it].price + 15 && !p.items[it] && !p[it]);
        for (const it of [...extra, ...['tape', 'robe', 'boots'].filter((k) => p.cash > GOODS[k].price + 45 && !p.items[k])]) if (stock(S).includes(it)) return { do: 'buy', item: it };
      } else if (random && r() < 0.15) {
        const it = rnd(r, stock(S));
        if (p.cash >= GOODS[it].price && !p.items[it] && !p[it]) return { do: 'buy', item: it };
      }
      // An envelope for Mrs Lamb, once a night. Everybody but the one who does nothing.
      if (S.lot && interested(S, 'you', S.lot.who) && kind !== 'idle' && !more.skint && !saving && !(more.not || []).includes(S.lot.k) && asked !== S.show) {
        asked = S.show;
        const due = S.bills.filter((b) => b.due <= S.show + 1).reduce((n, b) => n + b.n, 0), max = random ? most(S, 'you') : most(S, 'you') - due / 2 - 10;
        const n = Math.min(Math.round(random ? S.lot.min + r() * 40 : LOTS[S.lot.k].worth * price(S) * (more.keen || 1) * (0.85 + r() * 0.6)), Math.floor(max));
        if (n >= S.lot.min && (!random || r() < 0.6)) return { do: 'bid', n };
      }
      if (p.items.coach && !S.coach && (random ? r() < 0.2 : S.card.bouts.at(-1).a === 'you' || S.card.bouts.at(-1).b === 'you' || S.card.scout)) return { do: 'coach' };
      if (p.dog && random && r() < 0.1) return { do: 'dog' };
      if (hurting(p) && !p.pilled && p.cash >= T.pill.cost && r() < (random ? 0.2 : 0.05)) return { do: 'pill' };
      const a = (S.time > 0 || !S.did?.told) && K.pick(S, r);
      return a ? { do: a.do, who: a.who, k: a.k } : { do: 'bell' };
    }
    if (S.stage === 'match') {
      const m = S.match;
      if (m.phase === 'over') return { do: 'ok' };
      if (m.phase === 'plan') {
        const bad = m.work.theirs === 'knee' && (p.side === 'face' || S.card.ref === 'norris');
        return { do: 'round', k: kind === 'idle' ? 'call' : random ? rnd(r, ['theirs', 'yours', 'call']) : bad ? (['yes', 'maybe'].includes(m.work.odds) ? 'yours' : 'call') : m.work.odds === 'yes' && r() < 0.3 ? 'yours' : 'theirs' };
      }
      if (m.phase === 'due') return { do: 'round', k: K.breaks ? 'break' : K.keeps ? 'keep' : random ? rnd(r, ['keep', 'break']) : (K.shoots && m.title && m.booked === 'lose') ? 'break' : 'keep' };
      // Nights that aren't like the others. more.kinds says how to go about them.
      const how = more.kinds || {};
      if (holds(S).length) {
        const k = m.phase === 'ask' ? m.booked === 'win' ? 'ask' : !K.honest && m.title && fightOdds(S) > 0.4 ? 'force' : p.body > 65 ? 'silent' : 'say'
          : m.phase === 'refused' ? K.honest ? 'stop' : 'hurt' : p.body > 70 ? 'endure' : 'turn';
        return { do: 'round', k: random ? rnd(r, holds(S)) : k };
      }
      const opts = options(S);
      if (K.lays && tryLay(S, opts)) return { do: 'round', k: 'lay' };
      if (opts.length) {
        const k = m.phase === 'yard' ? (how.barn === 'in' || (!how.barn && (p.body < 55 || m.spent.length)) ? 'in' : opts[1].k)
          : m.phase === 'rush' ? how.rush || 'save' : m.booked === 'win' || K.honest || opts[1].p < 0.4 ? 'booked' : opts[1].k;
        return { do: 'round', k: random ? rnd(r, opts).k : k };
      }
      if (m.phase === 'market') {
        const l = routes(S, 'you');
        return { do: 'round', k: (random ? rnd(r, l) : l.sort((a, b) => b.pop + b.body + b.hit - a.pop - a.body - a.hit)[0]).k };
      }
      if (['firstFall', 'secondFall'].includes(m.phase)) {
        const l = choices(S, 'you');
        return { do: 'round', k: random ? rnd(r, l) : m.phase === 'firstFall' ? (p.body < 60 ? 'save' : 'press') : l[0] };
      }
      if (m.phase === 'pick') return { do: 'round', k: random ? rnd(r, m.four) : m.four.slice().sort((a, b) => trust(S, b, 'you') - trust(S, a, 'you'))[how.foe ? 1 : 0] };
      if (m.phase === 'floor') return { do: 'round', k: (random ? rnd(r, floors(S, 'you')) : floors(S, 'you').sort((a, b) => (how.loud ? floorPop(b) - floorPop(a) : a.foes.length * 2 + a.owed.length - a.pals.length - b.foes.length * 2 - b.owed.length + b.pals.length))[0]).k };
      if (m.phase === 'corner') return { do: 'round', k: random ? rnd(r, corners(S, 'you')).k : how.corner || (trust(S, m.mate, 'you') > 0.55 ? 'tag' : 'fight') };
      if (m.phase === 'rope') return { do: 'round', k: random ? rnd(r, pulls(S, 'you')).k : how.rope || (m.booked === 'lose' ? 'follow' : 'haul') };
      if (m.kind === 'jacks' && m.phase === 'two' && (random ? r() < 0.3 : how.out)) return { do: 'round', k: 'out' };
      if (m.phase === 'answer') {
        const l = answers(S);
        return { do: 'round', k: random ? Math.floor(r() * l.length) : l.map((o, i) => [i, o.pop * (o.p ? 0.35 + 0.65 * o.p : 1) * (1 - o.risk * 1.8) + (o.body || 0) + (o.like || 0) * 2 + (o.office || 0) * 2]).sort((a, b) => b[1] - a[1])[0][0] };
      }
      if (m.phase === 'one' || m.phase === 'two') {
        const chain = S.card.collar && m.title;
        if (random) return { do: 'round', k: rnd(r, [chain ? 'chain' : 'work', 'spot', 'trick']) };
        if (chain && (more.chain ?? (m.booked === 'lose' && K.shoots))) return { do: 'round', k: 'chain' };
        const moves = kit(S);
        return { do: 'round', k: ['work', 'spot', 'trick'].map((k) => [k, preview(S, moves[k]).pop * (1 - preview(S, moves[k]).risk * 1.8)]).sort((a, b) => b[1] - a[1])[0][0] };
      }
      const e = endings(S);
      if (random) return { do: 'last', k: rnd(r, e).k };
      const call = S.request;
      if (call?.due === S.show && call.answer === 'change') {
        const k = call.beat === 'you' ? (m.phase === 'cover' ? 'give' : 'stay') : 'kick';
        if (e.some(o => o.k === k)) return {do:'last', k};
      }
      if (m.phase === 'cover') return { do: 'last', k: promised(S, 'you', m.x, 'lie') && e.some((o) => o.k === 'give') ? 'give' : 'cover' };
      if (m.phase === 'gift') return { do: 'last', k: 'take' };
      const kick = e.find((o) => o.k === 'kick');
      const climb = e.find((o) => o.k === 'climb');
      if (!K.honest && !more.grounded && climb && climb.p > Math.max(0.4, kick.p - 0.1)) return { do: 'last', k: 'climb' };
      const hand = e.find((o) => o.k === 'hand');
      if (hand && how.end) return { do: 'last', k: how.end };
      const chair = e.find(o => o.k === 'dq');
      if (more.chair && chair && (chair.p || 1) >= 0.8 && !S.card.guest) return { do: 'last', k: 'dq' };
      if (!K.honest && hand && S.champ === 'you' && hand.p > (kick?.p || 0)) return { do: 'last', k: 'hand' };
      if (!kick) return { do: 'last', k: 'coins' };
      if (!K.honest && (m.title || m.qualifier) && (m.hands?.length || kick.p > (K.shoots ? 0.3 : 0.4))) return { do: 'last', k: e.some((o) => o.k === 'coins') ? 'coins' : 'kick' };
      if (K.shoots && kick.p > 0.55) return { do: 'last', k: 'kick' };
      return { do: 'last', k: 'stay' };
    }
    if (S.stage === 'royal') {
      if (S.royal.done) return { do: 'ok' };
      const l = royalChoices(S, 'you'), has = (k) => l.some((o) => o.k === k), p = (k) => l.find((o) => o.k === k)?.p || 0;
      if (random) return { do: 'do', k: rnd(r, l).k };
      if (more.royal) return { do: 'do', k: more.royal.find(has) || l[0].k };
      return { do: 'do', k: ['win', 'ally', 'both'].find(has) || (!K.honest && p('hold') > 0.35 ? 'hold' : l.at(-1).k === 'hold' ? 'go' : p('hunt') > 0.55 ? 'hunt' : has('hide') ? 'hide' : l.at(-1).k) };
    }
    if (S.stage === 'court') return S.court.step === 'done' ? { do: 'ok' } : { do: 'plead', k: random ? rnd(r, pleas(S)) : pleas(S).includes('card') && S.court.weight > 1 ? 'card' : pleas(S)[S.court.who === 'you' ? 0 : 1] };
    if (S.stage === 'bill') {
      const o = billOffers(S, dueNow(S), 'you').filter((x) => !x.off);
      return { do: 'pay', k: more.wont ? o.at(-1).k : random ? rnd(r, o).k : o[0].k };
    }
    if (S.stage === 'wild') {
      const w = S.night.wild;
      if (w.step === 'done') return { do: 'ok' };
      const opts = wildChoices(S, 'you').filter(o => !o.off);
      if (opts.length === 1) return { do: 'wild', k: opts[0].k };
      if (random || kind === 'casual') return { do: 'wild', k: rnd(r, opts).k };
      if (K.clean || kind === 'idle') {
        if (w.k === 'connie1' && opts.some(o => o.k === 'in')) return { do: 'wild', k: 'in' };
        return { do: 'wild', k: (opts.find(o => o.safe) || opts.at(-1)).k };
      }
      if (K.wild) {
        // Join in, but use another way out when the risk buys nothing.
        const prefer = {
          hotelBill: opts.find(o => o.k === 'pay' && o.climber) ? 'pay' : 'tell',
          connie1: 'in', gunBonnet: 'say', carCrowd: 'pay'
        }[w.k];
        const choice = opts.find(o => o.k === prefer) || opts.find(o => o.wild) || opts[0];
        return { do: 'wild', k: choice.k };
      }
      return { do: 'wild', k: (opts.find(o => o.climber) || opts.find(o => o.safe) || opts.at(-1)).k };
    }
    if (S.stage === 'night') {
      const n = S.night;
      if (n.step === 'where') {
        if (K.wild) return { do: 'sleep', k: ++nights % 2 && p.cash >= room(S, 'bar') ? 'bar' : p.cash < room(S, 'motel') || p.dog || p.items.blanket ? 'car' : 'motel' };
        if (K.clean) return { do: 'sleep', k: p.cash < 25 || saving && p.body > 45 && p.burn < 60 || p.dog || p.items.blanket ? 'car' : 'motel' };
        return { do: 'sleep', k: random ? rnd(r, ['bar', 'motel', 'car'].filter((k) => p.cash >= room(S, k) && !(p.dog && k === 'motel'))) : p.cash < 25 || saving && p.body > 45 && p.burn < 60 || p.dog || p.items.blanket ? (p.dog && p.burn > 60 && p.cash > 20 ? 'bar' : 'car') : p.burn > 60 && p.body > 55 ? 'bar' : 'motel' };
      }
      if (n.step === 'ride') return { do: 'ride', who: more.partner === 'neglect' && S.trips?.at(-1)?.x === n.rides[0] ? n.rides[1] || 'alone' : random ? rnd(r, [...n.rides, 'alone']) : n.rides[0] || 'alone' };
      if (n.step === 'scene') return { do: 'scene', i: rnd(r, SCENES[n.scene].choices.map((_, i) => i).filter((i) => !road(S, SCENES[n.scene].choices[i]))) };
      return { do: 'ok' };
    }
    return { do: 'ok' };
  }
}
