// Words for working the match: asking behind the curtain, facts, halfway choices, and beats.
import { MOVE, PART } from './moves.js';
import { TOWNS } from './start.js';
import { cap, fill, N, num, obj, poss, turn, WHO } from './people.js';
import { WORK } from '../rules/table.js';
import { ASK_AGAIN, DUE, KEPT, PRES_KEPT, WORK_NO } from './work-lines.js';
import { BOTH_BROKE, THEY_BROKE, YOU_BROKE } from './work-breaks.js';

const ODDS = { yes: '{He}’d probably say yes', maybe: '{He} might', doubt: 'You’d have to be lucky', no: 'Not a chance yet' };

// Each of the eleven in their own voice, for each plan they'd ask for.
export const ASKS = {
  vic: {
    safe: '“I’ve got a daughter getting married on Sunday,” says Vic. “I’d like to walk her in. Not be wheeled.”',
    house: '“Give them something to talk about on the bus,” says Vic. “We can sit down tomorrow.”',
    long: '“Take your time with it,” says Vic. “There’s no prize for being back in the shower first.”',
    knee: '“Work the {P},” says Vic. “They’ve seen the strapping. Don’t actually touch it.”',
    strong: '“Let me get close once,” says Vic. “They paid to see a match, not a burial.”'
  },
  silk: {
    safe: '“No heroics,” says Silk. “I’ve got a suit in the car that doesn’t fit over bandages.”',
    house: '“Let’s steal the night,” says Silk. “The rest of the card’s half asleep.”',
    long: '“Stretch it out,” says Silk. “The booker likes to think he’s getting his money’s worth.”',
    knee: '“Go for the {P},” says Silk. “They’ll love it. Not actually the {P}. Near the {P}.”',
    strong: '“Make it look close,” says Silk. “Somebody in the front row’s got a camera.”'
  },
  colt: {
    safe: '“Keep it tidy,” says Colt. “I’m still sore from the last hall.”',
    house: '“Let’s wake them up,” says Colt. “I’ve got my good boots on.”',
    long: '“Give it twenty minutes,” says Colt. “I want to see if I’ve got the lungs for it.”',
    knee: '“Stay on the {P},” says Colt. “Makes sense for the crowd. Just keep it light.”',
    strong: '“Let me fight back a bit,” says Colt. “I’ll make your finish look like a lorry.”'
  },
  birdie: {
    safe: '“Watch the landing tonight,” says Birdie. “This ring’s got a board loose on the left.”',
    house: '“There’s a balcony,” says Birdie. You both look at it. “I’m only saying that there’s a balcony.”',
    long: '“Go twenty,” says Birdie. “You can’t tell a story in four minutes.”',
    knee: '“Take the {P},” says Birdie. “Sell it to the back row, and leave the joint alone.”',
    strong: '“Give them a near thing,” says Birdie. “Nobody cheers a beat unless it could’ve gone either way.”'
  },
  ox: {
    safe: '“Easy tonight,” says Ox. “My ribs still click when I cough.”',
    house: '“Let’s make a racket,” says Ox. “They’ve been quiet since the opener.”',
    long: '“Slow and heavy,” says Ox. “Give the old boys something to nod at.”',
    knee: '“Go at the {P},” says Ox. “Keep your weight off it. I’ll do the shouting.”',
    strong: '“My mum’s in,” says Ox. “Could I nearly win?”'
  },
  presidente: {
    safe: '“Tonight we display restraint,” says El Presidente. “It is the harder art.”',
    house: '“Tonight we make history,” says El Presidente. “I have made it before. I will show you where to stand.”',
    long: '“We give them an epic,” says El Presidente. “Let the timekeeper earn his seat.”',
    knee: '“Attack the {P},” says El Presidente. “With precision, not malice. I will instruct the crowd when to gasp.”',
    strong: '“A worthy struggle,” says El Presidente. “The public expects my opponent to show courage.”'
  },
  rev: {
    safe: '“Keep both hands open,” says Rev. “We’ve got three more nights before Sunday.”',
    house: '“Raise the roof,” says Rev. “Let them hear us from the car park.”',
    long: '“Give them half an hour,” says Rev. “Some of them have come on a bus.”',
    knee: '“Work the {P},” says Rev. “Tell a plain story and nobody needs a doctor.”',
    strong: '“Let whoever’s going down keep their dignity,” says Rev. “It’s better for business.”'
  },
  dutch: {
    safe: '“Don’t get clever,” says Dutch. “We’ve both got miles to drive after this.”',
    house: '“Go hard,” says Dutch. “If the ropes don’t rattle, nobody buys a programme.”',
    long: '“Drag it out,” says Dutch. “Let them earn their tea at the interval.”',
    knee: '“Lean on the {P},” says Dutch. “Make it look ugly. Keep it clean.”',
    strong: '“Give them a fight,” says Dutch. “A soft win doesn’t help either of us.”'
  },
  apollo: {
    safe: '“Keep it clean,” says Apollo. “I’ve got six dates and a flight home.”',
    house: '“Give them a main event,” says Apollo. “They paid to remember tonight.”',
    long: '“Take it deep,” says Apollo. “Let them see proper holds.”',
    knee: '“Tell it round the {P},” says Apollo. “Sharp and safe. No marks.”',
    strong: '“I’ll give you plenty,” says Apollo. “People should leave talking about you.”'
  },
  matron: {
    safe: '“Watch the head,” says the Matron. “I’ve no time for a nurse’s queue.”',
    house: '“Wake this hall up,” says the Matron. “Half of them are still in their coats.”',
    long: '“Make it a proper bout,” says the Matron. “Twenty minutes, and let the booker watch.”',
    knee: '“Play the {P},” says the Matron. “They’ll buy every grimace. Keep your boots off it.”',
    strong: '“No walkovers,” says the Matron. “Make the finish mean something.”'
  },
  chip: {
    safe: '“Take it easy on me,” says Chip. “My uncle’s watching, and I’ve got a dinner tomorrow.”',
    house: '“Let’s do something big,” says Chip. “I’ve been practising a fall off the apron.”',
    long: '“Let’s go long,” says Chip. “My uncle says that’s how the main-eventers do it.”',
    knee: '“Go after the {P},” says Chip. “Just tell me when to shout.”',
    strong: '“Make me look good,” says Chip. “Even if I’m going down, make it look close.”'
  }
};

