import { bagNews } from '../../story/mates/bag.js';
import { studioNews } from '../../story/mates/studio.js';
import { cardNews } from '../../story/mates/cards.js';
import { friendNews, withFriend } from '../../story/mates/friends.js';
import { favourButton, favourPage, friendNote } from './friends.js';
import { lieRecipient } from '../../mates/three-match.js';
import { billed } from '../../story/mates/three.js';
import { envKey, envelopeConflicts, optionsForReply } from '../../mates/choices.js';
import { CLOSER_RULES, MT, T, opponents, rival } from '../../mates/table.js';
import { bedNote, billNote, courtCharge, courtVoteNote, CROSS_NOTE, envelopeSub, finishNote, roughNote, WORK_NOTE } from '../../story/mates/info.js';
import { movesPage } from './moves.js';
import { moveTitle } from '../../story/mates/moves.js';
import { sharedNews } from '../../story/mates/road.js';
import { remember } from '../../story/mates/people.js';
import { PULL, PULL_NOTE } from '../../story/mates/rope.js';
import { lockerPlace } from '../../story/mates/title.js';
import { mateEnvelopeVoice, npcNoticeLine } from '../../story/mates/voices.js';
import { BED, BILL, CROSS, FINISH, REPLY, ROUGH, VOTE, visitProse, WORK, claim, name, vb, who } from '../../story/mates/words.js';
import { backButton, control, faceButton, goButton, head, letter, mentionedFace, mug, p, page, pickBar, portrait, spots, text } from './ui.js';
import { acceptedLetters, projectedPlan, reviseReply, visitSheet } from './second-draft.js';
import { personStatus, roomBoard, roomFaces } from './room.js';

const STEPS = ['work', 'rough', 'finish', 'cross'];
const GROUPS = { work: WORK, rough: ROUGH, finish: FINISH, cross: CROSS };
const TITLE = { work: 'How will you work it?', rough: 'How rough?', finish: 'The finish', cross: 'If they cross you' };
const SHORT = { dirty: 'Dirty', booked: 'As booked', kick: 'Kick out', chair: 'The chair', lie: 'Lie down', hit: 'Hit back', fight: 'Fight', take: 'Take it' };
const ANSWERS = { yes: 'You said yes', no: 'You said no', fake: 'You said yes, and don’t mean it' };

function newsItems(v) {
  const plain = (line, id) => [id, line];
  return [
    ...friendNews(v),
    ...bagNews(v).map(line => plain(line)),
    ...studioNews(v).map(line => plain(line)),
    ...cardNews(v).map(line => plain(line)),
    ...v.card.withdrawals.map(id => {
      const subj = who(v, id, true);
      return plain(`${subj} ${vb(subj, 'is', 'are')} out.`, id);
    }),
    ...v.card.bouts.filter(b => b.changed).map(b => plain(`${b.c ? billed(v, b) : `${name(v, b.a)} v ${name(v, b.b)}`} · ${name(v, b.win)} to win`, b.win)),
    ...v.notices.flatMap(n => {
      const items = {
        stir: () => plain(`${name(v, n.from)} says ${claim(v, n)}.`, n.about),
        asked: () => plain(`${name(v, n.by)} asks why ${name(v, n.from)} has been talking about you.`, n.by),
        ref: () => plain(n.ok ? 'The referee took your money.' : 'The referee turned you down.'),
        finish: () => plain(n.ok ? 'The booker changed your finish.' : 'The booker kept your finish.', v.seat),
        bookerBelt: () => plain('The booker heard you out.'),
        road: () => plain(sharedNews(v, n)),
        npcWord: () => plain(npcNoticeLine(v, n), n.who)
      };
      return items[n.k] ? [items[n.k]()] : [];
    })
  ];
}

function promiseText(v, e) {
  const { k, val } = envKey(e);
  const words = { stay: 'stay down', kick: 'kick out', lie: 'lie down', work: WORK[val]?.toLowerCase(),
    vote: `vote ${VOTE[val]?.toLowerCase()}`, ringside: 'look after them at ringside', ride: 'share a car' };
  if (v.myBout?.kind === 'rope') {
    words.stay = 'leave the last corner';
    words.kick = 'go for the last corner';
    words.lie = 'let them have the last corner';
  }
  return words[k] ? `You told ${name(v, e.from)} you’d ${words[k]}.` : '';
}

