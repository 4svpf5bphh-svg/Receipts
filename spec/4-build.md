# 4. What to build, and how we will check it

## 1. Before you start

- Work from this branch. It already has a working game with six seats, sealed cards, deals, lies, a last page and tests, for an older set of rules. **Keep how it is put together. Replace the rules, most of the screens and most of the words.**
- Read `1-rules.md`, `2-seats.md` and `3-screens.md` first. If two of them disagree, `1-rules.md` wins. If something isn't covered, choose the simplest thing that keeps the rule in section 1 of the rules, and list it in the pull request.
- **Do step 1, open a pull request, and stop.** The owner plays it before step 2 starts. This matters more than anything else on this page: several good builds have gone into the wrong game.

## 2. What to keep, change and remove

| | |
|---|---|
| **Keep** | `rules/dice.js`. The world and its pages in `rules/state.js`. The way that `rules/tour.js` stops at every question and asks one seat. `solo/`: a save is a seed and a list of answers. `story/remember.js`, `story/record.js` and the replay code. `screens/ui.js`, `sound.js`, `style.css`. The swap, secrets and season tests. `tools/` |
| **Change** | `rules/table.js` (all of it). `match.js`: three questions in place of five, and the accident. `jobs.js`: the tin by names, the keys by Office. `deals.js`: riding, naming, two things a side. `house.js`: one tin in place of towns. `night.js`: cars, cases, the phone. `endings.js`. `seats/`: see `2-seats.md` |
| **New** | `rules/cars.js`, `rules/phone.js`, `rules/receipts.js`. `screens/room.js`, `road.js`, `phone.js` |
| **Remove** | Towns kept, the old aims, `story/start.js` as it is, any screen that is a paragraph with a list of answers under it |

**How the code has to be**

1. `rules/` and `seats/` know nothing about words, screens or saving.
2. Every number is in `rules/table.js` or `seats/temper.js`, and nowhere else.
3. No file over 300 lines. No libraries and no build step. It has to run as plain files from any folder, with relative links, so that it can be put anywhere.
4. No server, no database, no accounts, no analytics, and no calls to any other site except the fonts that are already used.
5. Every dice throw has a label.
6. The repository is public. No keys, no passwords, no personal details, and nobody's real name.
7. A saved season from this version has its own key. Never break one that somebody is in the middle of.

## 3. The steps

Each step is a whole game, from the first night to the last page.

| | What goes in | What the owner will be asked |
|---|---|---|
| **1. The call** | Everything in the rules that isn't marked with a later step: ten shows, the tin, the keys, the belt, cars, the match, deals and lies, receipts (the ring, the wall, a deal), the packed case, the phone, payments and the hammer, beds, all eight reasons for coming, the paper, the last page, going again | **When did you decide to ring? And did you press Go again?** |
| **1, second round. More ways to play** | `8-more-ways.md`: honest jobs that go wrong, one call with three numbers, sitting with the car. And `9-el-presidente.md`: a seventh wrestler | Who did you blame, and were you right? |
| **1, third round. The ring and the people** | `10-third-round.md` and `11-ring-and-profiles.md`: the count, wrestling moves, profiles, waiting longer to go | Who did you look up, and did it help? |
| **1, fourth round. One thing at a time** | `12-one-thing-at-a-time.md`: one decision on each screen, a short paper, a notice board with handwritten notes | Did you ever wonder what you were being asked? |
| **1, fifth round. Court** | `13-court.md`: the owner asked for it to come next, ahead of step 2. It is no longer in step 4 | Who did you put in court, and were you right? |
| **2, sixth round. Something to buy, and something for the poster** | `14-money-and-ring.md`: most of the row below, and the camera from step 4. Its section 8 says what is left for the round after | What did you buy so that somebody would trust you, and did it work? |
| **2, seventh round. The man from the office** | `15-the-office.md`: what the owner's season showed, then the list, the slate, the hat, good and bad guys. That is the end of the row below | When somebody drove off, did you think "I should have seen that"? |
| **3, eighth round. The six, better** | `16-the-six-talk.md`: overhearing them, not speaking, passing messages, stories in the car, letters. That is step 3 below | Who did you leave, or who left you, and did you feel bad? |
| **2. The money and the ring** | The cupboard, moves, the cage, the collar, falls count anywhere, colour, pills, the slate, a push and being buried, the hat, good and bad | What did you buy so that somebody would trust you? |
| **3. The six, better** | Nothing new. More for them to say, more that they do to each other, and whatever step 1 and 2 showed was thin | Who did you leave, and did you feel bad? |
| **4. The knives and the road** | Court, the office, Doreen, the microphone, the camera, night troubles, ribs, the road stories, home, a night out | What will you tell your mates about? |
| **5. The season** | The union, tag night, Christmas, the names, Loser Leaves Town, the mask, burden endings, the second season | Did you start a third season? |
| **6. Friends** | Not now. People in the seats, and a server | |

**Step 1 has to be the whole journey.** Don't build three nights of it. What it is testing is what happens to somebody over a week of being trusted.

