// What a move looks like. you: you do it. them: it's done to you. Two of each for each shelf, read in order.
export const MOVE_LINES = {
  headlock: {
    you: ['You get {X} in a headlock, and ask {him} how {his} back is. {He} says that it’s been better.', 'You put the headlock on, and walk {X} round so that everybody can have a look at {him}.', 'Headlock. You’ve got {X}’s ear against your ribs. {He} can probably hear your supper.', 'You take the head, and you keep it. A man in row three starts filling his pipe.'],
    them: ['{X} puts a headlock on you. It’s warm in there, and you can’t see who’s shouting.', '{X}’s got you by the head. You reach for the ropes, slowly enough for everybody to want them.', 'Headlock. {X} has had an onion for {his} tea.', '{X} squeezes until your ears click. “Is that all right?” says {X}. You tell {him} that it’s lovely.']
  },
  strength: {
    you: ['You put both hands up, and {X} takes them. Neither of you moves. It’s surprising how much work that is.', 'Fingers together, and push. You get {X} down as far as one knee before the noise starts.', 'You lock up, palm to palm, like two people trying to shut the same door.', 'You lean, and {X} leans. The first one to sneeze will lose this.'],
    them: ['{X} wants to see who’s stronger. You put your hands up. It’s {X}.', '{X} bends your fingers back, and you go with them, because they’re yours.', '{X} pushes you down to your knees. You look at the lights, and make a face for the balcony.', 'Test of strength. Your arms are shaking, and only some of that’s for show.']
  },
  wristlock: {
    you: ['You get hold of {X}’s wrist, and turn it like a tap. {He} goes on to {his} toes.', 'You twist the arm, and ask the front row if they want some more. They do.', 'Wristlock. {X} spins out of it, and finds that you’ve come with {him}.', 'You take the wrist, step under, and there’s {X}, facing the wrong way.'],
    them: ['{X}’s got your wrist. You follow it round the ring. It seems best to stay near it.', '{X} turns your arm over, and then finds that it goes a bit further.', 'You try to shake hands. {X} keeps it.', '{X} winds your arm up. You bang on the mat, so that they know which one it is.']
  },
  armdrag: {
    you: ['You hook {X}’s arm on the way past, and the rest of {him} comes too.', 'Arm drag. {X} gets up, looks for you, and you’re already on the other arm.', '{X} comes at you fast, and leaves over your shoulder, faster.', 'You drop, and pull. {X} goes by at about the height of the timekeeper.'],
    them: ['You run at {X}. {He} takes your arm, and you find out what’s on the other side of {him}.', '{X} sends you over by the elbow. You land facing the people you’d just been showing off to.', 'Arm drag. You were looking at the roof, and then you were part of the floor.', '{X} does it to you twice. You ought to have seen the second one.']
  },
  grind: {
    you: ['You take {X} down, and lie across {him}. You’ve done it so well that somebody starts to read.', 'The Long Grind. You lean on the shoulder. After a minute, {X} leans back. It’s practically a conversation.', 'You get {X}’s arm, and you settle down with it. The old men stop talking. This is what they came for.', 'You grind {X} into the canvas, a bit at a time. When {he} gets up, there’s a mark.'],
    them: ['{X} takes you to the mat, and makes {himself} comfortable. You’re what {he}’s comfortable on.', '{X} works on your arm as if {he}’s being paid by the hour.', 'You’re face down, with {X} on top. You can read the name of the firm that made the canvas.', '{X} doesn’t let go, and {he} doesn’t hurry. You learn a lot about one board.']
  },
  slam: {
    you: ['You pick {X} up. For a moment, {he}’s the tallest person in the room. Then {he} isn’t.', 'You slam {X}. A light goes out over the bar, and then it comes back on.', 'You get {X} across your chest, turn round once to show the back rows, and put {him} down hard.', 'Body slam. The whole ring moves an inch to the left.'],
    them: ['{X} lifts you up, and there’s a lovely view of the exits. Then there’s the mat.', '{X} drops you flat. Every bit of breath that you’ve got goes to row two.', 'You go up like a baby, and come down like a wardrobe. {X} dusts {his} hands.', '{X} slams you. You feel it in your fillings.']
  },
  dropkick: {
    you: ['You jump, and you get both boots into {X}’s chest. You’re still pleased about it when you land.', 'Dropkick. {X} goes backwards over the rope, and you go backwards on to your elbows.', 'Both feet. {X} looks down, and there are two prints.', 'You leave the ground from standing. {X} watches your boots come up as if they were a train.'],
    them: ['{X} jumps, and you get a good look at the bottom of {his} boots. One of them wants mending.', '{X} kicks you in the chest with both feet. You sit down in the corner until it’s your chest again.', 'Two boots, right under the chin. You bite your tongue, and that’s the only bit that’s real.', 'You turn round into {X}’s dropkick. A child is delighted for you.']
  },
  backdrop: {
    you: ['{X} comes off the ropes, and you just stand up under {him}. {He} does all of the travelling.', 'You throw {X} over your back. {He} touches a light on the way, and it goes on swinging.', 'You bend down to look at your lace. {X} should have known that it was too good to be true.', 'Up, and over. {X} is in the air for long enough to think about it.'],
    them: ['You run at {X}, and {he} bends down. You remember, on the way over, that {he} does this.', '{X} sends you up over {his} back. You see the top of the ring lights. They’re filthy.', 'You go so high that somebody screams. You wait for the mat. It’s still coming.', '{X} straightens up at the wrong moment, for you. The hall goes quiet, and then you land.']
  },
  hiptoss: {
    you: ['You get your hip under {X}, and turn. It’s how you’d get a sofa through a window.', 'Hip toss. {X} goes round like a gate, and comes down like a different gate.', 'You take {X} over on the hip, right in the middle, where everybody’s paid to see it.', '{X} reaches for you, and you use the arm. {He} lands in the place where you were.'],
    them: ['{X} puts {his} hip out, and over you go. It’s neat. You’d clap, but you’re using your hands.', '{X} tosses you. You come down on your best side. It isn’t, any more.', 'You step in close. That’s just where {X} wanted you, and the next thing is the floor.', 'Hip toss. You bounce once. The second one’s for the crowd.']
  },
  german: {
    you: ['You get your arms round {X} from behind. “Oh no,” says {X}. You take {him} over backwards, and hold on.', 'German Suplex. {X} lands on {his} shoulders. The hall makes a noise like a dropped tray.', 'You lift, and lean back, and let the floor do it. You keep the bridge, as Birdie showed you.', 'You throw {X} right over your head without letting go. You’re both upside down. Only one of you meant it.'],
    them: ['You feel {X}’s hands lock at the front. There’s nothing to do then but tuck your chin in.', '{X} pulls you over backwards. Your boots go past your ears.', 'You’re standing up, and then you’re the other way up, and {X}’s still holding on.', '{X} throws you with a German Suplex. For a bit, you can’t remember which town this is.']
  },
  moonsault: {
    you: ['You climb up, with your back to {X}. “Don’t,” says somebody. You do.', 'Moonsault. Halfway round, you see {X} looking up at you. {He} looks sorry for both of you.', 'You wave from the top. Then you go over backwards, and the balcony stands up to see if you’re dead.', 'You turn over once in the air, and come down across {X}. The noise gets there after you do.'],
    them: ['{X} goes up, and turns {his} back on you. You’ve got time to move. You’re not paid to.', '{X} comes over backwards, out of the lights. You shut your eyes. It isn’t acting.', 'You’re lying there, and there’s {X}, upside down, getting bigger.', 'It’s very quiet while {X}’s in the air. It’s less quiet when you find out where {he}’s landing.']
  },
  elbow: {
    you: ['You drop the elbow. {X} folds up round it like a deckchair.', 'You hold the elbow up, so that they can all see which one it’ll be. Then you let {X} have it.', 'Elbow Drop. You get all of {X}, and a bit of the floor.', 'You go down elbow first. The boards say it for you.'],
    them: ['{X} shows everybody the elbow. You’re the only one who can’t see it. You’re about to.', '{X} drops an elbow on you. You sit up, and then you think better of it.', 'It’s only an elbow. It’s got the whole of {X} behind it.', 'You hear {X} stamp, and you count one, and there it is, right in the ribs.']
  },
  backslide: {
    you: ['You go back to back with {X}, hook both arms, and sit down. {He} hasn’t got anywhere to go but over.', 'Backslide. It isn’t much to look at, until you notice that {X}’s stuck.', 'You get {X}’s arms, and slide {him} down your back, like coal.', 'You fold {X} over with the Backslide. Rev would have liked {his} feet to be straighter.'],
    them: ['{X} catches your arms, and you slide down {his} back. It’s almost comfortable. That’s the trouble with it.', 'You’re back to back with {X}, and then you’re looking at your own knees.', '{X} hooks you, and drops. Your shoulders get there first, and the rest of you has to wait.', 'It’s a Backslide. You’ve seen it done a hundred times. It’s no help at all.']
  },
  powerslam: {
    you: ['You put {X} over your shoulder, and run. {He}’s heavier than {he} looked. You get there anyway.', 'Running Powerslam. You go the length of the ring, and {X} finds out where it ends.', 'You catch {X} coming in, and you don’t stop. The far corner jumps.', 'You carry {X} at a run, with one hand behind {his} head, as Ox showed you. Then you both come down on {him}.'],
    them: ['{X} picks you up at a run. You watch the ring go by backwards.', '{X} lands on top of you at the end of it. You breathe out. You breathe out some more.', 'You’re on {X}’s shoulder, and {he}’s running. It’s like being stolen.', 'Powerslam. You leave a shape in the canvas. Somebody will have to sweep it out.']
  },
  sleeper: {
    you: ['You get your arm round {X}’s neck. {He} fights it, and then {he} thinks about it, and then {he} sits down.', 'You put the Sleeper on. The referee lifts {X}’s hand up, and it drops. He looks impressed.', 'You wait. {X}’s arms stop first, and then {his} legs do. A lady in row two yawns.', 'The Sleeper. You tell {X} to think about somewhere nice. {He} was already on {his} way.'],
    them: ['{X} gets behind you, and puts an arm round your neck. It goes dark from the outside in.', 'You can hear the crowd, and then you can hear the sea.', '{X} has the Sleeper on. You wave to somebody. You don’t know who it was.', 'Your knees go first. {X} lets you down gently, and that’s how you know that it’s working.']
  },
  splash: {
    you: ['You jump, with your arms out. {X} sees you coming, and there’s nowhere to put {himself}.', 'Big Splash. You land flat. {X} comes up at both ends.', 'You take off, and you try to think of soup. You’re the lid.', 'You come down across all of {X}. The front row’s hats move.'],
    them: ['{X} jumps. The light goes out, and it’s {X}.', 'It’s like having a door fall on you, if somebody had thrown the door.', '{X} lands on you with everything that {he}’s got. You make a noise that you’ve never made before.', 'You look up, and there’s somebody in the way of the ceiling. It’s {X}, and {he}’s on {his} way down.']
  }
};