const singular = part => part === 'knees' ? 'knee' : PART[part] || part;

export function planName(S, plan, target, part) {
  const m = S.match;
  if (plan === 'safe') return 'Look after each other';
  if (plan === 'house') return 'Tear the house down';
  if (plan === 'long') return 'Go long';
  if (plan === 'knee') {
    const whose = target === m.id ? 'your' : WHO[target].his;
    return `Work ${whose} bad ${singular(part)}`;
  }
  const loser = m.booked === 'win' ? obj(m.x) : 'you';
  return `Make ${loser} look strong`;
}

export function planEffect(S, plan) {
  const m = S.match, loser = m.booked === 'win' ? N(m.x) : 'You', winner = m.booked === 'win' ? 'Your' : cap(poss(m.x));
  if (plan === 'safe') return `Risk down ${m.work?.pre ? 50 : Math.round((1 - WORK.safe.risk) * 100)}%. Body down ${WORK.safe.body} less each. Noise down ${-WORK.safe.noise}.`;
  if (plan === 'house') return `Noise up ${WORK.house.noise}. Body down ${-WORK.house.body} for both. Moves are ${Math.round((WORK.house.risk - 1) * 100)}% riskier.`;
  if (plan === 'long') return `Noise up ${WORK.long.noise}, Office up ${WORK.long.office} each. Body down ${-WORK.long.body}, Burnout up ${WORK.long.burn}.`;
  if (plan === 'knee') return `Noise up ${WORK.knee.noise}, and nobody’s touched.`;
  return `${loser} ${loser === 'You' ? 'lose' : 'loses'} no Over and ${loser === 'You' ? 'like' : 'likes'} the winner more. ${winner} Word up ${WORK.strong.word}.`;
}

export function askWords(S) {
  const m = S.match, w = m.work, x = m.x;
  const line = w.askN ? turn(ASK_AGAIN[w.theirs], w.askN - 1) : (ASKS[x]?.[w.theirs] || ASKS.vic[w.theirs]);
  return fill(line.replace(/\{P\}/g, singular(w.part || 'knees')), { X: x });
}

