import { CLOSER_RULES, SHOW_COUNT, boutSeats, tourLength } from '../../mates/table.js';
import { cap, N, WHO } from '../people.js';
import { FACE } from '../faces.js';
import { TOWNS, BURDENS } from '../start.js';

export { BURDENS, TOWNS, cap };
export const name = (v, id) => id ? v.roster[id]?.human ? v.roster[id].name : N(id) : 'Nobody';
export const who = (v, id, start = false, pub = false) => (!pub && id === v.seat ? (start ? 'You' : 'you') : name(v, id));
export const vb = (subj, sg, pl) => (subj === 'You' || subj === 'you' ? pl : sg);
export function pronoun(v, id, pub = false) {
  if (!pub && id === v.seat) return { he: 'you', him: 'you', his: 'your', He: 'You', His: 'Your', himself: 'yourself' };
  const p = v.roster[id];
  if (p?.human) {
    const h = FACE[p.face]?.he || 'he';
    return h === 'she'
      ? { he: 'she', him: 'her', his: 'her', He: 'She', His: 'Her', himself: 'herself' }
      : { he: 'he', him: 'him', his: 'his', He: 'He', His: 'His', himself: 'himself' };
  }
  const w = WHO[id] || { he: 'he', him: 'him', his: 'his' };
  return { ...w, He: cap(w.he), His: cap(w.his), himself: w.he === 'she' ? 'herself' : 'himself' };
}
export function seatHash(v) {
  const s = `${v.seat}|${v.humans.map(id => v.roster[id]?.name || id).join('|')}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
// Two banks of six. A show uses one slot throughout playback, even after a reload.
export const tourOffset = v => (v.shelf ?? ((v.tourNumber || 1) - 1) % 2) * SHOW_COUNT;
export const proseIndex = (v, show, offset = 0) => (seatHash(v) + show - 1 + offset) % SHOW_COUNT + tourOffset(v);
export const WORK = { easy: 'Take it easy', crowd: 'Work the crowd', allout: 'Go all out' };
export const ROUGH = { clean: 'Clean', stiff: 'Stiff', dirty: 'Something dirty' };
export const FINISH = { booked: 'Keep the booking', kick: 'Kick out and fight for it', chair: 'Try the chair', lie: 'Lie down' };
export const CROSS = { hit: 'Hit back for real', fight: 'Fight for the finish', take: 'Take it, and keep the receipt' };
export const BED = { motel: 'The motel', car: 'The car', bar: 'The bar' };
export const BILL = { cannot: 'Say you haven’t got it', part: 'Pay part', booker: 'Ask the booker' };
export const VOTE = { guilty: 'Guilty', not: 'Not guilty', own: 'Own up', deny: 'Deny it', card: 'Hand over the solicitor’s card', drinks: 'Buy the drinks' };
export const REPLY = { yes: 'Yes', no: 'No', fake: 'Say yes, and don’t mean it' };
export const LOT = { watch: 'The gold watch', coach: 'A coachload', photo: 'A photograph', lesson: 'A lesson', diary: 'A page out of the diary' };
export const REF = { teddy: 'Teddy', norris: 'Norris', dot: 'Dot' };
export const ASK = {
  ringside: 'Look after me at ringside',
  stay: 'Stay down as booked', lie: 'Lie down', kick: 'Kick out against the booking', shot: 'A shot at the belt',
  lend: 'Lend me money', vote: 'Vote in court', repay: 'Pay back the loan', ride: 'Ride together', work: 'Agree how to work it', favour: 'Call in a favour'
};
export const NPC = { hang: 'Hang Out', work: 'Agree a plan', stay: ASK.stay, lie: ASK.lie, shot: ASK.shot,
  borrow: 'Ask to borrow $20', repay: ASK.repay, learn: 'Ask about a move' };
export const HOW = [
  'Six shows and one belt. Whoever finishes the most nights as champion wins.',
  'Twice a show you come backstage. On the first visit, do three things. See the booker, use the microphone or put a deal in an envelope.',
  'On the second visit, answer the envelopes. Then plan the whole match and decide where to sleep. Nobody picks moves once the bell rings.',
  'Watch it back and read the Board. On the last page you find out who kept their word, what was paid and who lied.'
];

export const VISIT = [
  [
    'The front doors are still bolted and the hall smells of floor polish.',
    'Someone has wedged yesterday’s paper under the cash box.',
    'The coat pegs are filling up and somebody’s boots are already on the radiator.',
    'The kettle trips the strip light in the corridor twice before it boils.',
    'The booker has pinned tonight’s card through a nail hole from last winter.',
    'The cage panels are stacked four deep against the far wall.',
    'The man at the door is sorting the float into saucers. One saucer has a chip in it.',
    'A programme has been left on the radiators. The ink has warmed up first.',
    'The key to the dressing room is on a bit of wood too large to pocket.',
    'The curtain is tied back with a spare bootlace while they sweep the steps.',
    'The tea urn ticks as it warms. Nobody’s found cups for it yet.',
    'The cage panels are laid out against the wall in the order they go up.'
  ],
  [
    'The timekeeper winds his watch and checks the bell hammer twice.',
    'Somebody knocks twice on the dressing-room door to say five minutes.',
    'The referee lays his coat neatly over a spare folding chair.',
    'Through the brick wall you can hear the first three rows finding their seats.',
    'A stray coin rolls under the bottom step and stops against a boot.',
    'The caretaker slides the iron bolt home on the cage door.',
    'The announcer tries the names without the microphone. The one he gets wrong gets a second go.',
    'There’s a light under the pay office door, and the sound of a drawer going shut.',
    'The dressing-room clock is fast. Tonight everybody’s going by it anyway.',
    'The referee comes down the passage with the whistle in his coat and the coat over his arm.',
    'Someone sets two cups down on the stairs and goes back for the others.',
    'The man with the cage key stands beside the timekeeper and tries it in the lock.'
  ]
];

export const visitProse = v => VISIT[v.visit - 1][(v.show - 1) % SHOW_COUNT + tourOffset(v)];

export function askText(ask, val) {
  return ask === 'lend' ? `Lend me $${val}`
    : ask === 'work' ? WORK[val]
    : ask === 'vote' ? `Vote ${VOTE[val].toLowerCase()}`
    : ask === 'favour' ? `Favour owed · ${askText(...val.split(':'))}`
    : ASK[ask];
}
export function offerText(give) {
  return give.k === 'cash' ? `$${give.n}` : give.k === 'favour' ? 'a favour' : '';
}
export function claim(v, fact, listener = 'you', pub = false) {
  const subject = who(v, fact.about, false, pub);
  const person = listener === 'you' && !pub ? 'you' : who(v, listener, false, pub);
  const target = fact.on ? who(v, fact.on, false, pub) : person;
  const is = vb(subject, 'is', 'are');
  const has = vb(subject, 'has', 'have');
  const text = {
    cards: `${subject} cheated at cards`,
    kick: `${subject} ${vb(subject, 'plans', 'plan')} to kick out against ${person}`,
    card: fact.on ? `${subject} ${has} ${target} on tonight’s card` : `${subject} ${vb(subject, 'is', 'are')} off the card tonight`,
    booker: `${subject} ${has} been to the booker${fact.on ? ' about ' + target : ''}`,
    paid: `someone is paying ${subject} to beat ${person}`,
    short: `${subject} ${is} short of money`,
    hurt: `${subject} ${is} hurt worse than it looks`,
    receipt: `${subject} ${has} a receipt for ${target}`,
    told: `${subject} passed a story to ${target}`,
    promised: `${subject} made an offer to ${target}`,
    ref: `${subject} paid the referee`,
    finish: `${subject} asked the booker to change a finish`,
    bid: `${subject} bid $${fact.n} on ${LOT[fact.item]?.toLowerCase()}`
  };
  return text[fact.story || fact.k] || `${subject} kept something back`;
}
export function report(v) {
  const r = v.last.publicReport;
  const location = TOWNS[r.town].n.toUpperCase();
  const match = r.main?.wrestlers ? `${name(v, r.main.winner)} won the title match with ${r.main.wrestlers.filter(id => id !== r.main.winner).map(id => name(v, id)).join(' and ')}.` : r.main ? `${name(v, r.main.winner)} beat ${name(v, r.main.loser)} in the title match${r.main.how === 'booked' ? ', as booked' : ''}.` : 'No title match.';
  const tin = r.tinPrice ? `Mrs Lamb’s tin took $${r.tinPrice}.` : 'Nothing sold in the tin.';
  const nextWho = r.nextCourtWho ? name(v, r.nextCourtWho) : '';
  const court = r.show === tourLength(v) ? 'That’s the last of the six shows.'
    : nextWho ? `${nextWho} ${vb(nextWho, 'is', 'are')} up in court next.`
    : 'No case was called for next time.';
  const nights = r.nights.map(p => `${p.name} ${p.nights}`).join(', ');
  const ringside = r.ringside?.length ? ' ' + r.ringside.map(({ by, on }) =>
    on ? `${name(v, by)} looked after ${name(v, on)}.` : `${name(v, by)} stayed fair.`).join(' ') : '';
  return [`SHOW ${r.show}, ${location}. ${match}${ringside}`, tin, court, `Nights. ${nights}.`].join('\n');
}

function pastClaim(v, fact, listener, pub) {
  const subject = who(v, fact.about, false, pub);
  const person = listener === 'you' && !pub ? 'you' : who(v, listener, false, pub);
  const target = fact.on ? (fact.on === listener ? (listener === 'you' && !pub ? 'you' : pronoun(v, listener, pub).him) : who(v, fact.on, false, pub)) : person;
  const was = vb(subject, 'was', 'were');
  const k = fact.story || fact.k;
  return {
    kick: `${subject} planned to kick out against ${person}`,
    booker: `${subject} had been to the booker${fact.on ? ' about ' + target : ''}`,
    paid: `someone was paying ${subject} to beat ${person}`,
    short: `${subject} ${was} short of money`,
    hurt: `${subject} ${was} hurt worse than it looked`,
    receipt: `${subject} had a receipt for ${target}`,
    told: `${subject} had passed a story to ${target}`,
    promised: `${subject} had made an offer to ${target}`,
    ref: `${subject} had paid the referee`,
    finish: `${subject} had asked the booker to change a finish`,
    bid: `${subject} had bid $${fact.n} on ${LOT[fact.item]?.toLowerCase()}`
  }[k] || `${subject} had kept something back`;
}

function lieAction(ask, val, recipient) {
  const [k, sub] = ask === 'favour' && val ? val.split(':') : [ask, val];
  return {
    stay: 'to stay down',
    lie: 'to lie down',
    kick: 'to kick out',
    shot: `to give ${recipient} a shot at the belt`,
    ringside: 'to look after you at ringside',
    lend: `to lend $${sub}`,
    vote: `to vote ${sub === 'guilty' ? 'guilty' : 'not guilty'}`,
    repay: 'to pay back the loan',
    ride: 'to share a car',
    work: `to ${WORK[sub]?.toLowerCase() || 'work the match as agreed'}`
  }[k] || `to ${k}`;
}

function groupByShow(lines) {
  const shows = new Map();
  for (const line of lines) {
    const cut = line.indexOf('. ');
    const text = line.slice(cut + 2);
    const list = shows.get(text) || [];
    list.push(line.slice(5, cut));
    shows.set(text, list);
  }
  return Array.from(shows, ([line, list]) => list.length === 1 ? `Show ${list[0]}. ${line}`
    : `Shows ${list.slice(0, -1).join(', ')} and ${list.at(-1)}. ${line}`);
}

export function reckoning(v, pub = false) {
  const e = v.end;
  const lies = e.lies.map(l => {
    const by = who(v, l.by, true, pub);
    const to = who(v, l.to, false, pub);
    const pr = pronoun(v, l.by, pub);
    if (l.kind === 'cards') return `Show ${l.show}. ${by} cheated at cards and got away with it.`;
    if (l.kind === 'stir') {
      const aboutPr = pronoun(v, l.about, pub);
      const k = l.story || l.k;
      const deny = k === 'paid' ? 'Nobody was.'
        : ['short', 'hurt'].includes(k) ? `${aboutPr.He} ${vb(aboutPr.He, 'wasn’t', 'weren’t')}.`
        : ['receipt', 'kick'].includes(k) ? `${aboutPr.He} didn’t.`
        : `${aboutPr.He} hadn’t.`;
      return `Show ${l.show}. ${by} told ${to} that ${pastClaim(v, l, l.to, pub)}. ${deny}`;
    }
    const act = lieAction(l.ask, l.val, pronoun(v, l.to, pub).him);
    const deal = l.cash ? `${by} took $${l.cash} from ${to} ${act}.`
      : l.ask === 'favour' ? `${by} took ${to === 'you' ? 'your' : `${to}’s`} favour ${act}.`
      : `${by} told ${to} ${pr.he}’d ${act.slice(3)}.`;
    const end = l.keptAnyway ? `${pr.He} meant to cross ${to}, then came through anyway.` : `${pr.He} never meant to.`;
    return `Show ${l.show}. ${deal} ${end}`;
  });
  const votes = e.votes.map(x => `Show ${x.show}. ${who(v, x.voter, true, pub)} voted ${VOTE[x.vote].toLowerCase()} on ${who(v, x.who, false, pub)}.`);
  const bids = e.bids.map(x => `Show ${x.show}. ${who(v, x.who, true, pub)} bid $${x.n} for ${LOT[x.item].toLowerCase()}${x.won ? ' and took it' : ''}.`);
  const changes = e.changes.map(x => {
    const win = who(v, x.win, true, pub);
    return `Show ${x.show}. ${who(v, x.by, true, pub)} got the booking changed. ${win} ${vb(win, 'was', 'were')} on to win.`;
  });
  const stats = Object.entries(e.stats).map(([id, x]) => `${name(v, id)} · ${x.lies} ${x.lies === 1 ? 'lie' : 'lies'} · ${x.kept} kept · $${x.cash} changed hands${e.sorts[id] && v.roster[id].bot ? ' · ' + e.sorts[id] : ''}`);
  const report = lines => v.rules >= CLOSER_RULES ? groupByShow(lines) : lines;
  return { lies: report(lies), votes: report(votes), bids: report(bids), changes: report(changes), stats };
}

export function resultLabel(v, r, local = false) {
  if (r.kind === 'rope') {
    const winner = who(v, r.winner, true, !local);
    return `${winner} ${vb(winner, 'gets', 'get')} the fourth corner first against ${who(v, r.loser, false, !local)} · ${r.stars} stars`;
  }
  if (r.c) {
    const winner = who(v, r.winner, true, !local);
    const other = boutSeats(r).filter(id => id !== r.winner).map(id => who(v, id, false, !local));
    return `${winner} ${vb(winner, 'wins', 'win')} against ${other.join(' and ')} · ${r.stars} stars`;
  }
  const finish = r.how === 'chairDQ' ? 'disqualification'
    : r.how === 'booked' ? 'as booked'
    : r.how === 'lie' ? 'gave the finish'
    : r.how === 'shoot' ? 'won the fight' : 'pin against the booking';
  return `${who(v, r.winner, true, !local)} beat ${who(v, r.loser, false, !local)} · ${finish} · ${r.stars} stars`;
}
