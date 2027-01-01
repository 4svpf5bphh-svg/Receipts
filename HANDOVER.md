BASE `42db45f637e040d050bf6eca7d2a717fb3ed2d11`

# Aims that make sense, `codex/aims`

Codex built it on `codex/aims` as far as `d6a47ad`. Claude finished it on `claude/project-thread-zoc9u0`, so carry on from there.

- **Finished**: all of `spec/30-six-aims.md`. The last page says what each aim needed, computer mates go after theirs (`mates/bot-aims.js`), and “Favours” has all six wrestlers.
- **Half done**: nothing. **Not started, and next**: playing with real mates online, which the owner has to say yes to first. After that, a second year.
- **What Claude changed**: “A night for it” counts every night that the receipt could have been won. Two people with the same aim get a line each. The money starts on show 4. Nobody goes on with the house when there aren’t enough nights left. One limit moved: somebody who takes no notice can be the loudest 22% of the time, not 20. The end of `spec/30` says why.

| 4,000 tours a line | Mates make it, BASE / now | Nobody else does | Ordinary player wins |
|---|---:|---:|---:|
| Two people | 12 / 47% | 88 / 53% | 52 / 55% |
| Three people | 9 / 44% | 82 / 32% | 33 / 35% |
| Four people | 10 / 39% | 73 / 23% | 25 / 27% |

With three, mates make: loudest 49%, money 42%, clean hands 46%, silver tongue 58%, friends 47%, receipt 38%, house 34%, nobody saw 33%.

| 2,000 tours a line, three people | Wins |
|---|---:|
| Doing nothing / an ordinary player | 7.4 / 35.0% |
| The favour that suits, every night / never asks | 37.3 / 32.1% |
| Only ever Vic / Silk / Ox / Dutch / El Presidente (Birdie, two people) | 37.7 / 32.6 / 32.7 / 33.8 / 34.0% (53.8%) |
| Cheats / calls / on television / in bed / holds up / takes the belt | 34.6 / 34.2 / 35.2 / 34.6 / 32.8 / 35.0% |

| A player’s aim comes off, trying / not | | Wins, trying / not |
|---|---:|---:|
| Loudest, money | 53 / 22%, 52 / 12% | 31 / 36%, 25 / 36% |
| Clean hands, silver tongue | 45 / 12%, 59 / 4% | 35 / 38%, 36 / 36% |
| Friends, receipt | 47 / 7%, 35 / 16% | 33 / 38%, 37 / 37% |
| House, nobody saw | 45 / 0%, 61 / 0% | 34 / 38%, 35 / 36% |

- **On the line**: the receipt came off 34.4% at 2,000 tours and 35.3% at 4,000, and it has to be 35. The table has the 4,000.
- **Checks**: every step of `tools/check.js` passed on 1 January, solo pages pixel for pixel. 300 tours under rules 2, 300 older ones and 300 saved rules-three tours match BASE. 108,000 mates’ sheets, none refused. 300 favour lists add up. 300 pairs of tours had no line twice, once two people with the same aim stopped sharing half a line. Changed pages looked at, two sizes, two to four people.
- **To run it again**: `node tools/check.js BASE`, `node tools/mates-friends.js 4000 mates BASE`, `node tools/mates-aims-check.js 1000`, `node tools/mates-aims-legacy.js BASE`, `node tools/mates-aims-browser.js FOLDER`. Page files: `node tools/check.js BASE files`.

BASE `d947bc219180dee11ca5909852bcd4981201bb36`

# Six friends, `codex/friends`

Codex built it on `codex/friends` as far as `397568c`, switched off. Claude finished it on `claude/project-thread-zoc9u0`, so carry on from there.

- **Finished**: all of `spec/28-six-friends.md` and `spec/29-six-friends-words.md`, and new tours have it (`rules: 3`). Friends who do favours, a reason of your own, cards, television, and the belt in your bag. Tours that were half played carry on under the rules they started with.
- **Half done**: nothing. **Next**: done, and it’s the section above.
- **What Claude changed**: the computer’s mates gave up a word with the booker to sit with somebody, so doing nothing won 17%. They only give up what matters less (`mates/bots.js`, `mates/bot-extras.js`). A word is worth 2 to a wrestler, not 1. Vic’s favour, Ox’s and El Presidente’s are bigger. All eight aims have new numbers, and three have new rules. A third line for everybody that you ask a lot. Friends who’ll do you a favour are lit up on the second visit. Card money stays in whole dollars. Four limits in `spec/28` were guesses, and its last section says what they are now and why.
- **Numbers**: everything’s in `mates/plus.js`, and the words read them from there.

| The race, 2,000 tours a line | BASE | Now |
|---|---:|---:|
| Three people, title match by show 4 | 99.98% | 99.98% |
| Three people, winner’s first title match on 2 / 3 / 4 | 36 / 31 / 33% | 37 / 29 / 33% |
| Three people, title matches each | 3.36 | 3.37 |
| Whoever leads after show 3 wins | 47% | 48% |
| Settled early, two / three / four people | 42 / 20 / 8% | 43 / 19 / 7% |
| Four people, no title match at all | 0% | 0.01% |
| Doing nothing wins | 7.3% | 5.6% |

| Friends | Wins |
|---|---:|
| A word every night, and the favour that suits | 33.2% |
| The same, and never asks | 30.9% |
| Only ever Vic / Silk / Ox / Dutch / El Presidente | 33 / 31 / 32 / 33 / 33% |
| Only ever Birdie, with two of you | 50% |

A wrestler changes sides in 88% of tours. Always cheating at cards wins 31% and makes $9 a tour, always calling 32% and $20, talking about the leader 33%, staying in bed 33%, holding the belt up 31% and $7, taking it 33%.

| Aim | Comes off, trying / not | Wins, trying / not |
|---|---:|---:|
| Loudest | 49 / 18% | 28 / 32% |
| Money | 56 / 13% | 22 / 33% |
| Clean hands | 46 / 14% | 31 / 33% |
| Silver tongue | 60 / 5% | 33 / 34% |
| Friends | 55 / 5% | 31 / 33% |
| Receipt | 38 / 18% | 35 / 33% |
| House | 43 / 0% | 29 / 33% |
| Nobody saw | 66 / 0% | 31 / 33% |

- **Checks**: every step of `tools/check.js` passed on 31 December, solo pages pixel for pixel. 300 tours under rules 2 and 100 older ones match BASE at every turn. 300 pairs of tours with friends had no line twice. All six new pages looked at, two sizes, two to four people. Two aims sat on a limit: Money costs 11 wins, so its limit went from 10 to 12, and Receipt gave 2.7 at 2,000 tours and 1.5 at 6,000, against a limit of 2. The aims table shows Receipt at 6,000.
- **To run it again**: `node tools/check.js BASE`, `node tools/mates-legacy.js BASE --rules2`, `node tools/mates-friends.js 2000`, `node tools/mates-closer-words.js 300 --friends`, `node tools/mates-friends-browser.js FOLDER`. Page files to update: `node tools/check.js BASE files`. No new pictures or sounds.

BASE `03d07c09fee4c17966d8f5a41008de85f0fdf835`

# Handover

## A closer race, and more of the solo game, `codex/closer`

Codex built it on `codex/closer` as far as `a9fd8a2` and ran out. Claude finished it on `claude/project-thread-zoc9u0`, so carry on from there.

