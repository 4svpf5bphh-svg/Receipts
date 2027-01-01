# The last four things

Four things, and then the solo game has everything that was planned for it. The belt’s a thing that you carry about, and somebody can walk off with it. There’s a card game backstage, a television studio on a Saturday morning, and an afternoon show for when you can’t pay somebody. After this: playing with friends.

The owner asked for the belt, the cards and the television. He chose the shape of the card game himself: **two pages, no card mini-game, no hands to play**. The words are in `spec/16-last-words.md`.

**Branch.** `codex/last`, from the latest `claude/project-thread-zoc9u0`. If it’s already there, carry on with it. Push it before you build anything. After each section: tests pass, commit, push, and bring the list at the top of `HANDOVER.md` up to date. On a long section, push every half an hour and say that it’s half done. Don’t merge it into anything.

**BASE** is the commit that you branch from. Write it at the top of `HANDOVER.md` first. Everything’s measured against it.

**Files.** `rules/bag.js`, `rules/cards.js`, `rules/studio.js` and `rules/afternoon.js`. Words and screens under the same names in `story/` and `screens/`. None over 300 lines. `flow.js`, `talk.js` and `booker.js` are full: add a call and nothing else. If `flow.js` has to grow, send the new stages to one function, as `wildAct` does.

**The switch.** Every number goes in `PLUS` in a new file, `rules/plus.js`, because `rules/table.js` is nearly full. It has `on`, and one more switch for each part: `bag`, `cards`, `tv`, `afternoon`. With `PLUS.on` off, every roll, choice and result is what it is at BASE. The rolls here have their own salted draw from `S.first`, like `rules/wild.js`. What happens later in the year mustn’t move because somebody looked at a page.

**The save.** One new field, `S.plus`. An old year gets an empty one when it’s loaded, and carries on from wherever it was.

## 0. One small repair first
From the review of `codex/work`. In `PRES_KEPT` in `story/work-lines.js`, “El Presidente keeps the agreement cleanly, and informs Norris…” names Norris whoever has the shirt that night. Use tonight’s referee, or no name. Check the other lines that name a referee while you’re there, and test it. It’s a change of words and nothing else. Commit it on its own.

## Where they go in the year
The year has a rhythm already. These fit in the gaps, and never two of them on the same day.

| Show of the tour | Already there | New |
|---|---|---|
| 1 | The call from home | |
| 2 | The answer | Cards, perhaps |
| 3 (a Tuesday) | | The afternoon show |
| 4 | | Cards, perhaps |
| 5 (a Saturday) | | The television studio |
| 6 | The last night | He settles up |

The belt can go missing on the days with nothing new in them: not on a studio day, and not on a day when the afternoon show’s been offered. The cards don’t count, because you can walk past.

## 1. The belt in your bag
Today the belt is a word on the board. From now on it’s in a bag, next to your boots.

### The money he hasn’t given you
Each night that you finish as champion, there’s a 40% chance that the $20 for being champion isn’t in the envelope. He says when you’ll get it. It adds up, to $60 at most. After that he always pays.
- The receipts after the match say so, in place of the champion’s money. The booker’s page says how much he owes you until it’s paid.
- **On the last night of a tour he settles up**, before he pays you for the night. All of it if your Office is 50 or more. Half, rounded up to the dollar, if it isn’t, and the rest carries on. On New Year’s Eve, whatever’s left is gone.
- Lose the belt and he still owes you.

### Ask him for it
A row on the booker’s page whenever he owes you. It takes the place of the advance. It costs one of your three things, once a night.
- The chance is 25%, and half your Office on top as points: Office 44 makes it 47%. He pays all of it, or you lose 2 Office and get a date.

### Keep the belt in the bag
This is the big one. When you’re champion, **booked to lose it tonight, and he owes you money**, there’s a new row on the booker’s page: “Keep the belt in your bag”. It costs one of your three things, and you get one go. It isn’t there when it’s the enforcer, or a match that he signed for you.

It’s a page of its own, with two answers: hold it up, or give it to him now (and lose nothing).
- The chance is 45%, and half of what he owes you on top as points: $20 makes it 55%, and $60 makes it 75%. Take off 20 for each time that you’ve done it this year. Put on or take off a point for every 3 Office that you’re over or under 50. Never under 20%, never over 85%. The button gives the real number.
- **He pays.** All of it, now. Office down 5. You’re still booked to lose.
- **He doesn’t.** He takes the bag. Office down 10, and he doesn’t owe you anything any more.
- Either way, it’s settled before the bell. Nothing here touches the odds in the ring.
- **You can take his money and still not lie down.** The owner will try that on the first night. Everything that it costs now, it still costs. On top, the money that he gave you comes out of the envelope, and Office goes down 8 more. If Office runs out, use the rule for that in `spec/1-rules.md`. The page after the match says that he paid for that belt.

