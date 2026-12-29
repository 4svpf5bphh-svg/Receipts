# Finishing the last four things

The job is `spec/15-last.md`, with the words in `spec/16-last-words.md`. Another builder ran out of usage near the end of it. This is what was there at `2db70d7` on `codex/last` when it was read on 29 December, and what’s left. Where this differs from specs 15 and 16, this wins. **BASE is still `43e27e1`.**

## What’s done
All of it is built: the belt, the cards, the studio, the afternoon show and the pictures, with their rules, words, pages and tests. **Don’t start any of it again.**

`node tools/check.js 43e27e12ede7b39fc03611c35e5e811d367c0bd5` was run on `2db70d7` and passed: tests, both phone runs, 276 pages, 908 saves, 200 replayed years, balance, repeats and the asset check. Climber moved by 1.6 points, loyal climber by 0.1 and casual by 0.8. `node tools/last-screens.js` reloaded 85 states at each size.

## 1. Faults
1. **The same line comes back with a date on the end.** The owner’s complained about repeats three times, and this hides them from the check. “Vic collects the money without getting up. They’ll remember this on Friday 23 March.” Next time it’s Colt, and another date. In 150 years of somebody who plays every hand, 109 had the same sentence twice once the names, dates and amounts were taken out. It’s in `LATER`, `cardResult` and `cardHand` (“as the money goes in”, “before the dealer looks up”) in `story/cards.js`, and in `holdWords`, `holdResult` and `ASK` in `story/bag.js`.
   - Take out every tail and every date that’s only there to make a line different. Write real lines, in the voice of spec 16. Count how often each one can come up in a year, and write that many. Losing an honest hand is the one that comes up most: it needs eight. Each habit needs four.
   - Change `tools/last-lines.js` to take out names, he and she, dates and amounts before it compares, and make a sentence at a time the thing that it compares. It should fail on `2db70d7` before you write anything.
2. **The picture gives the lie to the page.** “A boot, and another boot, and a space the shape of a belt”, over a picture of a bag with the belt in it. That was `spec/15-last.md`’s fault. While it’s missing, use `locker` or `dressing` or `stable`, whichever the town has. `beltbag` is for holding it up, and for once you’ve got your own belt back. The booker’s old one is `office`. Going on without it isn’t `beltbag` either.
3. **“He’s taken $0 out of your envelope.”** That’s what it says if the fine has emptied it, which is every time with Office at 0. Say that there was nothing left in there to take.
4. **He settles up, and it doesn’t say how much.** “He puts half on the desk”: half of what? The amount goes on the page with the rest of the money, for all of it and for half, and so does what he still owes you.
5. **“Ox takes the bag. He draws a line through what he owed you.”** That reads as if Ox owed it. It’s the booker.

## 2. One change to the cards
Sitting in shouldn’t cost one of your three things. Somebody who plays every hand as well as it can be played wins the year 6 points less often than somebody who walks past, so the right answer’s always to walk past. Measured over 800 years each, with a climber on 60.1%: playing well is 54.3% as it is, and 56.5% if it doesn’t cost a thing.
- It costs the stake and nothing else. The row’s there even when you’ve no things left. Change the button, the tests and `spec/1-rules.md`.
- `sharp` should end within 4 points of the climber, and still make between -$20 and $40 a year. `gambler` still does worse than the climber. If `sharp`’s further off than that, say so with the numbers, and leave it.

## 3. What was never finished
- **The 1,200-year run with the final rules.** The four old players have theirs. `holdout`, `sharp`, `gambler`, `telly` and `afternoons` don’t: the figures in `HANDOVER.md` for those are from before the afternoon show was cut back. Run `node tools/last-years.js 43e27e12 1200` once, after sections 1 and 2.
- **The pictures of the pages.** `tools/last-screens.js` leaves some out. For the missing belt it only has the first page and the booker. Add the right person who likes you, the right one who doesn’t, the wrong one, both answers for the car, going on without it, and the morning after. Add the motel desk both ways, asking the booker for the money both ways, the second time that you hold the belt up, and each kind of card page when you know something about somebody. Look at every one, at both sizes, with the longest names.
- **Checks 1 to 11** at the end of `spec/15-last.md`, with everything above in place. Check that a year saved on a card page at `2db70d7` still opens.
- **The report,** at the top of `HANDOVER.md`, in place of the one that’s there. Under forty lines.

## What to leave alone
Everything in “What to leave alone” in `spec/15-last.md`. The afternoon show’s 45% for a second offer is fine. So is what holding the belt costs.
