# Six shows: what’s left

From a review of `codex/six` at `934aa0b`, on 29 December. Every section of `spec/22-six-faults.md` was tested again by playing 600 tours of odd choices, and nearly all of it is right: votes, dives, agreements, rides, sitting out, the hammer, strapping, names, injuries. Nothing crashed. The save’s right, the solo rules haven’t moved, and visits take 7 to 12 taps. **Don’t rewrite `mates/`.**

What’s left is the part that somebody sees. It works, but it reads like a form. Do section 1, then 2, then 3, then 4. Push after each.

## 1. Things that are broken
1. **The two buttons.** On a phone, Single player sticks to the top of the screen and Multiplayer to the bottom, with a hole in between and no “Receipts”. Put them together at the bottom, under the name of the game.
2. **There’s no way back from Single player.** The solo title page needs a “‹ Back” to the two buttons. There’s no browser button where this is played. The sound switch goes on the page with the two buttons as well.
3. **The count gives it away.** `replay.js` holds the wait after “Two”, and the silence, only when the finish isn’t as booked. The wait’s the same length whatever’s coming: see `screens/count.js`. A test for it.
4. **The page before the count gives it away too.** “What you agreed” lists the kick-out, the chair and the receipts before anybody’s been pinned. A crossing gets its own page, when it happens. That page also comes up in about four matches out of ten with nothing on it: leave it out when there’s nothing to say.
5. **“You”.** Leave the name empty and you get “You is up” and “You kicks out”. The game talks to `you`, always. Your ring name is for the poster, the card, the Board and what’s copied for the group chat. If it’s empty there, it says You, and the line still has to be English.
6. **True stories can be told from made-up ones by what they’re about.** You can only make up three things, and most of the true ones are about something else, so “Kev’s short of money” is always true. That was a fault in `spec/20-six-shows.md`. The three made-up ones are drawn each night from the same kinds as the true ones, with the same words.
7. **The belt with nobody.** If both of the people in the title match sit out and everybody else has a match, there’s no title match at all. Take the first two in the line who are fit, people first, and find somebody for whoever they leave. It only turned up on the last night.
8. **After show 6**, the copied report says who’s “up in court next”. There’s no next.

## 2. What you need to know to choose
You can’t see your own numbers anywhere, and hardly a button says what it does.
1. **A page about you**, one tap from both visits, as in the solo game: Office, Word, Body, Burnout, money, what’s hurt, what you’ve got in your bag, bills and when they’re due, who owes whom, receipts, favours, and what you’ve found out. Only yours.
2. **A line under every choice that costs or changes something**: easy, crowd, all out, stiff, dirty, the three ways to be crossed, each bed, the errand, the microphone, a word with the booker, the drinks, owning up, the solicitor’s card. Short, true, and with the number where the solo game gives one.
3. **An envelope says who it’s against.** “Kick out against the booking · $20” doesn’t say on whom, or what happens to you. “Dora wants you to kick out on Ox tonight. $20.” A favour says what they could ask.
4. **Court** says what they’re up for, who brought it, and what guilty costs. Use the charges in `story/court.js`.
5. **The tin** says what the thing does, and whose photograph it is. The box for the bid is bare: make it look like the rest, with buttons for more and less.
6. **The booker’s reasons** are sentences about people: “Dora. She hasn’t had a shot since The Lakes, and you’ve had two.” The same reasons as now.
7. **The line** on the Board puts somebody with 28 Over above somebody with 62, and doesn’t say why. Leave the number off, or say what else counts.
8. **“Dora Flint says no.”** To what?

## 3. It should feel like a match
This is most of the work. Your own match is one sentence to a page: “The ropes are tight enough to sing”, then the names of two holds. Section 6 of `spec/20-six-shows.md` asks for a match that you watch.
- **Your match** follows from what the two of you planned, over five or six pages of two to four sentences. All out isn’t written like taking it easy. Stiff, dirty, hitting back, a broken agreement, a kick-out, the chair and lying down each have their own page, at the moment that they happen, for the one who does it and the one it’s done to.
- **Use what’s there**: `story/moves.js`, `ring.js`, `halls.js`, `openings.js`, `work-lines.js`, `lay.js`, `voices.js`. Import the plain lists. If a function wants the solo year, write a new one in `story/mates/`. Vic, Silk, Ox, Dutch and El Presidente should sound like themselves when they answer you, and when they’re in the ring.
- **The count** is somebody covering somebody. It can stop at two when it did.
- **The title match**, if it isn’t yours, is two pages that say what happened.
- **The computer’s mates have something to say.** An envelope comes with a line from them, in their own way. It mustn’t give away what sort they are.
- **The last page** is what everybody waits for. “Gil told Kev yes for $20. Stay down as booked. They never meant it.” is a list. “Show 3. Gil took $20 from you to stay down. He never meant to.” is the game.
- **No tricks with repeats.** Eighteen openings (“By the door,” “Beside the coats,”) are stuck on the front of the same three sentences so that the check passes, and one of them has you hearing the hall from beside the coats. Take them off, write the lines, and make the check take off anything like it. Judge a whole sentence with names, towns, dates and amounts gone. Write for twelve matches, not six.
- **The places.** Most pages have the same locker room behind them. Use the hall that you’re in, and the other rooms in `art/`. No new pictures.

## 4. Checks
1. **One test fails:** `tests/text.test.js`, because `screens/start.js` wants `history` and there isn’t one without a browser.
2. **`tools/pages.js` fails** at `burnout-help`: it looks for a button that isn’t on the page yet.
3. **The replay in `tools/check-years.js`** turns `PLUS` off, which was for an older BASE. This one has it on. Leave it on, and the solo year has to come out identical.
4. **`tools/mates-words.js`** needs a newer Node than the one in the rest of the tools (`RegExp.escape`). **`tools/mates-browser.js`** stops at the start: its solo save has no face, so the page that asks for one comes up. Give it one. Then add both to `tools/check.js`, with `tools/mates.js`.
5. **Check 8** is settled: the limit is 10 points, and it’s 8.9. A friend who gives you everything ought to help. Don’t tune it again.
6. Words and pages don’t change the balance. Run `node tools/mates.js` again only if something in `mates/` has moved.
7. Then all fifteen in `spec/21-six-shows-build.md`. For 14, read two whole tours through as somebody who’s never seen the game: at every choice, would you know what it does?