### Somebody’s had it
Once a year at most, and never before show 4 or on a last night. You’ve had the belt for at least one night, and you get to the building, and it isn’t in the bag. In a year with three or more nights as champion, it should turn up in about half. Tune the chance to that.

It comes before anybody wants a word, and it takes the place of them. One page, one clue, four answers:
1. **Ask {A}.** 2. **Ask {B}.** The clue fits both of them. Under each is one true fact about how things are between you: a receipt, a liking, a place in line, or that he wants the belt.
3. **Look in your car.**
4. **Tell the booker.** Always works. He finds it, or he’s got the old one in a drawer. Office down 6.

How it’s decided: 20% that it’s in your own car. Otherwise it’s A or B. Start them level. A receipt for you, a liking of -2 or worse, or an aim for the belt doubles their half. So the facts are worth reading.
- **Right person.** You’ve got it back, and a receipt for them. That’s a wrong done to you, like any other.
- **Wrong person.** They like you 1 less. Then the page comes back without that answer. Your second go and any after it cost one of your three things each.
- **It’s in the car.** Nobody did anything. Word down 1, because you’d told people by then.
- Walk away from the page, or run out of things, and you go on without it. Office down 6, Over down 3, and it’s back by the morning. Whoever had it says so then.
- **You never lose the title because of this**, and never miss a match. A new champion can be made without a belt in the building.
- Who had it is true from the start, and in the save. The face goes by how they feel about you, and the clue fits both. Nothing on the page gives it away.

### At the desk
When you’re champion, once a tour, the page for where you sleep has one more row: “Put the belt on the desk”. 60%: the room’s free, and Over goes up 1. If not, you get the room and pay double. If you couldn’t pay double, the row isn’t there.

## 2. Cards
A ring box, upside down, with a light over it. Never a mini-game. Nobody plays a hand, and nothing’s drawn on the screen as a card.

**When.** On two nights of each tour, picked when the tour begins: one from the 2nd or 3rd show, one from the 4th or 5th. It’s a row in the locker room: “There’s a game going”. The row’s gone when you’ve no time, no money for the stake, or it’s been played tonight. **Eight in a year, and one hand each time.**

**The stake.** $10 in January, $15 in spring and summer, $20 in autumn.

### Page one: the table
Who’s playing, what it costs, and what you know. Three of the others, never tonight’s opponent. Two answers: **Sit in** (the stake and one of your three things) or **Walk past** (nothing).
- If you’ve found something out about one of them, it’s here: “You know about Dutch and the boots.” The game remembers it for you.
- Rev never plays. Apollo never plays.

### Page two: the hand
Three short sentences. What you’ve got: a poor hand, a fair one or a good one. What one of them does. Something else in the room, which means nothing, and is never about anybody at the table who could cheat. Then four answers:

| | What it does |
|---|---|
| **Play it straight** | You win the table, which is three times your stake, or you lose your stake |
| **Call {X} out** | X is whoever the second sentence is about. If they’re cheating: everybody takes their money back, you get X’s stake too, and you’ve got something true to tell people about X. X likes you 2 less. If they aren’t: you lose your stake, your Word goes down 2, and X has a receipt for you |
| **Raise, on credit** | They might all fold, and you win three times your stake. If they don’t, it’s four times your stake, or you owe one of them twice your stake as well as losing it |
| **Fold and listen** | You lose the stake. You hear one true thing about somebody, and you see what X was doing |

**What’s real.** Set when the night begins, and in the save:
- The hand. 35% poor, 40% fair, 25% good. In an honest game they win 10%, 26% and 48%. If somebody’s cheating, it’s less than a third of that (times 0.3).
- X, one of the three. Nobody’s X more than once a tour.
- Whether X is cheating tonight: Silk 50%, Dutch 45%, Chip 35%, Birdie 30%, the Matron 30%, Vic 15%. **Colt, Ox and El Presidente never cheat.** Nobody else at the table is, either.

**The tell.** This is the game. Each of them has two habits, and the sentence about X is always one of the two. For anybody who can cheat, one habit means that they’re cheating and the other means that they aren’t. **Which is which is drawn once, at the start of the year, for each of them**, so nobody can learn it off by heart. What the sentence says always happened. It never says what it means.
- When you call or fold, you find out, and it goes in the save. From then on, the first page tells you what you know about them.
- If the scene with Birdie’s king has come up on the road this year (`cards` in `story/scenes.js`), her sleeves are the habit that means it, and you know that already.

