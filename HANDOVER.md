# Handover

**State, 25 December 2026.** The first tour of six shows is playable from start to finish. It's a fresh start: the older versions are in pull requests 1 to 4, unmerged, and this doesn't change them.

## Where things are
- `rules/`: the game. No words, no screen. Everything goes through `act(S, a)` in `rules/flow.js`. All the numbers are in `rules/table.js`.
- `seats/`: how the nine computer wrestlers decide, and what each one is like.
- `story/`: every word. The company names are in `story/company.js` and nowhere else.
- `screens/`: what you see and hear. `music.js` plays the theme and the loop in `art/music`, and `sound.js` makes everything else. `play.js` picks the screen from the stage of the night.
- `solo/game.js`: saving, on the phone only, under `receipts-belt-1`.
- `spec/1-rules.md`: the rules on one page.

## Running it
- `node tools/serve.js`, then http://localhost:8000
- `npm test`: about ten seconds
- `npm run tours`: plays hundreds of tours and prints what happened
- `node tools/ui.js 1,2 /tmp/pictures 390 844`: plays in a real browser at phone size, and complains about anything that doesn't fit

## What the measurements say
200 tours each. Somebody who goes for the belt gets a shot in 88% of tours and wins it in 69%. Somebody who mostly presses what's lit up: 37% and 34%. Somebody who does nothing: 3% and 1%. Matches average a bit over three and a half stars when you try. A tour has about 17 choices in the ring, and 14 of them are different.

## Adding to the matches
What the others do in the middle of a match is in `rules/moments.js` (numbers) and `story/moments.js` (words), in the same order. A test checks that they match. More of those is the cheapest way to make matches less alike.

## New pictures
Put the file in `art/places`, `art/faces` or `art/items`. A place, or somebody’s second and third face, also needs adding to the list in `screens/art.js`. Clips go in `art/clips`, and are listed in `screens/film.js`. The spring road is the only picture still to come.

## Sound on an iPhone
Two rules. Nothing plays until the page has been touched, which is why the title says “Tap to start”. And sound made in the browser is muted by the phone’s silent switch, but an ordinary audio element isn’t, so the music uses one and `sound.js` asks for the same treatment. The phone ignores volume set by a page: set it in the file (the theme is about -17 LUFS, the loop about -25). Strip the tags from any new music.

## Next
1. It’s been played once by a person, who would have carried on, and found the matches repetitive. They’ve been changed since, and want playing again.
2. The spring tour. `SHOWS` in `rules/table.js` is where it starts, and `bills()` in `flow.js` ends the game at a show marked `big`. The saved year carries on.
3. Friends. The same acts on the same number always give the same tour, and there’s a test for that, so a friend’s phone could check it. But the rules are written around one player called `you`. Several people in one game means taking that out of `rules/`, and two people in a match both have to seal their choices beforehand. That’s the biggest job left. New rules should take a seat’s name, and not assume `you`.