// For the third time that you see the same thing on a tour, and every time after that.
export const AGAIN = {
  you: [
    ['It’s the {M} again. They know it by now. Some of them do it with you.', 'You go back to the {M}. A boy tells his dad what comes next, and he’s right.', '{M}. {X} was ready for it, and it makes no difference.', 'You do the {M} once more. Your shoulder would like you to learn something else.', 'They shout for the {M} before you’ve started. It’d be rude not to.', '{X} knows that the {M}’s coming. So does the man selling the nuts.', 'You reach for the {M}, the way that you’d reach for the light switch.', 'It’s your {M}. It’s on the posters now, nearly.', 'You give {X} the {M}. “That one,” says {X}, on the way down.', 'You do the {M}, and it goes just as it did the last time. That’s the point of it.', 'There’s a groan from the front, and it’s a happy one, and here comes the {M}.', 'You’ve done the {M} so often that you’re thinking about supper. {X} isn’t.'],
    ['You give them the {M}. Row one’s already got its fingers in its ears.', '{M}, as ordered. {X} shuts one eye.', 'Somebody’s got a sign that says {M}, spelt wrong. You do it for them anyway.', 'You’ve got other ideas. Then you hear them stamping, and you do the {M}.', 'You do the {M}. {X}’s boots go where everybody’s boots have gone.', 'The {M} goes on, and an old man nods. He’s come to see if you’ve still got it.', 'You find {X} standing in just the right place for the {M}. It’s nice when people help.', 'It’s the {M}, and it’s your best one yet. You’re the only person who’ll ever know that.', 'You go for the {M}. The timekeeper’s hand is already on the bell.', '{X} has watched you do the {M} from the curtain. It looked different from there.', 'You do the {M} without looking. You’d like to have looked.', 'One more {M}. You hear your own back say so.']
  ],
  them: [
    ['{X}’s got the {M} as well. Everybody has, this week.', 'You get the {M} from {X}. You know how it goes. You go with it.', '{X} does the {M}. You could have told {him} that your ribs were still sore from the last one.', 'It’s the {M} again, with {X} on the other end of it.', 'You see the {M} coming, and you’ve got time to be annoyed.', '{X} gives you {his} {M}. You’ve had better, and you’ve had worse.', 'You land where you landed the last time that somebody did the {M}. There ought to be a plaque.', '{X} calls for the {M}. You put your weight in the right place, and wish it well.', 'It’s {X}’s turn with the {M}. You’ve started to have opinions about it.', '{M}. {X} does it with {his} tongue out, like somebody writing a letter.', 'You go over for {X}’s {M}, and row four holds up a score.', '{X} saves the {M} until they’ve stopped expecting it. You hadn’t stopped.'],
    ['Here’s the {M} from {X}. Your back says hello to it.', '{X} does the {M}, and looks round for somebody to tell.', 'You take the {M}. You’ve got quite good at taking it.', '{X} does a different sort of {M}. It’s got more of {X} in it.', 'You know the {M} from underneath, by now. It’s got no secrets.', '“Ready?” says {X}, and then it’s the {M}. You weren’t.', '{X} gets the {M} in. You hear a bag of nuts go down.', 'You’re halfway through the {M} before you’re sure that it’s {X} doing it.', 'It’s another {M}. You lie there for a second, and think of the people who sit down for a living.', '{X} does the {M} the old way. It hurts the old way, too.', 'You go down for the {M}, and {X} says sorry with {his} eyebrows.', '{X} waits for you to get up, and does the {M}. You wish you’d stayed for longer.']
  ]
};