export function factLines(S) {
  const m = S.match, x = m.x;
  return (m.work?.facts || []).map(f => {
    if (f.k === 'broke') return fill(f.on === m.id ? `{He} caught you with one at ${TOWNS[f.town].n}.` : `{He} caught ${obj(f.on)} with one at ${TOWNS[f.town].n}.`, { X: x }).replace(/^./, c => c.toUpperCase());
    if (f.k === 'kept') return fill(`Kept {his} last ${num(f.n)}.`, { X: x });
    if (f.k === 'keptOne') return fill(f.on === m.id ? `Kept it with you at ${TOWNS[f.town].n}.` : `Kept {his} last one, with ${obj(f.on)}.`, { X: x });
    if (f.k === 'theirReceipt') return fill('{He}’s still got a receipt for you.', { X: x }).replace(/^./, c => c.toUpperCase());
    if (f.k === 'myReceipt') return fill('You’ve got a receipt for {him}.', { X: x });
    if (f.k === 'cold') return fill('{He} can’t stand you.', { X: x }).replace(/^./, c => c.toUpperCase());
    if (f.k === 'warm') return fill('{He} trusts you.', { X: x }).replace(/^./, c => c.toUpperCase());
    return '';
  }).filter(Boolean);
}

export function planChoiceLabel(S, o) {
  const x = S.match.x;
  if (o.k === 'call') return ['Call it out there', 'No plan. You pick your first move in the ring.'];
  const name = planName(S, o.plan, o.target, o.part);
  const start = `Starts with ${MOVE[o.move].n}.`;
  const fx = planEffect(S, o.plan);
  if (o.k === 'theirs') return [`Their way: ${name}`, `${start} ${fx}`];
  const odds = fill(ODDS[o.odds], { X: x }).replace(/^./, c => c.toUpperCase()) + '.';
  return [`Your way: ${name}`, `${odds} ${start} ${fx}`];
}

export function dueLabel(S, o) {
  const m = S.match, x = m.x, f = t => fill(t, { X: x }).replace(/^./, c => c.toUpperCase());
  if (o.k === 'keep') return ['Keep to it', `If ${WHO[x].he} does too: ${planEffect(S, o.plan)} You like each other a bit more.`];
  const court = `${Math.round(WORK.court * 100)}% court.`;
  const tail = `Noise up ${WORK.libertyNoise}, edge if it turns real. Receipt from {him}. Word down ${-WORK.word}. ${court}`;
  if (o.squash) return ['Take a liberty', f(`Don’t let {him} up. If {he} keeps to it: {his} Over down ${-WORK.strongLoss}, yours up ${WORK.strongWin}. ${tail}`)];
  if (o.onKnee) return ['Take a liberty', f(`Hurt {his} ${singular(o.part)} for real. If {he} keeps to it: {his} Body down ${WORK.hit}. ${tail}`)];
  return ['Take a liberty', f(`Hit {him} for real. If {he} keeps to it: {his} Body down ${WORK.hit}. ${tail}`)];
}

function pickLine(table, m, e) {
  const plan = e.plan;
  let pool = table[plan];
  if (pool && !Array.isArray(pool)) {
    pool = plan === 'knee' ? pool[e.target === m.id ? 'you' : 'them'] : pool[m.booked === 'win' ? 'win' : 'lose'];
  }
  return turn(pool, e.r || 0);
}

export function workBeat(S, e) {
  const m = S.match, x = m.x, part = e.part || m.work?.part || 'knees';
  const f = t => fill(t.replace(/\{L\}/g, part === 'knees' ? 'leg' : singular(part)).replace(/\{P\}/g, singular(part)), { X: x }).replace(/^./, c => c.toUpperCase());
  if (e.k === 'workNo') return f(turn(WORK_NO, e.r || 0));
  if (e.k === 'workDue') {
    const raw = pickLine(DUE, m, e);
    return f(part !== 'knees' && raw.includes('puts the {L}') ? '{X} turns {his} bad {P} towards you, and looks away. {He}’s trusting you with it.' : raw);
  }
  if (e.k === 'workKept') return f(e.pres ? turn(PRES_KEPT, e.r || 0) : pickLine(KEPT, m, e));
  if (e.k === 'workYouBroke') return f(pickLine(YOU_BROKE, m, e));
  if (e.k === 'workTheyBroke') return f(pickLine(THEY_BROKE, m, e));
  if (e.k === 'workBothBroke') return f(pickLine(BOTH_BROKE, m, e));
  return null;
}
