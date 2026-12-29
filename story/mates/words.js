import { N } from '../people.js';
import { TOWNS, BURDENS } from '../start.js';

export { BURDENS, TOWNS };
export const name = (v, id) => id ? v.roster[id]?.human ? v.roster[id].name : N(id) : 'Nobody';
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
  stay: 'Stay down as booked', lie: 'Lie down', kick: 'Kick out against the booking', shot: 'A shot at the belt',
  lend: 'Lend me money', vote: 'Vote in court', repay: 'Pay back the loan', ride: 'Ride together', work: 'Agree how to work it', favour: 'Call in a favour'
};
export const NPC = { hang: 'Hang Out', work: 'Agree a plan', stay: ASK.stay, lie: ASK.lie, shot: ASK.shot,
  borrow: 'Ask to borrow $20', repay: ASK.repay, learn: 'Ask about a move' };
export const REASON = {
  opener: 'The opening defence', champ: 'The champion keeps it on the first night', wait: 'They’ve waited longest',
  third: 'The same two have already met twice', promised: 'The champion promised the shot', spotted: 'The booker spotted the dive',
  fewest: 'They’ve had fewer shots', line: 'The order in the line', vacant: 'The belt is vacant', replacement: 'A change to the card',
  mustDefend: 'The office wants the belt back', breakthrough: 'Nobody new has held it yet', fresh: 'The booker wants a change',
  nights: 'Fewer nights with the belt', run: 'The champion has had a run', leader: 'The booker wants to close the gap'
};

export const HOW = [
  'Six shows and one belt. Whoever finishes the most nights as champion wins.',
  'Twice a show you come backstage. On the first visit, do three things. See the booker, use the microphone or put a deal in an envelope.',
  'On the second visit, answer the envelopes. Then plan the whole match and decide where to sleep. Nobody picks moves once the bell rings.',
  'Watch it back and read the Board. On the last page you find out who kept their word, what was paid and who lied.'
];

