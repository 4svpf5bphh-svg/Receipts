# Say what's going on

Three things the owner hit while playing, 27 December. Nothing here changes who wins, what anything costs or how the dice fall. It changes what you're told, and when.

Work on a new branch, `codex/clear`, from `claude/project-thread-zoc9u0`. Push it before you start. Do the sections in order. After each one: tests pass, commit, push, and bring the list at the top of `HANDOVER.md` up to date. Don't merge anything.

The words given here are the ones to use, unless they turn out not to be true. If one isn't, say so in the handover.

## 1. What sort of match it is, when you get to the ring

**What happened.** He was in the lumberjack match and didn't know what he was being asked. Then it stopped, and all it said was “Thrown out”.

**Why.** The only explanation is one sentence on the poster, in the middle of a paragraph about other things (`special` in `story/poster.js`). By the time you're choosing, it's three pages back. “Which side?” doesn't say what a side does for you. And the button for the Bare Corner said that Teddy “hardly ever notices”. He sees it 12% of the time, and that's what ended the match.

### 1a. On the page before you walk out
Every match that isn't an ordinary one gets a box there, with its name and up to four short lines, always in this order:
1. What's different.
2. What you'll be asked to choose, and what it does.
3. How it's won.
4. If you can be thrown out or counted out.

The page is `walkOut` in `screens/match.js`. For a tag match it's `pick` in `screens/kinds.js`, because that comes first. The box goes above the button, in the same style as `.goal`. The words go in `story/kinds.js`.

Lumberjack match:
> Everybody else is standing round the ring.
> You'll go over the top once, and you choose which side. Friends let you rest. Anybody with a grudge hurts you, and the crowd gets louder.
> It's won with a pin, like any other match.
> There's no count out. You can still be thrown out for cheating.

Tag match:
> There are four of you. You choose your partner, and {X} gets the other one.
> They'll trap you in the wrong corner. If your partner likes you, they'll take the tag.
> Any of the four can be pinned. A partner who doesn't like you might take the win.
> You can still be thrown out for cheating.

Do the same for the bull rope, falls count anywhere, best of three falls, I Quit, the triple threat, the cage and the dog collars. The facts are in `rules()` in `story/kinds.js` and the `cage` line in `story/poster.js`. Check each line against the rules before you write it. The cage and the collars only count when it's your match for the belt.

On the poster itself, leave one short sentence about the match. For the lumberjack match: “Everybody else is round the ring tonight, so it matters who likes you.” The rest of that paragraph (the enforcer, the belt not being on the line) stays.

### 1b. The two lumberjack choices
- The heading is “Which side do you land on?”, with “Friends let you rest. Grudges hurt, and they're louder.” under it.
- Each button says what it does to your Body, in the way that falls count anywhere already does: “Ox can't stand you. Colt will look after you. **Body down 2**”. Work it out from the same numbers that `land()` uses, in one function that both of them call. If it comes to nothing, say “Body stays the same”.
- If somebody there has a receipt, add “and you'll be square”, but only when `land()` really would settle it.
- “Put her out, by Chip” says what it takes off them: “**Her Body down 8**”.

### 1c. The chance of being thrown out
In every match where cheating can get you thrown out, the button gives the number and the name: “12% that Teddy sees it, and you're out”. It replaces “hardly ever notices” and “If Norris sees, you're out”.
- Take the number out of `caught()` in `rules/match.js`, into a function that both of them use, so that they can't drift apart. Don't change the number, and don't roll the dice any more or fewer times than now.
- With a guest referee, use whatever `caught()` uses. If nobody can be thrown out, or Teddy's been bought, keep today's words.
- The same goes for the answers in the middle of a match that count as cheating.

### 1d. After it ends early
When a match ends with somebody thrown out, counted out or stopped, put one line under the big words that says who won and why. For example: “El Presidente wins. Teddy saw what you did to the corner.” or “Silk wins. Teddy saw the coins.” If it was for the belt, say who has it now.
- Work it out from the match log. Don't save anything new.
- Give each trick that can get you caught its own ending to that sentence. If an old save doesn't say which it was, “Teddy saw it” will do.

## 2. When the person you're facing is sitting next to you

