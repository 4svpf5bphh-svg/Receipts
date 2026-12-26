# Receipts due

Two new matches, dirt for sale, and a year that stays open to the end. This replaces every earlier version of this file.

Read `AGENTS.md`, `HANDOVER.md` and `spec/1-rules.md` first. A year saved anywhere, in any tour, must carry on, and so must the record of past years. Most of this comes from an outside review that the owner agrees with. Every claim in it was checked against the game.

## 1. Autumn’s queue isn’t fair. Fix this before anything else
`T.hungry` gives every computer wrestler 30 extra points in the line in autumn, and gives you none. So you can be loved by the crowd and the booker, and still be seventh. The board gives a reason for everybody’s place and never mentions it.

| Share of shows where you’re in the title match, over 50 years | Shows 7 to 9 | Shows 19 to 23 |
|---|---|---|
| Somebody going for the belt | about 75% | **12% to 24%** |
| Somebody muddling through | about 40% | **4% to 26%** |

Somebody can lead the year from March and then spend all of autumn in the middle of the card, with nobody saying why.

- **The line treats you like everybody else,** in every tour. No points for being a computer wrestler. If the others want it more, it’s because of something that they did, and the board says what.
- Turning the numbers back isn’t enough. With `hungry` at 10, and `want` and `bored` back near summer’s, somebody going for the belt gets into 64% of those title matches, but wins 88% of years, and 90% of years are settled before the last night. Section 2 has to do that work.

## 2. Nobody runs away with it
Before New Year’s Eve, nobody can catch the leader in 38 of 60 years for somebody going for the belt, and in 31 of 60 for somebody muddling through. Before show 19 it’s 15 and 1. It starts in spring, when somebody going for the belt is champion on about two nights in three.

**Don’t touch how the year’s won.** No night is worth more, and the score never moves. These are what a real booker and a real dressing room would do. They’re the same for whoever has the belt, or is in front, and not only for you.

- **A long reign gets stale.** Each show in a row with the belt costs the champion more Office than the one before, and makes the booker want a change more. In every tour. Say it before it happens: “That’s four in a row. He’s started looking at the others.”
- **They go after whoever’s in front.** From spring on, the ones who can still win the year say no to the leader’s favours, talk to the booker about them, and use up their receipts on them. You can see who’s doing it, and do it too.
- **A challenger who gets hot stays hot.** The other nights get shared out between everybody, so nobody ever catches up. In autumn the booker sells a chase: he keeps going back to the one or two who can still win.
- **Receipts due.** In November and December everybody still holding a receipt means to use it before New Year, on you or on each other. One at a time, and never two in a match. It’s what autumn’s about, so the first page of the tour says so.
- **Halloway’s announced early.** At the end of show 21, the booker says that the champion will meet the winner at Kettle Point at midnight. The next two shows are a fight over that place.
- **Never send the leader down the card in secret.** Anything that costs somebody their place gets said.

Aim for these, over 200 years each, and print them all in `tools/years.js`:

| | Going for the belt | Muddling through | Doing nothing |
|---|---|---|---|
| In the title match, shows 19 to 23 | 45% or more | 20% or more | |
| Settled before show 19 | under 12% | under 5% | |
| Settled before New Year’s Eve | under 40% | under 40% | |
| Wins the year | 55% to 70% | 15% to 30% | under 3% |

If they can’t all be had, the first and third rows matter most. Say what you couldn’t reach.

## 3. The I Quit match takes the barn fight’s place
Show 20, Dry Fork, Saturday 24 November, in your own match. The barn fight goes. The fish market in July is already a fight around the building with whatever’s lying about, and Dry Fork was the same idea with one rule changed. Falls count anywhere stays as it is. A year that’s saved in the middle of a barn fight finishes that match. Any other year gets this one instead.

Dot’s the referee, because she stops a match when somebody’s hurt. Give Norris show 19. The man from Titan’s here tonight as well.

