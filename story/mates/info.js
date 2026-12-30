// Explanations, costs, envelope descriptions, court charges, tin details and booking reasons for six shows.
import { SHOWS, T } from '../../rules/table.js';
import { tourLength, CLOSER_RULES, MT } from '../../mates/table.js';
import { envKey } from '../../mates/choices.js';
import { claimOf } from '../../mates/facts.js';
import { charge } from '../court.js';
import { PART } from '../moves.js';
import { BURDENS, TOWNS } from '../start.js';
import { cap, claim, name, offerText, pronoun, REF, vb, who, WORK } from './words.js';

export const WORK_NOTE = {
  easy: '40% less wear, half a star less. Over −2, Office −2.',
  crowd: 'Ordinary wear and stars.',
  allout: '40% more wear, twice the injury risk. Up to a star more, Over +3, Office +2.'
};

export function roughNote(v, k) {
  if (k === 'clean') return 'By the book. No receipts, no trouble with the referee.';
  if (k === 'stiff') return `Takes ${MT.stiff.body} off their Body. Settles a receipt, or gives them one for you.`;
  const over = v.me.side === 'heel' ? `Over +${MT.dirty.heelOver}` : `Over −${Math.abs(MT.dirty.faceOver)}`;
  return `+${MT.dirty.power} in a real fight. ${over}. If ${REF[v.card.ref]} sees it, Office −${Math.abs(MT.dirty.seenOffice)}.`;
}

export function finishNote(v, k) {
  const b = v.myBout;
  if (k === 'booked') return b?.win === v.seat ? 'Take the win as booked.' : 'Stay down as booked.';
  if (k === 'kick') {
    const off = Math.abs(b?.title ? MT.kickOfficeTitle : MT.kickOfficeOther);
    return `About ${Math.round(v.kickOdds * 100)}%, if they fight fair. Costs ${off} Office, ${Math.abs(MT.kickWord)} Word, a receipt and court.`;
  }
  if (k === 'chair') {
    const over = v.me.side === 'face' ? `, ${Math.abs(MT.chairFaceOver)} Over` : '';
    return `Once a tour. If seen, keep the belt, lose ${Math.abs(MT.chairOffice)} Office${over} and face court.`;
  }
  return `Give them the pin. ${Math.round(MT.lieCaught * 100)}% the booker spots it (Office −${Math.abs(MT.lieOffice)}, Over −4).`;
}

export const CROSS_NOTE = {
  hit: `+${MT.cross.hit.power} in a real fight. Body −${Math.abs(MT.cross.hit.body)} each, ${Math.round(MT.cross.hit.hurtChance * 100)}% to hurt them, Word −${Math.abs(MT.cross.hit.word)}.`,
  fight: 'Ordinary odds in a fight. No extra wear or Word lost.',
  take: `−${Math.abs(MT.cross.take.power)} in a real fight. Word +${MT.cross.take.word}, and their case goes to court for certain.`
};

export function bedNote(v, k, price = true) {
  const note = sleepNote(k, price);
  return v.rules >= CLOSER_RULES && v.myBout ? `${note} Tonight’s match puts ${T.tired} Burnout on.` : note;
}

function sleepNote(k, price) {
  if (k === 'motel') return `${price ? `$${T.cost.motel} ($${MT.mateMotel} sharing a car). ` : ''}Body +${T.heal.motel}, Burnout −${Math.abs(T.ease.motel)} (−4 more with a mate).`;
  if (k === 'bar') return `${price ? `$${T.cost.bar}. ` : ''}Body +${T.heal.bar}, Burnout −${Math.abs(T.ease.bar)}.`;
  return `${price ? 'Free. ' : ''}Body +${T.heal.car}, Burnout +${T.ease.car}.`;
}

export function bookerNote(v, k) {
  if (k === 'belt') return `Office +${MT.bookerBeltOffice} and moves you up the line. He’ll tell you before the bell.`;
  if (k === 'finish') return `${v.me.items.watch ? `${Math.round(MT.bookerFinishWatch * 100)}% with your gold watch (he keeps it).` : 'Odds go by your Office.'} He’ll tell you before the bell.`;
  return `Office +${MT.bookerErrandOffice}, Body −${Math.abs(MT.bookerErrandBody)}.`;
}

export const MIC_NOTE = {
  call: `If it lands, Over +${MT.micOver} and moves you up the line. Miss and Over −2.`,
  sell: `If it lands, Over +${MT.micOver}. Miss and Over −2.`
};

export const REF_NOTE = `$${MT.refCost} if Teddy takes it. +${MT.refPower} in a real fight. He’ll tell you before the bell.`;

