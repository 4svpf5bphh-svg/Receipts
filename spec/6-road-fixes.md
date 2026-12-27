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

## Leave these alone
They're right, on my own seeds.
- **The race.** Going for it: in the title match in shows 19 to 23 51% of the time, already settled before New Year's Eve in 27% of years, wins 58%. Casual: 29%, 14% and 24%.
- **The partner's price.** Never having one wins 215 years in 400, loyal 242, turning on them 220, neglecting them 225.
- **The enforcer's odds.** 41% in the middle, and 233 of 297 between 30 and 55.
- **The debts.** 7 points apart, with about three requests a year.
- **Receipts.** 4.4 a year in the ring, 2.8 backstage, none at the opening bell.
- **The page before a show.** Never more than four lines, and 36 words on average.
- **The police stop, Fallow Cross, the telephone, midnight and the year you had.** They read well, and they fit a phone.

## Check it again
Use 400 years or more, because 100 gave an answer that was 11 points out. Run the partner, the four ways round the booker and the whole race again after 2 and 6. Then the old saves, `npm test`, and `node tools/ui.js 1`. When it's all done, take this file out, and say in `HANDOVER.md` what you couldn't reach.