**Words for step 1:** about 12,000. Use what is in `old-words/` where it fits (see `6-words.md`). Most lines are under 25 words. If you are writing paragraphs, stop.

For this round also check the four jobs in pairs, the bank, shared call, office, trust and independent seat knowledge. Check seven distinct jobs, the solo driver, the speech, burdens, portraits and six-seat save recovery. Use the balance targets in files 8 to 10 and report misses.

## 4. Tests that have to pass, in every step

Run with `npm test`. Keep it under a minute.

**The rules**

1. **The swap.** Put a "person" who makes the same choices in any NPC's seat, and the season is identical.
2. **The secrets.** Change something that a seat couldn't know, and its page doesn't change. Cover, by name: whose case is packed, what somebody came for, who wrote which name, who took from the tin, Office, cash, who could have rung.
3. **A liberty is an accident.** Play the same big one twice, once as each. The page of every seat except the one who did it must be identical, and so must every word and every beat that the victim sees.
4. **Held down.** The page of the winner is the same whether the loser had tried to get up or not. So are all the things that can be noticed.
5. **The phone.** One ring ends the season. Two rings, from the same car or from different ones, catch everybody who rang, and the season goes on. The tin and the keys always have a passenger, if there is anybody to put in. Nobody rings before show 3, after show 9, below tonight’s asking price ($400 on nights 3 and 4 and $300 from night 5), or with a case that was packed tonight.
6. **Every "not tonight" is on the last page,** with the night, who it was, and who was in the car.
7. **A lie on the last page was really said,** in those words, by that person, on that day.
8. **Nothing gets stuck.** 2,000 seasons where the player presses anything that they are allowed to press, and every one reaches the last page.
9. **A save** made in the middle of any day opens in exactly the same place.
10. The house rules in section 2: file length, no numbers outside the tables, no other sites.

**The balance** (`npm run seasons`, 4,000 seasons for each kind of player, and the same kinds as in `sim.mjs`)

| | Has to be |
|---|---|
| Somebody gets away | 50% to 75% of seasons |
| The last night, on average | 6.5 to 8.5 |
| Rings engaged | 3% to 12% |
| Waiting for what you came for | Wins 22% to 35% |
| Ringing at the first chance | Wins at least 5 points less often than waiting |
| Never ringing | Wins 10% to 20% |
| Lying to everybody all the way | Wins at least 4 points less often than waiting, once court is in (fifth round). Until then, report it, and don't chase it |
| **Reading people** | A careful player who is right about whose case is packed is left behind half as often as one who is wrong, **and wins at least 5 points more often** |
| Any one of the eight reasons | Wins at least 8% for a player who is trying to get it. (In step 1 the Receipt can only be won by going, so report it, and don't chase it) |
| At least one lie that mattered, told to the player | 75% of seasons |
| Misses at least one payment | 20% to 35%, from step 2 |

If a number is outside, change the tables in this order: what the six want (`itch`), what the National asks for, what the hall costs, what you owe. **Don't change a rule to make a number fit.** Put the final table in the pull request, including what didn't pass.

The simulation doesn't manage the second half of *reading people*, so expect to work on it. The likeliest cure is to let what you know about somebody change what they do: call out a packed case, talk somebody out of it, get a name written down.

**The screens** (Playwright, 390 × 664, touch)

1. A whole season is played by pressing real buttons, for each of the four ways that the garage can end.
2. No sideways scrolling, nothing cut off, nothing under 44 points, no errors in the console.
3. Count the words above the first button on every screen. Fail over 40, or over 90 for the exceptions.
4. Pictures of the room, a face, the card, the car, the garage, both of its endings, the paper and the last page go in the pull request.

## 5. What we will check when it comes back

The owner and Claude review each pull request. Tick these before you open it.

**Is it the game?**

- [ ] On the first evening, can you see who has the tin, the keys and the belt without reading a sentence?
- [ ] By show 4, does the player have a plan that they could say out loud?
- [ ] Does the room change while you are in it, because of something that two others did?
- [ ] At the garage, is it a real question? Look at 20 seasons. If the right answer is obvious in more than 14 of them, it isn't.
- [ ] When you are left behind, does the game shut up for three seconds?
- [ ] Is there any screen that is a paragraph with a list of answers under it? If so, why?
- [ ] Does the last page tell you at least one thing that makes you say "I knew it", and one that you had no idea about?

**Is it fair?**

- [ ] Can anything on the screen tell a liberty from an accident, or a lie from the truth?
- [ ] Does an NPC ever do something that a person in the seat couldn't?
- [ ] Is every "You remember" exactly what was said, by the person who said it, on the day that they said it?

**Is it built properly?**

- [ ] Do all the tests in section 4 pass on a fresh copy?
- [ ] Is every number in a table?
- [ ] Does the pull request list what was decided, what didn't pass, and what was left out?

## 6. The pull request

One for each step, into `main`. Say how to start it, put the pictures and the balance table in it, and list every choice that wasn't in the spec. Then stop, and wait.