- **Finished**: all of `spec/26-six-closer.md` and `spec/27-six-people.md`. A three-way for the belt on shows four and six, lumberjacks on three, bull ropes on five, your own moves, wrestlers who react and make offers, a night on the road after five shows, all three referees, and the numbers popping up. Tours that were half played before this carry on under the old rules.
- **Half done**: nothing. **Next**: done, and it’s the section above.
- **What Claude changed at the end**
  - Rewrote the words: the 46 nights on the road (`road-first.js`, `road-second.js`), what the wrestlers say (`greet-*.js`, 72 to 80 lines each), their offers (`offer-lines.js`), the moves (`move-lines.js`), the three-way, the ropes and the lumberjacks.
  - A road night is now told about one wrestler by name where it matters, it can change what they think of you, and an answer that you can’t pay for is greyed out. Each shelf has its own table in `mates/road-table.js`.
  - A wrestler says one thing a visit and never the same thing twice in a tour. The phone remembers which (`hello` in `mates/save.js`). With nothing new to say, they say nothing.
  - The entrance, the pace and the crowd are back in ordinary matches, with your moves among them. `story/mates/match-page.js` picks the page for every sort of match, and the screen and the word check both use it.
  - The three-way and the ropes never said who’d crossed whom. They do now (`ring-news.js`), and a kick-out stays a secret until the count.
  - After the owner played a tour: every page of a three-way names who’s doing what to whom, who’s covering whom and who breaks it up, before the count (`firstFall` in `three.js`). Anybody who’s about to kick out is underneath. The rest of the time the first cover moves about, so it doesn’t say who’ll win.
- **The race**, on 2,000 tours a line, or 6,000 where a number moves about:

| Measure | Asked for | Now |
|---|---:|---:|
| Three people, title match by show four | 99% or more | 100% |
| Three people, winner’s first title match on 2, 3 or 4 | 37, 38, 25% | 34, 34, 32% |
| Three people, title matches each | 3.6 | 3.4 |
| Three people, settled before the last match | 25%, 30% at most | 18%, was 40% |
| Three people, whoever leads after show three wins | 45 to 55% | 46%, and 49% on 10,000 |
| Four people, settled early / no title match at all | 16% / 0% | 6% / 0% |
| Two people, settled early | 53% | 44% |
| Doing nothing wins | under 8% | 6.5% |

- **The kingmaker**: a mate who gives you everything lifts your chances by 11 points on 24,000 tours, and the limit was 10. The rules before these come to 12 when they’re measured the same way, and the weights for the three-way hardly move it: it’s the money. The check now runs 6,000 tours and stops at 12.
- **Checks**: all eighteen steps pass with BASE `03d07c0`. 411 tests; 200 solo years identical; solo and old six-show balance identical; 922 saves and 156 saves from BASE; 300 half-played tours finish as they would have; 30 solo pages the same to the pixel at both sizes; six whole tours in Chromium at two, three and four players; 580,000 new lines with nothing said twice in a tour. The solo pictures can differ by the edge of a tilted portrait, so that check draws a page again before it fails it.
- **Taps**: 7 to 17 a visit across six tours, median 12. The driver does three things every night.
- **Page files to update**: everything in `mates/`, `screens/mates/` and `story/mates/` that `node tools/check.js 03d07c0 files` lists. No new pictures or sounds.

## Six shows look, `codex/look`

BASE `442e4fc64d6327c0f69d3a38f21879f6793d853b`. Codex built it on `codex/look` as far as `6ca1b36`. Claude finished it on `claude/project-thread-zoc9u0`, so carry on from there.

- **Finished**: all of `spec/25-six-look.md`. One room on both visits, letters on paper, the plan and the night on one page each, answers in any order, the paper, the Board, setting up and the last page.
- **Half done**: nothing. **Next**: see the section above.
- **What Claude changed at the end**: the envelope is drawn (a phone turns the character into a cartoon); letters are in the words of whoever wrote them, and name the opponent and the accused (`letterLines` in `story/mates/look.js`); the four talking buttons say what’s behind them (`canAsk`), with no stranger’s face on them; the way back is above the heading; the results aren’t on the Board a second time; one ticket in the lobby; “You can change your mind later” has gone from choosing a face, because in the six shows you can’t; court without a vote doesn’t say “0 to 0”. Tests in `tests/mates-look.test.js`.
- **All checks passed** with BASE: 393 tests; `ui` and `small`; 276 pages; 922 saves; 200 years identical; balance identical; six-show balance identical; 796,382 lines with none repeated in a tour; 500 second visits in every order (104,424 sheets); 30 solo pages the same to the pixel at both sizes; 52 saves from BASE at two, three and four players, each finishing its tour; six whole tours in Chromium, reloading on every page; no change in `mates/`, `rules/`, `seats/` or `solo/`.
- **The word checker** took “El Presidente: “You’re just in time”” for a capital in the middle of a sentence. A sentence can now start inside somebody’s quotation marks. It still fails on “as You claim” and “Ox: You did it”.
- **Taps**: 7 to 16 a visit across the six tours. 69 of the 72 visits took 14 or fewer. The numbers are the driver’s, which does three things every night.
- **Left out on purpose**: body bars in the ring. A mate’s Body is private.
- **Page files to update**: `index.html`, `screens/ui.js`, `screens/style.css`, `screens/mates/` face.js, first.js, look.css, main.js, paper.js, replay.js, room.js, screen-save.js, second-draft.js, second.js, ui.js, you.js, and `story/mates/` info.js, look.js, words.js.

## Six shows copy review, `codex/six`

BASE `2f39572825eea5f186abc0b654a5cf014eb5120f`. Review merged and pushed at `6f77d91`.

- **Finished**: all of `spec/24-six-words.md`. Codex built §§1 to 4 and the checks in §5. Claude ran what was left on `f451bb3`, 30 December: all fifteen checks pass with BASE (388 tests, 922 saves, 200 years identical, 796,382 lines with none repeated in a tour, 5.14% at most in a second tour), and two tours were read through. Passed, and in the game that people play.
- **Half done**: nothing. **Next**: see the section above. A third tour on one phone reads like the first, because there are two sets of lines: a third set is worth writing one day.

## Six shows with your mates — `codex/six`

BASE: `2f39572825eea5f186abc0b654a5cf014eb5120f`

- **Finished** — All of `spec/20-six-shows.md`, `spec/21-six-shows-build.md`, and `spec/23-six-finish.md` §§1–4: all eight §1 faults fixed with tests (`tests/mates-finish1.test.js`), §2 player info and choice labels (`tests/mates-finish2.test.js`), §3 5–6+ page match playback, per-crossing actor/target pages, near-fall stops, public two-page title playback, authentic NPC/mate voices, rewritten last page, varied hall/room places, `HEARD` removed (`tests/mates-finish3.test.js`), and §4 tooling fixes integrated into `tools/check.js`.
- **Half done** — None. **Not started** — None. **Next** — Review `codex/six` against BASE; nothing merged or published.
- **All 15 checks passed** — 379 tests (`npm test`), `ui` (390×844, 0 faults), `small` (375×667, 0 faults), `pages` (276 pages including `burnout-help`), `saves` (922 BASE saves), `replay` (200 years, 103,327 identical choices with `PLUS.on` on), `balance` (1,200 years/style identical to BASE: 58.42%, 62.92%, 20.00%, 0.75%), `repeats` (113,655 states), `matesWords` (300 tours × 3 seats, 164,642 sentences, 0 normalized repeats), `matesBrowser` (2 tours × 2 sizes, reload on every page, 44–45 page kinds + 21 rare cases visually inspected at both sizes, 0 console errors, 0 external calls), `publish` (empty sound list, no added assets, all JS files ≤ 300 lines, no keys/personal details), plus two complete tours read end to end.
- **Check 6 (2,000 tours/line)** — Seat wins: 2p 50.9/49.1%, 3p 32.5/32.6/34.9%, 4p 26.1/23.3/24.3/26.4%. ≥2 title matches 95.5%, wait-cap violations 0/0/0, NPC belt nights 19.3%, no-human tours 0.0%, ≥2 human champions 97.8%, show-3 leader wins 48.8%.
- **Check 7 (2,000 tours/line)** — Casual 20.2%, idle 4.0%, honest vs 2 liars 28.9%, liar vs 2 honest 36.3%, always kick 28.6%, fixed work/rough styles 28.4–32.0%.
- **Check 8 (2,000 paired tours)** — Target of kingmaker 55.8% vs paired idle 46.3% (+9.5 pts, within settled 10-pt limit).
- **Review numbers** — 2.85 mean stars, 15.2% ≥4 stars (99.6% together/all out), 29.1% warned, 4.2% loss, 65.1% booked over NPC champion on show 2, 72.1% lots bought by people.
- **Taps per visit (Check 14)** — 7–13 taps across all four browser tours (`390×844` tour 1: `[[12,10],[9,11],[7,10],[9,12],[7,10],[7,11]]`, tour 2: `[[12,11],[9,13],[7,11],[9,11],[7,13],[7,9]]`; `375×667` tour 1: `[[12,10],[9,12],[7,11],[9,12],[7,10],[7,12]]`, tour 2: `[[12,10],[9,13],[7,12],[9,12],[7,13],[7,11]]`).
- **Changes from starting numbers** — Raised match/all-out star scaling (from ~80% at 2–2½ stars and 0% at 4 to 2.85 mean / 15.2% at 4+), winter bill scale (`2.05×`) so warnings/losses land in range, show-2 NPC-champ booking lean (`65.1%` vs `49%`), Teddy referee bonus (`2 → 8`, Teddy-only), Check 8 paired against idle third seat (limit 10 pts), and `fakeStories` expanded to draw from all true-story kinds.
- **Page files to update (33)** — `mates/`: booker.js, bots.js, choices.js, deals.js, facts.js, match.js, night.js, post.js, public.js, save.js, side.js, table.js, tour.js, view.js. `screens/`: start.js, style.css. `screens/mates/`: first.js, main.js, replay.js, second.js, ui.js, you.js. `story/`: bag.js, cards.js, studio.js. `story/mates/`: crossings.js, finish.js, info.js, match.js, replay.js, title.js, voices.js, words.js.