// A match that you're watching: {X} does it to {Y}.
export const WATCHED = [
  ['{X} gets {Y} with the {M}, and the whole hall comes up out of its seats.', 'You see the {M} from the curtain. {Y} doesn’t see it from anywhere.', '{X} looks round at all four sides, and then it’s the {M}.', '{Y} walks into the {M}. {X} had been standing there with it ready.', 'It’s {X} with the {M}. Next to you, the lad with the towels says “Ooh.”', '{Y} gets up from everything, until {X} gets hold of {him} for the {M}.', '{X} tries the {M}, and it works. {X} looks as surprised as {Y} does.', 'There’s the {M}. {Y}’s feet are the last thing down.', '{X} has been saving the {M}. {Y} has been hoping that {X} had forgotten.', 'You can tell that it’s the {M} by the noise. You’d gone to get your coat.', '{X} does the {M} right in front of the booker. He writes something down.', '{Y} takes the {M} flat, and you wince. You know what that board’s like.'],
  ['{X} goes for the {M}, and {Y} goes with it.', 'The {M} gets the best noise of the night. {X} stops to listen to it.', '{Y} ducks, and it’s no good. {X} was doing the {M} lower down.', 'You’ve had that {M}. You know just where {Y}’s going to feel it.', '{X} hits the {M}, and a hat comes over the rail.', '{Y} puts a hand up, but it’s a bit late for that, and in comes the {M}.', 'It’s {X}’s {M}. Two boys in the aisle do it to each other.', '{X} gives {Y} the {M}, and the ring lamps swing for a while.', 'You were watching the crowd. They all breathed in, and that was the {M}.', '{Y} is still arguing with the referee when {X} arrives with the {M}.', '{X} does the {M} as it’s drawn in the book. {Y} spoils it by landing badly.', 'The curtain moves when {Y} comes down. That’s the {M}, from thirty feet.']
];