- **Real rules.** No pins, no count out, no disqualification. The referee holds a microphone to somebody’s mouth and asks. It ends when one of them says “I quit”, or when Dot stops it because they can’t answer.
- **Who it’s against.** It’s for settling something. If you’re not in the main event, the booker gives you whoever has the most between you: receipts either way, and then who can’t stand you. The poster says what it’s about, from what’s in the save.
- **The wait is the point.** The microphone goes down. “Do you quit?” Then you wait, as you do after two. What’s on the page before the answer is the same whatever the answer is. Use `screens/count.js`, so the wait and the tap to hurry work the same way.
- **Pride against body, all the way through.** Every choice in the middle trades one for the other. It isn’t about the noise alone.
- **Booked to lose,** you’ve three ways to do it:
  - **Say it.** Your body’s saved for New Year’s Eve and the booker’s happy. The whole hall heard you, and so did Titan. It costs a lot of Over.
  - **Don’t say it.** Take the beating until Dot stops it. You still lose, so there’s no receipt and nobody’s been crossed. You keep your Over, and the boys think more of you. It’s very hard on your body, and it can leave a lasting injury, which Titan’s doctor will find.
  - **Make them say it.** A real fight, with the odds on the button. It’s worse for them than a pin would have been, and so is the receipt.
- **Booked to win,** somebody who can’t stand you, or has a receipt, might not say it. You’re told how likely that is. Then either hurt them properly until they do, which they’ll remember, or have Dot stop it, which is a flat finish and a quiet hall.
- **For the belt,** if your match is the main event. A champion who quits, or is stopped, loses it.
- People bring it up afterwards, in the words that were used.

## 4. The special guest referee
Show 21, Port Calder, Tuesday 27 November, in **the main event.** Teddy has the night off, and one of the wrestlers is in the striped shirt. The match itself is ordinary. What’s different is that a whole year of feelings is counting the pin. You’re always in it:

- **You’re in the main event:** the booker picks somebody with a stake. That’s whoever’s in the race for the year, or has a receipt for one of you, or can’t stand one of you. They’ve had their own match earlier. The poster shows them in the shirt, and you can see what they think of each of you, any favours or receipts, and their aim if you’ve found it out.
- **You’re not in it:** you have your own match, and then **you’re the referee.** The booker says who’s meant to win. You count straight, count slowly for one of them, or count fast for one of them. You might be deciding who has the belt.

How it works:
- **Before the bell,** Talk Business with the referee can get you a promise. So can your opponent’s, and you might hear about it. The referee can promise both of you. How likely they are to keep it is shown.
- **Every part of the match goes through them.** They miss something, see something that didn’t happen, or pull you off by the hair. Feelings, favours, receipts and their own aim all count.
- **The count’s still one, two, and wait.** What’s on the page up to two is the same if they’re about to count three, or if their shoulder’s about to start hurting.
- **It has a price.** A referee who cheats somebody has a receipt from them, and might be in court. If the booker’s finish was changed, he knows who did it. That goes for you, in the shirt, exactly as it goes for them.
- Being asked is an ordinary offer. You can say no, and somebody else does it.

## 5. Mrs Lamb deals in dirt
She stays, and so do the envelopes. She’s sewn everybody’s gear for thirty years. She’s seen every dressing room and she’s kept everything. What’s wrong now is that a photograph works on anybody, and the watch changes a finish every time, whatever the booker thinks of you. Both let money do what people should.

**Most nights, what’s in the envelope is about one named wrestler,** and it isn’t always a photograph. Each piece does something different, and each is true in the save, because she doesn’t sell stories:

| What it is | What it’s for |
|---|---|
| **A photograph** of them leaving the wrong motel room | They say yes to one big thing, and mean it. It’s what it does now, but only for them |
| **Their real doctor’s report** | You know where they’re hurt. Better odds against them in a real fight, or show the booker, and he keeps them out of the main event till they’re mended |
| **A letter they’ve written to Titan** | They’re trying to leave. Show the booker and they lose his favour. Or tell them that you’ve got it, and they owe you |
| **A page of what they’ve been saying** | The truth about what they told somebody about somebody else, ready to use under Stir It Up |
| **Their bar bill** | They owe you the money. It’s in the game already |

