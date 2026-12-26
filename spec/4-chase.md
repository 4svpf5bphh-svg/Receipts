# Two new matches, and a year that stays open

Autumn has been checked, and it’s in the owner’s game. This comes next. Read `AGENTS.md`, `HANDOVER.md` and `spec/1-rules.md` first. A year saved anywhere, in any tour, must carry on, and so must the record of past years. The owner asked for the two matches. The rest comes from an outside review of the game, and from measuring it.

## 0. Small things first
1. **The belt in the cage.** The `belt` moment says that the belt’s on the timekeeper’s table, and lets you pick it up. Nobody can reach it from inside a cage. Don’t offer it there.
2. **A button says what it’s for.** “Hit him with it” takes 10 off their body and says only what you lose. Go through every answer in `rules/moments.js`, and say the main good and the main bad of each. A choice that’s worse in every way gets changed or taken out.
3. **Roll out and stay out,** on New Year’s Eve. If you’re booked to lose, it loses you the match and the belt, and it’s still treated as crossing the booker. Give it a real reason to exist or take it out.
4. “0% they’ll work together against you” should be a sentence that somebody would say.
5. **Burnout.** Its page should say what being over 65 does: a quieter start, moves going wrong more often, and being worse on the microphone.
6. **One door for the shop.** The cupboard and Mrs Lamb share one button backstage, so that there are five and not six, and “Microphone” fits on one line. Both stay, and each keeps its own page behind the door.

## 1. The I Quit match
Show 22, Fallow, Friday 30 November. It’s your own match, whoever it’s against. Dot’s already the referee, and she stops a match when somebody’s hurt. That matters here. **Leave the barn fight where it is.**

- **Real rules.** No pins, no count out, no disqualification. The referee holds a microphone to somebody’s mouth and asks. It ends when one of them says “I quit”, or when Dot stops it because they can’t carry on.
- **Who it’s against.** It’s for settling something. If you’re not in the main event, the booker gives you whoever has the most between you: receipts either way, then who can’t stand you. The poster says what it’s about, from what’s in the save.
- **The wait is the point.** The microphone goes down. “Do you quit?” Then you wait, as you do after two. What’s on the page before the answer is the same whatever the answer is. Use `screens/count.js`, so the wait and the tap to hurry work the same way.
- **Booked to lose,** you’ve three ways to do it:
  - **Say it.** Your body’s safe and the booker’s happy. The whole hall heard you, so it costs Over.
  - **Don’t say it.** Take it until Dot stops it. You still lose, so nobody’s been crossed and there’s no receipt. The crowd and the boys think more of you. It’s hard on your body, and it can leave a lasting injury, which is one of Titan’s four.
  - **Make them say it.** A real fight, with the odds on the button. If you win, it’s worse for them than a pin would have been, and so is the receipt.
- **Booked to win,** they might not say it. How likely that is comes from what they think of you and what they’re owed, and you’re told beforehand. If they won’t, you can hurt them properly until they do, or let go and have Dot stop it for a flat finish. You can’t be made to lose by being decent.
- **For the belt,** if your match is the main event. A champion who quits, or is stopped, loses it.
- A receipt from this match says what was said, and people bring it up.

## 2. The special referee
Show 21, Port Calder, Tuesday 27 November, in **the main event.** Teddy has the night off. One of the wrestlers is in the striped shirt, so everything that’s happened all year counts the pin. You’re always in it, one way or the other:

- **You’re in the main event:** the referee’s whoever hasn’t got a match tonight, if there’s somebody. If there isn’t, the booker takes the one from the bottom of the card with the strongest feelings about either of you, and leaves their opponent off. The poster shows them in the shirt. You can see what they think of each of you before the bell.
- **You’re not in it:** you have your own match, and then **you’re the referee.** The booker says who’s meant to win. You count straight, count slowly for one of them, or count fast for one of them. That decides who has the belt.