**What happened.** Colt was in the car. The page said “You didn't get it from me,” says Colt, and then, next to Colt's picture, “You've got Colt.” It read as if Colt was tipping him off about himself.

**Why.** The card about the next show (`stages.eve` in `screens/night.js`, words in `story/eve.js`) is written as if you're alone. The person in the car is `S.eve.mate`. In 300 test years they were your next opponent 516 times, so it's once or twice a year. About as often, the card says that somebody “wants a word before the bell” when they're in the next seat.

**Do this**, only when `S.eve.mate` is the one you're facing, or the third in a triple threat:
- The big line is them saying it, and then the facts: “It's you and me on Friday,” says Colt. **A tag match. You're booked to lose.** Every version in `billed()` needs one: the belt, a vacant belt, keeping it, the third man, meeting again.
- The line about what's between you (`trouble()`) has to make sense with them in the car. Go through all of them, `RECEIPT` included, and give a second version to each one that doesn't. Some are fine as they are. For the ones he'll see most:
  - They like you, and somebody else is closer: “One of us has got to lie down,” he says. Nobody says anything for a mile.
  - Best friend you've got: He's the best friend that you've got here. He's brought sandwiches for both of you.
  - Can't stand you: He can't stand you. It's been a quiet drive.
  - You won the last one: “You won the last one,” he says. He's still looking at the road.
  - They won the last one: “I won the last one,” he says. You hadn't forgotten.
- Use he, she and names the way the other lines do. Nobody ever says what they mean to do in the ring, and nothing on the page gives it away. That includes how they say it.

**And whoever you're facing**, if the person in the car is the one waiting for a word (`S.asks.who`) or the one who still hasn't collected (`S.vows`), they say so themselves: “I'll want a word before the bell,” says Colt. It still doesn't say what about.

Also change “You didn't get it from me” in `story/back.js` when you're facing them. It's what they say when you ask about tomorrow, so: “Well, there's you,” says Colt. “And there's me.”

## 3. Tag night, on the board and everywhere before the bell

**What happened.** The board said “You against Colt. Tag match”, and “Silk against Chip” as a match of its own, straight after saying that Silk or Chip would be his partner.

**Why.** Nobody's really booked twice. The other two come from the match nearest to yours (`near()` in `rules/tag.js`), and that match becomes part of yours when the bell goes. The board just prints the list as the booker first wrote it. The winner it gives for Silk against Chip means nothing.

**Do this**, on tag night, when your match really is a tag match:
- The board has one row for it: “You and a partner against Colt and a partner”, and under it “Silk or Chip with you, and the other with Colt. You pick. Colt's side is booked to win. Tag match”. If you're booked to win, “Your side is booked to win”.
- The other two's match comes off the board. Number what's left without a gap.
- On the road: “It's a tag match on Friday. You and a partner against Colt and a partner. Your side's booked to lose.” and then “Silk and Chip are the other two. You pick first.” This and section 2 have to work together, and so do these if one of the other two is in the car.
- The poster keeps its picture of four, with the names under it: “Silk or Chip. You pick first.” in place of the two “?” being a mystery.
- Put the four in one function, and use it for all of these. Don't take the other match out of `S.card.bouts`: the rules need it.
- Look for anything else that talks about those two as if they had their own match that night. Start with everything that calls `boutOf(S, x)` for somebody other than you: the watch (“X's booked to win tonight”), stirring two people up, promises and tips. If something you can pay for or spend time on would do nothing on tag night because their match has gone, don't offer it that night, and list it in the handover.
- If you miss the show, or your match is for a vacant belt, there's no tag match, and the board is as it is now.

## Checks
- New tests: a box for every sort of match; the Body on each lumberjack button is what `land()` and `putOut()` take; the chance on the button is the one that `caught()` uses; every line in section 2 in all its versions; the board on tag night never names one of the four twice.
- The same start and the same choices give the same year as before, apart from words and anything you've taken off offer on tag night. Compare 200 years with `27d240a`.
- Saves from `27d240a` open and finish (`tools/saves.js`), part-way matches included.
- `npm test`, `node tools/ui.js 1` and `node tools/pages.js`.
- Look at every changed page yourself at 390 by 844 and 375 by 667. Nothing spills, and the button to walk out is on the screen without scrolling at 390 by 844.
- Nothing new comes up twice in a year. He's complained about that three times.