**Raising.** They fold 12% of the time, plus two fifths of your Word as points: Word 50 makes it 32%. Never under 15%, never over 40%. You can’t raise if you already owe somebody at the table. You owe whoever has the most money, and it’s an ordinary debt, in `S.money`, with everything that comes with one.

**The buttons.** The chance that they fold is on the raise. The chance of winning is on neither: the button says “A fair hand, if it’s a fair game”. It’s the one page in the game where you work out the odds yourself, and it says so the first time.

**It can’t be a wage.** I ran these numbers over 20,000 years. Playing every hand as well as it can be played makes about $13 a year. Playing every hand straight loses $15. Always calling loses $66. If it comes out above $40 for anybody, something’s wrong.

## 3. The television studio
The fifth show of each tour is a Saturday, and it’s the one before the last night. In the morning there’s a studio, a ring that’s too big for it, and forty people on benches. It goes out in every town that you’ve got left.

It comes before the town page, if you’re on the card and fit. It isn’t there if you’re out, away, or under the doctor. It doesn’t use up any of your three things. Two short pages, or one if you stay in bed.

### Which side of it you’re on
- **Over 40 or more, or you’re champion:** you’re the one who wins. Somebody local has come to be beaten by you.
- **Under 40:** you’re the one who’s been brought to be beaten, by whoever’s highest in line and fit. In winter that should be about half of the climbers. After that it’s hardly anybody, and it stings.

### Page one, if you’re winning
There’s a different local in each tour. They’ve got names, and nobody’s got their picture.
1. **Make them look good.** Word up 4. Body down 4.
2. **Do what it says on the sheet.** Office up 3, Over up 2.
3. **Hurt them.** Over up 5. Word down 6. Vic, Ox and Rev like you 1 less.
4. **Stay in bed.** Burnout down 6, Office down 4. There’s no page two.

### Page one, if you’re losing
1. **Lose properly.** $15, Word up 4, Over down 2.
2. **Get a shoulder up at two.** Over up 5, Office down 5, and they’ve got a receipt for you.
3. **Stay in bed.** As above.

### Page two: ninety seconds with the microphone
Either way. The good or bad of it is the same roll as the microphone backstage, and the button gives the odds. It doesn’t use that up.
1. **Sell the last night.** Over up 4, or 1. Office up 3. The last night pays you 10% more.
2. **Say what you like.** Over up 8, or down 3. Office down 2 either way.
3. **Talk to Titan.** Over up 6, or 1. Office down 6. In January you don’t know anybody there: this one starts in spring.

It costs Burnout 4 altogether, and it pays $10 if you’re winning. Studios have never paid.

**It comes back once.** On the last page of the year, one line about one of the four, and only what happened to them because of you. If you made all four look good, it’s the one who got a job out of it.

## 4. The afternoon show
The third show of each tour is a Tuesday. Somebody wants a wrestling match in the afternoon, in the other direction, for cash.

**When it’s offered.** On a Tuesday, if you’re on the card with Body 45 or more, and at least one of these is so: you owe a bill in the next two shows, you’ve less than $30, or it’s the first time this year. So it turns up for everybody once, and for somebody who can’t pay, up to four times.

It comes before the town page. One page and what happened. The buttons say what your Body will be tonight.
1. **Give them a proper match.** $30. Body down 14, Burnout up 6, Over up 2.
2. **Get through it.** $30. Body down 8, Burnout up 6. Word down 2.
3. **Ring and say no.** Nothing. He’s got somebody else.

- If you’re champion, he wants the belt there. $45 and not $30.
- You’re with one of the others, never tonight’s opponent. They like you 1 more if you gave them a proper match.
- **Getting back.** One of your three things is gone, because you’re late. One time in four the car does something, and you get there with one. **You always get there.** A champion who misses a show loses the belt, and it won’t be because of this. The button says so: “You’ll be late”.
- If it would put you under the doctor’s line, the button says that, and then it’s the doctor’s page as usual.

## 5. Pictures
The owner’s made all of these. They’re in `art/places` already, and nothing shows them yet. Add their names to `PLACES` in `screens/art.js`. If one isn’t there, put its name in `FALLBACK` with what it uses now, and say so in the report. Don’t make or download any.

| Name | Where it goes | Until then |
|---|---|---|
| `cards` | Both card pages | `locker` |
| `studio` | The television studio | `microphone` |
| `beltbag` | Holding the belt up, and finding it | `carnight` |
| `afternoon` | The afternoon show, except in July | `hall-gym` |
| `eve` | New Year’s Eve, wherever it uses `hall-big` now | `hall-big` |
| `dressing` | The locker room at Halloway | `locker` |
| `stable` | The locker room at Dry Fork | `locker` |
| `fair` | `shade`, `stub` and `imitation` in July, and July’s afternoon show | What they use now |
| `funeral` | The funeral pages | What they use now |
| `jacks` | The lumberjack match, once you’re in the ring | What it uses now |
| `tagmatch`, `bullrope`, `iquit`, `royal` | Tag night, the bull rope, I Quit and the battle royal | What they use now |
| `market` | Falls count anywhere, when it’s in the fish market | What it uses now |
| `threecount` | The wait after “two”. `count` is already the takings, so it isn’t that | What it uses now |
| `chair` | After you’ve used the chair in a match for the belt. The belt’s in the picture | What it uses now |
| `lights` | After you’ve lost | What it uses now |

