# Six shows with your mates: building it, and the checks

The rules are in `spec/20-six-shows.md`. This is how to put it together so that the next job, a real friend on a real phone, is a change of one file.

**Branch.** `codex/six`, from the latest `claude/project-thread-zoc9u0`. If it’s already there, carry on with it. Push it before you build anything. After each section below: tests pass, commit, push, and bring the list at the top of `HANDOVER.md` up to date. On a long section, push every half an hour and say that it’s half done. Don’t merge it into anything.

**BASE** is the commit that you branch from. Write it at the top of `HANDOVER.md` first.

**Before anything else,** `spec/19-words.md`: four lines of words, as a commit of their own, with a test for each. Those are the only words of the solo game that change.

## 1. The solo game stays as it is
The rules of the solo year are written for one person, called `you`, in about 220 places. Don’t rewrite them for three. Build this beside them.

- New rules go in `mates/`, screens in `screens/mates/`, words in `story/mates/`. No file over 300 lines.
- `rules/`, `seats/` and `solo/` don’t change. Of the screens, `start.js` gets the two buttons, and the shared ones (`ui.js`, `art.js`, `faces.js`, `tunes.js`, `style.css`) can take small additions. If you need a solo page to do more than that, make a new one. `story/people.js` can take the mates’ names. The tests and tools that walk in through the front door will need one more tap: change that and nothing else in them.
- **Use** the solo data: `SHOWS`, `T`, `BURNOUT`, `HALL`, `DEBTS`, `PERK`, `ASK`, `STIR`, `MOVES`, `TEMPER`, `LIKES`, the halls, faces, places, sounds and music. And the solo helpers that take a seat and don’t care who’s in it: `rules/dice.js`, and `change`, `warm`, `both`, `owe`, `debt`, `settle`, `favour`, `oweFavour`, `spend`, `receipt`, `grudge`, `even`, `promise`, `promised`, `accuse`, `heal`, `injure`, `power` and `odds` in `rules/state.js`.
- `power` only knows about pills from `S.burden`, which is one person’s. Here everybody has their own reason, so work that out for the seat.
- **Apart from those, don’t use** anything that calls `npcs()`, `me()` or `PLAYER`, that names `'you'`, or that reads `S.burden`. `npcs()` means “everybody but `you`”, so it’d treat your mates as computer wrestlers. Write a test that reads what `mates/` imports and fails on those.
- `tools/check.js` lists the page’s files by folder, so add `mates/` to that list. It has to keep passing with the solo replay identical to BASE.

## 2. One door
Everything that a person decides goes in a **sheet**: one for the first visit and one for the second. Six shows is twelve turns.

| File | What it does |
|---|---|
| `mates/post.js` | The post office, for now on this phone. `send(turn, seat, sheet)`, `state()` and `closed(after)`. It holds sheets that nobody else can read, closes a turn when everybody’s in, and makes that turn’s `roll` as it closes. The real one is on the branch `antigravity/post-office`, in `online/`: read its README and keep to its names and limits. Don’t merge it or change it |
| `mates/tour.js` | `begin(setup)` and `close(tour, sheets, roll)`. Takes the tour and everybody’s sheets, and gives back the tour after it. No screen, no clock, no `Math.random`. It’s what `act()` is to the solo game: nothing changes a tour except this |
| `mates/view.js` | `view(tour, seat)`: everything that this seat’s allowed to know, and nothing else. Screens and computer players get this, and never the tour |
| `mates/choices.js` | What this seat can put on its sheet, given its view and what it’s done already. The screens draw it and `close()` checks against it, so a sheet that shouldn’t be possible is refused |

- **Luck.** `roll` is 16 hex characters, and exists only once the turn’s shut. What happens in a turn is drawn from its own roll. An answer that you get there and then in the first visit is drawn from the *last* turn’s roll (the seed, on the first night), with your seat and what you asked mixed in, so it’s the same however often you open the page and whatever order you ask in. The room’s seed only sets the table: who gets which face, the order of the tin.
- **Order never matters.** `close()` gives the same tour whatever order the sheets arrive in. Where two people want the same thing, draw for it. Never the lowest seat.
- **A sheet is small:** plain JSON, under 4 KB, no more than 8 deep, and checked as if a stranger sent it. A sheet that’s missing is `null`, and that’s section 8’s “visit that nobody makes”.
- **The same on every phone.** Given the setup and the closed turns, three copies end up with exactly the same tour. That’s how the online one will work, so prove it now.
- **The save** is `receipts-tour-1`: the setup, the closed turns, where the tour is now, and your unfinished visit. It’s a key of its own. It can’t break the solo year and the solo year can’t break it. Carry a version number. Shut the page at any point and it opens at the same place.
- **Names** come from other people’s phones one day. Any name goes on the page as text: `textContent`, or through `esc()`. Nothing in a name can turn into a tag, or into one of the `{X}` slots in a line of words.
- Words are written to `you`. The view calls your own seat `you`, so the solo lines, faces and pages can be used as they are.

## 3. The computer’s mates
They fill in the same two sheets, from their own `view`, and they can’t see anything that you couldn’t in their boots. Three sorts, dealt from the seed and never told to the player before the last page:
- **Straight.** Keeps the word they give nine times in ten, and says no when they mean it.
- **Dealer.** Always wants something for it. Keeps their word while it pays.
- **Snake.** Says yes to most things. Breaks about half of them, and mostly the ones that matter: the belt, and the last two shows.

