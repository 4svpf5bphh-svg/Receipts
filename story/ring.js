// What gets said during a match. The rules count how often each kind of thing has happened this year, and these are told in order,
// so nothing comes round again until all of it has been used. Add as many as you like to any list.
export const BELL = {
  new: [
    'The bell goes. {X} wipes {his} boots, and so do you.', 'The bell goes. There’s a dog under the timekeeper’s table.', 'The bell goes. Somebody shouts your name. It sounds different out here.',
    'The bell goes. Somebody’s grandad moves his chair back a foot.', 'The bell goes. You and {X} walk round in a circle, like two people looking for the same bus stop.', 'The bell goes. The timekeeper’s surprised that it worked.',
    'The bell goes. {X} says “All right?” without moving {his} mouth. You say that you are.', 'The bell goes. A boy in row three is keeping score in an exercise book.', 'The bell goes. The lights hum. You’d forgotten how warm it gets under them.', 'The bell goes. One of the ropes is looser than it was this afternoon.'
  ],
  beat: [
    'The bell goes. You beat {X} last time. {He}’s remembered.', 'The bell goes. {X} doesn’t shake your hand. {He}’s still thinking about the last one.', 'The bell goes. “It’s them two again,” says row one. They remember who won.',
    'The bell goes. {X} starts faster than last time. Last time, {he} lost.', 'The bell goes. Somebody shouts at {X} to watch out for you. It’s good advice, and it’s late.'
  ],
  lost: [
    'The bell goes. {X} beat you last time. Somebody in row two reminds you.', 'The bell goes. You know what {X} does now. So does your back.', 'The bell goes. {X} winks at you. {He} liked the last one.',
    'The bell goes. You’ve thought about the last one, mostly in the car.', 'The bell goes. {X} looks relaxed. {He}’s got no reason not to be.'
  ],
  belt: [
    'They hold the belt up, and everybody looks at it. Then the bell goes.', 'The bell goes. The belt’s on a chair by the timekeeper. He’s moved his tea.', 'The bell goes. Nobody’s sitting down. The man who sells the raffle tickets has stopped selling them.',
    'The bell goes. {X} looks at the belt, and so do you, and then you look at each other.', 'The bell goes. The belt’s folded up on the table. It’s smaller than you’d think.'
  ]
};
export const THEIRS = {
  vic: ['Vic takes your wrist as if he’s asking you to dance. Then you’re on the floor.', 'Vic does one hip toss. He does it so well that they clap the walk back.', 'Vic holds you there, and looks at the clock. He’s got it down to the minute.', 'Vic slams you, and puts a hand on his back, where only you can see it.', 'Vic lets you think that you’ve got him. He’s been letting people think that since 1961.'],
  silk: ['Silk drops you with an arm drag, and bows. You wait for him to finish.', 'Silk holds you upside down for a photograph. Somebody takes it.', 'Silk slaps you, and then looks at his hand to see if it’s all right.', 'Silk trips you, and steps over you as if you were a puddle.', 'Silk throws you out of his way. He was on his way to a mirror.'],
  colt: ['Colt hits a dropkick, half a step early. You meet it on the way.', 'Colt goes off the ropes. He looks as surprised as you do when it works.', 'Colt runs you into the corner. He says “Coming!” first, out of habit.', 'Colt jumps over you, and then he jumps over you again. He’s forgotten to stop.', 'Colt gets it exactly right. He looks round, to see if anybody he knows is in.'],
  birdie: ['Birdie ties you in a knot, and looks at the clock.', 'Birdie throws you. It’s so clean that you nearly say thank you.', 'Birdie steps over your leg, and it stops being your leg.', 'Birdie takes you down by one finger. She lets you have it back.', 'Birdie waits for you to get up. She’s got a better one.'],
  ox: ['Ox picks you up. He asks if you’re all right, without moving his mouth.', 'Ox leans on you. The daylight goes.', 'Ox slams you. His hand’s behind your head all the way down.', 'Ox walks through your best punch. He makes a face for you, so that it looks as if it hurt.', 'Ox carries you across the ring, and puts you down where he wants you.'],
  presidente: ['El Presidente waves to all four sides. Then he dives through the ropes.', 'El Presidente chops you once. It’s followed by an announcement.', 'El Presidente drops an elbow on you. He dedicates it to somebody first.', 'El Presidente pardons you. Then he throws you over the top rope.', 'El Presidente asks for silence. He gets it. He hits you in the middle of it.'],
  rev: ['Rev puts you down very gently. You find that you can’t get up.', 'Rev has your arm. He seems to be praying for it.', 'Rev drops a knee on you, and winks. Nobody’s ever seen him wink.', 'Rev folds you over the ropes, like a man putting a hymn book away.', 'Rev points at the ceiling. You look. You shouldn’t have looked.'],
  dutch: ['Dutch gives you a bear hug. He smells of soup.', 'Dutch runs at you, laughing. It’s like being hit by a party.', 'Dutch sits on you, and waves to somebody that he knows.', 'Dutch claps you round both ears. For a moment, it’s very peaceful.', 'Dutch falls on you. He says that he meant to.'],
  matron: ['The Matron folds you up like a clean sheet, and puts you to one side.', 'The Matron has you by the ear. The front row sits up straight.', 'The Matron drops you, and stands there until you lie properly.', 'The Matron takes your pulse, and then she takes your legs.', 'The Matron points at the floor. You find that you’re on it.'],
  chip: ['Chip goes for a dropkick. It gets there in the end.', 'Chip forgets what’s next. You whisper it. He says “What?”', 'Chip hits you with a forearm, and looks round to see if his uncle saw.', 'Chip slams you, and then he shows them the arm that did it.', 'Chip waits for the applause. You wait with him. It’s a long wait.']
};
// Each of them, with what they've always done. If they've learnt something else, it's one of the ones underneath.
export const THEIR_FIN = {
  vic: ['Vic puts the Long Goodnight on you. It’s a sleeper. He does it as if he’s sorry. Then he covers you.', 'The Long Goodnight. You can hear Vic breathing, and then you can’t hear much. He covers you.'],
  silk: ['It’s the Silk Tie. You’re upside down, and he’s smiling at somebody else. He covers you with one hand.', 'Silk ties you up in the Silk Tie, and it’s a very good knot. He lies on you, and crosses his ankles.'],
  colt: ['The Bronco Kick. You see one boot, and then both. Colt falls on you.', 'Colt winds up for the Bronco Kick. The whole hall winds up with him. He covers you, and says sorry.'],
  birdie: ['Birdie shuts you in the Birdcage. There isn’t a door. She leans until your shoulders are down.', 'The Birdcage. You look for a way out, and Birdie’s already there. She’s got both your shoulders.'],
  ox: ['Ox gives you the Slaughterhouse. The ring drops an inch. He lies across you as lightly as he can.', 'You go up for the Slaughterhouse. You can see the clock from here. Then you’re down, and Ox is on top of you.'],
  presidente: ['El Presidente raises one hand. It’s the Veto. It comes down on your chest, and he comes down after it.', 'The Veto. He explains it to all four sides, and then he does it to you. El Presidente covers you.'],
  rev: ['It’s time for the Collection. Rev takes everything that you’ve got, and lies on top of it.', 'Rev passes round the Collection, and you’re the only one who gives. He covers you.'],
  dutch: ['High Tide. Dutch comes off the ropes, and there’s nowhere to stand. He stays on top of you.', 'Dutch shouts “High Tide!” The front row shouts it back. Then it’s on you, and so is he.'],
  chip: ['Chip does the Family Business. It’s mostly knee. He covers you, and waves to the office.', 'The Family Business. Chip’s got the wrong leg, but he’s very keen on it. He covers you.'],
  matron: ['Lights Out. The Matron’s hand comes down over your eyes, and the rest of her comes after it.', 'The Matron says “Lights Out”, quite kindly. She covers you, and tucks your arm in.']
};
export const HIT = {
  theirfin: ['{X} hits you with {F}. {He} covers you.', 'You see {F} coming from a long way off. It gets there. {X} covers you.', '{X} hits {F}. The lights go round once. {He}’s got your leg.', 'You’ve never been hit with {F} before. Now you have. {X} covers you.'],
  crossfin: ['{X} looks at you. Then {he} hits you with {F}, and covers you. {He} promised.', '“It’ll be fine,” {X} told you. It’s {F}. {He} covers you, and doesn’t look at you.'],
  myfin: ['You hit {X} with {F}. You’re on top.', 'They can see it coming, and so can {X}. You hit {F} anyway.', 'The whole row gets up to see. You hit {F}, and {X} stays where {he} lands.', 'You hit {F}. It’s never felt so good, and {X}’s never looked so flat.', 'You look round at them all. They know what’s next. It’s {F}.', 'You hit {F}. Somewhere at the back, a tray goes over.', '{X} turns round at the wrong moment. You hit {F}, and there isn’t a right one after that.', 'You hit {F}. {X} goes down as if somebody had cut the string.', 'A boy in row two shouts it before you do it. You hit {F}. He was right.', 'Everything hurts, and you’ve got one left. It’s {F}. {X} doesn’t move.'],
  gift: ['{X} misses, and {he} misses on purpose. {He}’s lying there with {his} arms out, waiting for you.', '{X} slips. It’s a very careful slip. {He} shuts {his} eyes, and waits to be covered.', '{X} walks into your elbow, and falls over. You hadn’t moved it. “Go on,” {he} says, very quietly.'],
  three: ['One. Two. Three.', 'One. Two. Three. You hold {him} there for a moment longer than you need to.', 'One. Two. They all shout the last one. Three.', 'One. Two. Three. You roll off, and look at the ceiling. It’s a lovely ceiling.', 'One. Two. Three. The bell goes twice. He’s enjoying himself.', 'One. Two. Three. {X} squeezes your wrist. It’s a thank you, or it’s a cramp.', 'One. Two. Three. You get up. It takes you two goes.', 'One. Two. Three. Somebody holds your arm up. You let them. It’s heavy.', 'One. Two. Somebody’s drink goes up in the air. Three.', 'One. Two. Three. For a second, there’s no noise at all. Then there’s all of it.'],
  mythree: ['One. Two. Three. You look at the lights.', 'One. Two. Three. You could have got up. Nobody’s meant to know that.', 'One. Two. Three. {X} pats your arm, where nobody can see it.', 'One. Two. Three. You stay down for a bit. It’s part of the job, and it’s comfortable.', 'One. Two. You think about it. Three.', 'One. Two. Three. One of the lights is out. You’ve got a good view of it.', 'One. Two. Three. {X} gets up, and steps over you with care.', 'One. Two. Three. You did that well. It’s an odd thing to be good at.', 'One. Two. Three. A child in row one asks if you’re dead. His mum has a look.', 'One. Two. Three. {X}’s music comes on. It’s the wrong music, but it’s loud.'],
  ikick: ['One. Two. You get your shoulder up.', 'One. Two. You weren’t going to. Then you do. Your shoulder’s up.', 'One. Two. No. {X} looks at the referee, and then at you.', 'One. Two. You kick out so hard that {X} says a word. Row one heard it.'],
  theykick: ['One. Two. {X} kicks out. That wasn’t the plan.', 'One. Two. {X} gets a shoulder up, and looks at you. {He} isn’t sorry.', 'One. Two. There’s nobody under you. {X}’s up, and {he} isn’t acting.'],
  fight: ['It stops looking like a match. The crowd goes quiet, and then it doesn’t.', 'Nobody’s calling it now. The referee’s mouth is open.', 'There’s nothing to watch here if you like wrestling. Nobody looks away.', 'It’s all elbows and breathing. Somebody at the curtain says “Oh no.”', 'You’ve both stopped selling it. It doesn’t need selling.'],
  fightwon: ['You get {him} down, and you keep {him} there. Three.', '{X} runs out first. You didn’t know that {he} would. Three.', 'You’ve got an arm, and you aren’t giving it back. {He} stays down. Three.', 'It isn’t pretty, and it isn’t quick. You’re the one on top. Three.'],
  fightlost: ['You’ve nothing left. {X} has. Three.', 'You push, and nothing happens. {X} leans on you. Three.', '{X} is stronger than {he} lets on. You find out how much. Three.', 'You get one knee up. {X} takes it away again. Three.'],
  gave: ['You pull {him} on top of you, and stay there. {X} looks at you all the way to three.', 'You let go, and lie down. {X} takes a second to understand. Then {he} covers you. Three.'],
  refused: ['You shake your head. {X} shrugs, and does it the booker’s way. Three.', '“Not like that,” you tell {him}. {X} nods, and does what it says on the sheet. Three.'],
  wrong: ['You slip. It goes wrong, and the hall goes “ooh”.', 'You land badly. It’s a long way down when you’ve got time to think.', 'It looked easy when you thought of it. You land on the bit that you needed.', 'Your foot isn’t where you left it. There’s a thud, and it’s you.', 'You go one way, and most of you follows. The front row looks at its shoes.'],
  receipt: ['You give {him} one back, and you mean it. {X} nods. That’s even.', 'You hit {X} for real. The boys at the curtain look at the ceiling.', 'You hit {X} once, properly. {He} knows what it’s for.'],
  stiff: ['{X} hits you, and it’s real. {He} doesn’t say sorry. That was a receipt.', 'That one wasn’t part of the show. {X} looks at you to be sure that you know.', '{X} leans in. “That’s for before,” {he} says. Then {he} hits you, and it isn’t acting.'],
  clumsy: ['Chip drops you on your head. “My bad, champ,” says Chip.', 'Chip lands on you with his whole career.', 'Chip lets go too early. You find out how much too early.'],
  theyhurt: ['{X} doesn’t get up straight away. You did that.', '{X} holds up a hand, and it’s for the referee. That wasn’t part of it. You did that.'],
  caught: ['The referee saw it. The bell goes. You’re thrown out.', 'The referee’s looking straight at your hand. That’s the match.', 'You look round, and the referee’s right there. He points at the curtain.'],
  chain: ['You take the chain in both hands, and pull. {X} comes with it. So does your neck.', 'You wrap a yard of it round your fist, and {X} finds out what for. It pulls you over as well.', 'You go backwards, and {X} goes forwards, and the chain decides where you both stop.'],
  over: ['You’re up the wire before {he}’s up at all. One leg over. Then the other. You’re standing on the floor, and {X} isn’t.', '{X} gets hold of your boot. You leave {him} the boot. You come down the outside of the cage in one sock.'],
  fell: ['You’ve got one hand on the top. {X} has got your foot. It’s a long way down, and {he} covers you when you get there. Three.', 'You look down, which is a mistake. {X} shakes the wire. You land on your knees, and then on your back. Three.'],
  bled: ['The tape comes off your finger. A moment later, they’re all standing up.', 'It’s a small thing, the razor. Then row one can see it, and then they all can.'],
  coins: ['You’ve got a roll of coins in your fist. You kick out swinging.', 'The coins are in your hand, and your hand’s in {X}’s face.'],
  hurt: ['Something goes in your {P}. You keep your face still.', 'That’s your {P}. You know straight away.', 'There’s a noise, and it’s your {P}. Nobody else heard it.', 'You try your {P}, very carefully. No.']
};
// What the hall makes of it. The first lot is for a town that likes that sort of thing.
export const LIKED = {
  ground: ['The old men nod.', 'Somebody says “Lovely”, and nobody laughs.', 'They know what they’re looking at, here.', 'There’s clapping, of the serious sort.', 'A man explains it to his wife. She already knew.'],
  power: ['They’re banging on the boards.', 'They like things to be heavy, here.', 'A row of farmers stands up.', 'The noise comes up through your boots.', 'Somebody whistles with four fingers.'],
  air: ['All their heads go up together, and down again.', 'There’s a noise like a wave going out.', 'The children are on their chairs.', 'They came to see that.', 'Somebody has thrown a hat.'],
  dirty: ['This town loves a bit of that.', 'The dockers are weeping with joy.', 'You couldn’t get a better noise if you’d paid for it.', 'Somebody shouts “Again!”', 'They’re hanging over the rail to see it better.']
};
export const SEEN = ['They’ve seen it before.', 'Row two did the noise for you.', 'A boy says what’s coming, and he’s right.', 'It got more last time.', 'They clap, but they’re being nice.', 'Somebody yawns. He says sorry.', 'They liked it better when it was new.'];

