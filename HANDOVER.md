# Handover

## codex/road
- **Finished** — Sections 0–9, fixes 1–7, 186 passing tests, all three phone runs, 257 layouts and the ten partnerships. Both booker samples match the fix 6 figures below.
- **Half done** — Final checks. Read held seeds 1–3, left 4, 14–16 and sold 1–3. Removed a repeated name in the parting on 16 and read it again.
- **Not started** — Final documentation, retiring the fixes list and opening the PR.
- **Next** — Finish the 400-year runs, five endings and save checks. Record misses on each seed range before opening road into chase.

Patched baseline is `6329497`. Original plan at `0205757`. Earlier notes below describe codex/chase.

## Road checks

After fix 2, seeds 1–400. Wins for never, loyal, sell and neglect were 213, 245, 231 and 237. Betrayals 96 loyal and 212 neglected. No betrayal without an earlier visit. Climber, casual and idle won 229, 85 and 9. Title appearances on shows 19–23 were 1,021, 668 and 239 out of 2,000. None settled before 19, then 114, 65 and 42 before 24. The four booker trials won 196, 229, 213 and 242.

After fix 6, same starts. Never, loyal, sell and neglect won 222, 245, 219 and 227. Betrayals 99 and 217. Climber, casual and idle won 236, 92 and 12. Title appearances 945, 643 and 241. None decided before 19, then 100, 60 and 38 before 24. Booker wins 200, 236, 211 and 252. Gaps 9 and 13 points, outside 6 and 10. On starts 4001–4400 the same trials won 197, 220, 215 and 236, gaps 5.75 and 9.75. A bonus for taking the booked pin shifted the race and still missed at least one target. Left it out. Passed 182 tests, phone seed 1, 737 saves, 14 handbacks and 14 records.

### Section 8

The second missed request gives the warning. Existing warnings count. Early figures over 400 starts each before the towns. Wins for pills 196 after tuning, ex 230, family 231, drink 234, parents 223 and business 246. Recheck together on the final branch. 12.5 points across these trials against the aim of 12.


### Part two

Seeds 1–400. Climber 49.9% title appearances in shows 19–23, 0.25% settled before 19, 27.5% before 24, 56% won, 5.9225 nights, 138 offers. Casual 29.25%, 0%, 14.25%, 22.75%, 3.29, 75. Idle 12.75%, 0%, 10%, 3.5%, 1.2225, 23.

Run node tools/partners.js 400. Never 228 wins, loyal 242, sell at first chance 230, neglect 236. Loyal 75 betrayals, neglect 167. Booker asked the partner 193 times in the loyal runs. Birdie and Ox never betray. Read ten with node tools/journeys.js, held 2–4, left 1, 8, 10, 26 and sold 1–3. Read endings for idle 1, 5, 16, 73 and climber 14. Of 33 decided winners 24 went on last, the exceptions passed. These are development runs before final text and evidence refinements.

161/162 passed in one run. All three falls tests passed after setting up the Apollo promise directly and answering a receipt during a round. All 18 focused car, cross and year tests passed including a new old-autumn test. Three phone runs passed, 156 layouts checked, 737 saves, 14 handbacks and 14 old records. No art added. A glove box with a ticket stub would help.


### Part one

Seeds 1–400. Climber 49.6% in title matches on 19–23, 0.25% settled before 19, 27.75% settled before midnight, 56.25% won, mean 5.8625 nights, 124 offers. Casual 33%, 0%, 15%, 25.25%, 3.56, 67. Idle 12.25%, 0%, 12.5%, 3.25%, 1.18, 18. Idle is still above the 3% aim.

All three phone runs passed. The page check covered 82 states. The patched branch supplied 737 saves, 14 handbacks and 14 old records. The winter check now uses 400 starts with the same cut-offs. The longer run-in line was shortened. Both failed cases passed on rerun.

Use node tools/pages.js for the 390 × 844 DOM checks and node tools/endings.js 100 to print five endings. Read idle seeds 3, 9, 12, 25 and climber 14. Of 37 decided and present winners, 28 went on last. The test checks exceptions. The last two pages are memories and accounts before end. Aim snapshots live in goals. Old saves can omit them. For saves, extract package.json, rules, seats, story, tools and solo from 6329497 to a separate folder and run node tools/saves.js on it.

Combined chair and fighting trial won 243 of 400 after tuning. All four trials are within the requested gaps. These were development figures before later booking changes. No new art. A picture of the old record on the office wall would help.

## Crossing the booker

