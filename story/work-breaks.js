// Halfway liberty beats: you-broke, they-broke, and both-broke for each of the 5 plans.
export const YOU_BROKE = {
  safe: [
    'You catch {X} square on the jaw while {his} hands are down. {He} blinks, and stops being gentle.',
    'You drop a heavy knee across {X}’s ribs instead of the rest hold. {He} rolls away, breathing hard.',
    'You stiffen the forearm while {X}’s taking a breath. {His} mouth sets in a line.',
    'You yank {X} off {his} feet by the ear during the lock-up. Nothing easy left in the ring.',
    'You drive an elbow straight into {X}’s collarbone as {he} leans in. {He} stares at you, white-faced.',
    'You slam {X} flat on the barest board instead of guiding {him} down. {He} gets up slowly.'
  ],
  house: [
    'You let {X} come off the top and take one step back. {He} hits the boards hard, without a hand under {him}.',
    'You drive your elbow straight into {X}’s ear on the big spot. {He} comes up swearing under {his} breath.',
    'You dump {X} off the ropes on {his} shoulder, heavy and late. {He} stares at you from the apron.',
    'You catch {X} coming off the turnbuckle with a real knee to the ribs. {He} folds on the canvas.',
    'You pull your arms away at the last inch. {X} lands square on the concrete and stays down a beat.',
    'You throw {X} straight into the iron post instead of the padded corner. Nobody claps that.'
  ],
  long: [
    'You cut the stretch short with a real shot to the throat. {X} stumbles back into the turnbuckle.',
    'You twist {X}’s wrist past the stop and snap {him} down hard. Nobody’s pacing anything now.',
    'You club {X} across the back of the neck while {he}’s calling the next ten minutes.',
    'You bury a heavy boot in {X}’s ribs as {he} sets up the hold. {He} grabs the ropes to breathe.',
    'You lean your full weight across {X}’s windpipe in the lock-up. {His} eyes go wide.',
    'You wrench {X}’s shoulder back past the give instead of working the hold. {He} kicks you off, furious.'
  ],
  knee: {
    them: [
      'You put your whole weight on it. {X} doesn’t scream this time. {He} just looks at you.',
      'You stamp straight down on the strapping. {X} goes white and doesn’t make a sound.',
      'You wrench the bad {P} past where it bends. {X} grabs the rope with both hands, eyes fixed on you.',
      'You drop your elbow straight into the bad {P}. {X} rolls out under the bottom rope, jaw clenched.'
    ],
    you: [
      'You catch {X} across the bridge of the nose as {he} reaches for your {P}. {He} drops back, bleeding.',
      'You kick {X} square in the chest before {he} can touch the strapping. {He} glares through the ropes.',
      'You snap a real forearm into {X}’s temple on the lock-up. {He} shakes {his} head and marks your name.',
      'You drive your boot straight into {X}’s ribs as {he} bends over you. {He} backs off, swearing.'
    ]
  },
  strong: {
    win: [
      'You shove {X} off at one and bury {his} comeback in the corner. {He} looks up at you from the mat.',
      'You don’t sell a single shot. You cut {X} down in front of the hall and laugh.',
      'You pull {X} up off the mat before two and dump {him} flat. Nobody thinks {he} was ever close.',
      'You wave {X}’s best shot away like a fly and flatten {him}. The front row goes quiet.'
    ],
    lose: [
      'You lay a real forearm across {X}’s mouth on your comeback. {He} tastes blood and steps back.',
      'You stiffen every shot in the corner while {X}’s trying to sell for you. {He} stops selling.',
      'You drop {X} straight on {his} neck instead of the smooth roll. {He} climbs up slowly, furious.',
      'You catch {X} square in the ribs on the Irish whip. {He} doubles over and forgets the script.'
    ]
  }
};