How it works:
- **Before the bell,** Talk Business with the referee can get you a promise. So can your opponent’s, and you might hear about it. The referee can promise both of you. How likely they are to keep it comes from what they think of you, and it’s shown.
- **In the ring,** the referee does what they feel like doing: a slow count, a fast one, missing something, or seeing something that didn’t happen. It has to be something that somebody in the hall could have seen.
- **The count’s still one, two, and wait.** What’s on the page up to two is the same if they’re about to count three, or if their shoulder’s about to start hurting.
- **It has a price.** A referee who cheats somebody has a receipt from them, and might be in court. If the booker’s finish was changed, he knows who did it. That goes for you, in the shirt, exactly as it goes for them.
- Being asked to referee is an ordinary offer. You can say no, and then somebody else does it.

## 3. Keep the year open
**This is the biggest thing wrong with the game.** Over 60 years each, going by whether anybody could still catch the leader:

| Already settled | Going for the belt | Muddling through |
|---|---|---|
| Before show 19 | 15 of 60 | 1 of 60 |
| Before show 22 | 30 of 60 | 10 of 60 |
| Before New Year’s Eve | **38 of 60** | **31 of 60** |

It isn’t that the leader keeps winning in autumn. Somebody going for the belt gets it for only 0.9 nights in those six. It’s that the other five nights get shared out, so nobody chases. In autumn, `want` and `bored` were turned right down and `hungry` right up, which protects an early lead.

**Don’t touch how the year’s won,** don’t make any night worth more, and never move the score. Use what a booker would really do:
- **A long reign gets stale.** Every show in a row with the belt makes the booker want a change more, and by more each time. It’s the same for all of them, in all four tours, and in autumn too. Say so on the page before it happens: “That’s four in a row. He’s starting to look at the others.”
- **The boys go after whoever’s in front.** From summer on, the ones who can still win the year spend their favours, receipts and three things on the leader first. That’s whoever’s in front, not always you.
- **The booker sells a chase.** In autumn, when two people are close in the line, he puts the one who can still win the year in front. Once somebody’s chasing and has won the belt, they’re more likely to keep it for a while. At the end of show 21 he says who he’d like to see at Halloway at midnight.
- **In summer,** see who’s champion in the first four shows. If Apollo is protecting whoever led in spring, he should be taking the belt from the leader first.

Aim for these, over 200 years each, with the same odds for everybody: settled before New Year’s Eve in **under 40%** of years for each, and before show 19 in **under 12%.** The year’s won in 55% to 70%, 15% to 30%, and under 3%. If they can’t all be had, the first one matters most. Print the table above in `tools/years.js`.

## 4. Mrs Lamb’s things are about somebody
- **The photograph is of one wrestler,** and she says who. It only works on them. They can bid to get it back, and they will. It’s more likely to be somebody near the top of the line. **The champion can’t bid, unless it’s of them.** A photograph that somebody’s already holding in an old save goes on working on anybody.
- **Say why the champion can’t bid.** They’re outside having their picture taken with the belt while she goes round.
- The watch, the bar bill, the coach and the lesson stay as they are.
- Measure it as the shop was measured before. Nothing should be worth buying every time.

## Check before you say it’s done
- `npm test`, `node tools/ui.js 3`, and `node tools/ui.js 2 "" 375 667`. A test for each real rule of the two matches, and one that nothing before the wait gives away the answer.
- Saves made by `codex/autumn` as it is now, from every kind of page in all four tours, play on to the end of the year.
- Every new page at 390 by 844.
- Read twenty I Quit matches, twenty with a special referee, and ten nights when you’re the referee. Nothing repeated and nothing given away.
- `HANDOVER.md` and `spec/1-rules.md` are true, and `spec/3-autumn.md` and this file are cut down to whatever’s left.

## Leave alone
Playing with friends, anything on `antigravity/post-office`, Loser Leaves Town, and crews in court. Don’t take out Burnout, the cupboard or Mrs Lamb. Don’t send the leader down the card as a punishment for leading.