Use node tools/office.js 400. With the original bonus the median against the enforcer was 67.6%. With the special contest rule it was 40.6% and 245 of 288 were in range. Other fights use the old odds. During tuning, 209 of 400 won without crossing him, 228 fighting, 223 with the chair alone. Fighting cost $1,155 across 62 envelopes, four emptied. Recheck after later sections.

## Receipts

The receipt stage stores where to resume. Keep paidBack for old bell logs. Use tools/receipts.js 400 for the decision counts. The climber saw 1,628 decisions in the ring, 1,205 after the match and 192 Chip decisions. The climber pays when asked, so no promised run-ins in that sample.

Same seeds and headings as below.

| Style | Title | Before 19 | Before 24 | Won | Mean nights | Offers |
|---|---|---|---|---|---|---|
| Climber | 52.15% | 0% | 28.25% | 57.75% | 6.0275 | 125 |
| Casual | 37.2% | 0% | 16.25% | 28.5% | 3.7975 | 70 |
| Idle | 12.45% | 0% | 12.5% | 5.25% | 1.255 | 20 |

## Patched starting figures

Seeds 1–400 per style with `node tools/years.js 400`. Title appearances use shows 19–23. The two leads are measured after shows 18 and 23.

| Style | Title | Before 19 | Before 24 | Won | Mean nights | Offers |
|---|---|---|---|---|---|---|
| Climber | 50.95% | 0% | 29% | 60.25% | 6.06 | 140 |
| Casual | 37.15% | 0% | 13.25% | 27.25% | 3.66 | 63 |
| Idle | 11.9% | 0% | 10.75% | 3.25% | 1.2175 | 21 |

## Where things are
- `rules/`: the game. No words, no screen. Everything goes through `act(S, a)` in `rules/flow.js`. All the numbers are in `rules/table.js`.
- `seats/`: how the computer wrestlers decide, and what each one is like.
- `story/`: every word. The company names are in `story/company.js` and nowhere else.
- `screens/`: what you see and hear. `music.js` plays the theme and the loop in `art/music`, and `sound.js` makes everything else. `play.js` picks the screen from the stage of the night.
- `solo/game.js`: saving, on the phone only, under `receipts-belt-1`.
- `rules/tours.js`: the gap between tours, towns that remember, and turning. `rules/spring.js` and `story/spring.js`: the road in spring.
- `rules/later.js` and `rules/back.js`: what comes back some shows later, with its words in `story/back.js`. To add one, add it to `LATER` and to `BACK_WORDS`. `rules/callers.js`: who turns up in the middle of a match.
- `rules/shop.js` sets the stock. `rules/dirt.js` keeps the evidence, who cares about it and what they can do with it. `rules/lots.js` opens the tin after the last match. The others decide what to bid then. `story/shop.js` and `screens/tin.js` give both shops one door.
- `rules/booker.js` makes the card. `rules/chase.js` takes the standings before he does it. The board keeps the reasons from that moment. `story/chase.js` names the people who went to see him and the ones who came to collect.
- `story/eve.js`: the last page of every night (the `eve` stage), the race, and what went on behind your back. The next show is booked before that page is shown, so that what it says is true.
- Dry Fork is `rules/quit.js` and `story/quit.js`. Port Calder is `rules/guest.js`, `story/guest.js` and `screens/guest.js`. Both use `screens/count.js`. `rules/scrap.js` still has the triple threat and the barn for old saves.
- `rules/year.js` settles the year and the contract and turns the last pages. The words are in `story/year.js` and `story/home.js`. The screens are in `screens/year.js`.
- `solo/years.js` keeps the last thirty finished years by starting seed under `receipts-belt-years`. `screens/years.js` reads them. The rules never see them.
- Later work is in `spec/2-next.md`.

## Running it
- `node tools/serve.js` serves the files at http://localhost:8000 for a local check. `node tools/text.js` plays the same game in a terminal.
- `npm test` checks the rules and words. `node tools/ui.js 1`, `node tools/ui.js 3` and `node tools/ui.js 2 "" 375 667` play through in a phone-sized browser. The first two use 390 × 844.
- `node tools/saves.js path-to-autumn` needs a separate copy of `package.json`, `rules`, `seats`, `story`, `tools` and `solo` from the old branch. Use its own players to make the saves.
- `node tools/bouts.js` prints twenty I Quit matches, twenty guest matches and ten nights in the shirt. It checks for a missing line, a repeated beat or a repeated match.
- `node tools/years.js 200` gives the four rows below, the offers and court figures. `node tools/shop.js 200` tries the same starts without each lot in turn. `node tools/tours.js 200 12` stops after spring.

