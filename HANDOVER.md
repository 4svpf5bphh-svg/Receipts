# Handover

**State, 26 December 2026.** All four tours and the end of the year are playable. The work is on `codex/autumn`, from `codex/summer`, with the brief from `claude/project-thread-zoc9u0`. Start with `spec/1-rules.md`.

## Where things are
- `rules/`: the game. No words, no screen. Everything goes through `act(S, a)` in `rules/flow.js`. All the numbers are in `rules/table.js`.
- `seats/`: how the computer wrestlers decide, and what each one is like.
- `story/`: every word. The company names are in `story/company.js` and nowhere else.
- `screens/`: what you see and hear. `music.js` plays the theme and the loop in `art/music`, and `sound.js` makes everything else. `play.js` picks the screen from the stage of the night.
- `solo/game.js`: saving, on the phone only, under `receipts-belt-1`.
- `rules/tours.js`: the gap between tours, towns that remember, and turning. `rules/spring.js` and `story/spring.js`: the road in spring.
- `rules/later.js` and `rules/back.js`: what comes back some shows later, with its words in `story/back.js`. To add one, add it to `LATER` and to `BACK_WORDS`. `rules/callers.js`: who turns up in the middle of a match.
- `rules/shop.js`: what's on sale, and the prices. `rules/lots.js`: Mrs Lamb's tin (sealed bids) and what everything does, with its words in `story/shop.js` and its page in `screens/tin.js`. The others' bids are only worked out when she opens the tin, so there's nothing in the save to look at. For friends, a bid is one more sealed choice.
- `story/eve.js`: the last page of every night (the `eve` stage), the race, and what went on behind your back. The next show is booked before that page is shown, so that what it says is true.
- `rules/scrap.js` and `story/scrap.js` handle the barn and the three at Kettle Point. The numbers are in `BARN` and `THREE`.
- `rules/year.js` settles the year and the contract and turns the last pages. The words are in `story/year.js` and `story/home.js`. The screens are in `screens/year.js`.
- `solo/years.js` keeps the last thirty finished years by starting seed under `receipts-belt-years`. `screens/years.js` reads them. The rules never see them.
- What’s left to try is in `spec/2-next.md` and `spec/3-autumn.md`.

## Running it
- `node tools/serve.js`, then http://localhost:8000
- `node tools/text.js`: the same game in a terminal, for anybody without a browser. The top of the file says how
- `npm test`: plays through show 24 and checks the words as well as the rules
- `npm run tours`: plays hundreds of tours and prints what happened. `node tools/tours.js 200 12` reports on spring. `npm run tours -- 200 18` reports on summer
- `node tools/ui.js 1,4`: plays in a real browser at phone size, and complains about anything that doesn’t fit. Use `node tools/ui.js 3,6 "" 375 667` for the smaller screen

- `node tools/years.js 200` plays the full year for each of three players. `node tools/barn.js 200` tries both ways at Dry Fork.
- `node tools/saves.js path-to-summer` makes years with a separate copy of the summer branch, loads them through the phone’s reader and carries them to New Year. The copy needs `package.json`, `rules`, `seats`, `story`, `tools` and `solo`.

## What the measurements say
Each row follows the same sort of player from January. The numbers are the share who wrestled for the belt, the share who held it for at least one night, and the mean number of nights they held it that tour. Somebody can start the tour as champion.

| Tour | Years per style | Goes for it | Muddles through | Does nothing |
|---|---:|---|---|---|
| Winter | 300 | 89%, 72%, 1.3 | 57%, 50%, 0.7 | 14%, 5%, 0.1 |
| Spring | 200 | 98%, 93%, 3.8 | 80%, 66%, 1.8 | 18%, 12%, 0.1 |
| Summer | 200 | 100%, 88%, 2.1 | 79%, 57%, 1.1 | 31%, 17%, 0.2 |

Percentages are rounded. The three players in `tools/bots.js` are `climber`, `casual` and `idle`. Apollo had held the belt by show 16 in 70%, 75% and 76% of their summers. Nobody needed a handback in 1,400 summers across the seven styles. There’s a separate test for one.

