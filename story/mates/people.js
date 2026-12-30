import { boutSeats, opponents } from '../../mates/table.js';
import { name, TOWNS } from './words.js';

const voices = {
  vic: {
    refusal: ['Leave the finish where we put it', 'I don’t put two men on a poster to find out who meant it', 'I had you down to do a job', 'We’ll have that talk before the curtain this time'],
    belt: ['Keep an eye on the clasp', 'Carrying it is the easy part', 'You get weighed by the belt as soon as you put it on', 'Keep your hand away from it while you talk'],
    receipt: ['I put a mark beside your name', 'There’s still a matter for us to see to', 'I’ve kept the paper in my pocket', 'I can remember what happened without asking the booker'],
    owes: ['We’ll put the money straight while we’re both here', 'I don’t like leaving work on the books', 'Let’s see where the account stands', 'A debt wants paying before another one starts'],
    match: ['Give me room on the first turn', 'We’ll have our breath left for the end if you listen', 'Take the first hold slow', 'I’ll be by the curtain before they call us'],
    champion: ['A belt makes you easy to find', 'There’s a line of hands behind that belt', 'Go easy when they ask about the belt', 'Somebody always wants to see the silver'],
    warm: ['There’s a chair here if you need it', 'You can leave your coat on my peg', 'I’ve kept your place by the wall', 'Have the quiet end of the bench', 'Sit where the light’s better', 'I’ll keep an eye on your bag', 'You can take the dry towel', 'I put the good chair aside'],
    cool: ['We’ve both got a bit of time', 'The board’s gone up', 'I’m waiting on the bell', 'There’s a hook free', 'The kettle’ll be a minute', 'Someone’s looking for the key', 'I’ll be here till the doors open', 'The floor’s dry by the wall'],
    cold: ['Somebody else might have a chair for you', 'I’ve finished what I needed to say', 'Pick another peg', 'I’m keeping this end of the bench', 'You can leave the bag by the door', 'Ask me when there’s something to settle', 'That towel’s in use', 'I’ll find you if it concerns me']
  },
  silk: {
    refusal: ['The shoulder’s a small hinge for a whole evening', 'There’s an art to staying where one is put', 'An interesting place to discover a different arrangement', 'I should like the same finish we discussed'],
    belt: ['Silver’s terribly loud against a wooden chair', 'I hope the weight agrees with you', 'One shouldn’t take the clasp personally', 'The belt looks quite at home in another hand'],
    receipt: ['I keep an excellent little filing system', 'I’ve not misplaced the slip', 'Our business is still in the inside pocket', 'It’s astonishing what one finds when one keeps the papers'],
    owes: ['Would you mind if we visited that small sum', 'I remember the exact figure without looking', 'There’s a little weight at one end of the account', 'Money’s a dreadful thing to leave between friends'],
    match: ['I’ve something tidy in mind for the first minute', 'Leave a little room between us and the corner', 'Let’s leave the strenuous part until they’re watching', 'I’ll tell you where to turn before anybody hears'],
    champion: ['That buckle could buy lunch quite a long way from here', 'I’d keep it out of the rain', 'Everyone develops an eye for silver', 'One can hear the buckle from the corridor'],
    warm: ['I rather hoped you’d come over', 'Someone ought to know where the better tea is', 'There’s a chair without a split in it', 'I can tell you who hasn’t arrived', 'Stand here and the draught goes past', 'I’ve a spare pin for your coat', 'You may have the paper after me', 'There’s a cup without a chip'],
    cool: ['The tea has lived a long life', 'That seat isn’t nailed down', 'I expect somebody will start soon', 'There is still a little light in here', 'I’ve marked the page I was reading', 'The coat hooks have instructions now', 'A remarkable number of people have come', 'I think the clock is gaining'],
    cold: ['Do give my regards to the other end of the room', 'I have a prior silence', 'I’m afraid I’ve just sat down', 'The empty chair is doing a good job', 'Let’s leave the rest to the bell', 'I told the door I was expecting nobody', 'The paper’s occupied', 'I have nothing that would suit you']
  },
  ox: {
    refusal: ['You heard the finish', 'We had our word before we walked out', 'A shoulder doesn’t lift by itself', 'You know what the count was for'],
    belt: ['That’s where the belt went then', 'Mind the catch', 'We both know where it changed hands', 'Heavy thing when you’re tired'],
    receipt: ['We’re not square', 'I’ve got the paper', 'It’s still there in the pocket', 'We’ll finish that business'],
    owes: ['Let’s get even on the money', 'I know what’s owing', 'Bring the account over here', 'Do the counting now'],
    match: ['Keep clear of my bad side', 'Meet me by the steps', 'Hands up when we go out', 'Give me the first hold straight'],
    champion: ['Put it somewhere dry', 'The buckle can catch on a peg', 'That silver gets cold', 'Somebody will come for it'],
    warm: ['Sit down a minute', 'I kept you a towel', 'You can have that peg', 'I shifted the bag for you', 'The seat’s steady here', 'Your coat can go above mine', 'Here’s the clean cup', 'I’ve got room by the bench'],
    cool: ['They’re still setting the ring', 'I’m doing my boots', 'There’s a seat somewhere', 'I thought I heard the bell', 'You can get through there', 'I haven’t got the card yet', 'The light went a minute ago', 'There’s water in that jug'],
    cold: ['Leave me the peg', 'I’m staying here', 'Don’t move my bag', 'I’ll finish these boots first', 'I’m not waiting on anybody', 'You can find another cup', 'Keep away from the chair', 'I heard you come in']
  },
  dutch: {
    refusal: ['That finish turned into a very long minute', 'I’d got used to the idea of going down properly', 'One of us learnt a new count', 'We’d agreed where to stop'],
    belt: ['That’s a wide thing to wrap for a journey', 'It comes off the hook easier than it goes back', 'Keep it off the wet brick', 'The weight’s the same wherever you took it from'],
    receipt: ['I’ve got a bit of business you left me', 'The paper’s folded small', 'We’ve a loose end between us', 'I wouldn’t put the account away yet'],
    owes: ['Money’s better counted on a flat table', 'The account won’t need a second pencil', 'We can put that straight before the tea', 'I’ve not added anything to what’s due'],
    match: ['A pair of boots lasts longer if we work round the corner', 'Save your breath for the far rope', 'Give us time to get our feet under us', 'Find me once they’ve swept the steps'],
    champion: ['The belt takes the whole hook', 'Silver cools down quicker than a man', 'Give the buckle its own bit of bench', 'That’s one thing somebody won’t carry for you'],
    warm: ['Pull the chair over', 'I set the jug where you can reach it', 'We could put the boots by the radiator', 'You can have the other half of the paper', 'Here’s somewhere the rain hasn’t got', 'I brought a second pencil', 'I’ll put a cup on for you', 'The bench has room this side'],
    cool: ['The radiator’s cold at the bottom', 'I’m keeping a bit of newspaper for the floor', 'A kettle ought to last longer than this', 'I saw the man go for the door key', 'There’s a different chair in here', 'The tea’s clear enough to see through', 'I think the clock’s on local time', 'The bench has a short leg'],
    cold: ['That end of the bench will do you', 'There’s a kettle in the other room', 'I had something to say and it can wait', 'Leave my corner of the paper', 'I wouldn’t stand over me', 'The chair’s going to somebody', 'I’ll do my own boots', 'A man can have too much company']
  },
  presidente: {
    refusal: ['The count was to proceed in the ordinary fashion', 'I had prepared a very dignified finish', 'There was an agreement in perfectly plain language', 'The evening had a proper ending when I last looked'],
    belt: ['The belt attracts attention to a lesser entrance', 'I trust the buckle has been properly polished', 'The belt and I have conducted this business before', 'Silver is quite acceptable on a temporary basis'],
    receipt: ['The record is in very good order', 'I have kept the item in question', 'I shall attend to our business personally', 'There is a paper and my name is on the right side'],
    owes: ['The account can be settled without a speech', 'I can be exact about what is owing', 'We can conclude the matter before the public arrives', 'I don’t propose a ceremony for the money'],
    match: ['You may take the first corner after I have been announced', 'Wait until the people have had a proper look', 'They’re going to need a moment when we step out', 'Stand where the light can find us both'],
    champion: ['The silver makes only part of the impression', 'Somebody must see that the buckle is straight', 'The man at the door should be informed', 'The belt ought to have its own cloth'],
    warm: ['You have arrived at a very suitable moment', 'I have permitted a chair beside mine', 'You may look at the poster with me', 'I can give you an excellent view of the door', 'I shall make room on the bench', 'Our cups are on the higher shelf', 'There is a clean towel under the coat', 'I have mentioned your name to the man outside'],
    cool: ['I have already inspected the curtain', 'The lighting will be sufficient', 'My bag has arrived in the right place', 'I have asked them to put the chair straight', 'The poster is at a sensible height', 'The tea has been allowed to stand', 'Somebody has remembered the key', 'I expect they will open the doors in due course'],
    cold: ['This portion of the bench is reserved', 'I have allotted the time elsewhere', 'You may stand out of the light', 'I have finished receiving people for now', 'I see no need to move the chair', 'I shall keep my own counsel', 'You can read the poster from there', 'The man outside has my instructions']
  },
  birdie: {
    refusal: ['We put a finish together and one of us took it apart', 'I’d like you to think about what you told me', 'A late change is a poor thing to find out on the floor', 'We should have had our word before it got to two'],
    belt: ['There’s no need to put your coat over it', 'I’ll remember which way it went', 'The buckle’s the same one I wore', 'I know what it costs to take it back'],
    receipt: ['There’s a matter still to go through with you', 'A bit of paper will do to remind us', 'I didn’t have to write much down', 'I’m not done with that business'],
    owes: ['Let’s clear the money before we lace up', 'I keep a proper count', 'We’ve left the account till tonight', 'Money will settle the part that’s money'],
    match: ['I’ll be ready when they say your name', 'Tell me if there’s a shoulder to mind', 'We can do it straight if we do it together', 'Keep a place by the steps till I get there'],
    champion: ['That belt can wait till your boots are on', 'Nobody holds it by putting it on the table', 'The silver won’t keep you warm', 'The buckle goes at the front for the picture'],
    warm: ['I saved you the dry end', 'Your things are safe by my coat', 'I counted us in for tea', 'I’ll help with the last lace', 'Leave the bag here till you go on', 'I can keep a chair through the first bout', 'Have the one with the good handle', 'I’ve kept the door off the catch for you'],
    cool: ['They sold the last paper outside', 'The doors are ready when we are', 'I’m looking for the second lace', 'There’s already water on', 'Somebody moved the bell', 'I’ll have a look at the card in a minute', 'That’s the dry end of the bench', 'You can get to the steps from here'],
    cold: ['I’ll keep my things over here', 'Finish what you were doing', 'Ask somebody else to hold the door', 'I don’t need help with the last lace', 'Keep the coat on your own peg', 'The chair isn’t mine to offer you', 'I know where the card is', 'I haven’t finished what I came to do']
  }
};