## The chase
One night is still one night. A run of one, two or three costs four, eight or twelve Office before the next card. A clear leader from spring gets fewer favours. Whoever can still catch them can complain to the booker and use a receipt. By November everybody’s collecting. Keep `b.paid` on the bout. A second receipt has to wait.

The first call out counts most, particularly in January. Asking the booker about the belt counts on the next card. In autumn he looks for the nearest challengers with nights on the board. He can bring them back after a recent shot. Letting the nearest two jump the whole line regardless of what they’d done made it too easy to win without trying.

Seeds 1 to 200 for each player, first on `fcc19aa`, then with both new matches. The first row counts appearances in 1,000 title dates per style, including the third wrestler. The other rows count years. Check the lead after shows 18 and 23. A tie is still a chance.

| Measure | Goes for it | Muddles through | Does nothing |
|---|---|---|---|
| In the title match, shows 19 to 23 | 20.1% → 52.4% | 16% → 41.1% | 2.7% → 12.2% |
| Settled before show 19 | 23.5% → 0% | 2% → 0% | 1% → 0% |
| Settled before New Year’s Eve | 78% → 28% | 50.5% → 15.5% | 48.5% → 10% |
| Won the year | 73.5% → 62% | 34% → 29% | 0.5% → 2.5% |

Mean nights came to 6.165, 3.845 and 1.270. The scout made 65, 33 and 10 offers. The middle and last win rates are close to their limits. Measure all three again after a change to the card.

## Mrs Lamb
She needs a name and a reason. Motel nights, the bar, the scout, complaints and injuries supply them. If the paper she wants isn’t there, she tries another, then the coach. The champion can only bid to bury their own. Keep the old nameless photograph until it’s used.

Across 200 years going for the belt, 3,000 of 4,600 envelopes named somebody. Of 1,055 bids, 482 won. The mean spend was $98.44 a year. The mean cash left after the last match in July was $66.04. With no bids it was $106.73.

Mean nights came to 6.165 with ordinary bids, 5.905 without bidding and 6.140 with bids at twice the usual rate, subject to cash. Leaving out one lot at a time gave 6.075 without the report, 6.310 without the letter, 6.265 without the page, 6.075 without the watch, 6.260 without the photograph, 6.350 without the bill, 6.065 without the coach and 6.070 without the lesson. No single lot gained even a tenth of a night by itself.

## July
- The break lasts fifteen weeks. `rules/tours.js` handles it. Home exercises halve the extra risk on the first lasting injury. The six bills are in `rules/debts.js` and the six endings in `HOME3`. A loss still takes precedence.
- `rules/summer.js` and `story/summer.js` have thirteen road stories. Five depend on the year so far. Keep the tag result, the turn, the card given to Colt and the count of nights before July.
- `rules/apollo.js` handles both corners. Two promises at most. A helper who comes earns a favour or clears one. A refusal to settle earns a receipt. A missing helper earns nothing. The others can ask each other or ask you.
- A bout marked `contract` can’t be bought. Apollo takes the booking at Halloway. `leave()` clears his business and takes him out of `S.people`. His score and aim stay in `S.departed`. Use `scores(S)` for the race and `seats(S)` for tonight’s card. The paper still has his name.
- If he hands back the belt, `S.returned` records the date. The next card gives the vacant belt to the first two in line to settle, ahead of a quarrel. That’s the Lakes on 23 November.
- `rules/state.js` counts matches started hurt in `worked`. Once is a warning. Twice puts the part in `lasting`. Healing clears the warning. One lasting injury can heal at home before November. `STRAIN` in `seats/temper.js` says what the others’ usual finishes cost them.

## Adding to the matches
What the others do in the middle of a match is in `rules/moments.js` (numbers) and `story/moments.js` (words), in the same order. A test checks that they match. More of those is the cheapest way to make matches less alike.

What gets said is in `story/ring.js`. `told()` counts how often each kind of thing has happened this year, and the lists are read in order, so nothing comes back until the whole list has been used. Add to any list. Over two tours, about 1 line in 100 has been read before (it was 1 in 5 when they were picked at random).

The second half starts with something in front of you, and one move that's only there because of it: `rules/openings.js` (numbers) and `story/openings.js` (words). Moves that everybody knows are only offered once a match. A test checks all of this.