The first pass left the casual player with 0.8 nights. July now gives the regulars six extra points in the line. Apollo has a place at once and his full advantage from show 15. Keep an eye on both figures when the card changes.

### Earlier checks on the first two tours
The shop, over 600 years each way: nothing in it is worth buying every time. Buying the dog, the card or the blanket whenever it's there changes the year by less than 0.3 of a night. Bidding a fair amount wins about one time in three, at about $24. Winning nearly everything at the lowest price, which can't happen in a real game, is worth 0.7 of a night. If you add something, check it the same way: `play()` in `tools/bots.js` takes `buys`, `not`, `keen` and `skint`.

The six reasons (`rules/debts.js`, `story/debts.js`), over 200 half-years each. Nights as champion for somebody going for the belt run from 4.8 to 5.4, and for somebody muddling through from 1.9 to 2.4, so none of them is the one to pick. Your dad's began at +2 Over a match, and was miles ahead. Most people find the money from somewhere: about one in five who choose pills and play casually get the warning. Somebody who always says “I haven't got it”, with pills, gets the hammer in 22% of half-years. A year that was started before any of this has no `terms` on the player, and keeps the old bills and the old beating.

Telling them things about each other (`rules/stir.js`, `story/stir.js`; the numbers are `STIR` in `rules/table.js`), over 300 to 500 half-years each: it makes next to no difference to your own nights as champion, and lying every night without looking costs you more than half a night. What it's for is your aim. Somebody trying to get another wrestler the belt manages it in 25% of winters, against 6% without it. Somebody trying to keep the belt off one of them: 85%, against 68%. They always meet at the next show, because the first version didn't make them, and then you never saw what you'd done.

## July
- The break lasts fifteen weeks. `rules/tours.js` handles it. Home exercises halve the extra risk on the first lasting injury. The six bills are in `rules/debts.js` and the six endings in `HOME3`. A loss still takes precedence.
- `rules/summer.js` and `story/summer.js` have thirteen road stories. Five depend on the year so far. Keep the tag result, the turn, the card given to Colt and the count of nights before July.
- `rules/apollo.js` handles both corners. Two promises at most. A helper who comes earns a favour or clears one. A refusal to settle earns a receipt. A missing helper earns nothing. The others can ask each other or ask you.
- A bout marked `contract` can’t be bought. Apollo takes the booking at Halloway. `leave()` clears his business and takes him out of `S.people`. His score and aim stay in `S.departed`. Use `scores(S)` for the race and `seats(S)` for tonight’s card. The paper still has his name.
- If he hands back the belt, `S.returned` records the date. The next card gives the vacant belt to the first two in line to settle, ahead of a quarrel. That’s the Lakes on 23 November.
- `rules/state.js` counts matches started hurt in `worked`. Once is a warning. Twice puts the part in `lasting`. Healing clears the warning. One lasting injury can heal at home before November. `STRAIN` in `seats/temper.js` says what the others’ usual finishes cost them.

### Checks made in July
The key is still `receipts-belt-1` and `VERSION` is still 1. An old injury starts with no matches counted. `rules/mend.js` restores a run of corners from the old lead and quiet touches. It puts a tag back in the log if the partner had already taken over.

Loaded 774 snapshots made with the starting branch, including Kettle Point and the last page of spring. Tried the next choice and checked that a second repair changed nothing. These were test years. The owner’s phone wasn’t used.

Chromium finished seeds 1 and 4 at 390 × 844 and 3 and 6 at 375 × 667. A separate small screen run counted all three pins against Apollo. The terminal now lets the referee finish counting. Read more than twenty matches and the whole July tour there.

## Adding to the matches
What the others do in the middle of a match is in `rules/moments.js` (numbers) and `story/moments.js` (words), in the same order. A test checks that they match. More of those is the cheapest way to make matches less alike.

What gets said is in `story/ring.js`. `told()` counts how often each kind of thing has happened this year, and the lists are read in order, so nothing comes back until the whole list has been used. Add to any list. Over two tours, about 1 line in 100 has been read before (it was 1 in 5 when they were picked at random).

