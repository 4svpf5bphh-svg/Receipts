import { MT, T } from '../../mates/table.js';
import { claimOf, fakeStories } from '../../mates/facts.js';
import { FUNERAL, funeralSays } from '../../story/debts.js';
import { askSub, bookerNote, doctorNote, GIVE_NOTE, MIC_NOTE, REF_NOTE, tinInfo, WORK_NOTE } from '../../story/mates/info.js';
import { lockerPlace } from '../../story/mates/title.js';
import { instantWords } from '../../story/mates/voices.js';
import { ASK, NPC, LOT, name, askText, cap, claim, VISIT, WORK } from '../../story/mates/words.js';
import { item } from '../ui.js';
import { backButton, control, goButton, p, page, portrait, text } from './ui.js';

const GROUPS = { hang: 'Hang Out', business: 'Talk Business', money: 'Money & Favours' };
const ASK_MENU = { work: WORK, vote: { guilty: 'Guilty', not: 'Not guilty' }, lend: { 10: '$10', 20: '$20', 30: '$30' } };
const BID_STEPS = [-5, -1, 1, 5];
const factsFor = (v, who) => v.facts.find(f => f.about === who && claimOf(f));

function fees(v, d) {
  const owed = id => v.money.find(m => m.from === v.seat && m.to === id)?.n || 0;
  return (d.doctor === 'pill' ? T.pill.cost : 0) + (d.strap ? MT.strapPrice : 0) + (d.bid || 0) +
    d.things.reduce((n, a) => n + (a.give?.k === 'cash' ? a.give.n : 0) + (a.ask === 'repay' || a.k === 'repay' ? owed(a.to || a.who) : 0) +
      (a.do === 'ref' ? MT.refCost : 0), 0);
}