## New pictures
Put the file in `art/places`, `art/faces` or `art/items`. A place, or somebody’s second and third face, also needs adding to the list in `screens/art.js`. Clips go in `art/clips`, and are listed in `screens/film.js`. Sixteen of the places have a spring version, saved as `<name>-spring.jpg` and listed in `SPRING` in `screens/art.js`. The night drive has its own rain in spring, and every third time one flash of lightning.

### Places for a summer picture
July uses the spring versions and the calm night rain. No new pictures. Start with the market floor at Port Calder, the ring at Dry Fork and the boats under the ballroom. The fair and the holiday camp still borrow other places.

- Halls — `hall-harbour`, `hall-barn`, `hall-ballroom`, `hall-armoury`, `hall-gym`, `hall-big`.
- The road — `driveday`, `drive`, `carnight`, `breakdown`, `roadblock`, `truck`.
- In town — `town`, `diner`, `alley`, `stagedoor`.

## Sound on an iPhone
Two rules. Nothing plays until the page has been touched, which is why the title says “Tap to start”. And sound made in the browser is muted by the phone’s silent switch, but an ordinary audio element isn’t, so the music uses one and `sound.js` asks for the same treatment. The phone ignores volume set by a page: set it in the file (the theme is about -17 LUFS, the loop about -25). Strip the tags from any new music.

### Places for an autumn picture
November borrows the spring places. December borrows winter. No new pictures. Start with the microphone at Dry Fork, the frosted windscreen on the road, the armoury with three in the ring, and the Halloway clock and the closed piano.

## Friends, later
The same acts on the same number always give the same year, and there’s a test for that, so a friend’s phone could check it. `rules/tours.js` and `rules/approach.js` take any seat. The rest of `rules/` still says `'you'` in several places. A test counts them, file by file, and fails if there are ever more: new rules take a seat’s id. When a file’s count comes down, lower its number in the test. Two people in a match will both have to seal their choices beforehand.

## The last nights, and the battle royal
The royal is `rules/royal.js`, `story/royal.js` and `screens/royal.js`; the numbers are `ROYAL` in `rules/table.js`. Any show with `royal: true` has one. Over 150 springs each, somebody going for the belt who takes every chance wins about half of them (they’re often who the booker wants), somebody muddling through about one in five, and somebody who goes when they’re told hardly ever. Hiding all the way and then holding on was the best way to win until it was made harder at the end.

`rules/special.js` has what's different about the cage and the collars; the numbers are `CAGE` and `COLLAR` in `rules/table.js`, and the endings are in `rules/endings.js`. Over 300 winters, somebody who climbs whenever it looks better than a real fight does about as well as somebody who never climbs, so it's a choice and not the answer. Pulling the chain wins 6% to 11% more spring main events, and the crowd likes it less.

## The count
`screens/count.js` reads one beat at a time. Put One, Two and Three in order, each with a full stop. Dot’s question gets the same pause as Two. A tap hurries either. Give both answers the same lead. Keep the names, the cover and everything else on the page the same until the answer arrives. Only the screen decides how long to wait.

## Nights when your match isn't like the others
`mine` on a show in `SHOWS` says what your own match is that night: `jacks` (`rules/jacks.js`), `tag` (`rules/tag.js`) `rope` (`rules/rope.js`) or `anywhere` (`rules/falls.js`). Put it on any show. The words are all in `story/kinds.js`, and the extra bits of screen in `screens/kinds.js`. `rules/match.js` hands over to them where a match would be different, and `rules/last.js` is what happens at the end of any match.

In a tag match, the two others come from the nearest match on the card. That match is still on it, but it's marked `done` when yours is over, and its result has `tagged`, so that nobody's told about it twice.

The belt's never on the line in a tag match, so on tag night (`tagNight` in `rules/booker.js`) the main event has `title: false`, and nobody's shot, promise or battle royal win gets used up. Whoever pins the champion gets `marks.pinned`, which is worth `T.pinned` in the line. `rules/mend.js` puts right a year that was saved under an older rule. `billing()` in `story/kinds.js` is what the poster calls a match.

Over 150 half-years each, somebody going for the belt has about 5.4 nights however they go about any of the three, and it was 5.3 before there were any. Picking the partner who doesn't like you means that they take the win off you on about one night in eight.

Either partner can save a pin at two. A tag back comes before the next move. In a bull rope match nobody’s thrown out and a broken run clears both counts. In a singles title match Dot can stop the champion. The challenger takes the belt and the old champion gets a return match.