The second half starts with something in front of you, and one move that's only there because of it: `rules/openings.js` (numbers) and `story/openings.js` (words). Moves that everybody knows are only offered once a match. A test checks all of this.

## New pictures
Put the file in `art/places`, `art/faces` or `art/items`. A place, or somebody’s second and third face, also needs adding to the list in `screens/art.js`. Clips go in `art/clips`, and are listed in `screens/film.js`. Sixteen of the places have a spring version, saved as `<name>-spring.jpg` and listed in `SPRING` in `screens/art.js`. The night drive has its own rain in spring, and every third time one flash of lightning.

### Places for a summer picture
July uses the spring versions and the calm night rain. No new pictures. Start with the market floor at Port Calder, the open barn and the boats under the ballroom. The fair and the holiday camp still borrow other places.

- Halls — `hall-harbour`, `hall-barn`, `hall-ballroom`, `hall-armoury`, `hall-gym`, `hall-big`.
- The road — `driveday`, `drive`, `carnight`, `breakdown`, `roadblock`, `truck`.
- In town — `town`, `diner`, `alley`, `stagedoor`.

## Sound on an iPhone
Two rules. Nothing plays until the page has been touched, which is why the title says “Tap to start”. And sound made in the browser is muted by the phone’s silent switch, but an ordinary audio element isn’t, so the music uses one and `sound.js` asks for the same treatment. The phone ignores volume set by a page: set it in the file (the theme is about -17 LUFS, the loop about -25). Strip the tags from any new music.

### Places for an autumn picture
November borrows the spring places. December borrows winter. No new pictures. Start with the feed gate and loft at Dry Fork, the frosted windscreen on the road, the armoury with three in the ring, and the Halloway clock and the closed piano.

## Friends, later
The same acts on the same number always give the same year, and there’s a test for that, so a friend’s phone could check it. `rules/tours.js` and `rules/approach.js` take any seat. The rest of `rules/` still says `'you'` about 280 times. A test counts them, file by file, and fails if there are ever more: new rules take a seat’s id. When a file’s count comes down, lower its number in the test. Two people in a match will both have to seal their choices beforehand.

## The last nights, and the battle royal
The royal is `rules/royal.js`, `story/royal.js` and `screens/royal.js`; the numbers are `ROYAL` in `rules/table.js`. Any show with `royal: true` has one. Over 150 springs each, somebody going for the belt who takes every chance wins about half of them (they’re often who the booker wants), somebody muddling through about one in five, and somebody who goes when they’re told hardly ever. Hiding all the way and then holding on was the best way to win until it was made harder at the end.

`rules/special.js` has what's different about the cage and the collars; the numbers are `CAGE` and `COLLAR` in `rules/table.js`, and the endings are in `rules/endings.js`. Over 300 winters, somebody who climbs whenever it looks better than a real fight does about as well as somebody who never climbs, so it's a choice and not the answer. Pulling the chain wins 6% to 11% more spring main events, and the crowd likes it less.

## The count
`screens/count.js` plays the end of a match a bit at a time. It goes by the words: any `One.`, `Two.` or `Three.` in a line gets shouted and waited for, and what follows `Two.` without a `Three.` is a kick-out. So a line with a three in it needs all of them, and there's a test. If two outcomes could follow the same choice, start them with the same words, or it's given away. The wait after two is random, and never goes by what's coming. What happens is `fightIt` in `rules/last.js`, with the numbers in `COUNT`.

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
- At Dry Fork, `spent` belongs to both wrestlers. Work outside can change the noise, Body and the odds. The finish only starts once both are back inside.
- At Kettle Point the third name is `b.third`. The booking still has a winner and a loser. The result says who was actually pinned. A cover and the count are separate entries. Norris gets to two before anybody knows if a hand is coming. An unpinned champion gets a claim in the log and a return match counts in the line.
- A qualifier sets `S.finalist`. That comes before quarrels and the usual order of challengers. The thirty days between the last two dates give everybody 24 Body, enough to get a worn out finalist past the doctor. No extra nights.
- At Halloway the belt can go on a count out or disqualification. The holder at midnight wins a tie for most nights. Failing that, the last holder among those tied wins. `scores(S)` includes Apollo. The contract goes to somebody still here. Three ticks qualify. A fourth beats three. You get a tie. The numbers in `SCOUT` are 82 Over and five stars in front of the scout.
- The four grades take the full year’s winner and the aim chosen for autumn. The last pages only give dates and names the save can prove. Older lies have no subject in the log. Later ones do. The answers to the contract don’t change anybody’s nights.

