# Fixes for the road

For whoever's building on `codex/road`. Checked at `d6a17d1`, sections 0 to 8 of `spec/5-plan.md`. Finish section 9 first, then do these, then the final checks and the pull request. Commit and push to `codex/road` after each one.

It's good work. All 170 tests pass, and 1,841 old saves from every kind of page played through to midnight. What's below is what a player would notice.

## Do these

**1. When your partner turns on you, it needs its own page.** You turning on them gets one: “The spare key”. Them turning on you is a line in the paper, among the other results: “Colt passed it on. Show 5 · Ran Ox down to the booker. Office up 14. Everybody knows.” (`parted()` in `story/car.js`.) This is what sections 5 and 6 were for.
- One page, straight after the results. Their face, what they told, who they told it to, what they got for it, and the key. Then whoever offers you the lift, with their own face.
- The same page, in its own words, for somebody who breaks the agreement at Fallow Cross.
- In sentences, and never the glove box label. Take the line out of the paper: the page scrolls 631 pixels on a phone that night.
- Their face can't say what's coming, before or during.

**2. The danger's over by about show 7.** A partner gets one offer from the booker (`t.asked` in `rules/cross.js`), and in 200 test years it nearly always came on show 5, 6 or 7. After that nothing can happen until Fallow Cross on show 22. But the clues carry on, and 601 of 904 came after the only offer, so they meant nothing at all.
- Let the booker ask again: once a tour at most, to either of you. How the two of you stand, and who's in front, should have changed by then.
- Make each one less likely, so that the year still comes out where it does now. I measured 19% of years when you treat them well and 42% when you don't. Both are in the target.
- At least one real clue before they do it, on an earlier night than the night itself. Today both happen on the same show, so there's no time to do anything about it.

**3. The partner says their piece in the first three nights, whatever's happened.** `letters[x][t.rides-1]` shows the three pages in a row. The third one is for after you've told them something.
- First page: the first week. Second: the night they tell you something. Third: the night after they've learnt something about you.
- Six lines for everybody else isn't enough for a year, and they come in the same order every time. Write six more, and shuffle them by the seed.

**4. The clues come in the same order every year.** The first is always “X was in with the booker.” The first answer is always “Nothing for you to worry about.” By the second year you'd know the page number. Shuffle the clues, the rooms and the answers by the seed, each on its own.

**5. The enforcer's nearly always Ox.** 693 nights in 785, with Rev on 90, Dutch on 2 and the Matron on none. `O.hard.find` takes the first who's free. Pick by the seed from everybody who's free, and don't send the same one twice running.

**6. Using both ways round the booker pays too well.** My own 400 years, seeds 4001 to 4400. The aim is 6 points apart for one, and 10 for both.

| | Wins the year |
|---|---|
| Never crosses him | 47.8% |
| Fights for it | 52.3% |
| Uses the chair | 54.3% |
| Both | **62.5%** |

Don't touch the odds in the ring. The owner loves that fight. Try the cost of the second one: if he's already had to deal with you once this tour, the other way round him brings the enforcer as well, or costs more Office. The booker says so before you choose.

**7. Small ones.**
- An em dash in `pursuit()`, in `story/race.js`: “Still in it with X — names.” Two sentences instead.
- On the year's 24 nights, “Sil”, “Dut” and “El” are hard to read. Use the small faces, with the name for a screen reader.
- On the page about home, the tours start with a small letter: “winter · The Company Man”.
- “Colt ended it on show 8.” and “Show 23 · Pills in the glove box. Vic knew and never told a soul.” These are the last things said about a partner. Write them as sentences, with the town and not the number of the show.
- Doing nothing wins 3.5% of years. The aim is under 3.
- `rules/flow.js` is 318 lines.
- `HANDOVER.md` said section 9 was half done, and nothing had been pushed.

## Added on 27 December, after the outside review
Seven small ones, all in things that aren't in the owner's game yet, except the I Quit labels. Do them after fix 7 and before the final checks. Nothing here changes a number in the rules unless it says so.

**8. Words, not sums, wherever it's about a person or your pride.** The top bar already shows the change afterwards. Keep every percentage, every dollar, and anything you lose for certain (a match, a show, the belt). Lose the points from these four places:

| Where | Now | Instead |
|---|---|---|
| Glove box, `price()` in `story/car.js` | Up the line by 23 points next show | The booker moves you up the line for the next show |
| | Office up 14 | The booker thinks better of you |
| The spare key, `story/parting.js` | another 23 points in line | That moved Colt up the line for the next show. |
| | up 14 with the office | The booker thinks more of Colt now. |
| Telephone, `story/requests.js` | Body down 8. Burnout up 22 | No bed. You’ll wrestle on it, and you’ll be worn out for days |
| I Quit, `holdLabel()` in `story/quit.js` | Over up 4. Body down 12 | They’ll love you for it. It’ll hurt for days |
| | Over up 1. Body down 6 | It hurts less, and fewer of them see it |
| | Body up 2. Over down 3 | You get your breath. They see you ask for it |
| | Lose. Keep your Over. Word up. Body down 28. Your neck may never mend. | You lose, and you never said it. Your neck may never mend |

Do the rest of those two files the same way. “A lot” and “a bit” have to match the size of the number, because the narrator never lies. Housekeeping keeps its numbers: where to sleep, the work between tours, the shop, Titan’s list.