export const THEY_BROKE = {
  safe: [
    '{X} catches you with a real elbow while your guard’s down. Your ears ring for ten seconds.',
    '{X} drives a knee straight into your ribs during the breather. Nothing friendly left in {his} eyes.',
    '{X} snaps your neck back in the headlock, far past the hold. You’re seeing stars.',
    '{X} clubs you across the bridge of the nose in the corner. So much for taking it easy.',
    '{X} dumps you heavy on the bare boards while you’re catching your breath. {He} doesn’t help you up.'
  ],
  house: [
    '{He} isn’t there. You land on the floor, on your side. {X}’s fixing {his} hair.',
    '{X} steps aside on the big spot and lets you eat the bare boards. You can’t catch your breath.',
    '{X} drops you straight on the back of your head instead of turning you over. The ring spins.',
    '{X} catches you mid-air with a real elbow to the jaw. You hit the mat like a sack.',
    '{X} shoves you off the top rope before you’re set. You land across the iron rail.'
  ],
  long: [
    '{X} clips you behind the ear while you’re setting up the second ten. Your knees buckle.',
    '{X} cranks the hold until something pops in your shoulder, then grins at the front row.',
    '{X} buries a stiff boot in your stomach mid-call. So much for half an hour.',
    '{X} drives a forearm straight into your throat during the wristlock. You cough against the ropes.',
    '{X} twists your arm past the stop and slams you flat. Nobody’s watching the clock now.'
  ],
  knee: {
    you: [
      '{X} puts {his} whole weight on your bad {P}. You don’t have to act this time.',
      '{X} stamps straight through the strapping on your {P}. White light behind your eyes.',
      '{X} wrenches your bad {P} till the joint gives. {He} doesn’t even look at the crowd.',
      '{X} drops a sharp knee straight onto your bad {P}. You bite your lip so nobody hears.'
    ],
    them: [
      '{X} catches you in the teeth with {his} good boot as you step in. You taste copper.',
      '{X} clubs you across the ear before you get near the {P}. You hit the mat hard.',
      '{X} drives an elbow into your jaw on the lock-up. That wasn’t in the talk behind the curtain.',
      '{X} snaps a real forearm into your temple while you’re giving {him} room. You see double.'
    ]
  },
  strong: {
    lose: [
      '{X} kicks out at one and laughs. {He} cuts your comeback off dead, and the hall goes cold on you.',
      '{X} won’t sell a thing. {He} brushes your best shots off like dust and makes you look small.',
      '{X} shoves you flat before you get a hand up. Nobody in the building thinks you belonged in there.',
      '{X} doesn’t even blink at your best shot. {He} turns to the balcony and shrugs.'
    ],
    win: [
      '{X} puts a real knuckle across your jaw on {his} comeback. Your head snaps back.',
      '{X} drops you straight on your shoulder instead of taking the spot. You roll to the ropes, stinging.',
      '{X} buries a stiff knee in your side while you’re feeding {him}. That wasn’t working.',
      '{X} slams your head into the bare turnbuckle on the rally. {He} isn’t holding back.'
    ]
  }
};

export const BOTH_BROKE = {
  safe: [
    'Neither of you drops your hands. You trade two ugly shots in the middle and the crowd goes quiet.',
    'You both swing at once. Forearms, elbows, nothing pretty. The referee shouts at both of you.',
    'The breather turns into a scrap in two seconds. Heavy shoulders, short tempers, no noise from the hall.',
    'You both go stiff on the lock-up and bang heads in the middle. Nobody paid to watch that.'
  ],
  house: [
    'Nobody’s catching anybody. You collide halfway down, ugly and heavy, and the hall groans.',
    'You both go stiff on the big spot. It looks like a car-park scuffle, and nobody cheers it.',
    'Both of you pull up short and swing for real. The spot falls to pieces in front of the front row.',
    'You tangle on the ropes, throwing real elbows instead of the fall. Half the hall sits back down.'
  ],
  long: [
    'The pacing dies in ten seconds. You’re both throwing short, nasty shots in the corner, and the crowd tunes out.',
    'Both of you try to take control for real at the same moment. Ugly grappling, dead quiet hall.',
    'Nobody wants the next ten minutes now. You trade real boots on the mat while the timekeeper frowns.',
    'The hold breaks into two real punches and a tangle in the ropes. The crowd starts talking amongst themselves.'
  ],
  knee: [
    'You go for the strapping as {X} swings for your jaw. Both of you end up bruised, and the crowd hates it.',
    'Neither of you trusts the other an inch. Two stiff shots, a tangle of boots, and no story left.',
    'You both ditch the selling at the same second. Real elbows in the corner, and a flat silence outside.',
    'Nobody’s watching the {P} now. You’re trading heavy forearms while the referee tries to get between you.'
  ],
  strong: [
    'You both refuse to give an inch. It turns into an ugly shoving match and the hall goes flat.',
    'Nobody’s selling anything. You trade heavy blows by the ropes while the crowd mutters.',
    'Both of you stiffen up on the comeback. It looks clumsy and real, and nobody buys a second of it.',
    'You meet in the middle with two real forearms and neither of you goes down. The hall loses interest.'
  ]
};
