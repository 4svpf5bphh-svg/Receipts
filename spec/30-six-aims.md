# Aims that make sense

The owner played a whole tour on 1 January. They won it, and the last page raised three questions that it couldn’t answer.

- Walt told no lies and kept his word three times, and the page said “A defeat. Get through it straight. Word 30.” It wanted Word 37. Nothing on the page says so.
- Nobody made their aim. In 600 tours, only one in ten of the computer mates’ aims came off, and in 73% of tours nobody made one. They hardly try.
- Everybody had asked for favours. The page only ever lists Dutch’s and Silk’s.

This is a small job. Nothing in it changes a rule, a number in `mates/plus.js`, or how many pages there are.

**Branch.** `codex/aims`, from the latest `claude/project-thread-zoc9u0`. If it’s already there, carry on with it. Push it before you build anything. BASE is the commit that you branch from. Write it at the top of `HANDOVER.md`.

**Files.** Only `mates/`, `screens/mates/`, `story/mates/`, their tests and tools. None over 300 lines. `mates/bots.js` is nearly full, so the new part goes in `mates/bot-aims.js`, with one call to it from each visit.

**Tours that are under way.** No new `rules` number. Tours with `rules: 2`, or none, stay exactly as they are. In a tour with `rules: 3` that’s half played, the same sheets and rolls still give the same results. The computer’s mates just start trying, and the pages say more. One that’s already finished was saved with only Dutch’s and Silk’s favours in it. It still opens, and shows those.

## 1. Say what it took
**On the last page, and in the copied report,** each person gets four lines and not three: who they are and what it’s called, the reason, **what it needed**, and how it went. “What it needed” is there if they did it or not. How it went always has the number in it if they missed.

| | What it needed |
|---|---|
| The loudest | It needed an Over of 65 at the end. |
| The money | It needed $100 in hand, and nothing owing. |
| Clean hands | It needed a Word of 37 at the end, and not one lie. |
| Silver tongue | It needed six lies, and never to be found guilty. |
| Friends | It needed three friends among the wrestlers at the end. |
| The receipt | It needed {T} beaten for the belt, on a night when {T} was booked to win it. |
| The house | It needed four matches of five stars. |
| Nobody saw | It needed all four: the referee paid, a trick that nobody saw, a cheat at cards, and the belt out of a bag. |

Every number comes from `AIMS`. If two people came for the same thing, the second says “It needed the same as {A}’s.”, with whoever’s above them in it, and the third has the second’s name. For the receipt that’s only when it’s the same {T}.

**How it went, for somebody who missed.** One for each `shelf`. What’s said now to somebody who did it stays.

| | One | The other |
|---|---|---|
| The loudest, and somebody was louder | “Over {n}. They shouted for {who}.” | “Over {n}. It was loud. It was for {who}.” |
| The loudest, and nobody was | “Over {n}. Nobody was louder. It was that sort of tour.” | “Over {n}. It was the most of anybody, and it wasn’t a lot.” |
| The money, nothing owing | “${n}. It isn’t enough to go home with.” | “${n}, and a long way back.” |
| The money, and they owe less than they’ve got | “${n}, and somebody’s waiting for ${m} of it.” | “${n} in one pocket, and ${m} to come out of it.” |
| The money, and they owe as much, or more | “${n}, and ${m} owing. It’s the wrong way round.” | “${n}. It’s ${m} that they owe.” |
| Clean hands, no lies | “Not one lie, and Word {w}. Being honest isn’t the same as being believed.” | “Not one lie, and Word {w}. You’d think that somebody would have noticed.” |
| Clean hands, and they lied | “Word {w}. It was going well until show {n}.” | “Word {w}. It only takes one lie, and it was on show {n}.” |
| Silver tongue, not enough | “{n} lies. It needed more, or better.” | “{n} lies in six shows. Some people manage that before breakfast.” |
| Silver tongue, none at all | “No lies at all. You have to start somewhere.” | “Not one lie. It’s a waste of a tongue.” |
| Silver tongue, found guilty | “{n} lies, and found guilty in front of everybody.” | “{n} lies. The court said guilty, and it only has to say it once.” |
| Friends, none | “Three empty chairs.” | “There’s nobody on either side.” |
| Friends, one | “{A}’s kept a seat. The other two are empty.” | “It’s {A}, and two empty chairs.” |
| Friends, two | “{A} and {B} have kept a seat. The third one’s got a coat on it.” | “{A}’s on one side, {B}’s on the other, and there’s a draught.” |
| The receipt, and there wasn’t a night for it | “{T} was never on the right end of it.” | “It’s still owing. There was never a night for it.” |
| The receipt, and there was | “There was a night for it, on show {n}. It went by.” | “It’s still owing. Show {n} was the night for it.” |
| The house | “{n} of them. All right isn’t what people talk about.” | “{n} of them. They went home talking about the parking.” |
| Nobody saw, one to three | “{N} of the four. That leaves {what’s left}.” | “{What they did}. {N} of the four isn’t a career.” |
| Nobody saw, none | “None of the four. It’s a clean record, by accident.” | “None of the four. It isn’t a career.” |