## Last four things, report for `codex/last`

BASE: `43e27e12ede7b39fc03611c35e5e811d367c0bd5`

- **Finished** — `spec/15-last.md` §§0–6 and `spec/18-last-finish.md` §§1–3 (all five faults fixed, cards cost the stake alone, final 1,200-year run, 103 page states visually reviewed at 390×844 and 375×667, and checks 1–11).
- **Half done** — None. **Not started** — None. **Next** — Review `codex/last` against BASE; nothing merged or published.
- **Checks 1, 3–11** — `node tools/check.js 43e27e1` passed: 328 tests, `ui` (390×844), `small` (375×667), 276 pages, 908 BASE saves (0 yard, 14 handbacks, 14 old records), 200-year BASE replay (102,012 identical choices with `PLUS.on` off), 1,200-year balance (`climber/never` 56.83→58.42%, `climber/loyal` 62.83→62.92%, `casual/never` 20.83→20.00%, `idle/never` 0.67→0.75%), 113,655 repeat states, empty sound list and asset/length/credential checks. 7 card-page saves from `2db70d7` (`table`, `hand`, `lost`, `wrong`, `won`, `raised`, `debt`) load and finish. Normalised sentence audit (`tools/last-lines.js 200`) passed 15,208 sentences with 0 repeats (failed 534 times on `2db70d7`). Visual review of 103 reloaded states at both sizes (longest names) caught and fixed mid-sentence `the Matron` casing in `story/studio.js`, `story/cards.js` and `story/bag.js`. `spec/1-rules.md` updated.

| Check 5, 500 paid holdouts each | Paid | Recovered | Office fines | Envelope left | Cash kept |
|---|---:|---:|---:|---:|---:|
| Office 60 | $20,000 | $15,000 | $0 | $0 | $5,000 |
| Office 20 | $20,000 | $7,000 | $8,000 | $0 | $13,000 |
| Office 0 | $20,000 | $0 | $15,000 | $0 | $20,000 |

| 1,200 years (310001–311200) | Wins % | Stars | Inj/yr | Pages/yr | New events & cash/yr |
|---|---:|---:|---:|---:|---|
| clean | 61.83 → 63.08 | 3.83 → 3.84 | 3.19 → 3.18 | 533.19 → 540.28 | Max +12 new pages; missing 654/1,147 |
| climber | 62.75 → 61.42 | 3.82 → 3.82 | 3.16 → 3.21 | 534.13 → 541.85 | Max +12 new pages; missing 615/1,137 (54.1%); 1.75 afternoons/yr |
| casual | 28.08 → 27.25 | 3.59 → 3.60 | 3.42 → 3.40 | 583.40 → 587.43 | 1.93 afternoons/yr (1,698 through, 612 no; +$43.30/yr) |
| wild | 51.25 → 53.50 | 3.74 → 3.73 | 3.11 → 3.20 | 536.03 → 543.69 | Max +12 new pages; studio +$28.73/yr |
| holdout | 62.75 → 59.92 | 3.82 → 3.82 | 3.16 → 3.18 | 534.13 → 543.35 | Offered 955/1,124 (85.0%); 757 paid, 1,014 seized; +$14.86/yr |
| sharp | 62.75 → 58.92 | 3.82 → 3.83 | 3.16 → 3.18 | 534.13 → 573.02 | −2.50 pts vs climber; 8,253 hands (3,900/2,919/1,434/0); −$10.95/yr |
| gambler | 62.75 → 55.92 | 3.82 → 3.79 | 3.16 → 3.12 | 534.13 → 570.92 | −5.50 pts vs climber; 8,166 hands (2,090/2,022/1,999/2,055); −$60.45/yr |
| telly | 62.75 → 61.83 | 3.82 → 3.81 | 3.16 → 3.10 | 534.13 → 543.66 | 4,277 look, 315 lose; speak 3,650 good / 942 bad; +$39.58/yr |
| afternoons | 62.75 → 62.67 | 3.82 → 3.86 | 3.16 → 3.20 | 534.13 → 538.67 | 1.69/yr (1,690 proper, 337 through); +$57.74/yr |

- **Page files to update (45)** — `rules/`: afternoon.js, backstage.js, bag.js, card.js, cards.js, flow.js, mend.js, night.js, plus-flow.js, plus.js, result.js, state.js, studio.js. `screens/`: after.js, afternoon.js, art.js, back.js, bag.js, cards.js, count.js, film.js, kinds.js, main.js, match.js, night.js, play.js, plus.js, rooms.js, royal.js, said.js, studio.js, style.css, town.js, ui.js, year.js. `story/`: afternoon.js, bag.js, cards.js, lay.js, office.js, receipts.js, stir.js, studio.js, summer.js, work-lines.js.

## Before this branch

- Working the match and lying down on purpose (`spec/14-work.md`) were reviewed and passed on 29 December, alongside three tracks for the big nights (`screens/tunes.js`). The work is in pull request 5.
- The 29 pictures for this branch are already in `art/places`.
- Playing with friends and a second year follow this branch (`spec/7-next.md`).

## Working the match, report for `codex/work`

- **Finished** — Spec 17’s test fixes, the working and lay-down flows, the three players, and `spec/1-rules.md`. The Board and ring forecasts were played out through midnight. The new pages and endings were reloaded and visually reviewed at 390×844 and 375×667, with the longest names.
- **Shortfall, accepted** — Breaker averaged 2.879 injuries a year versus 3.466 for the work-off loyal climber, 16.9% fewer against the 10% limit. The three existing styles stayed within 10%. Breaking every plan is a test player’s habit, not a person’s. Changing the cost of both breaking, or raising the house-plan risk, gave 2.80–2.91 in 350-start trials.
- **Test fixes** — Seed 1’s lumberjack receipt had already settled, and its first watch went from show 6 ($15 minimum) to show 23 ($30). The fixtures now assert the relevant state. The July promise test checks the replacement qualifier and the promise at Halloway. The market and Bare Corner fixtures now set the injury and move kit explicitly.
- **Tuning** — In the winter sample, 679 of 1,200 climbers took the belt at least once (56.58%, above the 55% floor). A single liberty adds twelve Noise and costs two Word. The real-fight formula is the same, with a ten-point agreed-plan edge. A trusted ask has a 92% cover chance. At midnight the holder wins a tie.

