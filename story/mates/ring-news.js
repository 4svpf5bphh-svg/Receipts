// Who did what to whom, when there are three of you in it or a rope between you.
// The first line of each set is for show 4, the second for the last night, the third for the ropes.
import { PART } from '../moves.js';
import { fillX } from './crossings.js';
import { BELT_KEPT, BELT_WON, HURT_ME, HURT_THEM } from './result-lines.js';
import { proseIndex, TOWNS, vb, who } from './words.js';

const NEWS = {
  workBreak: {
    you: [['You’d agreed how this would go with {T}. You go another way, and you don’t send word.', 'You had a plan with {T}. It’s still a good plan. It just isn’t yours any more.', 'You and {T} had agreed on this. The rope’s the only thing that you’re still both holding.'],
      ['You were going to work it one way with {T}. You’ve remembered it differently, and rather quickly.', 'You leave the plan with {T}, and go on without it.', 'You shook hands with {T} on how to do this. You’ve got your hand back now.']],
    them: [['{X} had agreed something with {T}. {He}’s just had a better idea, on {his} own.', '{X} leaves out the bit that {he} promised to {T}. It was the only bit that mattered.', '{X} said that you’d do this together. {He} pulls the other way.'],
      ['{X} forgets what {he} said to {T}. You can see {him} forgetting it.', '{X} drew up that plan with {T}. {He}’s torn it up, and {he}’s using the bits.', '{X} had promised you a nice steady match. The rope burns all the way through your hands.']]
  },
  stiff: {
    you: [['You hit {T}, and you mean it. The front row can hear the difference.', 'You stop pulling your punches. {T} notice first, and then the people do.'],
      ['You lay it in on {T}. Nobody’s acting for a minute or two.', 'You give {T} a real one each. It’s only fair to share.']],
    them: [['{X} hits {T}, properly. It makes a noise like a dropped suitcase.', '{X} isn’t pulling anything tonight. {T} find out a second apart.'],
      ['{X} leaves the elbow in, for {T}. It’s the left one.', '{X} swings as though nobody had told {him} that it was wrestling. {T} get it in turn.']]
  },
  dirtySeen: {
    you: [['You go for the eyes, and the referee’s looking straight at yours.', 'You’ve got a handful of trunks, and the referee’s got a finger up.'],
      ['You pull some hair. The referee makes you give it back.', 'You use the ropes for something that they aren’t for. “I saw that,” says the referee.']],
    them: [['{X} puts a thumb where it shouldn’t go. The referee tells {him} so.', 'The referee catches {X} at it. {X} holds out two clean hands, one at a time.'],
      ['{X} goes low. The whole hall sees it, and so does the referee, for once.', '“Open your hand,” says the referee. {X} opens the other one.']]
  },
  dirtyUnseen: {
    you: [['You do something with your thumb. The referee’s asking the third one to get back.', 'You have a word with somebody’s kneecap. The referee’s watching the wrong two.'],
      ['The referee can only look at two people at once. You’re the other one.', 'You help yourself to a handful of hair. There’s a body between you and the referee.']],
    them: [['{X} does something horrible with two fingers. The referee’s on the far side, being told about something else.', 'You know what {X} did, and {X} knows what {X} did. The referee would like you to get on with it.'],
      ['{X} has got a fistful of somebody’s trunks. {He}’s got the referee’s back to thank for it.', '{X} waits for the referee to blink. It’s a long blink.']]
  },
  hitBack: {
    you: [['You give it straight back to {T}. It’s heavier, going that way.', 'You’re not having that. You go through {T} like a door.', 'You haul the rope in until {T} runs out of it, and then you hit back.'],
      ['You hit {T} back, for the principle, and then again, for yourself.', 'You save your breath, and you spend it all on {T}.', 'You use your end of the rope to tell {T} what you thought of that.']],
    them: [['{X} gives it back to {T}, with a bit extra for the wait.', '{X} has been keeping count. The total goes to {T}.', '{X} pulls you in by the wrist, and gives you all of it back at once.'],
      ['{X} doesn’t say anything. {He} just turns round and hits {T}.', '{X} hits back. {T} had it coming, and now it’s come.', '{X} looks at the rope burn. Then {he} looks at you, and you get one that matches.']]
  },
  tookIt: {
    you: [['You let it go. You make sure that the booker can see you letting it go.', 'You take it, and you carry on. It’ll sound better in court if you did.', 'You don’t rise to it. You just wind the rope once more round your hand.'],
      ['You could do something about that. You put it in your pocket for later.', 'You don’t hit back. It’s the hardest thing that you do all night.', 'You take it, and keep pulling. There’ll be a time to talk about it, and there’ll be a judge.']],
    them: [['{X} takes it, and looks over at the booker, to check that he’s written it down.', '{X} doesn’t hit back. {He} nods, very slowly. You’d rather have been hit.', '{X} lets you have that one. The rope doesn’t go slack, though.'],
      ['{X} leaves it. {He}’s saving it for somebody with a hammer.', '{X} just looks. It’s the look of somebody who’s learning it by heart.', '{X} shakes {his} head at you, along eight feet of rope. {He} doesn’t do anything else about it.']]
  },
  kick: {
    you: [['You were told to stay down for that. You’re up, and you’re not sorry, and the booker’s dropped his pencil.', 'It’s the last night, and you were meant to lie there and watch it. You get up.', 'You were booked to come second. You get to your feet, and you start for the next corner anyway.'],
      ['That was your cue to lie still. You’ve missed it on purpose.', 'You’re not on the floor of this cage to hold it down for somebody else. You fight for it.', 'The booker had you a yard short. You find the yard.']],
    them: [['{X} was booked to stay down. {He}’s getting up. {He} doesn’t look like somebody who’s made a mistake.', '{X} isn’t going to lose on the last night because a bit of paper says so. {He} comes up swinging.', '{X} was meant to let you have the last one. {He} digs {his} heels in, and pulls.'],
      ['The booking says one thing, and {X}’s shoulder says another. The shoulder’s off the mat.', '{X} looks at the lights, and decides not to. It’s a real fight now, and there’s a lid on it.', '{X} has stopped playing along. You can feel it all the way down the rope.']]
  },
  lied: {
    you: [['You went down for {T}, and you were booked to win. You had your eyes shut, so you didn’t have to see anybody’s face.', 'You lay down for {T}, on the last night, with the whole hall watching. You’d said that you might.'],
      ['It was yours, and you gave it to {T}. You did it slowly, so as not to frighten anybody.', 'You could have walked out of that cage with it. You lay down, and let {T} do the walking.']],
    them: [['{X} was booked to win it. {He} lay down for {T} as if somebody had turned back the covers.', '{X} gave it to {T}. You were near enough to see that nobody had hit {him}.'],
      ['{X} fell over for {T}. There was nothing there to fall over.', '{X} had it won, and handed it to {T}. {He} was careful not to look at you.']]
  },
  spotted: [['The booker saw it. He’s rolled up the bout sheet, and he’s tapping it on his leg.', 'The booker’s by the door of the cage. He isn’t clapping.'],
    ['The booker watched all of it with his arms folded. They’re still folded.', '“I’ve seen better falls in a park,” says the booker, to nobody, so that you can hear.']]
};
const STAGE = { workBreak: 'news', stiff: 'news', stiffSettle: 'news', dirty: 'news', kick: 'kick', lied: 'result' };