export function secondVisit({ v, draft: d, screen: s, move, write, seal, hello, leave, quiet }) {
  const incoming = v.incoming;
  const opponent = rival(v.myBout, v.seat);
  const eligible = v.court && v.court.by !== v.seat;
  const accused = v.court?.who === v.seat;
  const due = v.bills.filter(b => b.due <= v.show);
  const room = lockerPlace(v);
  const back = () => move('second');
  const { lock, finish, plan, ride, vote } = projectedPlan(v, d);
  const ringside = lock.ringside?.value || d.ringside;
  const planned = STEPS.every(key => d.plan[key] && d.plan[key] === plan[key]);
  const nightDone = d.bed && d.ride !== undefined && d.ride === ride;
  const ePage = e => move('reply', { i: incoming.indexOf(e) });
  const todo = [
    ...incoming.filter(e => !d.replies[e.id]).map(e => [`Open ${name(v, e.from)}’s envelope`, () => ePage(e), e.from]),
    ...(eligible && (!vote || vote !== d.vote) ? [['Go down to court', () => move('court')]] : []),
    ...(opponent && !planned ? [['Plan your match', () => move('plan')]] : []),
    ...(v.ringside && !ringside ? [['Go to ringside', () => move('ringside')]] : []),
    ...(!nightDone ? [['Sort out tonight', () => move('night')]] : [])
  ];
  const sealSheet = () => seal(visitSheet(v, d));
  const reminder = keys => {
    const lines = incoming.filter(e => ['yes', 'fake'].includes(d.replies[e.id]) && keys.includes(envKey(e).k))
      .map(e => p(promiseText(v, e))).join('');
    return lines ? `<div class="rem">${lines}</div>` : '';
  };

  if (s.page === 'changed') {
    return page(s.page, 'What’s changed', backButton('Multiplayer', 'leave') + p(visitProse(v), 'say') + newsItems(v).map(([id, line]) => id ?
      `<div class="six-news">${mug(v, id, 'tiny')}${p(line)}</div>` : p(line)).join('') +
      goButton('Back in'), { next: back, leave }, room);
  }
  if (s.page === 'room-board') return roomBoard({ v, back });
  if (s.page === 'second') {
    const status = id => {
      const env = incoming.find(e => e.from === id);
      return env ? { sealed: !d.replies[env.id], hot: !d.replies[env.id], sub: ANSWERS[d.replies[env.id]] || 'Has written to you' }
        : { sub: personStatus(v, id), hot: !d.pal && !!v.friendOffers?.[id]?.targets };
    };
    return page(s.page, '', backButton('Multiplayer', 'leave') + head('Before the bell', todo.length ? `${todo.length} to settle` : 'You’re ready') +
      (opponent ? p(`You’ve got ${opponents(v.myBout, v.seat).map(id => name(v, id)).join(' and ')}. You’re booked to ${v.myBout.win === v.seat ? 'win' : 'lose'}.`, 'small dim') : '') +
      roomFaces(v, status) +
      spots([...(eligible ? [['court', 'Court', false, vote && vote === d.vote ? 'done' : 'hot']] : []),
        ...(opponent ? [['plan', 'Your match', false, planned ? 'done' : 'hot']] : []),
        ...(v.ringside ? [['ringside', 'Ringside', false, ringside ? 'done' : 'hot']] : []),
        ['night', 'Tonight', false, nightDone ? 'done' : 'hot'], ['board', 'Board'], ...(v.bagCanTake ? [['bag', 'Have the belt away', !!d.bagTake]] : [])]) +
      goButton(todo[0]?.[0] || 'Ring the bell', 'next',
        todo.length > 1 ? `Then ${todo.length - 1} more` : '', !!todo.length, false, todo[0]?.[2] && mug(v, todo[0][2], 'tiny')), {
      who: id => {
        const env = incoming.find(e => e.from === id);
        if (env) return ePage(env);
        move('second-person', { who: id });
      },
      bag: () => write({ ...d, bagTake: true }, 'bag-take'), court: () => move('court'), plan: () => move('plan'), night: () => move('night'), ringside: () => move('ringside'), board: () => move('room-board'),
      next: todo[0]?.[1] || sealSheet, leave
    }, room, { keep: true });
  }
  if (s.page === 'favour-target' || s.page === 'favour-answer') return favourPage(v, d, s, write, move, room);
  if (s.page === 'second-person') {
    const notice = v.notices.find(n => n.k === 'npcWord' && n.who === s.who);
    const human = v.roster[s.who]?.human;
    const memories = human && v.rules >= CLOSER_RULES ? remember(v, s.who) : [];
    const line = v.rules >= CLOSER_RULES ? human ? '' : notice ? '' : hello(s.who) : human ? 'No envelope from them tonight.' : 'There’s time for a nod.';
    return page(s.page, '', backButton('Everybody') + portrait(v, s.who, personStatus(v, s.who) || withFriend(v, s.who)) +
      (memories.length ? `<div class="rem">${p('You remember', 'lab')}${memories.map(line => p(line)).join('')}</div>` : '') +
      p(notice ? npcNoticeLine(v, notice) : line, 'say') + friendNote(v, s.who) + favourButton(v, d, s.who), {
        back,
        favour: () => {
          const offer = v.friendOffers?.[s.who];
          if (!offer?.targets || d.pal) return;
          if (offer.targets.length) return move('favour-target', { who: s.who });
          write({ ...d, pal: { who: s.who, on: null } }, 'favour-answer', { who: s.who });
        }
      }, room);
  }
  if (s.page === 'reply') {
    const e = incoming[s.i || 0];
    if (!e) return back();
    const accepted = acceptedLetters(v, d.replies, e.id);
    const options = optionsForReply(e, accepted, v.me.cash);
    const conflict = accepted.find(other => envelopeConflicts(other, e));
    const reason = conflict ? `You’ve promised ${name(v, conflict.from)} something else.` : 'You haven’t got enough to lend.';
    const sub = envelopeSub(v, e);
    const rows = [...new Set([...e.options, ...options, 'yes'])].sort((a,b) => Object.keys(REPLY).indexOf(a) - Object.keys(REPLY).indexOf(b));
    return page('reply', '', backButton('Everybody') + portrait(v, e.from, mateEnvelopeVoice(v, e)) +
      letter(v, { ...e, to: v.seat }) + (sub ? `<div class="rem">${p(sub)}</div>` : '') +
      rows.map(r => control('reply', REPLY[r], options.includes(r) ? '' : reason, r, !options.includes(r),
        { pressed: d.replies[e.id] === r, pic: !options.includes(r) && conflict ? mug(v, conflict.from, 'tiny') : '' })).join(''), {
      reply: r => write(reviseReply(v, d, e, r), 'second'), back
    }, room);
  }
  if (s.page === 'ringside' && v.ringside) {
    const fixed = lock.ringside?.value;
    return page(s.page, 'Ringside', backButton('Everybody') + p('When they come out, who do you put back gently?', 'say') +
      v.ringside.map(id => control('ringside-pick', `Look after ${name(v, id)}`, 'Three Body back. The other one loses five.', id,
        !!fixed && fixed !== id, { pic: mug(v, id, 'tiny'), pressed: ringside === id })).join('') +
      control('ringside-pick', 'Put them both back fair', '', 'fair', !!fixed, { pressed: ringside === 'fair' }) +
      (fixed ? p(`You told ${name(v, fixed)} you’d look after them.`, 'small') : ''), {
        'ringside-pick': value => write({ ...d, ringside: value }, 'second'), back
      }, 'jacks');
  }
  if (s.page === 'court') {
    if (!eligible) return back();
    const choices = accused ? ['own', 'deny', ...(v.me.items.card ? ['card'] : []), ...(v.me.cash >= T.drinks ? ['drinks'] : [])] : ['guilty', 'not'];
    const ch = courtCharge(v, v.court);
    return page(s.page, 'Wrestlers’ court', backButton('Everybody') + portrait(v, v.court.who, ch.headline) + p(ch.body, 'say') +
      p(`${ch.brought} ${ch.cost}`) + reminder(['vote']) +
      choices.map(k => control('vote', VOTE[k], courtVoteNote(v, k), k, !!lock.vote && k !== vote, { pressed: k === vote, pic: mentionedFace(v, courtVoteNote(v, k)) })).join(''), {
      vote: value => write({ ...d, vote: value }, 'second'), back
    }, 'court');
  }
  if (s.page === 'moves' && v.myBout && v.rules >= CLOSER_RULES) return movesPage(v, d, move, quiet);
  if (s.page === 'plan') {
    if (!opponent) return back();
    const locksFinish = lock.finish?.value;
    const finishChoices = Array.from(new Set([...v.finishOpts, ...finish, ...(locksFinish ? [locksFinish] : [])]));
    const rope = v.myBout.kind === 'rope';
    const notes = { work: k => WORK_NOTE[k], rough: k => rope ? PULL_NOTE[k] : roughNote(v, k), finish: k => finishNote(v, k, plan.rough), cross: k => CROSS_NOTE[k] };
    const bars = STEPS.map(k => {
      const choices = k === 'finish' ? finishChoices : Object.keys(GROUPS[k]);
      const entries = choices.map(value => {
        const recipient = lieRecipient(value);
        const label = rope && k === 'rough' ? PULL[value] : rope && value === 'kick' ? 'Go for the corner' : rope && value === 'lie' ? 'Give them the corner'
          : recipient ? `For ${name(v, recipient)}` : SHORT[value] || GROUPS[k][value];
        const off = k === 'finish' && !finish.includes(value) || k === 'work' && lock.work && value !== plan.work;
        return [`${k}:${value}`, label, off, recipient && mug(v, recipient, 'tiny')];
      });
      return pickBar('pick', rope && k === 'rough' ? 'How do you pull?' : TITLE[k], entries, `${k}:${plan[k]}`, notes[k](plan[k]));
    }).join('');
    const booking = v.myBout.win === v.seat ? 'You’re booked to win.' : 'You’re booked to lose.';
    const portraits = v.myBout.c ? `<div class="three-plan">${opponents(v.myBout, v.seat).map(id => mug(v, id)).join('')}</div>${p(booking)}` : portrait(v, opponent, booking);
    return page(s.page, '', backButton('Everybody') + portraits + reminder(['work', 'stay', 'kick', 'lie']) +
      (v.rules >= CLOSER_RULES ? control('moves', 'Your moves', Object.values(d.plan.moves || v.me.setMoves).map(moveTitle).join(' · ')) : '') +
      bars + goButton('That’s the plan', 'ok'), {
      moves: () => move('moves'),
      pick: value => {
        const [key, choice] = value.split(':');
        move('plan', {}, { ...d, plan: { ...d.plan, [key]: choice } }, true);
      },
      ok: () => write({ ...d, plan }, 'second'), back
    }, 'curtain', { quiet, keep: true });
  }
  if (s.page === 'night') {
    const ids = v.humans.filter(id => id !== v.seat);
    const beds = ['motel', 'bar', 'car'].map(key => control('bed', BED[key], bedNote(v, key, false), key, false,
      { pressed: d.bed === key, end: key === 'car' ? 'Free' : `$${T.cost[key]}` })).join('');
    const cars = [...ids, v.seat].map(id => faceButton(v, id, 'ride', id === v.seat ? `$${2 * T.petrol} petrol` :
      id === lock.ride?.value ? 'You said yes' : `$${MT.matePetrol} together · $${T.petrol} otherwise`, {
      label: id === v.seat ? 'Just you' : name(v, id), value: id === v.seat ? '' : id,
      pressed: (id === v.seat ? null : id) === ride, off: !!lock.ride && lock.ride.value !== id
    })).join('');
    const bill = d.bill || 'cannot';
    const billRows = due.length ? head('Bills due tonight', `$${due.reduce((n, line) => n + line.n, 0)}`) +
      Object.entries(BILL).map(([k, label]) => control('bill', label, billNote(v, k), k, false, { pressed: bill === k })).join('') : '';
    return page(s.page, 'Where are you sleeping?', backButton('Everybody') +
      `<div class="shape">${p(`Body ${v.me.body}`, 'small')}<div class="meter body"><i style="width:${v.me.body}%"></i></div></div>` +
      beds + '<h3>Who’s in the car?</h3>' + reminder(['ride']) +
      p(`Pick each other or agree by envelope to share. The motel is $${MT.mateMotel} together or $${T.cost.motel} alone.`, 'small dim') +
      `<div class="car${ids.length === 3 ? ' four-seats' : ''}">${cars}</div>` + billRows +
      goButton('That’s tonight', 'ok', '', false, !d.bed || ride === undefined), {
      bed: value => move('night', {}, { ...d, bed: value }, true),
      ride: value => move('night', {}, { ...d, ride: value || null }, true),
      bill: value => move('night', {}, { ...d, bill: value }, true),
      ok: () => write({ ...d, ride, bill }, 'second'), back
    }, 'motel', { quiet, keep: true });
  }
  return back();
}