export function firstVisit({ v, draft: d, screen: s, move, write, seal, answer, leave }) {
  const { me } = v;
  const pressed = (kind, key) => d.things.some(a => a.do === kind && (!key || key === a.k));
  const left = T.things - d.things.length;
  const money = me.cash - fees(v, d);
  const offerFunds = money - (s.ask === 'repay' ? v.money.find(m => m.from === v.seat && m.to === s.who)?.n || 0 : 0);
  const sleeping = me.out || d.doctor === 'out' || d.funeral === 'go';
  const back = () => move('first');
  const action = (a, immediate) => {
    const response = immediate ? answer(a) : null;
    write({ ...d, things: [...d.things, a] }, response ? 'answer' : 'first', response ? { action: a, response } : {});
  };
  const offers = id => v.envelopeChoices[id].filter(o => o.g === s.group);
  const open = (stage, attrs = {}) => move(stage, { group: s.group, who: s.who, ...attrs });
  const opp = v.myBout && (v.myBout.a === v.seat ? v.myBout.b : v.myBout.a);
  const button = (key, label, sub, value, off) => control(key, label, sub, value, off);
  const listOf = (ids, key, describe = () => '') => {
    const offset = s.offset || 0;
    return ids.slice(offset, offset + 3).map(id => button(key, name(v, id), describe(id), id)).join('') +
      (ids.length > 3 ? button('more', 'More names', '', (offset + 3) % ids.length) : '');
  };
  const more = value => move(s.page, { ...s, offset: Number(value) });
  const whoButtons = (ids, key, describe) => listOf(ids, key, describe);
  const npcOptions = id => {
    const exists = k => d.things.some(a => a.do === 'npc' && a.who === id && a.k === k);
    const isLead = me.nights > 0 && v.humans.every(h => v.roster[h].nights <= me.nights);
    const lies = id === opp && v.myBout.win === id && !(v.show >= 4 && v.myBout.title && isLead);
    const owed = v.money.some(m => m.from === v.seat && m.to === id && m.n <= money);
    const keys = s.group === 'hang' ? ['hang', ...(id === opp ? ['work'] : [])]
      : s.group === 'business' ? [
        ...(id === opp && v.myBout.lose === id ? ['stay'] : []), ...(lies ? ['lie'] : []),
        ...(id === v.champ && v.show < 6 ? ['shot'] : []), 'learn'
      ] : ['borrow', ...(owed ? ['repay'] : [])];
    return keys.filter(key => !exists(key));
  };

  if (s.page === 'first') {
    if (me.terms.funeral && !d.funeral) {
      return page('funeral', FUNERAL.h, p(FUNERAL.t) + ['go', 'stay'].map(x => button('funeral', ...FUNERAL[x], x)).join(''), {
        funeral: funeral => write({ ...d, funeral }, 'funeral-answer')
      }, 'phonebox');
    }
    if (me.needsDoctor && !d.doctor && !sleeping) {
      return page('doctor', 'The doctor has a word',
        button('doctor', 'Take something for it', doctorNote(v, 'pill'), 'pill', money < T.pill.cost) +
        button('doctor', 'Sit out tonight', doctorNote(v, 'out'), 'out'),
        { doctor: doctor => write({ ...d, doctor }) }, 'hospital');
    }
    const strap = Object.values(me.hurt).some(Boolean)
      ? button('strap', d.strap ? 'Strapping bought' : 'Strapping', `$${MT.strapPrice} · Work hurt tonight. Body −${MT.strapWear} in the morning.`, '', d.strap || money < MT.strapPrice) : '';
    const tinDesc = v.tin ? (d.bid ? `Bid · $${d.bid}` : tinInfo(v)?.title || LOT[v.tin.item]) : '';
    const add = sleeping ? '' : Object.entries(GROUPS).map(([key, label]) => button('group', label, '', key, !left)).join('') +
      button('stir', 'Stir It Up', 'Free, once a night. Pass on a truth or a rumour.', '', !!d.stir) +
      '<hr>' +
      button('booker', 'The booker', 'A shot, a finish, or an errand.', '', !left) +
      button('mic', 'The microphone', 'Call out the champion or sell tonight’s match.', '', !left || pressed('mic')) +
      (v.canBuyRef ? button('ref', 'The referee', REF_NOTE, '', !left || money < MT.refCost || pressed('ref')) : '') +
      (v.tin ? button('tin', 'Mrs Lamb’s tin', tinDesc) : '') + strap;
    const room = lockerPlace(v);
    return page('first', 'Before the doors', p(VISIT[0][v.show - 1]) +
      `<div class="dim">${left} of 3 things left · $${money}</div>` + add +
      goButton('That’s me', 'seal') + backButton('Multiplayer', 'leave'), {
      group: group => move('people', { group }), booker: () => move('booker'), mic: () => move('mic'), ref: () => move('ref'),
      stir: () => move('stir-target'), tin: () => move('tin'), strap: () => write({ ...d, strap: true }),
      seal: () => seal(d), leave
    }, room);
  }
  const room = lockerPlace(v);
  if (s.page === 'funeral-answer') {
    return page(s.page, 'The call', funeralSays(d.funeral).map(p).join('') + goButton(), { next: back }, d.funeral === 'go' ? 'funeral' : 'phonebox');
  }
  if (s.page === 'people') {
    const mates = v.humans.filter(id => id !== v.seat && !d.things.some(a => a.to === id) && offers(id).length);
    const npcs = v.npcs.filter(id => npcOptions(id).length);
    const ids = [...mates, ...npcs];
    return page(s.page, GROUPS[s.group], whoButtons(ids, 'who') + backButton(), {
      who: who => open(v.roster[who].human ? 'ask' : 'npc', { who, offset: 0 }), more, back
    }, 'corridor');
  }
  if (s.page === 'npc') {
    const npcSub = k => ({
      hang: 'They’ll like you more and may tell you something.',
      work: 'Agree how to work tonight’s match.',
      stay: 'They’re booked to lose to you tonight.',
      lie: 'They’re booked to beat you tonight.',
      shot: 'Next show, if they still have the belt.',
      learn: 'If they agree, Over +3.',
      borrow: 'Borrow $20. You’ll owe it back.',
      repay: 'Pay back what you owe them.'
    }[k] || '');
    return page(s.page, name(v, s.who), portrait(v, s.who, '', false) + npcOptions(s.who).map(k => button('act', NPC[k], npcSub(k), k)).join('') + backButton(), {
      act: k => k === 'work' ? open('npc-work') : action({ do: 'npc', who: s.who, k }, true),
      back: () => open('people', { offset: 0 })
    }, room);
  }
  if (s.page === 'npc-work') {
    return page(s.page, 'How will you work it?', Object.entries(WORK).map(([val, label]) => button('work', label, WORK_NOTE[val], val)).join('') + backButton(), {
      work: val => action({ do: 'npc', who: s.who, k: 'work', val }, true), back: () => open('npc')
    }, room);
  }
  if (s.page === 'answer') {
    const { action: a, response: r } = s;
    const line = instantWords(v, d.things.length - 1, a, r);
    return page(s.page, 'The answer', (a.who ? portrait(v, a.who, '', false) : '') + p(line) + goButton(), { next: back }, a.do === 'mic' ? 'microphone' : room);
  }
  if (s.page === 'ask') {
    const all = offers(s.who);
    return page(s.page, name(v, s.who), portrait(v, s.who, '', false) + (all.some(o => o.blocked) ? p('They can’t give the belt to somebody already in front.') : '') +
      all.filter(o => !o.blocked).map(o => button('ask', ASK[o.ask], askSub(v, s.who, o), o.ask)).join('') + backButton(), {
      ask: ask => all.find(o => o.ask === ask).vals ? open('value', { ask }) : open('give', { ask, val: null }),
      back: () => open('people', { offset: 0 })
    }, 'corridor');
  }
  if (s.page === 'value') {
    const vals = offers(s.who).find(o => o.ask === s.ask).vals;
    const i = s.offset || 0;
    return page(s.page, ASK[s.ask], vals.slice(i, i + 3).map((val, k) =>
      button('val', ASK_MENU[s.ask]?.[val] || askText(s.ask, val), s.ask === 'work' ? WORK_NOTE[val] : '', i + k)).join('') +
      (vals.length > 3 ? button('more', 'More', '', (i + 3) % vals.length) : '') + backButton(), {
      val: index => open('give', { ask: s.ask, val: vals[Number(index)] }), more, back: () => open('ask')
    }, 'corridor');
  }
  if (s.page === 'give' || s.page === 'cash-offer') {
    const send = give => action({ do: 'env', to: s.who, ask: s.ask, val: s.val, give });
    const keys = s.page === 'give' ? [
      ...(s.ask !== 'lie' ? [['offer', 'Nothing', GIVE_NOTE.none, 'none']] : []),
      ['offer', 'A favour', GIVE_NOTE.favour, 'favour'],
      ['cash', 'Money', GIVE_NOTE.cash, '', offerFunds < 10]
    ] : [10, 20, 30].map(n => ['send', `$${n}`, offerFunds < n ? `You’ve got $${offerFunds}` : `Leaves you $${offerFunds - n}`, n, offerFunds < n]);
    return page(s.page, `${name(v, s.who)} · ${askText(s.ask, s.val)}`, keys.map(args => button(...args)).join('') + backButton(),
      { offer: k => send({ k }), cash: () => open('cash-offer', { ask: s.ask, val: s.val }), send: n => send({ k: 'cash', n: Number(n) }),
        back: () => open(s.page === 'cash-offer' ? 'give' : 'ask', { ask: s.ask, val: s.val }) }, 'corridor');
  }
  if (s.page === 'booker' || s.page === 'mic' || s.page === 'ref') {
    const dials = s.page === 'booker' ? [['belt', 'A word about a shot'], ['finish', 'Ask to change the finish'], ['errand', 'Do an errand']]
      : s.page === 'mic' ? [['call', 'Call out the champion'], ['sell', 'Talk up the match']]
      : [['pay', 'Offer $15']];
    const doable = dials.filter(([k]) => !pressed(s.page, k) && (k !== 'finish' || v.myBout?.lose === v.seat));
    const subFor = k => s.page === 'booker' ? bookerNote(v, k) : s.page === 'mic' ? MIC_NOTE[k] : REF_NOTE;
    return page(s.page, { booker: 'The booker', mic: 'The microphone', ref: 'The referee' }[s.page], doable.map(([k, label]) =>
      button('choose', label, subFor(k), k)).join('') +
      backButton(), { choose: k => action(s.page === 'ref' ? { do: 'ref' } : { do: s.page, k }, s.page === 'mic'), back },
    s.page === 'mic' ? 'microphone' : 'office');
  }
  if (s.page === 'tin') {
    const info = tinInfo(v);
    const max = money + (d.bid || 0);
    const raw = s.amount !== undefined ? Number(s.amount) : (d.bid || Math.min(max, 10));
    const bid = Math.max(0, Math.min(max, Number.isFinite(raw) ? raw : 0));
    const stepBtn = step => {
      const to = Math.max(0, Math.min(max, bid + step));
      return `<button data-a="by" data-v="${step}"${to === bid ? ' disabled' : ''}>${step > 0 ? '+' : '−'}${Math.abs(step)}</button>`;
    };
    const lotBox = `<div class="goal lot"><div>${item(info.pic)}</div><div><b>${text(info.title)}</b><p>${text(info.desc)}</p></div></div>`;
    const stepper = `<div class="bid" data-max="${max}">${stepBtn(BID_STEPS[0])}${stepBtn(BID_STEPS[1])}<b id="six-bid-val">$${bid}</b>${stepBtn(BID_STEPS[2])}${stepBtn(BID_STEPS[3])}</div>`;
    return page(s.page, 'Mrs Lamb’s tin', lotBox + p('Sealed bids open after the last match. Highest bid takes it; losers get their money back.') +
      stepper + goButton(bid ? `Put $${bid} in the tin` : 'Leave the tin') + backButton(), {
      by: step => move('tin', { amount: Math.max(0, Math.min(max, bid + Number(step))) }),
      next: () => write({ ...d, bid }, 'first'),
      back
    }, 'lambs-table');
  }
  const people = [...v.humans, ...v.npcs].filter(id => id !== v.seat);
  if (s.page === 'stir-target') {
    return page(s.page, 'Who will hear it?', listOf(people, 'target') + backButton(), {
      target: who => move('stir-about', { who }), more, back
    }, 'corridor');
  }
  if (s.page === 'stir-about') {
    return page(s.page, 'Who is it about?', listOf(people.filter(id => id !== s.who), 'about') + backButton(), {
      about: about => move('stir-story', { who: s.who, about }), more, back: () => move('stir-target')
    }, 'corridor');
  }
  const fact = factsFor(v, s.about);
  const truthClaim = fact && { ...fact, ...claimOf(fact) };
  const fakes = fakeStories(v, v.seat, s.who, s.about).filter(f => !truthClaim || f.k !== truthClaim.story);
  const stories = [...fakes.map(f => ({ k: f.k, label: cap(claim(v, { ...f, story: f.k, about: s.about }, s.who)) })),
    ...(truthClaim ? [{ k: 'truth', label: cap(claim(v, truthClaim, s.who)) }] : [])];
  return page('stir-story', `Tell ${name(v, s.who)}`, stories.map(st => button('tell', st.label, st.k === 'truth' ? 'True. You found this out.' : '', st.k)).join('') + backButton(), {
    tell: k => write({ ...d, stir: { k, who: s.who, about: s.about } }, 'first'), back: () => open('stir-about')
  }, 'corridor');
}
