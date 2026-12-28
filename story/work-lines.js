// Halfway match plan beats: 4 due, 3 kept, 3 you-broke, 3 they-broke, 2 both-broke for each of the 5 plans.
export const DUE = {
  safe: [
    'You’re both on one knee, breathing. This is where you get a minute each. Nobody’s holding a clock.',
    'You lock up in the corner, heads down. {X} drops {his} guard for the breather you agreed on.',
    '{X} leans into the headlock and loosens {his} grip. Both of you can hear the ring creak.',
    'You meet in the middle, slow and open. {X} gives you {his} shoulder, trusting you to guide {him} down.'
  ],
  house: [
    'You’re on the top rope with your back to {him}. {X}’s meant to be under you. You can’t look.',
    'You run the ropes full tilt. {X} is waiting in the middle for the big spot you called.',
    '{X}’s on the apron, lining up the leap to the floor. You’re the one meant to catch {him}.',
    'You climb to the second turnbuckle and turn round. {X} has {his} arms open to take the fall with you.'
  ],
  long: [
    'It’s been eighteen minutes. You’re both supposed to have another ten.',
    'Halfway past the quarter-hour. {X} waves you back into the middle for the second stretch.',
    'The timekeeper checks his watch. {X} settles into a wristlock, pacing it for the twenty.',
    'Sweat’s pooling by the ropes. {X} taps your shoulder once: ten more minutes, the way you drew it up.'
  ],
  knee: {
    them: [
      '{X} puts the {P} out for you, and looks away. {He}’s trusting you with it.',
      '{X} sells the {P} by the bottom rope and leaves it open for your hold.',
      '{X} stumbles on cue, handing you the bad {P} right in front of the crowd.',
      '{X} grabs the strapping and offers you the {P}. You’re supposed to work round it.'
    ],
    you: [
      'You put your bad {P} out for {X}, and look away. You’re trusting {him} with it.',
      'You limp into the corner and leave the {P} open for {X}, just like you agreed.',
      'You sell the {P} to the front row and let {X} step in on it.',
      'You grab the strapping on your {P} and give {X} the opening you promised.'
    ]
  },
  strong: {
    win: [
      '{X} has you down. This is where you let {him} get to two.',
      '{X} fires back with everything {he}’s got. You’re supposed to stagger and sell it.',
      '{X} lifts you for the big slam. This is {his} moment in front of the hall.',
      '{X} hooks the leg after {his} best shot. You’re meant to kick out at the last breath.'
    ],
    lose: [
      'You have {X} down. This is where {he}’s meant to let you get to two.',
      'You come back swinging. {X}’s supposed to feed into your best shot.',
      'You catch {X} clean in the middle. This is where {he}’s meant to sell it to the rafters.',
      'You hook {X}’s leg after your big run. {He}’s supposed to give you the close count.'
    ]
  }
};

export const KEPT = {
  safe: [
    'You both take the breather. Light holds, clean landings, and nobody’s limping when you get up.',
    'You work round every bruise. It won’t trouble the newspapers, and you’ll both sleep tonight.',
    '{X} sets you down like glass, and you do the same. A quiet nod in the ropes.'
  ],
  house: [
    '{He}’s there. {He} catches you, and nobody in the building knows that {he} did.',
    'The ringside chairs scatter as you both hit hard and clean. The hall comes off its feet.',
    'You hit the big spot square. Half the balcony is standing before either of you moves.'
  ],
  long: [
    'You stretch it another ten minutes, hold for hold. The booker’s watching from the curtain, nodding.',
    'Neither of you rushes a beat. By twenty-five minutes the whole hall is leaning forward.',
    'You trade near-falls down the stretch. The timekeeper puts his watch away and watches.'
  ],
  knee: {
    them: [
      'You go nowhere near it. {X} screams the place down. Somebody’s nan is crying.',
      'You stamp beside the {P} and lean on the good side. {X} sells it to the back row.',
      'You twist an inch above the strapping. {X} clutches the {P} like it’s broken, and the hall buys every word.'
    ],
    you: [
      '{X} goes nowhere near it. You scream the place down. Somebody’s nan is crying.',
      '{X} works an inch off the {P}, and you sell it to the gallery. Not a mark on it.',
      '{X} keeps {his} weight off the strapping. You limp round the ring and the crowd eats it up.'
    ]
  },
  strong: {
    win: [
      'You let {him} get to two and three-quarters. {X} looks like a million dollars, and {he} knows it.',
      'You sell {X}’s comeback all the way to the corner. The hall’s on {his} side before the finish.',
      'You stagger across the ring for {him}. {X} gives you a small tap on the arm as you lock back up.'
    ],
    lose: [
      '{X} lets you get to two and three-quarters. Half the hall thinks you’ve won it.',
      '{X} bumps across the canvas for your comeback. People are shouting your name.',
      '{X} sells every shot like it’s a hammer. When {he} rolls through, {he} gives you a quiet nod.'
    ]
  }
};

export const PRES_KEPT = [
  'El Presidente keeps every step, and shouts to the front row that he designed it himself.',
  'El Presidente catches you cleanly, then points to his own temple so the balcony knows whose idea it was.',
  'El Presidente does his part to the letter, and bows twice for inventing it.'
];