export function doctorNote(v, k) {
  if (k === 'pill') return `$${T.pill.cost}. Lets you wrestle tonight; Body −${Math.abs(T.pill.after)} in the morning.`;
  return `No pay tonight.${v.champ === v.seat ? ' You lose the belt.' : ''}`;
}

export const BILL_NOTE = {
  part: 'Pay what you have (needs a third). The unpaid amount goes up 20%.',
  booker: `Office −5. He pays it; you owe him $${T.owed} in two shows.`,
  cannot: 'First time is a warning (Burnout +6). Second time, it happens.'
};

export function billNote(v, kind) {
  if (kind === 'booker' && v.show >= 5) {
    return `Office −5. He pays it and you owe him $${T.owed} when the tour closes.`;
  }
  return BILL_NOTE[kind];
}

export function courtVoteNote(v, k) {
  const acc = v.court?.who;
  const by = v.court?.by;
  if (k === 'own') return `$${T.fine} fine and Word −2. No vote.`;
  if (k === 'deny') return `They vote. Guilty costs $${T.fine} and 8 Word.`;
  if (k === 'drinks') return `$${T.drinks}. Case dropped and Word +2.`;
  if (k === 'card') return `Case thrown out. ${name(v, by)} pays you $15. Used once.`;
  if (k === 'guilty') return `Counts as two votes. Guilty costs ${who(v, acc)} $${T.fine} and 8 Word.`;
  return 'Counts as two votes.';
}

export function courtCharge(v, c) {
  const acc = who(v, c.who, true);
  const pr = pronoun(v, c.who);
  let headline, body;
  if (c.k === 'chair') {
    headline = `${acc} ${vb(acc, 'is', 'are')} up for bringing a chair`;
    body = `${acc} brought a chair into the match with ${who(v, c.by)}.`;
  } else if (c.k === 'cross') {
    headline = `${acc} ${vb(acc, 'is', 'are')} up for crossing ${who(v, c.by)}`;
    body = `${acc} crossed ${who(v, c.by)} in the ring, and ${who(v, c.by)} took it and brought it here.`;
  } else {
    const soloKey = c.k === 'lie' ? 'word' : c.k;
    const raw = charge({}, { who: 'vic', by: 'ox', k: soloKey });
    headline = `${acc} ${vb(acc, 'is', 'are')}${raw.h.slice('Vic’s'.length).replace('himself', pr.himself)}`;
    body = raw.t.replace(/\b(Vic|Ox)( was| has)?\b/g, (match, person, verb, offset) => {
      const id = person === 'Vic' ? c.who : c.by;
      const subject = who(v, id, offset === 0 || raw.t.slice(0, offset).endsWith('. '));
      const agreement = verb === ' was' ? vb(subject, ' was', ' were')
        : verb === ' has' ? vb(subject, ' has', ' have') : '';
      return subject + agreement;
    });
  }
  const brought = c.by === v.seat ? 'You brought the complaint.' : `Brought by ${who(v, c.by)}.`;
  return { headline, body, brought, cost: `Guilty costs $${T.fine} and 8 Word.` };
}

function boutAgainst(v, seatId) {
  const b = v.card.bouts.find(x => x.a === seatId || x.b === seatId);
  if (!b) return null;
  return { bout: b, opp: b.a === seatId ? b.b : b.a };
}

export function envelopeLine(v, e) {
  const from = name(v, e.from);
  const { k, val } = envKey(e);
  const my = boutAgainst(v, v.seat);
  const opp = my ? (my.opp === e.from ? pronoun(v, e.from).him : name(v, my.opp)) : 'your opponent';
  const gift = offerText(e.give);
  const pay = e.give.k === 'cash' ? ` $${e.give.n}.` : e.give.k === 'favour' ? ' For a favour.' : '';
  const lead = e.ask === 'favour' ? `${from} is calling in a favour: ` : `${from} wants you to `;
  const core = {
    stay: `stay down for ${opp} tonight, as booked.`,
    lie: `lie down for ${opp} tonight.`,
    kick: `kick out on ${opp} tonight.`,
    shot: `promise ${pronoun(v, e.from).him} the next shot at your belt.`,
    lend: `lend them $${val}.`,
    vote: `vote ${val === 'guilty' ? 'guilty' : 'not guilty'} on ${who(v, v.court?.who)} in court.`,
    repay: `take back the $${v.money.find(m => m.from === e.from && m.to === v.seat)?.n || ''} owed.`,
    ride: 'share a car tonight.',
    work: `work tonight’s match together (${(WORK[val] || '').toLowerCase()}).`
  }[k] || `${k}.`;
  if (e.ask === 'repay') return `${from} is paying back the loan.`;
  return `${lead}${core}${e.ask === 'favour' ? '' : pay}${!pay && gift ? ` (${gift})` : ''}`;
}

