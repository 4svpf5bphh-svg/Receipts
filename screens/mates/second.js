import { envKey, finishOptions, optionsForReply } from '../../mates/choices.js';
import { T } from '../../mates/table.js';
import { bedNote, BILL_NOTE, courtCharge, courtVoteNote, CROSS_NOTE, envelopeLine, envelopeSub, finishNote, roughNote, WORK_NOTE } from '../../story/mates/info.js';
import { lockerPlace } from '../../story/mates/title.js';
import { mateEnvelopeVoice, npcNoticeLine } from '../../story/mates/voices.js';
import { BED, BILL, CROSS, FINISH, REPLY, ROUGH, VOTE, VISIT, WORK, claim, name, vb, who } from '../../story/mates/words.js';
import { backButton, control, goButton, labels, p, page, portrait, text } from './ui.js';

const STEPS = ['work', 'rough', 'finish', 'cross'];
const GROUPS = { work: WORK, rough: ROUGH, finish: FINISH, cross: CROSS };
const TITLE = { work: 'How will you work it?', rough: 'How rough?', finish: 'The finish', cross: 'If they cross you' };

export function secondVisit({ v, draft: d, screen: s, move, write, seal, leave }) {
  const incoming = v.incoming;
  const opponent = v.myBout && (v.myBout.a === v.seat ? v.myBout.b : v.myBout.a);
  const eligible = v.court && v.court.by !== v.seat;
  const accused = v.court?.who === v.seat;
  const replyPage = (i = 0) => incoming.length && i < incoming.length ? move('reply', { i }) : move(eligible ? 'court' : opponent ? 'work' : 'bed');
  const accepted = incoming.filter(e => d.replies[e.id] === 'yes');
  const lock = Object.fromEntries(accepted.map(e => {
    const { k, val } = envKey(e);
    return [k, val || e.from];
  }));
  const work = lock.work || d.plan.work || v.npcWork || 'crowd';
  const finish = finishOptions(v, d.replies);
  const plan = { work, rough: d.plan.rough || 'clean', finish: finish.includes(d.plan.finish) ? d.plan.finish : finish[0] || 'booked', cross: d.plan.cross || 'take' };
  const pledge = incoming.slice(0, s.i || 0).filter(e => d.replies[e.id] === 'yes');
  const bed = d.bed || (v.me.cash >= T.cost.motel ? 'motel' : 'car');
  const vote = eligible ? lock.vote || d.vote || (accused ? 'deny' : 'not') : null;
  const bill = d.bill || 'cannot';
  const room = lockerPlace(v);

  if (s.page === 'changed') {
    const news = v.notices.flatMap(n => {
      if (n.k === 'stir') return [`${name(v, n.from)} says ${claim(v, n)}.`];
      if (n.k === 'asked') return [`${name(v, n.by)} asks why ${name(v, n.from)} has been talking about you.`];
      if (n.k === 'ref') return [n.ok ? 'The referee took your money.' : 'The referee turned you down.'];
      if (n.k === 'finish') return [n.ok ? 'The booker changed your finish.' : 'The booker kept your finish.'];
      if (n.k === 'bookerBelt') return ['The booker heard you out.'];
      if (n.k === 'npcWord') return [npcNoticeLine(v, n)];
      return [];
    });
    const changed = v.card.bouts.filter(b => b.changed);
    return page(s.page, 'Before the bell', p(VISIT[1][v.show - 1]) +
      labels([...v.card.withdrawals.map(id => { const subj = who(v, id, true); return `${subj} ${vb(subj, 'is', 'are')} out.`; }),
        ...changed.map(b => `${name(v, b.a)} v ${name(v, b.b)} · ${name(v, b.win)} to win`), ...news]) +
      goButton(incoming.length ? 'Open the envelopes' : 'On') + backButton('Multiplayer', 'leave'), { next: () => {
        if (incoming.length) replyPage();
        else move(eligible ? 'court' : opponent ? 'work' : 'bed');
      }, leave }, room);
  }
  if (s.page === 'reply') {
    const e = incoming[s.i];
    const options = optionsForReply(e, pledge, v.me.cash);
    const sub = envelopeSub(v, e);
    return page('reply', 'An envelope', portrait(v, e.from, mateEnvelopeVoice(v, e)) + p(envelopeLine(v, e)) + (sub ? p(sub) : '') +
      options.map(r => control('reply', REPLY[r], d.replies[e.id] === r ? 'Chosen' : '', r)).join('') + backButton(), {
      reply: r => {
        const replies = Object.fromEntries(incoming.slice(0, s.i)
          .filter(x => x.id in d.replies).map(x => [x.id, d.replies[x.id]]));
        replies[e.id] = r;
        const last = s.i + 1 === incoming.length;
        write({ ...d, replies, vote: null, plan: {} }, last ? (eligible ? 'court' : opponent ? 'work' : 'bed') : 'reply', { i: s.i + 1 });
      },
      back: () => s.i ? replyPage(s.i - 1) : move('changed')
    }, 'corridor');
  }
  if (s.page === 'court') {
    if (!eligible) return move(opponent ? 'work' : 'bed');
    const choices = accused ? ['own', 'deny', ...(v.me.items.card ? ['card'] : []), ...(v.me.cash >= T.drinks ? ['drinks'] : [])]
      : lock.vote ? [lock.vote] : ['guilty', 'not'];
    const ch = courtCharge(v, v.court);
    return page(s.page, 'Wrestlers’ court',
      `<h3>${text(ch.headline)}</h3>` + p(ch.body) + p(`${ch.brought} ${ch.cost}`) +
      choices.map(k => control('vote', VOTE[k], courtVoteNote(v, k), k)).join('') +
      backButton(), { vote: value => write({ ...d, vote: value }, opponent ? 'work' : 'bed'),
        back: () => incoming.length ? replyPage(incoming.length - 1) : move('changed') }, 'court');
  }
  if (STEPS.includes(s.page)) {
    const key = s.page;
    const step = STEPS.indexOf(key);
    const list = key === 'work' && lock.work ? [lock.work] : key === 'finish' ? finish : Object.keys(GROUPS[key]);
    const noteFor = k => key === 'work' ? WORK_NOTE[k] : key === 'rough' ? roughNote(v, k) : key === 'finish' ? finishNote(v, k) : CROSS_NOTE[k];
    return page(key, TITLE[key], (key === 'work' ? portrait(v, opponent) : '') +
      list.map(k => control('plan', GROUPS[key][k], noteFor(k), k)).join('') + backButton(), {
      plan: value => write({ ...d, plan: { ...d.plan, [key]: value } }, STEPS[step + 1] || 'bed'),
      back: () => step ? move(STEPS[step - 1]) : eligible ? move('court') : incoming.length ? replyPage(incoming.length - 1) : move('changed')
    }, 'curtain');
  }
  if (s.page === 'bed') {
    return page(s.page, 'Where will you sleep?', Object.entries(BED).map(([k, label]) =>
      control('bed', label, bedNote(v, k), k)).join('') + backButton(), {
      bed: value => write({ ...d, bed: value }, 'ride'), back: () => opponent ? move('cross') : eligible ? move('court') : move('changed')
    }, 'motel');
  }
  if (s.page === 'ride') {
    const mates = v.humans.filter(id => id !== v.seat);
    const ids = lock.ride ? [lock.ride] : mates;
    return page(s.page, 'Whose car?', ids.map(id => control('ride', name(v, id), lock.ride ? 'You said yes to a ride' : '$2 petrol, motel $6, Burnout −4, and you learn something true.', id)).join('') +
      (lock.ride ? '' : control('ride', 'Your own', '$8 petrol. Nobody to talk to.', '')) + backButton(), {
      ride: value => write({ ...d, ride: value || null }, v.bills.some(b => b.due <= v.show) ? 'bill' : 'review'),
      back: () => move('bed')
    }, 'carnight');
  }
  if (s.page === 'bill') {
    const due = v.bills.filter(b => b.due <= v.show);
    return page(s.page, 'Bills due tonight', p(`Due: $${due.reduce((n, b) => n + b.n, 0)}`) +
      Object.entries(BILL).map(([k, label]) => control('bill', label, BILL_NOTE[k], k)).join('') + backButton(), {
      bill: value => write({ ...d, bill: value }, 'review'), back: () => move('ride')
    }, 'collector');
  }
  const summary = [
    ...incoming.map(e => `${name(v, e.from)} · ${REPLY[d.replies[e.id] || 'no']}`),
    ...(eligible ? [`Court · ${VOTE[vote]}`] : []),
    ...(opponent ? [`Match · ${WORK[plan.work]} · ${ROUGH[plan.rough]} · ${FINISH[plan.finish]} · ${CROSS[plan.cross]}`] : []),
    `Night · ${BED[bed]}${d.ride ? ' · with ' + name(v, d.ride) : ''}`
  ];
  return page('review', 'Ring the bell', labels(summary) + goButton('Ring the bell', 'seal') + backButton(), {
    seal: () => seal({ visit: 2, replies: d.replies, vote, plan, bed, ride: d.ride || null, bill }),
    back: () => move(v.bills.some(b => b.due <= v.show) ? 'bill' : 'ride')
  }, 'curtain');
}