export const YOU_BROKE = {
  safe: [
    'You catch {X} square on the jaw while {his} hands are down. {He} blinks, and stops being gentle.',
    'You drop a heavy knee across {X}’s ribs instead of the rest hold. {He} rolls away, breathing hard.',
    'You stiffen the forearm while {X}’s taking a breath. {His} mouth sets in a line.'
  ],
  house: [
    'You let {X} come off the top and take one step back. {He} hits the boards hard, without a hand under {him}.',
    'You drive your elbow straight into {X}’s ear on the big spot. {He} comes up swearing under {his} breath.',
    'You dump {X} off the ropes on {his} shoulder, heavy and late. {He} stares at you from the apron.'
  ],
  long: [
    'You cut the stretch short with a real shot to the throat. {X} stumbles back into the turnbuckle.',
    'You twist {X}’s wrist past the stop and snap {him} down hard. Nobody’s pacing anything now.',
    'You club {X} across the back of the neck while {he}’s calling the next ten minutes.'
  ],
  knee: {
    them: [
      'You put your whole weight on it. {X} doesn’t scream this time. {He} just looks at you.',
      'You stamp straight down on the strapping. {X} goes white and doesn’t make a sound.',
      'You wrench the bad {P} past where it bends. {X} grabs the rope with both hands, eyes fixed on you.'
    ],
    you: [
      'You catch {X} across the bridge of the nose as {he} reaches for your {P}. {He} drops back, bleeding.',
      'You kick {X} square in the chest before {he} can touch the strapping. {He} glares through the ropes.',
      'You snap a real forearm into {X}’s temple on the lock-up. {He} shakes {his} head and marks your name.'
    ]
  },
  strong: {
    win: [
      'You shove {X} off at one and bury {his} comeback in the corner. {He} looks up at you from the mat.',
      'You don’t sell a single shot. You cut {X} down in front of the hall and laugh.',
      'You pull {X} up off the mat before two and dump {him} flat. Nobody thinks {he} was ever close.'
    ],
    lose: [
      'You lay a real forearm across {X}’s mouth on your comeback. {He} tastes blood and steps back.',
      'You stiffen every shot in the corner while {X}’s trying to sell for you. {He} stops selling.',
      'You drop {X} straight on {his} neck instead of the smooth roll. {He} climbs up slowly, furious.'
    ]
  }
};

export const THEY_BROKE = {
  safe: [
    '{X} catches you with a real elbow while your guard’s down. Your ears ring for ten seconds.',
    '{X} drives a knee straight into your ribs during the breather. Nothing friendly left in {his} eyes.',
    '{X} snaps your neck back in the headlock, far past the hold. You’re seeing stars.'
  ],
  house: [
    '{He} isn’t there. You land on the floor, on your side. {X}’s fixing {his} hair.',
    '{X} steps aside on the big spot and lets you eat the bare boards. You can’t catch your breath.',
    '{X} drops you straight on the back of your head instead of turning you over. The ring spins.'
  ],
  long: [
    '{X} clips you behind the ear while you’re setting up the second ten. Your knees buckle.',
    '{X} cranks the hold until something pops in your shoulder, then grins at the front row.',
    '{X} buries a stiff boot in your stomach mid-call. So much for half an hour.'
  ],
  knee: {
    you: [
      '{X} puts {his} whole weight on your bad {P}. You don’t have to act this time.',
      '{X} stamps straight through the strapping on your {P}. White light behind your eyes.',
      '{X} wrenches your bad {P} till the joint gives. {He} doesn’t even look at the crowd.'
    ],
    them: [
      '{X} catches you in the teeth with {his} good boot as you step in. You taste copper.',
      '{X} clubs you across the ear before you get near the {P}. You hit the mat hard.',
      '{X} drives an elbow into your jaw on the lock-up. That wasn’t in the talk behind the curtain.'
    ]
  },
  strong: {
    lose: [
      '{X} kicks out at one and laughs. {He} cuts your comeback off dead, and the hall goes cold on you.',
      '{X} won’t sell a thing. {He} brushes your best shots off like dust and makes you look small.',
      '{X} shoves you flat before you get a hand up. Nobody in the building thinks you belonged in there.'
    ],
    win: [
      '{X} puts a real knuckle across your jaw on {his} comeback. Your head snaps back.',
      '{X} drops you straight on your shoulder instead of taking the spot. You roll to the ropes, stinging.',
      '{X} buries a stiff knee in your side while you’re feeding {him}. That wasn’t working.'
    ]
  }
};

export const BOTH_BROKE = {
  safe: [
    'Neither of you drops your hands. You trade two ugly shots in the middle and the crowd goes quiet.',
    'You both swing at once. Forearms, elbows, nothing pretty. The referee shouts at both of you.'
  ],
  house: [
    'Nobody’s catching anybody. You collide halfway down, ugly and heavy, and the hall groans.',
    'You both go stiff on the big spot. It looks like a car-park scuffle, and nobody cheers it.'
  ],
  long: [
    'The pacing dies in ten seconds. You’re both throwing short, nasty shots in the corner, and the crowd tunes out.',
    'Both of you try to take control for real at the same moment. Ugly grappling, dead quiet hall.'
  ],
  knee: [
    'You go for the strapping as {X} swings for your jaw. Both of you end up bruised, and the crowd hates it.',
    'Neither of you trusts the other an inch. Two stiff shots, a tangle of boots, and no story left.'
  ],
  strong: [
    'You both refuse to give an inch. It turns into an ugly shoving match and the hall goes flat.',
    'Nobody’s selling anything. You trade heavy blows by the ropes while the crowd mutters.'
  ]
};