// Waiting to go on: how it sounds from behind the curtain. It goes by how well they know you.
export const ENTRANCE = {
  face: [
    ['Somebody claps. It’s the man who sells the raffle tickets.', 'It goes quiet. Somebody asks somebody else who you are.', 'A child waves. You wave back. He was waving at his mum.', 'They read your name out, and nearly get it.', 'Two people cheer. You find out later that it was one person, with an echo.', 'You can hear a man asking if this is the queue for the pies.'],
    ['They know your name. Most of them get it right.', 'There’s a sign with you on it. They’ve been kind about the nose.', 'The front row’s on its feet. The second row tells it to sit down.', 'Somebody’s holding a baby up. You don’t know if it’s for you.', 'They’re stamping. It’s for you, or it’s cold.', 'Somebody has knitted your name into a scarf. They ran out of wool near the end.'],
    ['You can feel the noise in your teeth.', 'They started before the bell did. They’re singing it, and it’s your name.', 'You can’t hear your own boots.', 'There are people on the window sills, on the outside.', 'The curtain’s moving, and there isn’t any wind.', 'A man’s crying. He’s got your name on his hat.']
  ],
  heel: [
    ['They boo, but they’re only being polite.', 'Somebody boos. Somebody else asks him if he knows you.', '“Who’s this?” says a woman. She boos anyway, to be on the safe side.', 'One man hisses. His wife tells him that he’s spitting.', 'They aren’t sure about you. You’ll have to help them.', 'Somebody shouts “Go home!” He sounds as if he’s worried about you.'],
    ['They’re booing already, and you’ve only moved the curtain.', 'Somebody has brought a cabbage. He didn’t bring it to eat.', 'A small boy’s explaining to his grandad what you did.', 'They’ve got a song about you. It’s got two verses, and neither’s kind.', 'A nun’s shaking her fist. She stops when you look.', 'Somebody has let your tyres down. He’s come in to tell you.'],
    ['It’s one long noise, and all of it’s for you.', 'They’ve put an extra policeman by the ropes. He’s booing.', 'Somebody’s grandma has got as far as the rail. It’s taking two people to hold her.', 'You can hear the chairs. They haven’t thrown them yet. They’re choosing.', 'The man who opens the curtain says “Good luck”, and gets behind something.', 'They’ve made a dummy of you. It’s wearing better boots than yours.']
  ]
};