// A three-way, when it's the other two: {X} does it to {Y}, and you're in there with them.
export const BESIDE = [
  ['{X} gets {Y} with the {M}. You clap, and then you remember that you’re next.', 'You’re getting your breath back in the corner. {X} does the {M}, and {Y} arrives next to you.', '{X} and {Y} have forgotten about you. You watch the {M} from quite close up.', 'You were about to do something to {Y}. {X} does the {M} first.', '{X} has the {M} for {Y}. You step over whatever’s left.', '{Y} looks at you for help, and {X} looks for room for the {M}, and you look at the ceiling.', '{X} puts {Y} down with the {M}, and turns round. There you are.', 'You hold the rope, and let {X} get on with the {M}. It saves you doing it.'],
  ['{X} does the {M} on {Y}. You’d like it known that you were going to.', '{Y} goes down to {X}’s {M}. You feel it come up through the boards.', 'It’s {X}’s {M}, and it’s {Y} who gets it. You check that it wasn’t you.', 'You and {Y} had an understanding. Then {X} did the {M}.', '{X} and {Y} go past, and one of them’s doing the {M}. You keep your feet in.', 'You sit up in time for {X}’s {M}. {Y} doesn’t sit up at all.', '{X} finishes the {M}, and looks round for somebody else to do it to. You go for a walk.', 'The {M} takes {Y} out of the way. That leaves you and {X}, and quite a lot of room.']
];