- **Only people with a reason care.** Whoever’s after them, whoever’s near them in the line, and **the one that it’s about, who wants to bury it.** Who’s been to look is something you can read.
- **It can be about you.** Then you bid to bury it, or somebody uses it.
- **It can be about the champion,** and more often is when somebody’s running away with the year. The champion can bid on anything that’s about them, and nothing else. On other nights they’re outside, shaking hands and having their picture taken with the belt, and she says so. That’s why there’s a rule.
- **The gold watch** stays, as a very good present for the booker. It gives you a better chance of changing the finish. It isn’t certain, and it goes by what he already thinks of you. Show the odds.
- **The coach and the lesson** stay as they are.
- **In the cupboard,** strapping lets you work hurt tonight, and your Body pays for it in the morning. The coins are already risky: Norris finds them nearly half the time, and Teddy hardly ever. Say that on the button, and getting caught can go to court.
- **One door.** The cupboard and Mrs Lamb share one button backstage, with a page each behind it. What you’re carrying is shown on the page where you can use it. That leaves five buttons, and “Microphone” fits on one line.
- A photograph that somebody’s already holding in an old save goes on working on anybody. Use the pictures that are there.
- Measure it as the shop was measured before. Nothing should be worth buying every time. By summer, somebody going for the belt usually has over $100 and nothing to spend it on. This should change that.

## 6. The triple threat, and Titan
- **The triple threat** stays on show 23, because its winner gets midnight. If it’s for the belt, the other two are the two nearest who can still win the year. You could lose the belt, and the year, without being pinned.
- **Titan should pull against the belt.** Now, being champion is one of their four. Swap it for **“You do what you’re asked.”** Nobody’s seen you cross a booker since the first show of autumn. So the ways of hanging on to the belt, which are working hurt, and refusing to lose, are the ones that cost you Titan. The other three stay. Work it out from the results, so old saves have it too. Set the numbers again by measuring.

## 7. Small things
1. **The belt in the cage.** The `belt` moment has it on the timekeeper’s table, and lets you pick it up. Nobody can reach it from inside a cage. Don’t offer it there.
2. **Every answer in a match says what it’s for.** “Hit him with it” takes 10 off their body, and the button says only what you lose. Go through all of `rules/moments.js`, and say the main good and the main bad. A choice that’s worse in every way gets changed or taken out. Where all three are only about noise, give one of them something else.
3. **In love with the business** gives you nothing, and it’s the only one that does. The ring school’s free for you between tours. That goes with the rest if the school shuts its door on you.
4. **Say what things do,** in How it works and where you’d tap: what Burnout over 65 does; what being a babyface or a heel changes from day to day; how noise turns into stars; what goes into the odds of a real fight; and what moves you up the line.
5. **Roll out and stay out,** on New Year’s Eve: if you’re booked to lose, it loses you the match and the belt, and it’s still treated as crossing the booker. Give it a real reason, or take it out.
6. “0% they’ll work together against you” should be a sentence that somebody would say.
7. **The first three shows of July** shouldn’t feel like waiting for Apollo. They aren’t: he’s hardly ever champion before show 16, and nobody needs a favour in the bank, because anybody who likes you might come out for you, and you’d owe them afterwards. But nothing tells you so until the night that you face him. From show 13, Apollo’s page says who’d stand with you, how likely each of them is, and what would change it. The last page of shows 13 to 15 says how close he is to the belt, and to you.

## Check before you say it’s done
- `npm test`, `node tools/ui.js 3`, and `node tools/ui.js 2 "" 375 667`. A test for each real rule of the two matches, one that nothing before a wait gives away the answer, and one that the line gives nobody points for being you or not being you.
- Saves made by `codex/autumn` as it is now, from every kind of page in all four tours, play on to the end of the year. That includes the middle of a barn fight.
- Every new page at 390 by 844.
- Read twenty I Quit matches, twenty with a guest referee, and ten nights when you’re the referee. Nothing repeated and nothing given away.
- `HANDOVER.md` and `spec/1-rules.md` are true, and `spec/3-autumn.md` and this file are cut down to whatever’s left.

## Leave alone
Playing with friends, anything on `antigravity/post-office`, Loser Leaves Town, and crews in court. Don’t take out Burnout, the cupboard or Mrs Lamb. Agreeing with your opponent how to work the match is a good idea, and it’s being kept for later.
