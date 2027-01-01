// What's in front of you in the second half of a match, and what you could do about it. The rules for each are in rules/openings.js.
// t is what you see. It comes after anything at all, so it can't say how it got there.
export const OPEN = {
  dive: { t: '{X} is outside, holding on to the rail.', n: 'Dive Through the Ropes', hit: ['You go through the ropes, head first. {X} breaks your fall. So does a man with a pie.'] },
  punches: { t: '{X} is in the corner, and {he} isn’t coming out of it.', n: 'Ten Punches', hit: ['They count them for you. They lose their place at seven, and you start again to be fair.'] },
  rail: { t: '{X} is on the floor outside. The referee’s having a word with the timekeeper.', n: 'Into the Rail', hit: ['You run {X} into the rail. Row one leans back, all together, like a field of corn.'] },
  spin: { t: '{X} is standing still, and swaying a bit.', n: 'Aeroplane Spin', hit: ['Round and round. You put {X} down, and neither of you can find the corner.'] },
  wishbone: { t: '{X} is on {his} back, with both feet in the air.', n: 'The Wishbone', hit: ['You take a foot in each hand, and make a wish. Every man in the hall crosses his legs.'] },
  ropesArms: { t: '{X} has got both arms caught in the ropes.', n: 'A Free Shot', hit: ['{X} can’t move. You look round, and take your time, and take your shot.'] },
  ear: { t: '{X} is down on one knee, and it’s gone quiet.', n: 'Ask the Crowd', hit: ['You put a hand to your ear. You’re told exactly what to do to {X}. You do some of it.'] },
  sidestep: { t: '{X} is running at you, and {he} can’t stop.', n: 'The Sidestep', hit: ['You step to one side, like somebody letting a lady off a bus. {X} meets the corner.'] },
  boots: { t: 'You’re on your back. {X} is on the top rope, and choosing a bit of you.', n: 'Both Boots Up', hit: ['You get both boots up. {X} sees them on the way down, and that’s too late.'] },
  outside: { t: 'You’re holding on to the bottom rope. The floor looks very nice.', n: 'Roll Outside', hit: ['You roll out, and walk round the ring. You have some of a man’s lemonade. The referee’s got to eight.'] },
  comeback: { t: '{X} hits you, and it doesn’t seem to have hurt.', n: 'The Comeback', hit: ['You shake your head. {X} hits you again. Now the whole hall’s shaking theirs.'] },
  beg: { t: 'You’re on your knees, and {X} is standing over you.', n: 'Beg', hit: ['You put your hands together. {X} looks round, to see what they think. You hit {him} low.'] },
  package: { t: 'You’re face down. {X} is bending over to pick you up.', n: 'Small Package', hit: ['You fold {X} up on the way. One! Two! {He} gets out, and looks at you with new eyes.'] },
  trade: { t: 'You’re both on your feet, and only just.', n: 'Trade Punches', hit: ['You hit {X}. {X} hits you. The crowd’s keeping score, and can’t agree.'] }
};