export function envelopeSub(v, e) {
  const { k } = envKey(e);
  const my = boutAgainst(v, v.seat);
  const notes = [];
  if (e.ask === 'favour') notes.push('You owe them a favour, so you can’t say no: only yes, or yes without meaning it.');
  else if (e.give.k === 'favour') notes.push('A favour lets you ask them later for a finish, a shot, a vote or a ride. They won’t be able to say no.');
  else if (e.give.k === 'cash') notes.push(`You keep the $${e.give.n} if you say yes, whatever you do afterwards.`);
  if (k === 'kick') notes.push(`Starts a real fight. Costs ${Math.abs(my?.bout.title ? MT.kickOfficeTitle : MT.kickOfficeOther)} Office, ${Math.abs(MT.kickWord)} Word, a receipt and court.`);
  if (k === 'lie') notes.push(`${Math.round(MT.lieCaught * 100)}% chance the booker spots it (Office −${Math.abs(MT.lieOffice)}, Over −4).`);
  if (k === 'ride') notes.push(`Motel $${MT.mateMotel}, petrol $${MT.matePetrol}, Burnout −4, and you each learn one true thing.`);
  if (k === 'work') notes.push('Keep it together for half a star more and 10% less wear.');
  return notes.join(' ');
}

export function askSub(v, mate, o) {
  const mb = boutAgainst(v, mate);
  const opp = mb ? who(v, mb.opp) : 'their opponent';
  return {
    stay: `${name(v, mate)} is booked to lose to you tonight.`,
    lie: `${name(v, mate)} is booked to beat you tonight. Needs money or a favour.`,
    kick: `Against ${opp} tonight. They’re booked to lose.`,
    shot: 'Next show, if they still have the belt.',
    lend: 'You’ll owe them the money back.',
    vote: `${who(v, v.court?.who, true)} ${vb(who(v, v.court?.who), 'is', 'are')} up in court tonight.`,
    repay: `Settle the $${o.n} you owe ${name(v, mate)}.`,
    ride: `Motel $${MT.mateMotel}, petrol $${MT.matePetrol}, Burnout −4, and you learn something true.`,
    work: 'Keep it together for half a star more and 10% less wear.',
    favour: 'They can’t say no. Ask for a finish, shot, vote, ride or plan.'
  }[o.ask] || '';
}

export const GIVE_NOTE = {
  none: 'Ask for nothing in return.',
  favour: 'They can call it in later for a finish, shot, vote or ride. You can’t say no.',
  cash: 'Leaves your pocket now; comes back if they say no.'
};

export function tinInfo(v) {
  const item = v.tin?.item;
  const target = v.tin?.target ? name(v, v.tin.target) : 'a wrestler';
  return {
    watch: { title: 'The gold watch', desc: `Raises your chance of getting the booker to change a finish to ${Math.round(MT.bookerFinishWatch * 100)}%. He keeps it either way.`, pic: 'watch' },
    coach: { title: 'A coachload of fans', desc: v.show < tourLength(v)
      ? 'Next show, Over +6 and a louder crowd in your match.' : 'The tour ends tonight. The bonus won’t be used.', pic: 'coach' },
    photo: { title: `A photograph of ${target}`, desc: `Show it to ${target} and they can’t say no to you, once.`, pic: 'photo' },
    lesson: { title: 'A lesson', desc: `+${MT.lessonPower} in every real fight for the rest of the tour.`, pic: 'lesson' },
    diary: { title: 'A page out of the diary', desc: 'One true thing a mate has done and not told anybody.', pic: 'receipt' }
  }[item];
}

