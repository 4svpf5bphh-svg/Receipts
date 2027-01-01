# Six shows: people, the road and your own moves

The second half of the job that starts in `spec/26-six-closer.md`. Read that one first. It has the branch, what’s settled, and how old tours are kept safe.

The owner says the solo game is “really good”, and asked for this from it: people who react to what you’ve done, something happening every night, and your own moves in the ring. All the words here are new. Don’t copy the solo game’s, because the owner has read them. They sound the same: `spec/1-rules.md`, `story/voices.js` and `story/scenes.js` are how it’s done.

## 1. People who react
Today everybody says “There’s time for a word”, whatever you did to them last night.

**Computer wrestlers.** When you open somebody’s page, they say something about the two of you. The first of these that’s true, and that they’d know about:
1. You wouldn’t stay down for them, or they wouldn’t for you, at the last show.
2. You took the belt off them, or they took it off you.
3. They’ve got a receipt for you. They found out that you’d lied about them. You found them guilty.
4. You owe them money, or a favour. They owe you.
5. You’ve got them tonight.
6. You’ve got the belt, or they have.
7. How they feel about you, in three steps: they like you, they haven’t made up their mind, they don’t.

- Each has its own voice for all of these: Ox isn’t Silk. Six computer wrestlers, counting Birdie in the two-player game. At least four lines each for 7, and two each for the rest, for each shelf.
- Their face is the friendly one or the guarded one to match, the way the solo game does it. It goes by how they feel. It must never depend on whether they’re telling the truth.
- After they’ve answered you, their answer’s there in place of it, as now.

**Mates.** The game can’t say how a real person feels, and mustn’t guess. Under their face goes a “You remember” box (`.rem`), two lines at most, of things that you both know: “You owe Dora $20.” “Walt wouldn’t stay down for you at Port Calder.” “You voted guilty.” Only from `view` of your own seat. If there’s nothing, it isn’t there. The line about an envelope reaching them stays.

**Somebody wants a word.** On about two shows in three, from show 2, one computer wrestler is waiting for you when you get to the room. Their face is lit, with “Wants a word”. It’s free: it isn’t one of your three things. It’s a face, a line or two, and two answers. It can’t be there twice for the same reason in a tour.

| Why they’ve come | Only if | Yes | No |
|---|---|---|---|
| To collect | They’ve got a receipt for you, and you’ve got $20 | $20, and it’s forgotten | They like you 1 less |
| For their money | You owe them and can pay | It’s paid, and they like you 1 more | Word −2, and 1 less |
| To borrow | They’ve got under $22, they don’t dislike you, you’ve got $30 | They owe you $20 | 1 less |
| To go easy | You’ve got them tonight, and their Body’s under 45 | You’ve agreed to take it easy, the same as if you’d asked | Nothing |
| To buy a vote | You’ve got a vote in court tonight | $10 for you now. Vote the other way and they’ve got a receipt for you | Nothing |
| To show you a move | They like you, and know one that you don’t (section 3) | It’s yours. Body −4 | Nothing |
| To tell you something | They like you | You pick which of two people it’s about, and it’s true | Nothing |

- Who it is and why comes from the last roll, the show and your seat, like `npcInstantAnswer`. So it’s the same after a reload, and nobody else can see it. Two people can’t be offered the same yes if only one of them can have it.
- The answer goes in the sheet as `offer`. Not answering is a no. The computer’s mates answer theirs.
- Money you’re given or give is in your pocket straight away, for the rest of the visit.

## 2. The road
After the pay page, before the Board, something happens. Every show except the last: that’s five in a tour. The solo game does this well: a place, three or four sentences, two or three answers with a hint each, and what came of it. Same page, same classes.

**What it’s about** goes by where you slept, and who was in the car. The bar, the motel, sleeping in the car, or the drive. It happens to you that night, so it never says anything about the match that you haven’t seen.

**How it works**
- What happens and how it turns out come from the last roll, the show, your seat and your answer. You see it at once. It goes in the next first-visit sheet as `road`. Not answering, or missing the visit, is the last answer, which is always the quiet one.
- One function says what your numbers are after the road and the offer. The page, `validateSheet` and the close all use that one, so they can’t disagree about whether you can afford something.
- If it can go either way, the hint gives the chance, and it’s the real one.
- The numbers go in the `mates/` tables. The words go in `story/mates/`, in the same order, and a test checks that they match.

**The size of it.** Nothing moves by more than Over 6, Word 5, Office 5, Body 12, Burnout 12 or $15. No injuries, no missed shows. No answer is better than another on everything. Taken together, somebody who always picks the best one can’t win more than 5 points more often than somebody who always picks the last.

**How many.** For each shelf: five for the bar, five for the motel, four for sleeping in the car, six for the drive, and three for two of you. That’s 46. No scene twice in two tours running. At least a third have one of the computer wrestlers in them, who’ll like you more or less for it.

**When you’ve shared a car with a mate.** Now and then, once a tour at most, it happens to both of you, and neither knows what the other said. A policeman wants to know which of you was driving. The man from the Courier has seen a babyface and a heel eating chips together. There’s one bed. Somebody has to pay the garage.
- Two answers: stand by them, or look after yourself. Sealed, like everything else.
- Both stand by each other: you both do well out of it. One doesn’t: they do better, the other pays for it and has a receipt. Neither does: you both come off worse than if you’d both been straight.
- You find out on “What’s changed”. If three of you were in the car, it’s the same, and each that didn’t is on the hook to the ones who did.
- It never puts words in a mate’s mouth. It can say what they did, once they’ve done it.
- A computer’s mate answers by what sort they are: straight, dealer or snake.