From `eve` down, they’re for pages that are already in the game.

- **`threecount` comes up on every count, whoever wins.** A picture mustn’t give the result away before the words do. `chair` and `lights` only come after the page has said so.
- **July has its own.** Eleven places have been painted again for summer, as `<name>-summer.jpg`: the six halls, `driveday`, `drive`, `carnight`, `town` and `truck`. Do it the way that `SPRING` is done, with a list of which ones there are. Anything that isn’t in it keeps its spring picture in July. The clip of the road at night is in the rain, so July uses the still picture, `drive-summer.jpg`. Don’t fade it into the clip, or into any other road: it’s the other car.
- **Read the words over every one of them, at both sizes.** `afternoon`, `fair`, `threecount`, `funeral` and `driveday-summer` are bright where the words go. Shade them the way that the pages do now, and never by changing the picture.
- There are red stains on the floor in `market`, among the fish. Don’t put a line over it that says nobody was hurt.

## 6. What it should do
- The four you know (clean, climber, casual and wild) stay within 4 points of where they are at BASE.
- **Five new players** in `tools/bots.js`, all climbers in everything else: `holdout`, who keeps the belt in the bag every time; `sharp`, who sits in at every game and plays the best answer it can work out from what a person would know; `gambler`, who sits in and picks at random; `telly`, who always does the studio; and `afternoons`, who never says no. None of them wins the year more than 4 points more often than a climber. The gambler should do worse.
- `sharp` makes between -$20 and $40 a year from cards. `gambler` loses $30 or more.
- Of the years where you’re champion and booked to lose it at least twice, the chance to keep it in the bag comes up in at least 60%.
- The afternoon show turns up 1.5 to 2.5 times a year for a casual, and about once or twice for a climber.
- What happens in the studio is remembered, and no line of it’s seen twice in a year.
- No more than 12 extra pages in a climber’s year.
- Injuries and stars stay within 5%.

## What to leave alone
- The odds of a real fight at the finish. The owner loves that bit, and nothing here touches it.
- The enforcer, the chair, working the match, the wild side and July.
- Four talking buttons, and three or four choices on a page. No more than four short paragraphs above them.
- Real wrestling: nobody loses the title because of where the belt is, and nobody wins it by stealing it.
- El Presidente’s never cheating, never caught out, and never the butt of it. He’s very sure of his cards.
- Pills and drink aren’t jokes, at the card table or anywhere.
- The booker doesn’t owe the others, and nobody else keeps the belt in a bag. That’s for the second year, along with a manager who can be bought. But write the rules so that they take a seat, and never ask whether it’s a person.
- Not mates, and not a second year.

## Checks
You run these and fix what fails, before you say that it’s finished.
1. `node tools/check.js BASE`. All of it, with the replay turning `PLUS.on` off.
2. 1,200 years of each player in section 6, before and after, with the wins, stars, injuries, and pages in a year. For the new ones: how often each thing came up, each answer to it, and what it made in cash.
3. **What the button says is what happens**, for every answer here, champion and not, with a stat at the top and at the bottom.
4. **Nothing gives it away.** Before a card’s called or somebody’s asked about the belt, the face, the facts and the words come up as often when they did it as when they didn’t. Swap which of the two did it, and the page is the same to the letter.
5. Take his money and don’t lie down. 500 times, with Office at 60, 20 and 0. Give the table: what he paid, what came back out, and what’s left.
6. The belt goes missing on each kind of night when you’ve got it. Nobody loses the title, and nobody misses a match.
7. Two on one day: a request, a studio, an afternoon, a missing belt, a wild page. Never two of the new ones, and nothing’s lost when an old one’s there as well.
8. No line from here is seen twice in a year. No clue, habit, local or place either.
9. Pictures of every new page and every ending at both sizes, with the longest names. **Look at every one.**
10. Old years: from every stage of a show at BASE, champion and not, and one saved on each new page. Reload each.
11. The new files are in what the page needs, and `spec/1-rules.md` says what the game does now, in as few lines as it can.

**The report** goes at the top of `HANDOVER.md`, under forty lines: what passed, the tables, the files that the page needs, and anything here that turned out wrong.