They should be good company for somebody trying this alone. Each sends the player an envelope on at least half of the nights. They make offers to each other as well. They remember who crossed them. They want to win, and by show 4 they know who’s in front.

For the checks you’ll need more of them, in `tools/`: one going for the belt, one who’s casual, one who does nothing, an honest one, a liar, and a kingmaker who’s only there to help one other person win.

## 4. The order to build it in
1. `spec/19-words.md`.
2. The door: `post.js`, `tour.js`, `view.js`, `choices.js`, the booker, matches, the belt and the end, with computer players and no screens. Run the first balance here. It’s the part most likely to need a second go, so don’t draw anything until it’s close.
3. Everything else in section 8 of the rules: court, Mrs Lamb, money, beds and cars, stirring it up.
4. The screens: the two buttons, starting, the first visit, envelopes, the plan, watching it back, the board, the last page and the two copies for the group chat.
5. The words, the checks, a short section on six shows in `spec/1-rules.md`, and the report.

## 5. How it should feel
- **Quick.** Under five minutes a visit. For somebody going for the belt, half of the visits take 14 taps or fewer, not counting the show played back, and none takes more than 25. Count them and put them in the report.
- Everything big enough for a thumb, at 390×844 and 375×667, with the longest name that you can type (18 letters) and El Presidente on the same page. Nothing scrolls sideways.
- The place, the faces, the music and the count are what they are in the solo game. No new pictures: use what’s in `art/`.
- Never a paragraph with a long list of answers under it. Four at most.
- An envelope says who, what and how much in the first line. Somebody should be able to answer it with one thumb, on a bus.
- “How it works” is one page, for a friend who’s never seen the game. The belt, two visits, three things, envelopes, the plan, the last page. Under 150 words.

**The words.** `AGENTS.md` has the voice. The owner has complained several times about seeing the same line twice, so: across one set of six shows, no line of story comes round again on the same phone, compared **with names, dates, towns and amounts taken out**. Buttons and labels don’t count. The match pages are where it’ll happen first, because there are six and they’re all planned the same way, so write enough for twelve.

The narrator never lies, and here that’s harder than it was. If something’s a secret, don’t hint that there’s a secret. “Kev says yes” is true. “Kev agrees” isn’t, if Kev didn’t mean it.

## 6. The checks
Run every one, and fix what fails, before you say that it’s finished. Add a `tools/mates.js` that does 4 to 8, and print the numbers. Balance is 2,000 tours for each line, with three people unless it says so, and the seats and sorts shuffled.

1. `node tools/check.js BASE` passes. The solo replay’s identical, and every old save opens and carries on.
2. The four lines of `spec/19-words.md`, each with a test.
3. **The buttons.** With a solo year under way, saved by BASE: single player opens it at the same page, with nothing in the save changed. Start six shows, go back, and the year’s still there. The same the other way round. Do it in a real browser.
4. **Nobody can peek.** Change what one seat’s hiding (its replies, plan, bid, vote, money, lies) and every other seat’s `view` is exactly the same, up to the moment that it’s meant to come out. The odds on the button don’t move. 500 tours, every turn.
5. **One result.** Three copies fed the same closed turns, with the sheets in different orders, end up the same after every turn. Every sheet’s under 4 KB. A sheet with something impossible on it is refused and changes nothing.
6. **Balance**, all going for the belt:
   - Each seat wins 33%, give or take 3 points. Two people: 50, give or take 3. Four: 25, give or take 3.
   - 90% of people are in two title matches or more. Nobody waits longer than the rule lets them, ever, except for the reasons it gives.
   - The computer wrestlers have the belt for no more than 35% of the nights.
   - No person has a night with it in fewer than 3% of tours.
   - Two different people hold it in at least 70%.
   - The leader after show 3 goes on to win no more than 65%.
7. **How you play matters**, against two going for it: casual wins between 15% and 27%, nothing at all wins under 8%. Honest against two liars, and one liar against two honest, each win between 25% and 42%: lying’s worth trying and it isn’t the answer. Always kicking out wins under 38%. No single way of filling in the match plan wins more than 40%.
8. **Kingmaker.** Somebody who’s only there to help one of the other two wins it for them no more than 10 points more often than somebody who does nothing at all. (Changed twice on 29 December: see `spec/23-six-finish.md`.)
9. **Missed visits.** Miss any turn, two in a row, and a whole tour: it always finishes, and nobody’s stuck waiting.
10. **Repeats**, as above, over 300 tours, for each seat. None.
11. **The report for the group chat** and everything on the public pages: made from what everybody saw. Check every one in 500 tours against the hidden facts.
12. **The last page** is right. Rebuild the lies from the sheets and compare, over 500 tours.
13. **Names:** `<img src=x onerror=alert(1)>`, `{X}`, `&amp;`, emoji and 18 capital Ws go on every page as what they are.
14. **Look at it.** Two whole tours in a browser, at both sizes, reloading on every page. Look at a picture of every kind of page yourself. No console errors.
15. Nothing calls out to the internet. No keys, no personal details, no real people’s names. No new pictures or sounds.

If a number can’t be hit, say so in the report with what you tried. Don’t change what the owner’s settled, and don’t loosen a test.

**The report** goes at the top of `HANDOVER.md`, under forty lines: what’s finished, BASE, the numbers for 6 to 8, taps for each visit, what you changed from the starting numbers, and the page’s files to update.

## 7. Not in this job
- Nothing online: no server, no account, no link for friends. `online/` stays on its own branch.
- No alerts, no public games, no strangers, and no talking between friends inside the game. They’ve got a group chat.
- No twelve-show version, and no second year.