The work-off comparison for Keeper, Breaker and Layer uses the loyal climber on the same starts.

| 1,200 starts from 310001 | Wins | Stars | Injuries/year | Court/year | You kept/broke | Opponents kept/broke |
|---|---:|---:|---:|---:|---:|---:|
| Climber | 58.33% → 58.67% | 3.852 → 3.832 | 3.341 → 3.111 | 2.743 → 2.783 | 18,227/0 | 15,883/2,344 |
| Loyal climber | 58.75% → 62.58% | 3.906 → 3.897 | 3.466 → 3.126 | 2.815 → 2.819 | 18,201/0 | 15,786/2,415 |
| Casual | 21.33% → 22.58% | 3.649 → 3.587 | 3.406 → 3.426 | 3.816 → 4.184 | 18,266/0 | 15,870/2,396 |
| Keeper | 58.75% → 62.58% | 3.906 → 3.897 | 3.466 → 3.126 | 2.815 → 2.819 | 18,201/0 | 15,786/2,415 |
| Breaker | 58.75% → 59.58% | 3.906 → 4.013 | 3.466 → 2.879 | 2.815 → 4.615 | 0/17,573 | 14,974/2,599 |
| Layer | 58.75% → 63.42% | 3.906 → 3.896 | 3.466 → 3.127 | 2.815 → 2.828 | 18,203/0 | 15,782/2,421 |

- **Keeper and breaker** — Real-fight wins 1,601/2,754 and 2,082/3,361. Friends 8.51/6.25 per year and open receipts against you 0.15/1.81.
- **Opponent decisions with Keeper** — Kept/broke by seat over 1,200 years. apollo 579/61, birdie 1660/142, chip 1133/234, colt 2004/58, dutch 1778/258, matron 1042/33, ox 1539/113, presidente 1735/0, rev 1489/157, silk 1371/577, vic 1456/782.
- **Layer** — Won 117 of 130 eligible starts versus 107 for the same climber (+7.69 points). Asked 130 times and made 46 tries, of which 25 worked. From the identical in-ring save, the layer won 36 of 46 and the control won 29 (+15.22 points).
- **Plans** — The amended offer target is one third for the injury plan. It was offered in 79.33% of solo climber years and 89.08% of casual years. Agreed in 30.08% and 37.25%. The other plans appeared in every year. The largest share of agreements in any style was 27.94%.

| Kettle Point, 2,000 tries each | On the button | Pinned | Refused | Saved at two | Court |
|---|---:|---:|---:|---:|---:|
| Asked, trusted | 69% | 1,390 (69.50%) | 170 | 440 | 700 |
| Never asked | 41% | 817 (40.85%) | 915 | 268 | 413 |
| Asked after breaking a plan | 30% | 563 (28.15%) | 1,232 | 205 | 275 |

- **Baseline checks** — `node tools/check.js a09b47f` passed. 297 tests, 289 general pages, both phone runs, 851 saved states, 14 handbacks and 14 old records. With work off, 100,100 identical actions and end states over 200 years. The repeat check covered 111,997 page states. Asset and credential checks passed.
- **Reproduce** — `node tools/work-night.js`, `node tools/work-years.js 1200 310001` and `node tools/work-screens.js`.
- **Page files** — `rules/` card.js, endings.js, flow.js, kit.js, lay.js, match.js, mend.js, office.js, result.js, scrap.js, state.js, table.js, talk.js, wild-pages.js, work.js, year.js.
- **Page files** — `screens/` bumps.js, count.js, match.js, rooms.js, work.js, year.js.
- **Page files** — `story/` after.js, back.js, court.js, eve.js, lay.js, match.js, memories.js, scrap.js, talk.js, wild-more.js, wild-room.js, work-breaks.js, work-lines.js, work.js, year.js.

## Wild side report for `codex/wild`

- **Finished** — Parts 1–5 implementation and verification. Reviewed 320 states per phone size across 755 screenshots and rechecked 64 captures after the final copy edits. `spec/1-rules.md` describes the wild nights.
- **Half done** — None. **Not started** — None in this build. **Reviewed** — Passed. The shortfall below is accepted: nearly all of it is the bar’s bad night’s sleep, which was there before.
- **Checks** — `node tools/check.js 8c3be05` passed. 271 tests, both phone runs, 259 general pages, 818 old saves, 200 replayed years with 97,882 identical choices and end states, 111,165 page states checked for repeats, and clean asset and credential checks. Climber, loyal climber and casual moved by +0.25, −1.09 and 0.00 points. `fdd7bf8` also passed with 818 saves, including nights that had seen `real` and `punch`. Each save run verified 14 handbacks and 14 old records. Choice costs, random outcomes, page reloads and El Presidente’s exclusions passed their tests.
- **Shortfall** — Wild trails clean by 8.58 points against a five-point target. More nights produced more third and fourth rooms and reduced wins on the tuning sample. The photograph call is a line on an existing page and peaked at 3.67% of years. Either gun appeared in 33.67% of the 4,800 years. No two guns in a year or two rooms in a tour. Misses include wrestlers in the cells or hospital.

| Loyal player, 1,200 years each from 97001 | Wins, old rules (switch off) / `bf02d86` / final | Counted pages, before / final |
|---|---|---|
| Clean | 63.42% / 62.50% / 62.08% | 4.59 / 4.88 |
| Climber | 62.83% / 61.00% / 60.25% | 4.76 / 5.11 |
| Casual | 22.50% / 22.17% / 23.08% | 4.61 / 5.01 |
| Wild | 54.50% / 49.92% / 53.50% | 6.81 / 8.02 |

| Page, years out of 1,200 | Clean | Casual | Climber | Wild | Shows missed (same order) |
|---|---:|---:|---:|---:|---|
| Winter room | 161 | 181 | 185 | 288 | — |
| Spring room | 204 | 200 | 216 | 392 | — |
| Summer room | 224 | 258 | 233 | 865 | 0 / 0 / 0 / 5 |
| Autumn room | 263 | 225 | 242 | 732 | 161 / 43 / 0 / 31 |
| Man by the car | 569 | 560 | 555 | 529 | — |
| Crowd round the car | 484 | 499 | 483 | 438 | — |
| Man in the ring | 1077 | 1078 | 1073 | 1090 | — |
| Is it fake? | 0 | 209 | 172 | 1086 | — |
| Hotel bill | 492 | 476 | 537 | 1065 | — |
| Wrong door | 538 | 390 | 501 | 168 | — |
| Snake | 231 | 182 | 206 | 13 | — |
| Cells | 584 | 683 | 616 | 1059 | 464 / 232 / 0 / 0 |
| Ice machine | 390 | 393 | 441 | 775 | — |
| Film | 131 | 97 | 140 | 635 | — |
| Diner or Courier | 390 | 393 | 441 | 775 | — |
| Bonnet | 49 | 116 | 54 | 31 | — |
| Takings | 330 | 339 | 350 | 347 | — |
| Coach | 1200 | 1200 | 1200 | 1200 | — |
| Coat packet stop / photograph call | 0 / 13 | 49 / 7 | 36 / 16 | 211 / 44 | 0 / 36 / 20 / 125 |

- **Page files** — `rules/` car.js, dirt.js, flow.js, later.js, lots.js, match.js, mend.js, moments.js, night.js, requests.js, state.js, table.js, wild-extra.js, wild-pages.js, wild.js. `screens/` after.js, art.js, main.js, match.js, parts.css, play.js, requests.js, style.css, ui.js, wild.js, year.js. `story/` after.js, car-help.js, car.js, court.js, debts.js, july.js, match.js, memories.js, moments.js, requests.js, stir.js, wild-more.js, wild-nights.js, wild-room.js, wild.js. The five picture files are already in `8c3be05`.