export function bookingReasons(v) {
  const { challenger, challengerWhy, challengerDetail, winner, winnerWhy } = v.card.why;
  const out = [];
  if (challengerWhy === 'opener') {
    out.push('Vic defends against Silk on opening night, and Vic is booked to keep it.');
    return out;
  }
  if (challengerWhy === 'vacant') {
    out.push('The belt is vacant, so the top two fit wrestlers go for it.');
  } else if (challenger) {
    const ch = who(v, challenger, true);
    const pr = pronoun(v, challenger);
    const has = vb(pr.He, 'has', 'have');
    const is = vb(pr.He, 'is', 'are');
    const gets = vb(ch, 'gets', 'get');
    const sinceTown = challengerDetail && SHOWS[challengerDetail - 1] ? TOWNS[SHOWS[challengerDetail - 1].town].n : '';
    const line = {
      wait: sinceTown
        ? (challenger === v.seat ? `You haven’t had a shot since ${sinceTown}.` : `${ch}. ${pr.He} ${has}n’t had a shot since ${sinceTown}.`)
        : (challenger === v.seat ? 'You’ve waited longest without a shot.' : `${ch}. ${pr.He} ${has} waited longest without a shot.`),
      third: `${ch} steps in. The same two people can’t meet for the belt three times running.`,
      promised: `${ch} ${gets} the shot. The champion promised ${pr.him} next.`,
      spotted: `${ch} ${gets} the shot. The booker spotted last night’s dive.`,
      fewest: `${ch} ${gets} the shot. ${pr.He} ${has} had fewer title matches than the rest.`,
      line: `${ch} ${gets} the shot. ${pr.He} ${is} next in the line.`,
      replacement: `${ch} ${vb(ch, 'steps', 'step')} into the title match after a withdrawal.`
    }[challengerWhy] || `${ch} ${gets} the shot.`;
    out.push(line);
  }
  if (winner) {
    const w = who(v, winner, true);
    const pr = pronoun(v, winner);
    const is = vb(w, 'is', 'are');
    const has = vb(pr.He, 'has', 'have');
    const wLine = {
      mustDefend: `${w} ${is} booked to take the belt back for the office.`,
      spotted: `${w} ${is} booked to take the belt after the dive.`,
      breakthrough: `${w} ${is} booked to win. Nobody new has held the belt yet.`,
      fresh: `${w} ${is} booked to win. The booker wants a fresh champion.`,
      nights: `${w} ${is} booked to win. ${pr.He} ${has} fewer nights with the belt.`,
      run: `${w} ${is} booked to win. The champion has held it long enough.`,
      leader: `${w} ${is} booked to win. The booker wants to close the gap at the top.`,
      line: `${w} ${is} booked to win on the strength of the line.`
    }[winnerWhy] || `${w} ${is} booked to win.`;
    out.push(wLine);
  }
  return out;
}

export function replyLine(v, r) {
  const { k, val } = envKey(r);
  const what = {
    stay: 'staying down tonight',
    lie: 'lying down tonight',
    kick: 'kicking out tonight',
    shot: 'a shot at the belt',
    lend: `lending you $${val}`,
    vote: `voting ${val === 'guilty' ? 'guilty' : 'not guilty'} in court`,
    repay: 'taking back the money you owed',
    ride: 'riding together',
    work: `working the match (${WORK[val]?.toLowerCase() || val})`
  }[k] || k;
  const fav = r.ask === 'favour' ? 'your favour: ' : '';
  return `${name(v, r.to)} said ${r.answer} to ${fav}${what}.`;
}

export function youSummary(v) {
  const me = v.me;
  const bills = v.bills.map(b => {
    const label = b.who === 'burden' ? BURDENS[me.burden][3] : b.who === 'booker' ? 'The booker' : 'The man in the alley';
    const when = b.due > 6 ? 'outstanding when the tour closes'
      : b.due <= v.show ? 'due tonight' : `due after show ${b.due}`;
    return `$${b.n} to ${label.replace(/^The /, 'the ')} · ${when}`;
  });
  const money = v.money.map(m => m.from === v.seat ? `You owe ${name(v, m.to)} $${m.n}` : `${name(v, m.from)} owes you $${m.n}`);
  const favours = v.favours.map(f => f.from === v.seat ? `You owe ${name(v, f.to)} a favour` : `${name(v, f.from)} owes you a favour`);
  const receipts = v.receipts.map(r => r.by === v.seat ? `You’ve got a receipt for ${name(v, r.on)}` : `${name(v, r.by)} has a receipt for you`);
  const bag = [];
  if (me.items.watch) bag.push('A gold watch (85% to change a finish)');
  if (me.items.card) bag.push('A solicitor’s card (dismisses court once)');
  if (me.items.lesson) bag.push(`A lesson (+${MT.lessonPower} in every real fight)`);
  if (me.items.photo) bag.push(`A photograph of ${name(v, me.items.photo)} (one guaranteed yes)`);
  if (me.coach) {
    const when = me.coach === 'tonight' ? 'here tonight' : v.show < tourLength(v) ? 'next show' : 'unused';
    bag.push(`A coachload of fans (${when})`);
  }
  const hurt = Object.keys(me.hurt || {}).filter(k => me.hurt[k]).map(k => PART[k] || k);
  const facts = v.facts.map(f => {
    const c = claimOf(f);
    return c ? cap(claim(v, { ...f, ...c })) + '.' : '';
  }).filter(Boolean);
  return { bills, money, favours, receipts, bag, hurt, facts };
}
