// The first screens: what you carry, what you came for, and how it comes out on Thursday night.
export const BURDENS = {
  family: { n: 'Family', t: 'Frankie, and Nell, who is seven. There are letters from the bank in your bag, and nobody else has seen them.', who: 'the bank',
    paid: 'You wire $60 from the post office. Frankie rings the hall to say that a man came, and went away again. "He wiped his feet," says Frankie. "What have you done?" You say that you have been working.',
    short: 'You ring Frankie and say that there has been a mix-up about a form. There is a long gap. "There is a man here with a tape measure," says Frankie. "He is measuring the front door." You walk back in the snow without your coat, and you go over on your knee.' },
  parents: { n: 'Sick parents', t: 'Your dad is on a ward in Port Calder. He was a docker for forty years, and he still asks if you won.', who: 'the ward',
    paid: 'You take $60 to the ward, and count it out on the end of the bed. "Did you win?" says your dad. The sister writes "Paid" on something. He looks round, to see who else heard.',
    short: 'The county wants the bed. The sister has put the form at the bottom of the pile, and she shows you how big the pile is. You run for the last bus back, and your knee goes on the ice. He had asked if you won.' },
  ex: { n: 'The ex', t: 'There is a solicitor called Mr Pym, and a court date after Christmas. Half of everything that you earn is gone before you see it.', who: 'Mr Pym',
    paid: 'You post $60 to Mr Pym, with a note that says "On time". You would like to have seen his face. You have never seen his face. He might not have one.',
    short: 'There is a man at the stage door with an envelope. You have been served by worse. You try to go out of the window instead, and it is higher than it looked, and that is your knee.' },
  pills: { n: 'Pills', t: 'Your shoulder has not worked since August. They help with that, and with everything else, and that is the trouble.', who: 'the man from the alley',
    paid: 'You give the man from the alley his $60. He holds it up to the light. "I will see you next week," he says. You had hoped that he would say something else.',
    short: 'The man from the alley is waiting by the ring truck, in a good coat. He has brought a friend, and his friend has brought a hammer. "It is only the one knee," says the man. "We are not animals."' },
  drink: { n: 'Drink', t: 'You were 54 days sober when you arrived. Nobody here knows. There is a bar owner who still has the bill for the 55th.', who: 'the man who owned the bar',
    paid: 'You send $60 to the man who owned the bar. It was a big mirror. You walk past two lit doorways on your way back from the post office, and you count the steps. Fifty-seven days.',
    short: 'The man who owned the bar has come to the hall himself, with two of his regulars. They remember that night better than you do. Afterwards you sit on the steps and hold your knee. Rev brings you a coffee, and sits down, and does not ask. Fifty-seven days.' },
  love: { n: 'In love with the business', t: 'Nobody rings. There is nobody to ring. You would do this for nothing, and you owe $60 to a man in Halloway who sold you your first pair of boots.', who: 'the man who sold you your boots',
    paid: 'You send the $60 to Halloway. It is the only letter that you have written all year. You put in a programme, with your name ringed.',
    short: 'He has come to see you wrestle, on two buses, and he has not said a word about the money. You see him in row four with his hat on his lap. You try to do something special on the way out, for him, and your knee goes underneath you.' }
};
export const AIMS = {
  outlaw: { n: 'The Outlaw', want: 'You have lost to order for nine years. Win one match that you were printed to lose.' },
  lastrun: { n: 'The Last Run', want: 'You want one good match before you stop. You both give the crowd something, you both look after each other, nobody gets held down, and the count is straight.' },
  draw: { n: 'The Draw', want: 'You want to be the reason that they come. Finish with nobody more over than you.' },
  receipt: { n: 'The Receipt', want: 'Somebody dropped you in October, and you know who. Finish more over than they are, with them no better off than they started.', ask: 'Who dropped you?' },
  shepherd: { n: 'The Shepherd', want: 'Somebody was kind to you once, and does not remember. Get them through the week. They finish more over than they started, and you finish no worse.', ask: 'Who was it?' }
};
/* where you stand, in words. me and them are what your own page says */
export function stand(me, seats, N) {
  const them = seats.find(s => s.id === me.pick), top = Math.max(...seats.map(s => s.over)), best = seats.filter(s => s.over === top && s.id !== 'you').map(s => N(s.id));
  if (me.aim === 'outlaw') return me.robs ? 'You have done it. Nobody can take it back.' : 'You have not won one yet that you were meant to lose.';
  if (me.aim === 'lastrun') return me.great ? 'You have had it. You keep going over it in your head.' : 'It has not happened yet.';
  if (me.aim === 'draw') return me.over === top ? (best.length ? `You are level at the top with ${best.join(' and ')}.` : 'Nobody is more over than you.') : `${best.join(' and ')} ${best.length > 1 ? 'are' : 'is'} more over than you.`;
  if (me.aim === 'receipt') return them.over > 3 ? `${N(me.pick)} is better off than when you got here.` : them.over < me.over ? `You are ahead of ${N(me.pick)}. Keep it like that.` : `${N(me.pick)} is still not behind you.`;
  return `${N(me.pick)} ${them.over >= 4 ? 'is up' : 'is not up yet'}${me.over < 3 ? ', but you are worse off than when you got here' : them.over >= 4 ? ', and you are all right' : ''}.`;
}
export const TOWNS = {
  orrin: { n: 'St Orrin', d: 'Monday', p: ['There are five lockers with names on, and one with a bit of tape. The tape says "NEW". Somebody has crossed out the last person who was new. Your name is on the poster as well, at the bottom, in pencil: "{name}".', 'The nut is in chalk on the wall. It is how many people you need through the door to pay for the hall. Rev wrote it. Rev is not a real one, but he has very nice handwriting.'] },
  lakes: { n: 'The Lakes', d: 'Wednesday', p: ['It is a church hall, and there is a crib where the ring steps should be. One of the kings has been moved, to make room for the bell.', 'Outside, somebody has driven a car on to the lake for a bet. Dutch would like to know who won. Dutch has $5 on the lake.'] },
  calder: { n: 'Port Calder', d: 'Thursday', p: ['It is raining sideways, and the whole town smells of fish and rope. This is the last one before the long drive.', 'Whatever you came for, it is tonight. Everybody is being very polite, and looking at each other\'s boots.'] }
};