At Port Calder in July, Teddy follows you to one of three places and counts there. At Halloway, `falls: true` is for the main event alone. Norris counts pins only, with a minute between falls. `rules/falls.js` records each pin. The first two choices go through the same count as the finish. Only the deciding fall settles the match.

## November and December

- Seventeen weeks off. A visit home clears the first lasting injury. School teaches the Hammerlock. Nobody joins. The thirteen stories in `rules/autumn.js` include seven that need something from earlier in the year. Keep their names distinct from earlier stories. Two keys the same can change the order of an earlier draw.
- The poster gives priority to warnings, tonight’s rules and bills. `screens/town.js` measures the space left after the buttons. It moves lines into “And the rest” until at most seven are left and they fit.
- At Dry Fork the two holds trade Body for Over. Dot takes the microphone down. A refusal by the booked loser gives the winner a second choice. Keep the answer in the log for later.
- At Port Calder the referee wrestles earlier. If it’s you, `shirt` comes after your match. A refusal puts another wrestler in the shirt. Resolve any promises once. The guest can change the fall in `settleBout`. Keep `changedBy` on the result so the booker and the scout blame the right person.
- After Port Calder the booker announces the midnight booking. Reserve the third wrestler before pairing off the rest. A promised shot stands. The doctor can still rule somebody out.
- At Kettle Point the third name is `b.third`. The booking still has a winner and a loser. The result says who was actually pinned. A cover and the count are separate entries. Norris gets to two before anybody knows if a hand is coming. An unpinned champion gets a claim in the log and a return match counts in the line.
- A qualifier sets `S.finalist` ahead of quarrels and the usual order. The thirty days before Halloway give everybody 24 Body. No extra nights.
- At Halloway the belt can go on a count out or disqualification. The holder at midnight wins a tie for most nights. Failing that, the last holder among those tied wins. `scores(S)` includes Apollo.
- Three ticks qualify for a contract. Four beat three. The player gets a tie. The scout looks for 78 Over, five stars while he was there, keeping the booking from show 19 and passing the medical. Read the results, including old ones.
- The four grades take the full year’s winner and the aim chosen for autumn. The last pages only give dates and names the save can prove. Older lies have no subject in the log. Later ones do. The answers to the contract don’t change anybody’s nights.

## Saves and checks
`VERSION` stays at 1. Keep `receipts-belt-1` and `receipts-belt-years`. The reader runs `rules/mend.js` before play. An old barn fight already under way finishes in the yard. An unstarted one gets Dot and the microphone. Leave a conversation in progress alone. The shirt can be offered at the bell.

The 137 tests passed. No skips. Chromium finished the three runs above. A separate pass checked words, controls and sizes on 225 page states at 390 × 844, including each envelope, the use of the papers, the offer, both sides of the count and the refusal at Dry Fork. Microphone fitted on one line. Read the fifty matches. No two were the same and no match repeated a whole beat. The tests compare what comes before the waits.

The old branch supplied 752 saves across the four tours, including fourteen in the yard. All reached the end with earlier results intact. Fourteen handbacks and fourteen entries in the old book passed too. These were test years. No personal saves, physical phone or new pictures.

## Court, with and without crews

These are the earlier figures from before the chase. Crews came out. Each trial used the same 200 years per style. Friends paired off in order of mutual liking. A third had to be friends with both. The court page named them and showed the dues before the plea. A crew backed its own, then went by the member with most Word. The judge sat apart. The first trial needed +1 both ways and cost each member $2 a hearing. The second needed +2 and cost $1.

Each entry gives the share of your cases lost and your mean nights as champion. These are real charges, including admissions and dismissals. The room’s jokes have no fine and no poll. The usual players admit their own charges unless they use the solicitor’s card.

| Player | Alone | First trial | Second trial |
|---|---|---|---|
| Goes for it | 89.9%, 8.445 | 89.0%, 8.145 | 89.4%, 8.535 |
| Muddles through | 89.5%, 4.390 | 89.9%, 4.090 | 90.5%, 4.435 |
| Does nothing | 80.3%, 0.415 | 82.2%, 0.270 | 81.0%, 0.505 |

Both trials passed the ten point and half night limits. Both failed the limit on how often one person can be found guilty. In the idle years the player lost 60 of 73 cases against 36.8% of all cases in the first trial, then 51 of 63 against 36.7%. Both are more than twice the average. It already happened without crews, 53 of 66 against 39.0%. Pooling all three styles would hide it. Run `node tools/years.js 200` for today’s figures without crews. Each pair under `cases` gives convictions and hearings.