// When you hear about it. Somebody who answers a kick-out can't do it before the kick-out.
function stageOf(e, events) {
  if (e.k !== 'hitBack' && e.k !== 'tookIt') return STAGE[e.k];
  return events.some(was => was.by === e.on && was.on === e.by && STAGE[was.k] === 'news') ? 'payback' : 'kick';
}
export const hasNews = (r, stage) => (r.events || []).some(e => stageOf(e, r.events) === stage);

export function together(v, ids) {
  const names = ids.map(id => who(v, id)).sort((a, b) => (b === 'you') - (a === 'you'));
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] || '';
}

export function ringNews(v, r, stage) {
  if (!r.events) return [];
  const shelf = v.shelf || 0;
  const slot = r.kind === 'rope' ? 2 : Number(v.last.show === v.length);
  const said = {};
  for (const e of r.events) {
    if (stageOf(e, r.events) !== stage) continue;
    const k = e.k === 'stiffSettle' ? 'stiff' : e.k;
    const key = k === 'dirty' ? (e.seen ? 'dirtySeen' : 'dirtyUnseen') : k;
    ((said[key] ??= {})[e.by] ??= []).push(e.on || e.to);
  }
  return Object.entries(said).flatMap(([key, people]) => {
    const already = stage === 'kick' ? r.events.filter(e => e.k === key && stageOf(e, r.events) === 'payback').map(e => e.by) : [];
    let others = already.some(id => id !== v.seat) ? 1 : 0;
    return Object.entries(people).sort(([a], [b]) => (b === v.seat) - (a === v.seat)).flatMap(([by, on]) => {
      if (already.includes(by)) {
        const [verb, how] = key === 'hitBack' ? ['hit', 'back'] : ['leave', 'alone'];
        return [`${who(v, by, true)} ${vb(who(v, by), `${verb}s`, verb)} ${together(v, on)} ${how} as well.`];
      }
      if (by !== v.seat && others++) return [`${who(v, by)} does the same.`];
      const line = NEWS[key][by === v.seat ? 'you' : 'them'][shelf][slot];
      const caught = key === 'lied' && r.events.some(e => e.k === 'lied' && e.spotted);
      return line ? [fillX(line, v, by, { T: together(v, on) }).replace(/([.!?] )you\b/g, '$1You'), ...(caught ? [NEWS.spotted[shelf][slot]] : [])] : [];
    });
  });
}

// The belt, and whoever's holding something that hurts.
export function afterwards(v, r) {
  const base = proseIndex(v, v.last.show);
  const at = list => list[base % list.length];
  const winner = who(v, r.winner);
  const belt = r.title ? at(r.beltChanged ? BELT_WON : BELT_KEPT).replace(/\{(\w+)\}/g, (_, key, i, text) => key === 'W' ? who(v, r.winner, i === 0 || /[.!?] $/.test(text.slice(0, i)))
    : key === 'T' ? TOWNS[v.last.town].n : vb(winner, `${key}s`, key)) : '';
  const parts = id => [...new Set(r.injuries.filter(x => x.who === id).map(x => PART[x.part] || x.part))].join(' and ');
  const hurt = [...new Set(r.injuries.map(x => x.who))].sort((a, b) => (b === v.seat) - (a === v.seat));
  let others = 0;
  return [belt, ...hurt.map(id => fillX(id === v.seat ? at(HURT_ME) : others++ ? (v.last.show === v.length ? '{X} has got one hand on {his} {P}, and the other one on you.' : '{X} isn’t much better, going by {his} {P}.') : at(HURT_THEM), v, id, { P: parts(id) }))].filter(Boolean);
}