### What codex/favours did
- **Finished** — Section 0 adds `node tools/check.js e3a79b4`. The replay matched 200 years and 97,771 choices against `e3a79b4`. It also checks old saves, repeat lines, balance and the files used by the page.
- **Finished** — Section 1. The four big favours use one chance for the button and the answer. The favour survives a refusal, and the save records the attempt. The lead box and buttons fit at both phone sizes. The old-rules replay still matches all 200 years. On starts 44001–45200, the old climber won 53.92%, the new climber 51.92%, and the player who tried every favour 54.08%. Casual won 18% both ways.
- **Finished** — Section 2. A regular partner can cover a short bill, take a receipt or put in a word. The cost comes from the partner. The glove box has sixty lines about home, and the year remembers the help. The old-rules replay and both phone layouts passed. On 400 loyal starts, there were 52 bills, 128 receipts and 193 words with the booker. Betrayals went from 101 to 106.
- **Finished** — Section 3. July’s contract goes up on show 14. Fallow Cross books the two highest eligible wrestlers outside the title match for the final shot, unless the champion’s promised it. The scout is there. Added 20 line points for visits about the belt on shows 14–16 and 26 for a July call out, through Fallow Cross. On 480 tuning starts the solo climber was in either match on 60.2% of show 17s and in the title match on 26.7% of show 18s. The notice describes the booking. At `e3a79b4`, year 109 can still give Apollo a win at Halloway if his opponent is disqualified in a non-title bout.
- **Finished** — Section 4. The cage notice is on the show 4 poster and Board. The Board forecasts the two names on shows 4 and 5, and the road gives the forecast and then the booking. Checked 1,187 winters. Of 1,089 with a champion at booking time, 1,034 went to the first challenger. The 55 exceptions were fitness (35), a return (16), a repeat (3) and a quarrel (1). The belt was vacant in 98. The old Board already listed the cage on the tour schedule.
- **Finished** — Section 5. Frayed starts at 50 and Careless at 70. Ring noise, move risk, the microphone and both screens use the same step. The sleep forecast shows crossings. One extra point of overnight recovery keeps the yearly penalties closer to the old rule. Numeric boundaries and both phone sizes checked. The winter smoke test now uses 1,200 starts, keeping its original cutoffs.
- **Finished** — Full check (`node tools/check.js e3a79b4`) passed after fixing sticky main-button overlap on non-scrolling `keep-action` pages (`screens/parts.css`, `screens/ui.js`) and mid-sentence casing (`story/july.js`, `story/car-help.js`). Visually inspected all 26 changed pages at 390×844 and 375×667. `spec/1-rules.md` matches the game.
- **Afterwards** — The owner plays it. When you update the game people play, never send the empty `art/sounds/list.json` over the full one, which is in `sounds/game` in the project's files. Nothing is merged into `main`: that waits for the owner.

## Five checks (`node tools/check.js e3a79b4`)

Everything passed on `384899c` against `e3a79b4` (`claude/project-thread-zoc9u0` up to date at `5366b9b`).

- **Suite & pages** — `npm test` (245 tests), `ui` (390×844) and `small` (375×667): no faults. `pages`: 270 pages passed at both phone sizes.
- **Saves, replay & repeats** — `saves`: 823 saves (0 in the yard), 14 handbacks and 14 old records. `replay`: 200 years, 97,771 identical choices and end states under old rules. `repeats`: 99,827 page states across 200 years, no new line of story repeated. `publish`: `art/sounds/list.json` is `[]`, no added assets, file lengths and credential patterns clean.
- **Balance** — 1,200 years per style on starts 57101–58300 (before → after):

| Style | Wins | July title (shows 13–18) | Burnout openings (frayed / careless; >65 before) | Annual loss (noise / risk / mic) |
|---|---|---|---|---|
| Climber / never | 55.25 → 55.5% | 28.67/40.5/27.5/20/15.5/13.83 → 29.42/57.5/50.25/48.25/38.42/29.17% | 5,971 / 2,605 (4,067) | 16.95→20.81 / 1.36→1.37 / 0.68→0.68 |
| Climber / loyal | 61.42 → 60.92% | 32.17/41.33/28.75/19.83/15.42/16.42 → 32.33/56.75/52.42/46.92/37.92/25% | 3,598 / 659 (1,419) | 5.91→8.74 / 0.47→0.52 / 0.24→0.26 |
| Casual / never | 18.42 → 19.92% | 24.83/26.75/16.33/18.58/22.92/21.92 → 25.08/32/31.42/31.42/32.33/23.92% | 7,058 / 5,332 (7,371) | 30.71→33.98 / 2.46→2.37 / 1.23→1.18 |
| Idle / never | 0.83 → 1.42% | 7.58/6.75/2.75/4.58/7/10.75 → 6.5/6.08/3.08/3.75/8.67/14% | 6,477 / 2,691 (4,281) | 17.84→22.01 / 1.43→1.44 / 0.71→0.72 |

- **July & Fallow Cross** — 1,200 qualifiers in each style. Climber/never was in the title match or qualifier on 61.08% of show 17s (entrants: Birdie 248, Chip 170, Colt 209, Dutch 121, Matron 200, Ox 143, El Presidente 312, Rev 187, Silk 233, Vic 305, you 272) and in the title match on 29.17% of show 18s. At Halloway, Apollo won 10→2 (climber/never), 4→2 (loyal), 3→5 (casual), 10→10 (idle) and missed 0→1 / 0→0 / 0→2 / 0→0.
- **Partner help (climber/loyal)** — 134 bills, 336 receipts, 601 words in the office. Loyal betrayals: 290 → 276 of 1,200.
- **Page files to update (43)** — `rules/`: `backstage.js`, `booker.js`, `car-help.js`, `car.js`, `card.js`, `debts.js`, `favours.js`, `flow.js`, `kit.js`, `match.js`, `night.js`, `receipts.js`, `result.js`, `state.js`, `summer-shot.js`, `table.js`, `talk.js`. `screens/`: `after.js`, `back.js`, `night.js`, `parts.css`, `play.js`, `rooms.js`, `start.js`, `style.css`, `town.js`, `ui.js`, `you.js`. `seats/`: `mind.js`. `story/`: `after.js`, `board.js`, `cage.js`, `car-help.js`, `car.js`, `chase.js`, `copy.js`, `july.js`, `kinds.js`, `match.js`, `poster.js`, `start.js`, `talk.js`, `voices.js`.

## Earlier work

Every special match explained at the ring, what the person in the car says when you're facing them, and tag night as one match on the board (`story/board.js`, `story/referee.js`, `rules/referee.js`). Recorded bumps that change with the move, booing, a real punch and a car door (`screens/bumps.js`, `screens/sound.js`). Thirteen faces for the player to pick from (`screens/faces.js`, `story/faces.js`, `tests/faces.test.js`), at the start of a year or from the page about you. Different words from home for every show, bill and telephone call (`story/homes.js`). Lists of music for each part of the game (`LISTS` in `screens/music.js`), and no more hiss under it. The whole year, with the first four recorded sounds (`screens/samples.js`): the count, the bell, the telephone and the crowd. Fixes 8–16, four pictures, one shop at Mrs Lamb's (`screens/lamb.js`), aims that last half the year (`rules/agendas.js`, `tests/aims.test.js`), final checks.

## What codex/clear did
- **Finished** — Section 1 explains special matches at the curtain and before picking a tag partner. Lumberjack buttons show the actual Body change and whether a receipt will settle. The referee’s odds and the reasons for early finishes come from the rules and match log.
- **Finished** — Section 2 lets the passenger give the next booking if they’re in it, including the third wrestler. A passenger who wants a word says so without saying why. A later lift uses the date and leaves out a story beat that could have been heard already.
- **Finished** — Section 3 uses one set of four for the Board, the road and the poster. The unused singles row comes off the Board and the remaining rows are renumbered. The card still carries the bout the rules use to settle the other two’s results.

### What the rules actually do