## A whole year
These are the same 200 starts for each sort of player, after checking that the spring road stories still come in their old order. The bills rotate through the six reasons. Nights are means.

| Player | Nights | Won the year | Offered the contract |
|---|---:|---:|---:|
| Goes for it | 8.445 | 147 of 200 (73.5%) | 75 (37.5%) |
| Muddles through | 4.390 | 68 of 200 (34%) | 30 (15%) |
| Does nothing | 0.415 | 1 of 200 (0.5%) | 1 (0.5%) |

The middle figure is four points above the range. The others already get 30 points in the line in autumn. The booker starts at 18% for a change and adds four points a night. Pushing the challengers further back makes it harder for anybody to catch an early leader. We left the same rules for all three players. The one offer in the last row stands. Somebody who meets the tests gets the same chance as everybody else.

At Dry Fork, over 200 of the same starts going for the belt, going straight in won 110, left 76.45 Body on average and drew 2.58 stars. Using all three things won 112, left 54.24 Body and drew 3.67 stars. Of the 63 who started in the yard below 85 Body, 38 won either way. Ten finished below 22 Body if they stayed outside and none if they went straight in. Among the other 137, staying out won 74 instead of 72. The real difference is the noise and what it costs you.

## Checks on autumn
The live key is `receipts-belt-1` and `VERSION` is 1. With the rules from `codex/summer` at `92c1308`, 552 saved pages played through to the last page of the year. Those included a promised fall in each tour, the doctor, a missed show, the funeral, the royal and the last page of July. Fourteen more finished from a forced handback in July. Each save was made for the test. No phone was read.

All 115 tests passed. Chromium finished seeds 1 and 3 at 390 × 844 and seed 2 at 375 × 667. A separate pass at 390 × 844 checked the words, controls and sizes of 458 page states, including 294 posters. The posters fitted with no more than seven lines in view. Both answers to the offer fitted. Read twenty barn fights and twenty triple threats all the way through. The checks used the browser’s page text and dimensions. No new pictures and no physical phone.

## Court, with and without crews

Crews came out. Each trial used the same 200 years per style. Friends paired off in order of mutual liking. A third had to be friends with both. The court page named them and showed the dues before the plea. A crew backed its own, then went by the member with most Word. The judge sat apart. The first trial needed +1 both ways and cost each member $2 a hearing. The second needed +2 and cost $1.

Each entry gives the share of your cases lost and your mean nights as champion. These are real charges, including admissions and dismissals. The room’s jokes have no fine and no poll. The usual players admit their own charges unless they use the solicitor’s card.

| Player | Alone | First trial | Second trial |
|---|---|---|---|
| Goes for it | 89.9%, 8.445 | 89.0%, 8.145 | 89.4%, 8.535 |
| Muddles through | 89.5%, 4.390 | 89.9%, 4.090 | 90.5%, 4.435 |
| Does nothing | 80.3%, 0.415 | 82.2%, 0.270 | 81.0%, 0.505 |

Both trials passed the ten point and half night limits. Both failed the limit on how often one person can be found guilty. In the idle years the player lost 60 of 73 cases against 36.8% of all cases in the first trial, then 51 of 63 against 36.7%. Both are more than twice the average. It already happened without crews, 53 of 66 against 39.0%. Pooling all three styles would hide it. Run `node tools/years.js 200` for the figures without crews. Each pair under `cases` gives convictions and hearings.