- One lie is “One lie”. No five-star matches is “None of them”.
- “A night for it” is a match for the belt with {T} in it, {T} booked to win, and not on the ropes. If there were two, give the last one. That comes from `S.results`, and it’s worked out in `aimProgress`.
- The four are “the referee”, “a trick”, “the cards” and “the belt”, in that order, with “and” before the last.
- The second person with the same aim gets the other line, and the third gets the plain progress line. After that it’s “Clean hands · {name} · Missed”.

**When you pick one,** two of the buttons are changed underneath. “Over 65 at the end” reads as more than 65, and it’s 65 or more:
- The loudest: *An Over of 65 or more at the end*
- Clean hands: *A Word of 37 or more at the end, and not one lie*

**While you play,** the card that says “What you’re here for” gets one more line, small, under how far you’ve got. It’s what moves it. It isn’t on the page where you pick.

| | |
|---|---|
| The loudest | Winning does it. So do going all out, the microphone and television. |
| …if El Presidente’s with you | El Presidente will walk out with you. That’s Over +14. |
| The money | Win, and sleep in the car. What you owe counts against you. |
| Clean hands | Word goes up if you let it go when somebody crosses you. It goes down if you won’t stay down, or you’re found guilty. |
| Silver tongue | A yes that you don’t mean, a story that you made up, and a cheat at cards that nobody called. They all count. |
| Friends | Have a word with them. They sit with whoever they like most. |
| The receipt | It has to be for the belt, with {T} booked to win. Then don’t stay down. |
| The house | Go all out, and get them to do the same. |
| Nobody saw | Still to do: {what’s left}. |

Check each one against the code before you use it. If one isn’t true, write the true thing, as short, and say so in the report. Once it’s done and can’t be taken off you (the receipt, the house, nobody saw), the line goes.

## 2. Mates who want something
The computer’s mates go after what they picked. They’ve still come for the belt: they chase it in ways that cost the belt least, and the more it costs, the later they start.

**What they pick.** Whichever of their two comes first here. The one you’re playing against isn’t told, as now.
- A straight one: clean hands, friends, the house, the loudest, the receipt, the money.
- A dealer: the money, friends, the loudest, the receipt, the house.
- A snake: silver tongue, nobody saw, the receipt, the loudest, the money.
- Anything that isn’t on their list comes last. A straight one never picks silver tongue or nobody saw if there’s anything else, and never tells a lie to get clean hands.

**What they do about it, and from when.** `tools/mates-friends-play.js` already has a script for each one, `firstVisit` and `secondVisit`, that’s been measured. Do the same things.

| | From | Stops |
|---|---|---|
| Silver tongue, the house, friends, clean hands, the receipt | Show 1 | Silver tongue, the house and the receipt, when it’s done. The house as well, once there aren’t enough nights left |
| The loudest | Show 3 | Over 80 |
| The money, nobody saw | Show 4 | $110 and nothing owing. When it’s done |

- **They only read their own `view`.** The scripts in that tool are handed the whole tour, `S`, so that they can check a sheet. Nothing in `mates/bot-aims.js` can be. It works out what’s allowed from the `view`, like the rest of `mates/bots.js`, and the sheet has to be good every time.
- Three things a night, as for anybody. It goes in an empty place first, and then in place of whatever matters least, picked the way `addThing` in that tool picks it. Mates who gave up a word with the booker too easily were a fault in the last job: somebody who did nothing at all won 17%. Watch that line.
- Somebody who’s out, away at a funeral or seeing the doctor does nothing about it that night.
- Only `style` `mate` does this. The checkers’ other players don’t.
- Nothing on any page says what a mate’s after, until Silk tells you or the tour’s over. What they do is there to be noticed.

**What it should come to.** Claude ran those scripts in place of the computer’s mates, with one ordinary player who takes no notice of their own aim, 800 to 1,000 tours a line.

| | Now | With this |
|---|---:|---:|
| Three people, a mate makes their aim | 10% | 43% |
| …nobody else’s comes off | 82% | 33% |
| Two people / four people, a mate makes it | 14 / 10% | 50 / 38% |
| The ordinary player wins, two / three / four people | 51 / 32 / 25% | 54 / 35 / 28% |
| Doing nothing at all wins, three people | 5.6% | 7.8% |
| Settled early, three people | 20% | 19% |
| Whoever leads after show 3 wins, three people | 47% | 44% |

