import { tourLength, CLOSER_RULES, MT, T, bookedLoss, opponents, rival } from '../../mates/table.js';
import { BAG } from '../../mates/plus.js';
import { bagHoldHint, bagHoldLabel } from '../../story/mates/bag.js';
import { cardsPage } from './cards.js';
import { wordWith, withFriend } from '../../story/mates/friends.js';
import { friendNote } from './friends.js';
import { remember } from '../../story/mates/people.js';
import { offerPage } from './offer.js';
import { refereePage } from './referee.js';
import { signature } from '../../mates/moves.js';
import { lessonLine } from '../../story/mates/moves.js';
import { envKey } from '../../mates/choices.js';
import { claimOf, fakeStories } from '../../mates/facts.js';
import { FUNERAL, funeralSays } from '../../story/debts.js';
import { askSub, bookerNote, doctorNote, GIVE_NOTE, MIC_NOTE, REF_NOTE, tinInfo, WORK_NOTE } from '../../story/mates/info.js';
import { lockerPlace } from '../../story/mates/title.js';
import { canAsk, MATE_GREETING, ROOM_LINES, placeInLine, thingsLeft } from '../../story/mates/look.js';
import { instantWords } from '../../story/mates/voices.js';
import { ASK, NPC, LOT, name, askText, cap, claim, pronoun, VOTE, WORK } from '../../story/mates/words.js';
import { item } from '../ui.js';
import { backButton, control, faces, goButton, head, letter, mentionedFace, mug, p, page, pickBar, portrait, spots, text } from './ui.js';
import { personStatus, roomBoard, roomFaces } from './room.js';

const GROUPS = { hang: 'Hang Out', business: 'Talk Business', money: 'Money & Favours' };
const BID_STEPS = [-5, -1, 1, 5];
const factsFor = (v, who) => v.facts.find(f => f.about === who && claimOf(f));

export function fees(v, d) {
  const owed = id => v.money.find(m => m.from === v.seat && m.to === id)?.n || 0;
  return (d.bagAnswer === 'pay' ? BAG.theft.cash : 0) + (d.doctor === 'pill' ? T.pill.cost : 0) + (d.strap ? MT.strapPrice : 0) + (d.bid || 0) +
    d.things.reduce((n, a) => n + (a.do === 'cards' ? v.cards.stake : 0) + (a.give?.k === 'cash' ? a.give.n : 0) + (a.ask === 'repay' || a.k === 'repay' ? owed(a.to || a.who) : 0) +
      (a.do === 'ref' && (!(v.rules >= CLOSER_RULES) || v.canBuyRef) ? MT.refCost : 0), 0);
}