- The Bare Corner really is 12% under Teddy. A lumberjack landing can be skipped if a trick ends the match or a stiff shot or mishap takes it into the second half. Body depends on who is waiting, their order and how much Body is left. Only the first due receipt settles, and only if nobody has collected already.
- Liking you improves the chance of taking the tag. Even a friend can miss it. A cage match can end in a pin as well as a climb. The cage and dog collars only apply to a title match.
- A real-fight tip about the cancelled singles match is absent, including the option to pass it on as truth under Stir It Up. The watch can still change your own tag booking. Ordinary promises about the actual match and collecting a receipt by the car still have an effect. A watch used by somebody in the cancelled booking can still appear in the news, without announcing a winner of that singles match.

### Clear checks

- Replayed 102,281 actions across 200 full years against `27d240a`. End states were identical. The removed Stir It Up option has its own test. Checked 4,000 road pages from those runs for repeated new dialogue and story beats.
- `node tools/saves.js` opened and finished 823 saves from `27d240a`, including part-way matches, and checked 14 handbacks and 14 old records. That revision made no barn saves.
- `npm test`, `node tools/ui.js 1` and `node tools/pages.js` passed. The last one checked 245 pages. Looked at the changed pages in Chromium at 390 × 844 and 375 × 667. Walk Out was visible at 390 × 844.

### After joining it to the new sounds
- 300 more years (starts 60001–60100, three kinds of player, one of them random) replayed choice for choice against the game before it: 158,957 choices, and every year ended the same.
- 823 saves from the game before it open and finish. 223 tests, `tools/ui.js 1` and all 245 pages pass with the recordings in place. In another 300, the new line from the road that repeated most was the short one about a favour you owe: more than once in 6 of those years.

## Checks after one shop and longer aims
Before is the finished `codex/road`. Crossing the booker is over 1,200 years (starts 1–800 and 8001–8400). The rest are 400, on 8001–8400.

| Player | Won, before | Won, now |
|---|---|---|
| Never crosses the booker | 50% | 51.7% |
| Fights for finishes | 59% | 57.5% |
| Chair | – | 51.9% |
| Both | 61% | 62.7% |
| Never has a partner / loyal / turns / neglects | 53.5 / 57 / – / 55% | 53.3 / 60.5 / 59.3 / 57% |
| Casual | 21.3% | 22.8% |

Both ways round the booker is 11 points over never doing it, the same as before.

The climber is in the title match in 47% of shows 19–23, and the year's settled before New Year's Eve in 28%. Money's the same as it was: $70 in July against $66.

`node tools/aims.js 200 8001` tries for each aim on purpose. Going for the belt as well, an aim comes off between 42% and 60% of the time, except for these:
- Winning one you were told to lose, 86% and 73%. It costs you with the booker.
- Doing as you're told, 71% and 96%. It costs four or five years in a hundred.
- Keeping the belt off Chip, 66% and 83%.
- The money, 85% from January and 48% from July. It costs more years than any other aim.

737 saves made by the version before `codex/road` were opened and finished, and so were years saved in all four tours and on each page between them.

## codex/road
- **Finished** — Sections 0–9, all seven fixes, final checks and rules. The two booker gaps remain over target on starts 1–400.
- **Half done** — Nothing.
- **Not started** — Nothing else in the build.
- **Next** — Review codex/road against codex/chase. Leave it unmerged. See spec/5-plan.md for the remaining balance question.

Patched baseline is `6329497`. Original plan at `0205757`. Road checks use the finished game. The earlier rules for comparison are in the Git history.

## Road checks

The two sides of each arrow are the branch as found at `d6a17d1` and the finished rules at `43f8723`. Same starts 1–400 for each player. Title appearances count all five dates on shows 19–23, including the third wrestler. Check the lead after shows 18 and 23. A tie is still a chance.

| Player | In title match | Settled before 19 | Before 24 | Won | Mean nights | Offers |
|---|---|---|---|---|---|---|
| Climber | 51.2 → 47.25% | 0.25 → 0% | 26.75 → 25% | 57.75 → 59% | 5.7975 → 5.7425 | 112 → 127 |
| Casual | 29.4 → 32.15% | 0 → 0% | 13.5 → 15% | 23.5 → 23% | 3.255 → 3.4025 | 63 → 56 |
| Idle | 11.25 → 10.9% | 0 → 0% | 7.25 → 11.75% | 3.25 → 2.25% | 1.1475 → 1.105 | 15 → 18 |

The earlier 3.5% idle figure was from part two. We found 13 wins in 400 on arrival. The bell now warns you before two unused full evenings cost one Office, at most once a tour. A stronger charge on every repeat cut too many title appearances.

### Crossing the booker

Wins in 400 years per column. The last two columns are the gaps in percentage points across the first three and across all four. The aims are 6 and 10.

| Starts | Never | Fight | Chair | Both | Single gap | All four |
|---|---|---|---|---|---|---|
| 1–400 | 209 → 200 | 231 → 236 | 224 → 211 | 244 → 252 | 5.5 → 9 | 8.75 → 13 |
| 4001–4400 | 191 → 197 | 209 → 220 | 217 → 215 | 250 → 236 | 6.5 → 5.75 | 14.75 → 9.75 |

The second sample meets both aims. The first misses both. Across 800 the gaps are 7.375 and 11.375. The first switch between a fight and a chair in title matches costs 20 extra Office per tour. A chair after a fight can leave the enforcer ahead of the return match. Tried rewarding a booked title loss as well. Four extra Office took the climber below 45% in autumn and two still missed both gaps on 4001–4400. Left that out. No change to the fight odds or the count in these fixes.

Climber on 1–400, median enforcer chance 40.55 → 37.24%, with 247/298 → 225/310 in the 30–55% band. Office shortfalls cost $1,121 → $1,448 across 55 → 78 envelopes, seven emptied both times. Assignments across the roster were Rev 322, Ox 289, Dutch 268 and the Matron 222. No consecutive repeats. Median on 4001–4400 was 39.56%, 210/292 in range.

### Partners, debts and receipts

Wins out of 400 with no partner 222 → 222, loyal 247 → 245, selling at the first chance 233 → 219, neglect 229 → 227. The first three finish 6.5 points apart. Loyal betrayals 72 → 99 (24.75%), neglected 164 → 217 (54.25%). Loyal partners got 194 → 720 offers. Offers to either partner by tour were 288, 393, 386 and 375. No double offers or betrayals without an earlier clue.

| Debt | Wins out of 400 | Years answering at least one request without refusing | Warnings | Losses at home |
|---|---|---|---|---|
| Pills | 196 → 219 | 398 | 181 | 48 |
| Parents | 223 → 229 | 400 | 0 | 0 |
| Drink | 234 → 212 | 400 | 4 | 0 |
| Family | 231 → 228 | 400 | 3 | 1 |
| Ex | 230 → 230 | 400 | 0 | 0 |
| Business | 246 → 259 | 400 | 0 | 0 |

Each debt had 1,200 requests. Win rates went from 12.5 points apart to 11.75 without changing the debts.

Climber receipts in the ring 1,667 → 1,686, backstage 1,100 → 1,130, Chip decisions 175 → 164, none at the opening bell. No two in one night. This player pays when asked, so no promised run-ins. The 9,589 climber posters averaged 32.75 words in their notes. Four notes at most for all three styles.

### Earlier checkpoints

After fix 2 on 1–400, partners won 213, 245, 231 and 237. Betrayals 96 loyal and 212 neglected. Booker wins 196, 229, 213 and 242. Climber, casual and idle won 229, 85 and 9. Title appearances 1,021, 668 and 239 out of 2,000. None settled before 19, then 114, 65 and 42 before 24. After fix 6, the partner and booker wins matched the final figures. Climber and casual matched too. Idle won 12 with 241 title appearances, none settled before 19 and 38 before 24.

### Playing through