const where = [
  'while they sort the turnstile money', 'before they bring the tea in', 'with the chalk still on the bench',
  'while the man with the key is outside', 'before the ropes go up', 'while there’s nobody at the timekeeper’s table'
];

function lastTogether(v, id) {
  return v.last?.results.find(r => boutSeats(r).includes(v.seat) && boutSeats(r).includes(id));
}

function notice(v, id) {
  const r = lastTogether(v, id);
  if (r?.events.some(e => e.k === 'kick' && (e.by === v.seat || e.by === id))) return 'refusal';
  if (r?.beltChanged && [v.seat, id].includes(r.winner) && [v.seat, id].includes(v.last.champBefore)) return 'belt';
  if (v.receipts.some(row => row.by === id && row.on === v.seat) ||
      v.notices.some(row => row.k === 'asked' && row.by === id) || v.last?.myVote?.who === id && v.last.myVote.vote === 'guilty') return 'receipt';
  if ([...v.money, ...v.favours].some(row => row.from === id || row.to === id)) return 'owes';
  if (opponents(v.myBout, v.seat).includes(id)) return 'match';
  if ([v.seat, id].includes(v.champ)) return 'champion';
  return v.roster[id].likeMe >= 1 ? 'warm' : v.roster[id].likeMe <= -1 ? 'cold' : 'cool';
}

export function greeting(v, id) {
  const options = voices[id][notice(v, id)];
  const half = options.length / 2;
  const line = options[(v.shelf || 0) * half + (v.show + v.visit) % half];
  const setting = where[(v.show - 1) % where.length];
  return v.visit === 1 ? `“${line},” ${name(v, id)} says ${setting}.` :
    `“${line},” ${name(v, id)} says from the far end of the bench ${setting}.`;
}

export function remember(v, id) {
  const lines = [];
  const r = lastTogether(v, id);
  const crossed = r?.events.find(e => e.k === 'kick' && (e.by === id || e.by === v.seat));
  if (crossed) {
    const subject = crossed.by === v.seat ? 'You' : name(v, id);
    const place = TOWNS[v.last.town].n;
    lines.push(`${subject} wouldn’t stay down at ${place}.`);
  }
  for (const cash of v.money) {
    if (cash.to === id) lines.push(`You owe ${name(v, id)} $${cash.n}.`);
    if (cash.from === id) lines.push(`${name(v, id)} owes you $${cash.n}.`);
  }
  if (v.last?.myVote?.who === id && v.last.myVote.vote === 'guilty') lines.push('You voted guilty.');
  return lines.slice(0, 2);
}
