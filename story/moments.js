// The middle of a match: what they do, the three things you could do about it, and how each one comes out.
// t is what happens. Each answer is what the button says, how it goes, and, if it might not work, how it goes when it doesn't.
import { MOMENT_SPRING } from './spring-ring.js';

export const MOMENT = {
  gold: { t: 'Apollo offers you his wrist. “Here,” he says. “See if you can get out of it this time.”', a: [
    ['Take him at his word', 'You take it. He turns it. You turn it back. He nods.'],
    ['Go under his arm', 'You duck through and take him over by the elbow. He laughs.', 'He goes under yours first. You sit down hard.'],
    ['Stamp on his instep', 'He looks down at his boot. You’ve left a lovely print.']] },
  handshake: { t: 'Clean break. Apollo holds his hand out. The whole front row holds a hand out with him.', a: [
    ['Shake it', 'You shake. It takes a while for the front row to let go.'],
    ['Take the arm', 'You turn it into an arm drag. He slides as far as the ropes.'],
    ['Ask for a moment', 'He waits. One of the seconds fans you with the poster.']] },
  balance: { t: 'Apollo has you up across his shoulders. He’s walking you round to show everybody.', a: [
    ['Wave', 'They wave back. Then the floor comes up.'],
    ['Slip down behind him', 'You land on your feet and take him off his.', 'He catches a leg and sits down. You get there first.'],
    ['Hold on', 'He has to put you down to get his breath. You get yours as well.']] },
  vicArm: { t: 'Vic has your arm, and he’s in no hurry. He’ll stay there until spring if you let him.', a: [
    ['Howl', 'You howl. Row two starts to wince. Vic gives your wrist a small, grateful squeeze.'],
    ['Turn it round', 'You turn it round, and now it’s his arm. Vic raises one eyebrow. It’s the most that he’s done all week.', 'You try to turn it round. He turns it back. You’re exactly where you were, but lower.'],
    ['Stamp on his foot', 'You stamp on his foot. “Really,” says Vic, quite sadly.']] },
  vicHand: { t: 'Vic offers you his hand, in the middle of the ring. The whole hall’s looking at it.', a: [
    ['Shake it', 'You shake it. There’s a warm sort of noise. He means it. That’s the terrible thing about him.'],
    ['Kick him', 'You kick him in the stomach. The noise nearly has the roof off.'],
    ['Bow', 'You bow. Vic bows lower. This could go on all night, and they’d let it.']] },
  vicKnee: { t: 'Vic’s knee goes, and it isn’t part of the show. He looks at you, and shakes his head a quarter of an inch.', a: [
    ['Go for the arm', 'You go for the arm. Nobody in the hall will ever know that you did him a favour. Vic will.'],
    ['Lie on him for a bit', 'You lie on him for two minutes. It looks like wrestling. It’s a rest, and both of you need it.'],
    ['Go for the knee', 'You go for the knee. They love it. Vic doesn’t make a sound, and he ought to have.']] },
  silkHair: { t: 'Silk stops to do his hair. He’s turned his back on you to do it.', a: [
    ['Wait until he’s finished', 'You fold your arms and wait. The longer you wait, the louder it gets. He does the back as well.'],
    ['Mess it up', 'You ruffle it. Silk screams. It’s the most honest noise that he’s made all year.'],
    ['Roll him up', 'You roll him up from behind. Two! He kicks out, furious, and his hair’s perfect.', 'You go to roll him up. He sees you coming in a lady’s hand mirror, and steps to one side.']] },
  silkKisses: { t: 'Silk’s outside the ring, blowing kisses to row one. The referee’s counting, and has got to four.', a: [
    ['Go out and get him', 'You throw him at the rail. A lady in row one catches him, and takes her time giving him back.'],
    ['Sit down', 'You sit down in the middle of the ring, and get your breath back. He’s in by nine. He hates to be ignored.'],
    ['Blow one back', 'You blow one back. It gets a bigger cheer than any of his. He’s in at once.']] },
  silkShiny: { t: 'Silk’s got something small and shiny in his hand, and he’s letting you see it.', a: [
    ['Tell the referee', 'You point. The referee looks. Silk holds up a comb, and starts to use it.'],
    ['Take it off him', 'You twist his wrist, and it’s yours. It’s a comb. You throw it to the crowd, and there’s a fight over it.', 'You grab for it, and it finds your ribs first. It’s only a comb. It’s quite a good one.'],
    ['Walk on to it', 'You walk on to it, and go down like a wardrobe. Silk’s never looked so good, and he knows who did that.']] },
  coltRope: { t: 'Colt’s on the top rope, and he’s waving. He hasn’t looked down yet.', a: [
    ['Stand where he needs you', 'You stand where he needs you, and he lands it. He’ll be telling his mum about that one.'],
    ['Shake the rope', 'You shake the rope, and he sits down on it. Every man in the building crosses his legs.'],
    ['Point at the floor', 'You point at the floor. He looks, and wishes that he hadn’t. He climbs down again, and they love him for it.']] },
  coltForgets: { t: 'Colt’s forgotten what comes next. He’s looking at you as if you’ve got it written down.', a: [
    ['Whisper it', 'You put him in a headlock, and tell him. “Right!” says Colt, loudly.'],
    ['Make something up', 'You just start running, so he does too. It’s the best thing all night, and neither of you could do it again.', 'You start running. So does he. You meet in the middle, with your heads.'],
    ['Let him think', 'You walk round him slowly, and get your breath back. It looks like a plan. He’s gone red to the ears.']] },
  coltSorry: { t: 'Colt hits you much harder than he meant to. “Sorry!” he says. Three rows hear it.', a: [
    ['Hit him back', 'You hit him back, exactly as hard. He grins. He thinks that this is what it’s all about.'],
    ['Go down like a tree', 'You go down like a tree. As far as they know, he’s just knocked you out. He very nearly says sorry again.'],
    ['Tell him to shut up', '“Never say sorry,” you say, into his ear. “Sorry,” says Colt.']] },
  birdieWaits: { t: 'Birdie’s waiting for you to try something. She’s bored of it already.', a: [
    ['Try something new', 'It works. You’ve no idea what it was. Birdie looks at you as if the furniture has spoken.', 'She’s seen it before. She saw it in 1971, and it was better.'],
    ['Wrestle her properly', 'Hold for hold, for two whole minutes. The old men in row two stop eating.'],
    ['Poke her in the eye', 'You poke her in the eye. “There it is,” says Birdie.']] },
  birdieLeft: { t: 'Birdie’s got you in a hold, and she’s stopped for a chat. “You drop your left,” she says.', a: [
    ['Pick it up', 'You pick it up. She hits you on the right. “Better,” she says.'],
    ['Drop it on purpose', 'You drop it, she goes for it, and you’ve got her. For about a second, she’s delighted.', 'You drop it on purpose. She goes for the other one, on purpose.'],
    ['Tell her the time', '“It’s ten past nine,” you say. She laughs out loud, in the middle of a match. They’ve never seen her do that.']] },
  birdieShout: { t: 'A man in row three shouts something at Birdie. You both hear what it was.', a: [
    ['Hold the ropes open for her', 'You hold the ropes open for her. She doesn’t touch him. She just stands there until he goes home.'],
    ['Carry on', 'You carry on, and so does she. She’s had a lot of practice.'],
    ['Throw her at row three', '“Row three?” you say. She nods. You throw her, and she lands on him. He won’t be shouting tomorrow.']] },
  oxShoulder: { t: 'Ox has you over his shoulder. He’s walking about, as if he’s looking for somewhere to put you.', a: [
    ['Kick and shout', 'You kick, and you shout, and you go nowhere. A small boy laughs so much that he has to be taken out.'],
    ['Slide down his back', 'You slide down his back. He walks halfway round the ring before he notices that you’ve gone.', 'You slide down his back, and he sits down. It goes dark.'],
    ['Go limp', 'You go limp. He puts you down as if you’re asleep, and then drops a leg on you as if you aren’t.']] },
  oxChain: { t: 'Ox winds the chain round his fist. It isn’t tight. He makes sure that you can see it isn’t.', a: [
    ['Take the punch', 'You fly. The chain never touched you. Even the referee starts looking for teeth.'],
    ['Grab the chain', 'You get hold of the chain. Everybody wonders what you’ll do with it, and then they don’t have to.'],
    ['Get behind the referee', 'You get behind the referee, who’d rather be somewhere else. Ox waits. So does everybody.']] },
  oxTired: { t: 'Ox is on one knee, breathing hard. He isn’t pretending. He’s fifty-one.', a: [
    ['Give him a minute', 'You argue with row one until he’s up. “Thanks,” he says, without moving his mouth.'],
    ['Climb on his back', 'You climb on his back, and he stands up with you on it. The whole hall stands up with him.'],
    ['Keep hitting him', 'You keep hitting him, and he lets you. He looks more tired than hurt. That’s worse.']] },
  presSpeech: { t: 'El Presidente has stopped the match to address the people.', a: [
    ['Let him speak', 'He speaks for two minutes. There’s applause. You’ve joined in before you can stop yourself.'],
    ['Put your hand up', 'You put your hand up. “No questions,” says El Presidente. They roar. He’s delighted with the turnout.'],
    ['Hit him', 'You hit him halfway through a sentence. He finishes the sentence on the floor.']] },
  presFall: { t: 'El Presidente’s on the ropes with his back to you and his arms out. He’s going to fall, and he expects to be caught.', a: [
    ['Catch him', 'You catch him. “Of course,” he says.'],
    ['Step to one side', 'You step to one side. He lands flat, and salutes the ceiling. He seems to think that it’s what he meant.'],
    ['Put it to the vote', 'You ask the crowd. It’s very close, but you catch him. He calls it a landslide.', 'You ask the crowd. They can’t agree, and by then he’s landed.']] },
  presMask: { t: 'El Presidente points at his mask, and then at you, and then at the door. He thinks that you’re going to go for it.', a: [
    ['Go for the mask', 'You get two fingers under the edge, and the whole hall stops breathing. He’s gone before you see so much as a chin.'],
    ['Salute', 'You salute, and he returns it. Some people in the balcony stand up. They don’t know why.'],
    ['Cover your own face', 'You cover your own face, and run. He chases you round the ring, shouting that he’ll never tell.']] },
  revPrayer: { t: 'Rev has you by the wrist, and he’s bowed his head. He’s saying something over you.', a: [
    ['Bow yours as well', 'You bow your head. So does half the front row. He says amen, and then he throws you.'],
    ['Say amen too soon', '“Amen,” you say, much too soon, and you hit him. There’s a hiss, like a tyre.'],
    ['Pull away', 'You get your arm back. Rev looks at his empty hand, and forgives it.', 'You pull, and nothing happens. It’s like shaking hands with a church.']] },
  revLies: { t: 'Rev’s lying across you. He’s as heavy as a piano, and just as patient.', a: [
    ['Get to the ropes', 'You drag the pair of you to the ropes, an inch at a time. They count the inches out loud.'],
    ['Stay there', 'You stop fighting it, and get your breath back. “Good,” says Rev, quietly. He’s having a rest as well.'],
    ['Bite him', 'You bite him. Rev looks at the marks, and then at the ceiling, to see if anybody else saw.']] },
  revSorry: { t: 'Rev’s stopped, with his fist in the air. He’s giving you the chance to say sorry.', a: [
    ['Say sorry', 'You get on your knees, and say sorry. He nods. Then he hits you, for the ones that you left out.'],
    ['Turn the other cheek', 'He hits it. You turn the other one, and he hits that as well. There’s nothing in the book about a third.'],
    ['Hit him first', 'You hit him first. He goes down slowly, and in sections.']] },
  dutchFoot: { t: 'Dutch has hold of your foot, and he can’t give it back. He’s laughing too much.', a: [
    ['Hop', 'You hop. He walks you round the whole ring. By the third side, they’re singing.'],
    ['Kick him with the other one', 'You kick him with the other one. For a moment you’re standing on nothing at all, and it’s wonderful.', 'You kick with the other one, and he catches that too. Now you’re a wheelbarrow.'],
    ['Leave him the boot', 'You slip out of the boot, and run. He looks inside it for the rest of you.']] },
  dutchRuns: { t: 'Dutch is running at you with his arms out. He was supposed to wait.', a: [
    ['Be there', 'You stay put. It’s like being met at the station by somebody’s whole family.'],
    ['Duck', 'You duck. He goes over the top, and lands on the timekeeper, who rings the bell out of fright.', 'You duck. So does he.'],
    ['Run away', 'You run, and he runs after you. After two laps, nobody can say who’s doing the chasing.']] },
  dutchLaces: { t: 'Your bootlaces are tied together. Dutch is on his knees, crying with laughter.', a: [
    ['Fall over', 'You stand up, and you fall down. It’s the biggest laugh of the night. You’ll get him for it.'],
    ['Fight him from down there', 'You fight him on your knees, and you’re winning. There’s an old lady standing on her chair.'],
    ['Tell him that it isn’t funny', 'You tell him that it isn’t funny. He tries to stop. It’s much worse when he tries.']] },
  chipDriver: { t: '“I’m going to do a piledriver,” Chip says, into your ear. “I’ve never done one.”', a: [
    ['Let him', 'He gets you up, and he gets you down, and you can still feel your hands. You check them twice.'],
    ['Plant your feet', 'You plant your feet. He pulls. He looks like a man with a tent peg.'],
    ['Do it to him', 'You do it to him, very gently. He’ll tell everybody that you nearly killed him.']] },
  chipFlex: { t: 'Chip’s stopped to flex. He’s waiting for you to be frightened.', a: [
    ['Be frightened', 'You back into the corner with your hands up. Somewhere in the hall, an uncle’s very proud.'],
    ['Flex back', 'You flex back. They cheer yours. Chip looks at his arm as if it’s let him down.'],
    ['Yawn', 'You yawn. No yawn has ever had a cheer like it. Chip thinks that it’s for him.']] },
  chipReal: { t: '“Hit me for real,” says Chip. “I can take it.”', a: [
    ['Hit him for real', 'You hit him for real. His mouth says “ow”, and nothing comes out. Behind the curtain, the boys are very happy.'],
    ['Hit him the usual way', 'You hit him the usual way. “See?” says Chip. “Nothing.”'],
    ['Ask if he’s sure', 'You ask if he’s sure. He thinks about it for so long that people start to shout advice.']] },
  fallow: { t: '{X} has you up against the wall bars. A small boy’s sitting on them, eating an orange.', a: [
    ['Climb', 'You go up the wall bars, and come off the top of them. The boy moves his orange just in time.'],
    ['Put {him} through the bars', 'You post {X} between two of the bars. It takes three people to work out how you did it.'],
    ['Ask the boy', 'You ask the boy what he’d do. “Kick {him},” he says. You kick {him}. He goes back to his orange.']] },
  calder: { t: 'You’re both out on the wet floor, and there’s a box of mackerel within reach.', a: [
    ['Use the mackerel', 'You hit {X} with a mackerel. It isn’t allowed, but nobody can find the rule.'],
    ['Slide', 'You take a run, slide twenty feet, and take {X}’s legs away. The dockers hold up numbers.', 'You take a run, and slide twenty feet, past {X}, and out through the door. They ask to see your ticket.'],
    ['Get back in the ring', 'You get back in, and get your breath back. It smells better in there. It doesn’t smell good.']] },
  lakes: { t: 'The crowd’s stamping, and the floorboards are answering. The whole ring’s going up and down by about an inch.', a: [
    ['Stamp as well', 'You stamp. {X} stamps. Something underneath goes crack. Everybody stops at once, and then they cheer.'],
    ['Jump while it’s going up', 'You go as the floor comes up. You’ve never been so high, and you’ve never had so long to think about it.'],
    ['Hold on to {X}', 'You hold on to {him}, and {he} holds on to you. It’s meant to be a hold.']] },
  fork: { t: 'You’ve both gone out through the barn door. There’s a cow. It isn’t impressed.', a: [
    ['Get behind the cow', 'You get behind the cow. {X} goes left. The cow goes left. You couldn’t have rehearsed it.'],
    ['Throw {him} in the straw', 'You throw {X} in the straw. {He} comes out with most of it.'],
    ['Pick up the bucket', 'You pick up the bucket, and it isn’t empty. Then it is.']] },
  kettle: { t: 'The echo’s coming back a second late. Every time {X} hits you, you hear it twice.', a: [
    ['Hit {him} in time with it', 'You get the rhythm of it. By the end, the building’s doing half the work.', 'You lose count, and stop to listen for it. {X} doesn’t stop.'],
    ['Shout {his} name', 'You shout {X}’s name. The building says it back, and sounds disappointed.'],
    ['Hold {him} until it’s quiet', 'You hold {him} until there’s no sound at all. Then the whole armoury hears {X} swear, twice.']] },
  halloway: { t: 'There are two thousand people in here, and they’ve all gone quiet to see what you’ll do.', a: [
    ['Look at them', 'You turn all the way round, slowly. By the time you’re back where you started, you can’t hear a thing for the noise.'],
    ['Go off the top', 'It’s a long way up, and they all go up there with you.'],
    ['Throw {X} across the ring', 'You throw {X} from one side to the other. It’s a big ring. There’s time for people to point.']] },
  cage: { t: 'You’re both halfway up the cage, and it’s moving. The man who built it is looking at the floor.', a: [
    ['Go all the way up', 'You get to the top, and look down, and go. Nobody who’s here tonight will ever shut up about it.'],
    ['Put {him} into the wire', 'You put {X} into the wire, and it sings. You do it again, for the chorus.'],
    ['Come down', 'You come down, and {X} comes down. Both of you behave as if it was the plan.']] },
  belt: { t: 'The belt’s on the timekeeper’s table. {X} sees you looking at it.', a: [
    ['Hold it up', 'You hold it up, and turn round with it. Everybody in here wants to see what you’ll do next.'],
    ['Hit {him} with it', 'You hit {X} with it. There’s a dent. You’ll both say that it was there before.'],
    ['Look at {him} instead', 'You look at {X} instead, and {he} nods. For a minute, it’s as good as either of you can do.']] },
  norris: { t: 'Norris has stopped everything to check the tape on your wrists. He’s got his glasses on.', a: [
    ['Hold your hands out', 'He looks at every finger. The crowd counts them with him. You’ve got the right number.'],
    ['Check his', 'You check his. He’s got a plaster on his thumb. You show it to all four sides, and he goes pink.'],
    ['Hit {X} over his shoulder', 'You reach over him, and hit {X}. Norris feels the wind of it, and looks round for an open window.']] },
  teddy: { t: 'Teddy’s looking the wrong way. He’s waving to somebody he knows.', a: [
    ['Make the most of it', 'You do three things to {X} that aren’t allowed. Teddy turns round, and tells you both to keep it clean.'],
    ['Wave as well', 'You wave as well. So does {X}. The man in row nine wishes that he’d stayed at home.'],
    ['Turn him round', 'You take him by the shoulders, and turn him round. “Ah,” says Teddy.']] },
  dot: { t: 'Dot holds up two fingers, and wants you to tell her how many there are.', a: [
    ['“Two”', '“Two,” you say. She looks a bit disappointed, and lets you get on with it.'],
    ['“Tuesday”', '“Tuesday,” you say. It gets a laugh. She’s written it down.'],
    ['Hold up two of your own', 'You hold up two of your own, the other way round. The old men in row two are delighted.']] },
  ringMan: { t: 'There’s a man in the ring who wasn’t there before. One shoe, and a drink he hasn’t spilt. He’d like a word about how you’ve been behaving.', a: [
    ['Put him back over the ropes', 'You lower him over like a wardrobe. He finishes his drink on the way.'],
    ['Let {X} have him', '{X} shakes his hand, and turns him round to face the door. He gets a bigger cheer than either of you.'],
    ['Take his drink off him', 'You drink it. It’s gin. The whole place wants you dead.']] },
  ...MOMENT_SPRING
};