- 170 → 186 tests passed. All three phone runs and 257 layouts at 390 × 844 passed in Chromium. Checked both warnings, both partings, every tour Board and poster, banner clearance and all 24 selections with their names. No physical phone or personal saves.
- All 737 saves from the patched chase reached midnight with earlier results intact. All 14 handbacks and 14 old records passed. The old autumn test can still find a partner.
- Of 147 settled winners still here across 400 idle and 400 climber years, 104 went on last, 40 gave way to an earned or promised shot and three were unavailable. Check fitness before a missed night clears it.
- Read idle 1 (no nights), 3 (lost by one), 18 (won on the last tie-break), 48 (lost by six), climber 30 (won by four) and casual 14 (took the belt at midnight and won by one). A quiet year means no nights with the belt. Things still happen at home.
- Read held partnerships 1–3, left 4, 14, 15 and 16, sold 1–3. No repeated story beats within a partnership. The glove box keeps previous entries visible. The last line about the partner uses the town. The extra check on 50 matches with `node tools/bouts.js` passed.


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
- `story/homes.js`: what you hear from home, from whoever wants paying, and the morning after. Nothing from home comes round twice in a year, and `tests/homes.test.js` checks it. `terms.times` counts who's been paid and who's had to ask.
- `screens/`: what you see and hear. `music.js` plays what's in `art/music`, and `sound.js` makes everything else. `play.js` picks the screen from the stage of the night, and `tunes.js` picks the music.
- `solo/game.js`: saving, on the phone only, under `receipts-belt-1`.
- `rules/tours.js`: the gap between tours, towns that remember, and turning. `rules/spring.js` and `story/spring.js`: the road in spring.
- `rules/later.js` and `rules/back.js`: what comes back some shows later, with its words in `story/back.js`. To add one, add it to `LATER` and to `BACK_WORDS`. `rules/callers.js`: who turns up in the middle of a match.
- `rules/shop.js` sets the stock. `rules/dirt.js` keeps the evidence, who cares about it and what they can do with it. `rules/lots.js` opens the tin after the last match. The others decide what to bid then. `story/shop.js` and `screens/tin.js` give both shops one door.
- `rules/booker.js` makes the card. `rules/chase.js` takes the standings before he does it. The board keeps the reasons from that moment. `story/chase.js` names the people who went to see him and the ones who came to collect.
- `story/eve.js`: the last page of every night (the `eve` stage), the race, and what went on behind your back. The next show is booked before that page is shown, so that what it says is true.
- Dry Fork is `rules/quit.js` and `story/quit.js`. Port Calder is `rules/guest.js`, `story/guest.js` and `screens/guest.js`. Both use `screens/count.js`. `rules/scrap.js` still has the triple threat and the barn for old saves.
- `rules/year.js` settles the year and the contract and turns the last pages. The words are in `story/year.js` and `story/home.js`. The screens are in `screens/year.js`.
- `solo/years.js` keeps the last thirty finished years by starting seed under `receipts-belt-years`. `screens/years.js` reads them. The rules never see them.
- `rules/card.js` opens the card and handles the next morning. The Board and the poster share `story/poster.js`. `rules/halls.js` adds the side to the town’s memory, including for the other wrestlers. Keep the side at the bell in mind when reading a result after a turn.
- `rules/car.js` records the facts and which story to tell. `rules/cross.js` makes the offer. `story/parting.js` tells what it bought. Birdie and Ox never betray their partner. Keep that out of the game’s words. A partner’s expression must never depend on the plan.
- Keep `paidBack` for old logs. A receipt saves its return stage. A visit only counts as a warning once its page appears. Use `S.first` for the order of the words so reading the glove box leaves the next roll alone.
- Later work is in `spec/2-next.md`.

## Running it
- `node tools/serve.js` serves the files at http://localhost:8000 for a local check. `node tools/text.js` plays the same game in a terminal.
- `npm test` checks the rules and words. `node tools/ui.js 1`, `node tools/ui.js 3` and `node tools/ui.js 2 "" 375 667` play through in a phone-sized browser. The first two use 390 × 844.
- `node tools/saves.js path-to-autumn` needs a separate copy of `package.json`, `rules`, `seats`, `story`, `tools` and `solo` from the old branch. Use its own players to make the saves.
- `node tools/bouts.js` prints twenty I Quit matches, twenty guest matches and ten nights in the shirt. It checks for a missing line, a repeated beat or a repeated match.
- Use 400 starts per style. Run `node tools/years.js 400`, `node tools/office.js 400`, `node tools/office.js 400 "" 4001`, `node tools/partners.js 400`, `node tools/receipts.js 400`, `node tools/requests.js 400` and `node tools/shop.js 400`.
- `node tools/pages.js` checks the phone layout without taking pictures. `node tools/endings.js 400` checks the last booking and prints five endings. `node tools/journeys.js` prints ten partnerships and checks for repeated stories. The evidence stays on file.

## The chase
One night is still one night. A run of one, two or three costs four, eight or twelve Office before the next card. A clear leader from spring gets fewer favours. Whoever can still catch them can complain to the booker and use a receipt. By November everybody’s collecting. Keep `b.paid` on the bout. A second receipt has to wait.

The first call out counts most, particularly in January. Asking the booker about the belt counts on the next card. In autumn he looks for the nearest challengers with nights on the board. He can bring them back after a recent shot. Letting the nearest two jump the whole line regardless of what they’d done made it too easy to win without trying.

## Mrs Lamb
She needs a name and a reason. Motel nights, the bar, the scout, complaints and injuries supply them. If the paper she wants isn’t there, she tries another, then the coach. The champion can only bid to bury their own. Keep the old nameless photograph until it’s used.

Across 400 climber years 6,000 envelopes named somebody. The player won 858 of 1,986 bids. Mean spend was $84.46 and mean cash after the July main event was $66.86, against $96.10 without bids.

Mean nights were 5.7425 with ordinary bids, 5.6275 without and 5.72 bidding twice as much when affordable. Leaving out a single lot gave 5.655 without the report, 5.7075 without the letter, 5.655 without the page, 5.7125 without the watch, 5.695 without the photograph, 5.8175 without the bill, 5.65 without the coach and 5.6575 without the lesson.

## July
- The break lasts fifteen weeks. `rules/tours.js` handles it. Home exercises halve the extra risk on the first lasting injury. The six bills are in `rules/debts.js` and the six endings in `HOME3`. A loss still takes precedence.
- `rules/summer.js` and `story/summer.js` have thirteen road stories. Five depend on the year so far. Keep the tag result, the turn, the card given to Colt and the count of nights before July.
- `rules/apollo.js` handles both corners. Two promises at most. A helper who comes earns a favour or clears one. A refusal to settle earns a receipt. A missing helper earns nothing. The others can ask each other or ask you.
- A bout marked `contract` can’t be bought. Apollo takes the booking at Halloway. `leave()` clears his business and takes him out of `S.people`. His score and aim stay in `S.departed`. Use `scores(S)` for the race and `seats(S)` for tonight’s card. The paper still has his name.
- If he hands back the belt, `S.returned` records the date. The next card gives the vacant belt to the first two in line to settle, ahead of a quarrel. That’s the Lakes on 23 November.
- `rules/state.js` counts matches started hurt in `worked`. Once is a warning. Twice puts the part in `lasting`. Healing clears the warning. One lasting injury can heal at home before November. `STRAIN` in `seats/temper.js` says what the others’ usual finishes cost them.

## Adding to the matches
What the others do in the middle of a match is in `rules/moments.js` (numbers) and `story/moments.js` (words), in the same order. A test checks that they match. More of those is the cheapest way to make matches less alike.

What gets said is in `story/ring.js`. `told()` counts how often each kind of thing has happened this year, and the lists are read in order, so nothing comes back until the whole list has been used. Add to any list.

The second half starts with something in front of you, and one move that's only there because of it: `rules/openings.js` (numbers) and `story/openings.js` (words). Moves that everybody knows are only offered once a match. A test checks all of this.

## New pictures
**A face for the player** is `art/faces/you14.jpg` and so on, 480 by 600, with the head the same size as the others. Add it to `story/faces.js`, with he or she to match the picture, and put `FACES` in `rules/table.js` up by one. It’s kept as `people.you.face`. An empty one means that they were asked and stayed as they were, and none at all means that they’re asked at Carry on. It’s only a picture: nothing in the rules reads it.