export function firstVisit({ v, draft: d, screen: s, move, write, seal, answer, hello, leave, quiet }) {
  const { me } = v;
  const pressed = (kind, key) => d.things.some(a => a.do === kind && (!key || key === a.k));
  const left = T.things - d.things.length;
  const money = me.cash - fees(v, d);
  const canSit = v.cards && !v.cards.opponent && left > 0 && money >= v.cards.stake && !pressed('cards');
  const sleeping = me.out || d.doctor === 'out' || d.funeral === 'go';
  const back = () => move('first');
  const person = (who, extra = {}) => move('person', { who, ...extra });
  const action = (a, immediate) => {
    const response = immediate ? answer(a) : null;
    const sheet = { ...d, things: [...d.things, a] };
    if (a.do === 'npc') return write(sheet, 'person', { who: a.who });
    if (response) return write(sheet, 'mic', { action: a, response });
    write(sheet, 'first');
  };
  const offers = (id, group) => v.envelopeChoices[id].filter(o => o.g === group);
  const open = (stage, attrs = {}) => move(stage, { group: s.group, who: s.who, ...attrs });
  const opp = rival(v.myBout, v.seat);
  const button = (key, label, sub = '', value = '', off = false, flags = {}) =>
    control(key, label, sub, value, off, { pic: mentionedFace(v, `${label} ${sub}`), ...flags });
  const npcOptions = (id, group) => {
    const exists = k => d.things.some(a => a.do === 'npc' && a.who === id && a.k === k);
    const isLead = me.nights > 0 && v.humans.every(h => v.roster[h].nights <= me.nights);
    const isOpponent = opponents(v.myBout, v.seat).includes(id);
    const lies = isOpponent && v.myBout.win === id && !(v.show >= 4 && v.myBout.title && isLead);
    const paid = d.offer === 'yes' && v.offer?.kind === 'money' && v.offer.who === id;
    const owed = !paid && v.money.some(m => m.from === v.seat && m.to === id && m.n <= money);
    const keys = group === 'hang' ? ['hang', ...(isOpponent ? ['work'] : [])]
      : group === 'business' ? [
        ...(isOpponent && bookedLoss(v.myBout, id) ? ['stay'] : []), ...(lies ? ['lie'] : []),
        ...(id === v.champ && v.show < tourLength(v) ? ['shot'] : []), 'learn'
      ] : ['borrow', ...(owed ? ['repay'] : [])];
    return keys.filter(key => !exists(key) && !(key === 'learn' && me.kit?.includes(signature(id))));
  };

  if (s.page === 'cards' || s.page === 'card-hand') return cardsPage(v, d, s, move, write, canSit && !sleeping);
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
    const marks = id => {
      const sealed = d.things.some(a => a.to === id);
      if (v.offer?.who === id && !d.offer) return { hot: true, sub: 'Wants a word' };
      return { sealed, sub: sealed ? 'You’ve written to them' : personStatus(v, id) ||
        (d.things.some(a => a.who === id) ? 'You’ve had a word' : '') };
    };
    const time = `<span class="pips" aria-label="${left} of ${T.things} things left">${Array.from({ length: T.things }, (_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('')}</span>`;
    return page('first', '', backButton('Multiplayer', 'leave') + head('Backstage', placeInLine(me.place)) +
      `<div class="head"><span>${left ? thingsLeft(left) + ' before the doors' : 'No time left'}</span>${time}</div>` + roomFaces(v, marks, sleeping, id => !v.roster[id].out) +
      (sleeping ? '' : spots([['booker', 'Booker', !left], ['mic', 'Microphone', !left || pressed('mic')],
        ...(v.rules >= CLOSER_RULES ? [['ref', 'Referee']] : v.canBuyRef ? [['ref', 'Referee', !left || money < MT.refCost || pressed('ref')]] : []), ['board', 'Board'], ...(v.cards && !v.cards.opponent ? [['cards', 'Cards', !canSit]] : [])]) +
        (pressed('cards') ? p('You’ve put your money in. You’ll hear.', 'dim small') : '') +
        (v.tin ? button('tin', 'Mrs Lamb', tinDesc) : '') + strap) +
      goButton('That’s me', 'seal', sleeping ? '' : left ? `${thingsLeft(left)} left` : '', left > 0 && !sleeping), {
      who: id => v.offer?.who === id && !d.offer ? move('offer') : person(id), booker: () => move('booker'), mic: () => move('mic'), ref: () => move('ref'),
      cards: () => move('cards'), board: () => move('room-board'), tin: () => move('tin'), strap: () => write({ ...d, strap: true }),
      seal: () => seal(d), leave
    }, lockerPlace(v), { keep: true });
  }
  const room = lockerPlace(v);
  if (s.page === 'room-board') return roomBoard({ v, back });
  if (s.page === 'offer') return offerPage(v, d, write, back, room);
  if (s.page === 'funeral-answer') {
    return page(s.page, 'The call', funeralSays(d.funeral).map(line => p(line)).join('') + goButton(), { next: back }, d.funeral === 'go' ? 'funeral' : 'phonebox');
  }
  const npcSub = (k, id) => ({
    hang: v.friends ? wordWith(v, id) : 'They’ll like you more and may tell you something.', work: 'Agree how to work tonight’s match.',
    stay: 'They’re booked to lose to you tonight.', lie: 'They’re booked to beat you tonight.',
    shot: 'Next show, if they still have the belt.', learn: 'If they agree, Over +3.',
    borrow: 'Borrow $20. You’ll owe it back.', repay: 'Pay back what you owe them.'
  })[k];
  const toPerson = () => person(s.who);
  const menu = (id, group) => v.roster[id].human
    ? offers(id, group).map(o => [o.ask, ASK[o.ask], (o.blocked ? 'They can’t give the belt to somebody already in front.' : askSub(v, id, o)), !!o.blocked || o.n > money])
    : npcOptions(id, group).map(k => [k, NPC[k], npcSub(k, id), false]);
  // One thing behind the button says what it costs or does. More than one says what they are.
  const what = (rows, human) => rows.length > 1 || (human && rows[0][0] !== 'ride') ? canAsk(rows.map(row => row[0]))
    : human ? `${canAsk(['ride'])} ${rows[0][2]}` : rows[0][2];
  const startAsk = (id, group, ask) => {
    if (!v.roster[id].human) {
      if (ask === 'work') return move('npc-work', { who: id, group });
      return action({ do: 'npc', who: id, k: ask }, true);
    }
    const option = offers(id, group).find(o => o.ask === ask);
    move('write', { who: id, group, ask, val: option.vals?.length === 1 ? option.vals[0] : null });
  };
  if (s.page === 'person') {
    const id = s.who;
    const human = v.roster[id].human;
    const sent = d.things.find(a => a.to === id);
    const latest = d.things.findLast(a => a.do === 'npc' && a.who === id);
    const response = latest && answer(latest);
    const answerLine = latest?.k === 'learn' && response.ok && v.rules >= CLOSER_RULES ? lessonLine(signature(id))
      : latest && instantWords(v, d.things.indexOf(latest), latest, response);
    const choices = Object.entries(GROUPS).map(([key, label]) => {
      const rows = menu(id, key);
      const available = rows.filter(row => !row[3]);
      const reason = sent ? 'You’ve already written to them.' : !left ? 'No time left.' :
        !available.length ? (rows[0]?.[2] || 'There’s nothing to ask tonight.') : what(available, human);
      return button('group', label, reason, key, !!sent || !left || !available.length,
        { end: !sent && left && available.length > 1 ? `${available.length} choices` : '' });
    });
    choices.splice(2, 0, button('group', 'Stir It Up', d.stir ? 'You’ve told your story for tonight.' : 'Free, once a night. Pass on a truth or a rumour.', 'stir', !!d.stir));
    const known = human && v.rules >= CLOSER_RULES ? remember(v, id) : [];
    const opening = v.rules >= CLOSER_RULES
      ? (human ? '' : hello(id)) : human ? MATE_GREETING : 'There’s time for a word.';
    return page('person', '', backButton('Everybody') +
      portrait(v, id, personStatus(v, id) || withFriend(v, id) || (human ? 'One of your mates' : 'Computer wrestler')) +
      p(answerLine, 'say') + (!answerLine ? p(opening, 'dim small') : '') + (known.length ? `<div class="rem">${p('You remember', 'lab')}${known.map(line => p(line)).join('')}</div>` : '') + (sent ? `<div class="rem">${p(askText(sent.ask, sent.val))}</div>` : '') +
      friendNote(v, id) + `<div class="four">${choices.join('')}</div>`, { back, group: group => {
        if (group === 'stir') return move('stir-about', { who: id });
        const options = menu(id, group).filter(row => !row[3]);
        if (options.length === 1) return startAsk(id, group, options[0][0]);
        move('talk', { who: id, group });
      } }, room);
  }
  if (s.page === 'talk') {
    return page(s.page, GROUPS[s.group], backButton() + portrait(v, s.who) +
      `<div class="talk-list">${menu(s.who, s.group).map(([key, label, sub, off]) => button('ask', label, sub, key, off)).join('')}</div>`,
    { back: toPerson, ask: ask => startAsk(s.who, s.group, ask) }, room);
  }
  if (s.page === 'npc-work') {
    return page(s.page, 'How will you work it?', backButton() + portrait(v, s.who) +
      Object.entries(WORK).map(([val, label]) => button('work', label, WORK_NOTE[val], val)).join(''), {
      work: val => action({ do: 'npc', who: s.who, k: 'work', val }, true), back: toPerson
    }, room);
  }
  if (s.page === 'write') {
    const option = offers(s.who, s.group).find(o => o.ask === s.ask);
    if (!option || option.blocked) return toPerson();
    const { ask, val } = s;
    const funds = money - (option.n || 0);
    const free = ask === 'repay' || ask === 'favour';
    const give = free ? 'none' : s.give ?? (ask === 'lie' ? null : 'none');
    const kindOf = value => envKey({ ask, val: value }).k;
    const favourKinds = ask === 'favour' ? [...new Set(option.vals.map(kindOf))] : [];
    const favourKind = s.favourKind || (val ? kindOf(val) : favourKinds[0]);
    const detailValues = ask === 'favour' ? option.vals.filter(value => kindOf(value) === favourKind) : option.vals;
    const valueLabel = value => {
      const { k, val: detail } = envKey({ ask, val: value });
      return k === 'lend' ? `$${detail}` : k === 'vote' ? VOTE[detail] : askText(k, detail);
    };
    const valueOptions = detailValues?.map(value => [value, valueLabel(value)]);
    const pay = [...(ask === 'lie' ? [] : [['none', 'Nothing']]), ['favour', 'A favour'],
      ...[10, 20, 30].map(n => [n, `$${n}`, n > funds])];
    const pronouns = pronoun(v, s.who);
    const validValue = !option.vals || option.vals.includes(val);
    const paper = letter(v, { from: v.seat, to: s.who, ask, val: validValue ? val : null, n: option.n,
      give: Number(give) > 0 ? { k: 'cash', n: Number(give) } : { k: give } });
    const kinds = favourKinds.length > 1 ? pickBar('favour-kind', 'What do they owe you?',
      favourKinds.map(key => [key, { ride: 'A ride', work: 'A plan', vote: 'A vote', shot: 'A shot' }[key] || ASK[key]]),
      favourKind, 'Call in the favour for tonight or the next shot.') : '';
    const detail = valueOptions && (valueOptions.length > 1 || !validValue) ? pickBar('detail', ASK[favourKind || ask], valueOptions, val,
      validValue ? ((favourKind || ask) === 'work' ? WORK_NOTE[envKey({ ask, val }).val] :
        ask === 'lend' ? `You’ll owe them $${val} if they say yes.` : askSub(v, s.who, { ...option, ask: favourKind || ask })) :
        'Choose what to ask for.') : '';
    const reward = free ? '' : pickBar('give', `What’s in it for ${pronouns.him}?`, pay, give,
      give === null ? 'Choose what to offer.' : GIVE_NOTE[give] || GIVE_NOTE.cash);
    return page('write', '', backButton() + portrait(v, s.who) + paper + kinds + detail + reward +
      goButton('Seal the envelope', 'send', 'One thing', false, !validValue || give === null || funds < 0 || Number(give) > funds), {
      back: toPerson,
      'favour-kind': key => {
        const values = option.vals.filter(value => kindOf(value) === key);
        move('write', { ...s, favourKind: key, val: values.length === 1 ? values[0] : null }, d, true);
      },
      detail: key => move('write', { ...s, val: detailValues.find(value => String(value) === key) }, d, true),
      give: key => move('write', { ...s, give: key }, d, true),
      send: () => action({ do: 'env', to: s.who, ask, val: val ?? null,
        give: Number(give) > 0 ? { k: 'cash', n: Number(give) } : { k: give } })
    }, room, { quiet, keep: true });
  }
  if (s.page === 'ref' && v.rules >= CLOSER_RULES) {
    return refereePage(v, d, money, back, () => write({ ...d, things: [...d.things, { do: 'ref' }] }, 'ref'), room);
  }
  if (s.page === 'booker' || s.page === 'mic' || s.page === 'ref') {
    const dials = s.page === 'booker' ? [['belt', 'A word about a shot'], ['finish', 'Ask to change the finish'], ['errand', 'Do an errand'], ...(v.bagOdds != null ? [['bag', bagHoldLabel]] : [])]
      : s.page === 'mic' ? [['call', 'Call out the champion'], ['sell', 'Talk up the match']]
      : [['pay', 'Offer $15']];
    const doable = dials.filter(([k]) => !pressed(s.page, k) && (k !== 'finish' || bookedLoss(v.myBout, v.seat)));
    const subFor = k => k === 'bag' ? bagHoldHint(v.bagOdds) : s.page === 'booker' ? bookerNote(v, k) : s.page === 'mic' ? MIC_NOTE[k] : REF_NOTE;
    const note = s.response ? instantWords(v, d.things.length - 1, s.action, s.response) : '';
    return page(s.page, { booker: 'The booker', mic: 'The microphone', ref: 'The referee' }[s.page], backButton('Everybody') + p(note || ROOM_LINES[s.page], 'say') + (note ? goButton('Back in', 'back') : doable.map(([k, label]) =>
      button('choose', label, subFor(k), k, d.things.length >= T.things)).join('')), { choose: k => k === 'bag' ? move('bag-hold') : action(s.page === 'ref' ? { do: 'ref' } : { do: s.page, k }, s.page === 'mic'), back },
    s.page === 'mic' ? 'microphone' : s.page === 'ref' ? room : 'office');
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
    return page(s.page, 'Mrs Lamb’s tin', backButton('Everybody') + lotBox + p('Sealed bids open after the last match. Highest bid takes it; losers get their money back.') +
      stepper + goButton(bid ? `Put $${bid} in the tin` : 'Leave the tin'), {
      by: step => move('tin', { amount: Math.max(0, Math.min(max, bid + Number(step))) }, d, true),
      next: () => write({ ...d, bid }, 'first'),
      back
    }, 'lambs-table', { quiet, keep: true });
  }
  const people = [...v.humans, ...v.npcs].filter(id => id !== v.seat);
  if (s.page === 'stir-about') {
    return page(s.page, 'Who is it about?', backButton() + portrait(v, s.who) +
      `<div class="crew">${faces(v, people.filter(id => id !== s.who), 'about', id => ({ hot: !!factsFor(v, id) }))}</div>`, {
      about: about => move('stir-story', { who: s.who, about }), back: toPerson
    }, 'corridor');
  }
  if (s.page !== 'stir-story') return back();
  const fact = factsFor(v, s.about);
  const truthClaim = fact && { ...fact, ...claimOf(fact) };
  const fakes = fakeStories(v, v.seat, s.who, s.about).filter(f => !truthClaim || f.k !== truthClaim.story);
  const stories = [...fakes.map(f => ({ k: f.k, label: cap(claim(v, { ...f, story: f.k, about: s.about }, s.who)) })),
    ...(truthClaim ? [{ k: 'truth', label: cap(claim(v, truthClaim, s.who)) }] : [])];
  return page('stir-story', `Tell ${name(v, s.who)}`, backButton() + stories.map(st => button('tell', st.label, st.k === 'truth' ? 'True. You found this out.' : '', st.k, false, { pic: mug(v, s.about, 'tiny') })).join(''), {
    tell: k => write({ ...d, stir: { k, who: s.who, about: s.about } }, 'first'), back: () => open('stir-about')
  }, 'corridor');
}