export const VISIT = [
  ['The front doors are still bolted.', 'Someone has put yesterday’s paper under the cash box.', 'The coat pegs are filling up.', 'The kettle trips the lights in the corridor.', 'The booker has pinned the card through a hole from last year.', 'The cage is in pieces against the wall.'],
  ['The timekeeper winds his watch.', 'Somebody knocks twice on the dressing-room door.', 'The referee puts his coat on a spare chair.', 'Through the wall you hear the first row coming in.', 'A coin rolls under the bottom step.', 'The bolt goes through the cage door.']
];
export const PLAYBACK = {
  opening: ['The floor shifts under the first lock-up.', 'There’s still sawdust on the edge of the mat.', 'A man puts his glass down to watch.', 'Your boots sound loud in the barn.', 'The seats by the aisle fill during the bell.', 'The cage looks smaller from the inside.'],
  middle: ['The ropes are tight enough to sing.', 'Somebody starts the count in the seats.', 'The mirror ball turns above the far corner.', 'You can hear a heel on the bare boards.', 'The far side has stood up.', 'The steel jumps when somebody touches it.'],
  agreement: ['You know how the next hold was meant to go.', 'There’s a moment to make good on the answer.', 'The work comes down to a few inches.', 'The other corner has a choice, same as yours.', 'The two of you meet in the middle again.', 'A promise is worth whatever happens next.'],
  cover: ['A knee catches the canvas.', 'The referee drops by the near rope.', 'A hand comes up on the apron.', 'You hear the first slap across the barn.', 'The referee has a clear view of both shoulders.', 'The cage rattles when they go down.'],
  title: ['Both are in the ring before the belt goes up.', 'The main event starts with the house lights still on.', 'They fold the curtain back for the champion.', 'The belt catches the light from the door.', 'The second row leans into the aisle.', 'The title match has the whole hall on its feet.'],
  pay: ['The first envelope has a crease down the middle.', 'There’s grit on the flap of the envelope.', 'Someone has written the total on the back.', 'The envelope has been folded around the notes.', 'The booker counts the last of the loose change.', 'The money is on the table by the keys.']
};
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
export function claim(v, fact, who = 'you') {
  const subject = name(v, fact.about);
  const person = who === 'you' ? 'you' : name(v, who);
  const text = {
    kick: `${subject} plans to kick out against ${person}`,
    booker: `${subject} has been to the booker${fact.on ? ' about ' + name(v, fact.on) : ''}`,
    paid: `someone is paying ${subject} to beat ${person}`,
    short: `${subject} is short of money`,
    hurt: `${subject} is hurt worse than it looks`,
    receipt: `${subject} has a receipt for ${name(v, fact.on)}`,
    told: `${subject} passed a story to ${name(v, fact.on)}`,
    promised: `${subject} made an offer to ${name(v, fact.on)}`,
    ref: `${subject} paid the referee`,
    finish: `${subject} asked the booker to change a finish`,
    bid: `${subject} bid $${fact.n} on ${LOT[fact.item]?.toLowerCase()}`
  };
  return text[fact.story || fact.k] || `${subject} kept something back`;
}
export function report(v) {
  const r = v.last.publicReport;
  const location = TOWNS[r.town].n.toUpperCase();
  const match = r.main ? `${name(v, r.main.winner)} beat ${name(v, r.main.loser)} in the title match${r.main.how === 'booked' ? ', as booked' : ''}.` : 'No title match.';
  const tin = r.tinPrice ? `Mrs Lamb’s tin took $${r.tinPrice}.` : 'Nothing sold in the tin.';
  const court = r.nextCourtWho ? `${name(v, r.nextCourtWho)} is up in court next.` : 'No case was called for next time.';
  const nights = r.nights.map(p => `${p.name} ${p.nights}`).join(', ');
  return [`SHOW ${r.show}, ${location}. ${match}`, tin, court, `Nights. ${nights}.`].join('\n');
}
export function reckoning(v) {
  const e = v.end;
  const lies = e.lies.map(l => l.kind === 'stir'
    ? `Show ${l.show}. ${name(v, l.by)} told ${name(v, l.to)} that ${claim(v, l, l.to)}. It was false.`
    : `Show ${l.show}. ${name(v, l.by)} told ${name(v, l.to)} yes${l.cash ? ' for $' + l.cash : ''}. ${askText(l.ask, l.val)}. ${l.keptAnyway ? 'They came through anyway.' : 'They never meant it.'}`);
  const votes = e.votes.map(x => `Show ${x.show}. ${name(v, x.voter)} voted ${VOTE[x.vote].toLowerCase()} for ${name(v, x.who)}.`);
  const bids = e.bids.map(x => `Show ${x.show}. ${name(v, x.who)} bid $${x.n} for ${LOT[x.item].toLowerCase()}${x.won ? ' and got it' : ''}.`);
  const changes = e.changes.map(x => `Show ${x.show}. ${name(v, x.by)} got the booking changed. ${name(v, x.win)} was on to win.`);
  const stats = Object.entries(e.stats).map(([id, x]) => `${name(v, id)} · ${x.lies} lies · ${x.kept} kept · $${x.cash} changed hands${e.sorts[id] && v.roster[id].bot ? ' · ' + e.sorts[id] : ''}`);
  return { lies, votes, bids, changes, stats };
}

export function resultLabel(v, r) {
  const finish = r.how === 'chairDQ' ? 'disqualification'
    : r.how === 'booked' ? 'as booked'
    : r.how === 'lie' ? 'gave the finish'
    : r.how === 'shoot' ? 'won the fight' : 'pin against the booking';
  return `${name(v, r.winner)} beat ${name(v, r.loser)} · ${finish} · ${r.stars} stars`;
}

const HEARD = [
  'By the door,', 'Beside the coats,', 'Under the stairs,',
  'At the end of the bench,', 'By the cash box,', 'On the bottom step,',
  'Over the kettle,', 'Across the locker room,', 'From the corridor,',
  'Next to the folded chairs,', 'Behind the curtain,', 'At the fire door,',
  'By the noticeboard,', 'Under the broken light,', 'At the end of the hall,',
  'Beside the cage panels,', 'From the dressing room,', 'Near the back exit,'
];
export function instantWords(v, slot, action, answer) {
  const lead = HEARD[(v.show - 1) * 3 + slot];
  if (action.do === 'mic') return `${lead} you can hear ${answer.ok ? 'the hall answer you' : 'people still talking'}.`;
  const who = name(v, action.who);
  if (action.k === 'hang') {
    return answer.fact ? `${lead} ${who} says ${claim(v, answer.fact)}.` : `${lead} ${who} has heard nothing you can use.`;
  }
  return `${lead} ${who} says ${answer.ok ? 'yes' : 'no'}.`;
}