**9. An aim isn't something to run to the booker with.** “Wants a night with the belt” gets the same reward as a hidden injury (`value()` in `rules/cross.js`), and everybody in the building wants that. Learning it stays, in the box and on the page. It can only be passed on to somebody it's aimed at: `receipt` and `stop`, told to the person named (it needs `on` in `record()`). Never to the booker, by you or by them. If that leaves a partner with nothing to sell, they turn on you in the ring, as they do now. Measure the four partners again.

**10. Cash settles money, and nothing else.** `options()` in `rules/receipts.js` lets $20 clear any receipt. Offer `pay` only when the receipt is about money (`why === 'money'`). Today the only one of those is yours, on somebody who never paid you back, so in practice the button goes. The same goes for `collect` in `rules/approach.js`. Everybody else gets hit, hit back, or owed a favour. A receipt already open on the page in an old save keeps the choices that were on it.

**11. Say why they did it.** The spare key page says what they told, to whom, and what they got. Add one sentence for the reason, and take it from what `suspect()` really used, never a guess: your receipt, the nights they rode alone, being behind you, or what they're after. The strongest one only. Keep it with the trip when they decide.
- `t.reply` is always false now, so “He made me an offer. I could use the break.” can never come up. Either let an honest one say it, or take it out.

**12. New Year's Eve: a leader who's crossed the booker doesn't get the last match.** `tickets` in `rules/booker.js` puts a leader who can't be caught in the main event whatever they've done. The owner had that night, had crossed the booker twice, and says being kept out felt deserved. So: if the leader took a finish that wasn't theirs, or used the chair, in a title match from show 19 on, there's no ticket. They go on in the match before, and the page says so: “You can’t be caught. You also can’t be trusted with the last match. The booker’s put you on before it.” They can still get in by being top of the line, or by a promise. In 400 of my years it's about 3 in 100, so nothing else should move.

**13. Fallow Cross doesn't say who booked it.** The two of you are choosing a finish and the page never says why it's yours to choose. First line: “The booker’s left the finish to the two of you.” Make sure that it's true: keeping the word costs nothing with him, and breaking it costs what it costs with your partner.

**14. Guest referee.** “Silk on top” and “Ox on top” both say “Count fast or slow”, so nobody can tell that it opens another page. Say what each one means: “If Silk’s covering Ox. You choose the count next.”

**15. Small ones from the check of the finished branch.**
- `spec/road-fix.patch` is one line in `rules/backstage.js`, and is already in the owner's game. Anybody who'd been handed Titan's card couldn't buy the solicitor's card, because both are called `card`. Apply it first, and add a test.
- On New Year's Eve the poster says “You need 1 of the last 1 to draw level if Vic stays on 7.” On the last night say it plainly: “Win tonight and you’re level, and the belt settles it.” Only when that's what would happen.

**16. From the check of `codex/lamb` at `8f544f7`.** The patch, fixes 8 to 15 and the four pictures are in. All 190 tests pass, and the 737 old saves reached midnight at `587b690`. Four things to put right:
- **The reason is nearly always the same one.** Over 300 years, 56 of 83 partners who turned got “Silk had plans for the year. You were in the way.” Say what the plan was, from their own aim: “Silk wanted the belt. So did you.” A line for each aim that can lead there, and “in the way” only when it's you they're after.
- **The lift can come from the person who's just been told.** “Dutch took it badly”, and then “Dutch stops beside you. Need a lift?” `giveLift()` should leave out `q.to`.
- **`tools/pages.js` stops at `partingFallow`,** because none of its 24 years has a broken promise at Fallow Cross any more. It still happens, in 20 loyal years out of 300. Seed 22 is one. Look for it the way it looks for `fight` and `chair`.
- **The key sits in a black square** on the spare key page, over the brickwork in summer and the snow in winter. Put it in a dark panel with a border, like the other things for sale, or blend it into the picture.

## Leave these alone
Crossing the booker comes out a bit over the aim, and it can stay there. Over 1,200 years, never doing it wins 50%, fighting for it 59%, and both 61%. Don't take anything off the fight. Measure it at the end, and only come back to it if both is worth more than 12.

They're right, on my own seeds.
- **The race.** Going for it: in the title match in shows 19 to 23 51% of the time, already settled before New Year's Eve in 27% of years, wins 58%. Casual: 29%, 14% and 24%.
- **The partner's price.** Never having one wins 215 years in 400, loyal 242, turning on them 220, neglecting them 225.
- **The enforcer's odds.** 41% in the middle, and 233 of 297 between 30 and 55.
- **The debts.** 7 points apart, with about three requests a year.
- **Receipts.** 4.4 a year in the ring, 2.8 backstage, none at the opening bell.
- **The page before a show.** Never more than four lines, and 36 words on average.
- **The police stop, Fallow Cross, the telephone, midnight and the year you had.** They read well, and they fit a phone.

## Check it again
Use 400 years or more, because 100 gave an answer that was 11 points out. Run the partner, the four ways round the booker and the whole race again after 2, 6, 9 and 12. Then the old saves, `npm test`, and `node tools/ui.js 1`. When it's all done, take this file out, and say in `HANDOVER.md` what you couldn't reach.