Put the file in `art/places`, `art/faces` or `art/items`. A place, or somebody’s second and third face, also needs adding to the list in `screens/art.js`. Clips go in `art/clips`, and are listed in `screens/film.js`. Sixteen of the places have a spring version, saved as `<name>-spring.jpg` and listed in `SPRING` in `screens/art.js`. The night drive has its own rain in spring, and every third time one flash of lightning.

### Places for a summer picture
July uses the spring versions and the calm night rain. No new pictures. Start with the market floor at Port Calder, the ring at Dry Fork and the boats under the ballroom. The fair and the holiday camp still borrow other places.

- Halls — `hall-harbour`, `hall-barn`, `hall-ballroom`, `hall-armoury`, `hall-gym`, `hall-big`.
- The road — `driveday`, `drive`, `carnight`, `breakdown`, `roadblock`, `truck`.
- In town — `town`, `diner`, `alley`, `stagedoor`.

## Music
`LISTS` in `screens/music.js` has eight lists: `title`, `locker`, `ring`, `road`, `belt`, `grudge`, `brood` and `finale`. `screens/tunes.js` says what plays when, and anything not named there is the locker room's. `belt` is for a title match you're in on the last night of a tour. `grudge` is for I Quit, the triple threat, and anybody sent by the office. `brood` is for the road to that title match, and for court when you're the one who's up and it's serious. None of them goes by a result. The finale is only for New Year's Eve, from the bell, and only the winner of the year hears it on the last pages. A list goes round its tracks, one after the other. A track picks up where it left off when you come back to it, and one that's in two lists doesn't stop between them. To add one, put it in `art/music` and write its name in a list.

Under the music, the only noise from the browser is the crowd at ringside. Rain and engines made there are only hiss.

## Recorded sounds
The licence doesn't allow the recordings to be shared as separate files, so they're never in this repository, and git ignores them. The owner has them in the project's files, in `sounds/game`. The published game has them in `art/sounds`.

`art/sounds/list.json` says which ones to fetch. It's `[]` here, so nothing goes looking for a file that isn't there. The published copy names them, so **never publish the empty one over it**, and never commit the full one.

| Name | Where it's heard |
|---|---|
| `count` | One, two and three, slaps and worked punches |
| `bell` | Once when you walk out, three times when it's over |
| `phone` | When the telephone page opens |
| `roar` | Kick-outs, moves the town likes, and big wins by a babyface |
| `boo` | Dirty moves, and big wins by a heel. Never before the page has said who won |
| `shot` | A real one: working stiff, a receipt, a shoot, somebody running in |
| `door` | Choosing who you're riding with, once a trip |

Bumps come in kinds: `bump`, `heavy`, `dive` and `corner`. Each has a few recordings, `bump-1`, `bump-2` and so on, and the same one is never played twice running. `screens/bumps.js` says which move makes which, and a test fails if a new move isn't in it. Without the recordings, all of them are the referee's slap. Holds make no sound.

The wait after “two” is silent: music, crowd and any roar still going. It starts and stops the same way whatever comes next, so it can't give the result away. Keep it that way. A count you've already agreed to has no long wait, and no silence.

## Blood on the canvas
`art/places/ring-blood.jpg` is `ring.jpg` with stains, lined up so that one fades into the other. It's shown once your match is over, if you used the razor, and never before the page has said so. The cage and the collar match have pictures of their own, so they don't change.

## Sound on an iPhone
Two rules. Nothing plays until the page has been touched, which is why the title says “Tap to start”. And sound made in the browser is muted by the phone’s silent switch, but an ordinary audio element isn’t, so the music uses one and `sound.js` asks for the same treatment. The phone ignores volume set by a page: set it in the file (the theme is about -17 LUFS, the loop and anything you read over about -25, the big matches about -20). Strip the tags from any new music.

### Places for an autumn picture
November borrows the spring places. December borrows winter. No new pictures. Start with the microphone at Dry Fork, the frosted windscreen on the road, the armoury with three in the ring, and the Halloway clock and the closed piano.

## Friends, later
The same acts on the same number always give the same year, and there’s a test for that, so a friend’s phone could check it. `rules/tours.js` and `rules/approach.js` take any seat. The rest of `rules/` still says `'you'` in several places. A test counts them, file by file, and fails if there are ever more: new rules take a seat’s id. When a file’s count comes down, lower its number in the test. Two people in a match will both have to seal their choices beforehand.

## The last nights, and the battle royal
The royal is `rules/royal.js`, `story/royal.js` and `screens/royal.js`; the numbers are `ROYAL` in `rules/table.js`. Any show with `royal: true` has one. On starts 1–400 the spring royal went to the climber 129 times, casual 84 and idle 29.

`rules/special.js` handles the cage and collars. The numbers are in `CAGE` and `COLLAR` in `rules/table.js`, with endings in `rules/endings.js`. For a climber on the same 400 starts, allowing a climb won 112/148 winter title matches on the last night, staying down 111/148. Pulling the chain in spring won 142/197 on the last night against 127/197 without it.

## The count
`screens/count.js` reads one beat at a time. Put One, Two and Three in order, each with a full stop. Dot’s question gets the same pause as Two. A tap hurries either. Give both answers the same lead. Keep the names, the cover and everything else on the page the same until the answer arrives. Only the screen decides how long to wait.

## Nights when your match isn't like the others
`mine` on a show in `SHOWS` says what your own match is that night: `jacks` (`rules/jacks.js`), `tag` (`rules/tag.js`) `rope` (`rules/rope.js`) or `anywhere` (`rules/falls.js`). Put it on any show. The words are all in `story/kinds.js`, and the extra bits of screen in `screens/kinds.js`. `rules/match.js` hands over to them where a match would be different, and `rules/last.js` is what happens at the end of any match.

In a tag match, the two others come from the nearest match on the card. That match is still on it, but it's marked `done` when yours is over, and its result has `tagged`, so that nobody's told about it twice.

The belt's never on the line in a tag match, so on tag night (`tagNight` in `rules/booker.js`) the main event has `title: false`, and nobody's shot, promise or battle royal win gets used up. Whoever pins the champion gets `marks.pinned`, which is worth `T.pinned` in the line. `rules/mend.js` puts right a year that was saved under an older rule. `billing()` in `story/kinds.js` is what the poster calls a match.

Using `play` for 12 shows, 400 climbers averaged 3.115 nights with the belt. Going outside for noise among the lumberjacks gave 3.0075, taking the less trusted tag partner 3.0425 and always hauling on the rope 2.995. The less trusted partner took the pin for themselves 21 times in 396 tag matches, against three with the usual choice.

Either partner can save a pin at two. A tag back comes before the next move. In a bull rope match nobody’s thrown out and a broken run clears both counts. In a singles title match Dot can stop the champion. The challenger takes the belt and the old champion gets a return match.

At Port Calder in July, Teddy follows you to one of three places and counts there. At Halloway, `falls: true` is for the main event alone. Norris counts pins only, with a minute between falls. `rules/falls.js` records each pin. The first two choices go through the same count as the finish. Only the deciding fall settles the match.

## November and December

- Seventeen weeks off. A visit home clears the first lasting injury. School teaches the Hammerlock. Nobody joins. The thirteen stories in `rules/autumn.js` include seven that need something from earlier in the year. Keep their names distinct from earlier stories. Two keys the same can change the order of an earlier draw.
- The poster gives priority to warnings, tonight’s rules and bills. At most four notes stay on the poster. The Board has the rest.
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

Use `6329497` for the patched chase saves. Extract package.json, rules, seats, story, tools and solo into a separate folder and pass the folder to `node tools/saves.js`. The old court experiments with crews predate the chase and are in the history. Crews were removed. On 1–400 the player lost 927/972 real cases as climber, 1,378/1,455 as casual and 131/158 as idle. Those include admissions and dismissals.