**How it’s written.** The joke stands next to the dark thing, never on top of it. Drink and pills are written straight: no jokes about them, and no amounts. Only one bar scene in three is about drink at all. Nobody’s a real person. El Presidente’s funny because of how sure he is of himself, and nobody ever sees under the mask.

## 3. Your own moves
On the second visit, your match gets a row at the top: **“Your moves”**, with the three that are set. It opens a page with three split bars:

- **The opening**: from `work` in `rules/moves.js`.
- **The big spot**: from `spot`.
- **The finish**: from `fin`.

Four at most in each. It’s filled in with what you used last time, so somebody in a hurry never has to open it. Under each bar, one line on what the chosen one does: “This town likes a high flier. It can hurt your knees.”

**What you know.** Everybody starts with the Headlock, the Body Slam and the Elbow Drop, knows everything marked `basic`, and has Rev’s Backslide as a second finish. You learn the rest from the computer wrestlers: “Learn a move” is there already, and gives Over +3. Now it gives you theirs as well: Vic’s Long Grind, Birdie’s German Suplex, El Presidente’s Moonsault, Ox’s Powerslam, Dutch’s Splash. Silk’s own is a dirty trick, and there’s no bar for those, so he teaches you the Matron’s Sleeper and doesn’t say how he learnt it. If you know more than four for a slot, the bar has the last four you used or learnt.

**What they do.** Only the crowd and your health. They never touch who wins, and the page says that.
- Noise: `0.4 × (the three pops added up − 33)`, and 3 for each one that’s the town’s style. For the match it’s the average of everybody in it. If the stars go outside what `tools/mates.js` allows, turn the 0.4 down.
- Use the same one at two shows running, and it’s worth half. The line under the bar says “They saw it at Port Calder.”
- A risky one can hurt you, at its own `risk`, in its own part, times what Burnout does to it. `bad` is how often it hurts them.
- The computer’s mates and wrestlers pick theirs too: what suits the town, most of the time.

**In the match.** The opening, the big spot and the finish that you see are the ones that were picked, yours and theirs. The cover comes after the finish of whoever’s covering. In a rope match the finish is what gets them to the last corner. Nobody can see what a mate has picked before the bell. After it, everybody can, because they did it in front of two thousand people.

Each move needs two lines a shelf from each side (you do it, it’s done to you), and one for a match that you’re only watching. Lines are read in order, and nothing’s said twice in a tour.

## 4. The pages
Everything in section 1 of `spec/25-six-look.md` still goes: one ticket at most and always last, faces for people, the solo game’s own pieces, and nothing jumps when you tap.
- With three of you, both rooms still fit at 390×844 without scrolling, with somebody waiting to talk to you.
- Ringside is a spot. Your moves are a row on the match page. The road and the word are pages of their own.
- Taps: half of visits 16 or fewer, none over 28, answering everything.
- “How it works” in the lobby gets four short lines on what’s new.

## 5. Checks
You run these, look at the pictures, and fix what’s wrong before you say that it’s finished.
1. **`node tools/check.js BASE`**, all of it. The step that says `mates/` hasn’t changed now checks `rules/`, `seats/` and `solo/` only. Loosen nothing else.
2. **Old tours.** 300 from BASE, at two, three and four people, half played and finished: the same sheets and rolls give exactly the same tour, `view` and pages. One saved on every kind of page opens and finishes.
3. **The race.** Every number in section 3 of `spec/26`, at 2,000 tours a line, with two, three and four people. Everything that `tools/mates.js` checks now. Then somebody who always says yes to an offer, somebody who always says no, somebody who always picks the same three moves, and somebody who always lets a mate down on the road: none wins over 40% against two ordinary players.
4. **Three-ways.** Every pair of plans, with none, one and two of them fighting for it, a lie-down, somebody dropping out, a computer champion and a vacant belt. The belt and the nights are right every time.
5. **The sums.** For 2,000 tours, “What it did to you” adds up exactly, for everybody, every visit. A `+` or `−` at the top shows once, is the right number, and doesn’t come back after a reload. It never shows in the ring.
6. **Nobody’s secrets.** Change a mate’s hidden numbers, moves, ringside answer, offer and road answer. Nobody else’s `view` changes until the bell or the close. The odds on a button don’t either.
7. **Nothing’s given away.** For each kind of match, everything up to the last count is the same length and has the same pages whoever wins.
8. **Words.** `tools/mates-words.js` over 300 pairs of tours covers all the new ones. Nothing twice in a tour, and no scene twice in two. With names, dates and amounts taken out. The owner has complained about repeats three times.
9. **Solo hasn’t moved.** The thirty pages, the same to the pixel, and 200 years the same.
10. **Look at it.** Every new page at 390×844 and 375×667, with two, three and four of you, 18 capital Ws for a name and El Presidente in it. Look at every picture yourself.
11. **Play it.** Two whole tours by hand, reading every line, one as a babyface and one as a heel. Write down what you’d complain about if you were the owner, and fix it.

Run the slow ones side by side where they don’t need each other.

**The order:** section 1 of `spec/26`, then the three things that were wrong, the three-way and the booker, the lumberjacks, the ropes, your moves, people, the road, then the checks. Push after each. If you run out half way, it’s still a game that works.

No file over 300 lines. The report goes at the top of `HANDOVER.md`, under forty lines: the numbers from check 3 beside the ones asked for, the taps, the files to update, and anything here that turned out wrong. Any picture that’s missing goes on a list there. Use one that fits, and don’t make or download any.

**Not in this job:** the card game, the TV studio, the belt in your bag and a secret aim. They’re next. Nothing goes online.