With three people: clean hands 45%, loudest 42%, money 38%, friends 47%, nobody saw 38%, house 40%, receipt 36%, silver 57%.

## 3. Who asked for what
“Favours”, on the last page and in the copied report, has everybody’s and all six wrestlers in it. `S.end.friendAudit` keeps all of `friendHistory`, and not only two of them.

One line for each person and wrestler, with the shows at the front, so it’s about six lines and not fifteen. For Dutch and Silk it’s one line for each person that they did it to. They go in order of the first show in the line, and then of who’s sitting where.

- **Show 3.** {X} asked Vic to have a word with the booker.
- **Shows 2, 3 and 5.** {X} asked Ox to stand by the ring.
- {X} asked El Presidente to do the introductions.
- {X} asked Birdie to see to {his} back.
- {X} asked Dutch to do {T} a rib. / {X} asked Silk to go through {T}’s case. Both as now.

Nobody sees any of it before the last page that they don’t see now.

## 4. Checks
You run these, look at the pictures, and fix what’s wrong before you say that it’s finished.

1. **`node tools/check.js BASE`**, all of it, once, after your last change. Loosen nothing.
2. **Old tours.** `node tools/mates-legacy.js BASE --rules2`, and with none. A `rules: 3` tour saved at BASE, half played, opens, and with the same sheets and rolls ends the same. One that’s finished opens as well.
3. **The mates.** Add a group called `mates` to `tools/mates-friends.js`: one ordinary player who takes no notice of their aim, and the rest run by the computer. Two, three and four people, 2,000 tours each. With three, mates make 35 to 50% of their aims, and nobody else’s comes off in 45% of tours at most. Each of the eight comes off 25 to 65% of the time with three. The ordinary player is within 4 points of what they are at BASE, at every size.
4. **The player who’s being measured** never chases an aim by accident. Everywhere in that tool, unless the line is about an aim, theirs is hidden from the script that plays for them, the way `aim:…, not trying` does it now. Then run `race`, `friends`, `choices` and `aims` again, 2,000 a line. Every limit that’s in there now still holds. “Nobody saw” and the others were measured against mates who didn’t try, so watch those.
5. **No bad sheets.** 1,000 tours at each size, and no sheet from a mate refused.
6. **The words are true.** For each of the eight, done and missed, and every row in the table in section 1: make the tour that gets there, and read the line. The number in it is the number in the tour. Two and three people with the same aim on one page, with no line twice except the name of it.
7. **Favours.** The lines on the last page add up to exactly what’s in `friendHistory`, in 300 tours.
8. **Nobody’s secrets.** Change a mate’s aim, and nobody else’s `view` or page moves before the last one.
9. **Repeats.** `node tools/mates-closer-words.js 300 --friends`. Nothing twice in a tour.
10. **Look at it.** The last page, the page where you pick, and the Board, at 390×844 and 375×667, with two, three and four of you, and a name of 18 capital Ws. The last page is long already. Each person’s four lines have to read as one thing, under their own face.
11. **Play it.** One whole tour by hand, reading every line. At the end, read the last page as if you’d never seen the game. If you can’t tell why somebody missed, fix it.

If a number’s outside, turn when they start, or how hard they try. Say which. Don’t move the limit, and don’t touch `mates/plus.js`.

**The order:** section 1, section 3, section 2, then the checks. Push after each one, with the tests passing and the list at the top of `HANDOVER.md` true. If you run out half way, a section that isn’t finished stays out.

The report goes at the top of `HANDOVER.md`, under thirty lines: the tables from checks 3 and 4, the files to update, and anything here that turned out wrong.

**Not in this job:** new aims, new favours, anything new in the locker room, playing online.

## What turned out wrong in here
Codex built all of it. Claude ran the last checks, and changed these on purpose:
- **The money starts on show 4, not 3.** Somebody trying for the receipt made it 34.7% of the time with show 3, over 4,000 tours, and it has to be 35. Moving the loudest to show 4 as well put the ordinary player’s wins up by 4.2, and that has to be 4.
- **Nobody goes on with the house once there aren’t enough nights left to make it.**
- **Somebody who takes no notice can be the loudest 22% of the time, not 20.** It’s 21 now. Mates who came for five-star matches ask you to go all out, and that makes you louder too. Stopping them asking puts it at 20, and takes the house from 37% down to 8.
- **The receipt isn’t only for nights when {T} is booked to win.** In a three-way, anybody else can be. The words say so, and so does “a night for it”.
- **Two people with the same aim** share the name of it. The second one gets the other line, and not a sum.
