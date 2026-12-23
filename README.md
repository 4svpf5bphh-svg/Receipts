# Receipts

> **The next version is described in [`spec/`](spec/1-rules.md), and hasn't been built yet.** To build it, start with [`AGENTS.md`](AGENTS.md). The rest of this page is about the older game that is in the code now.

A betrayal game about wrestlers on the road in December 1984. It is played solo, against five NPCs. Later, friends can take over their places.

**This is step 1 of 7: the five.** Three nights, with the other five wrestlers, their deals and their lies.

## Where things are

| Folder | What is in it |
|---|---|
| `rules/` | What happens. `table.js` holds every price, bonus and limit |
| `seats/` | How an NPC decides. `temper.js` is what makes the five different from each other |
| `story/` | Every word that you read. One file for each voice |
| `screens/` | What you see and press, one file for each kind of screen |
| `solo/` | Runs the game on one phone, and saves it there |
| `art/` | Portraits and places |
| `tests/` | The checks that have to pass before anything goes out |
| `tools/` | Automated tours, and a way to open the game on a computer |

## The rules for the code

1. `rules/` and `seats/` know nothing about words, screens or saving.
2. A seat decides from its **page**, which holds only what that wrestler knows. NPCs and people are asked the same questions.
3. The words are given a page as well, so a line can't give a lie away. Only `story/lastpage.js` is told the truth.
4. Every throw of the dice has a label made from the tour, the day and the seat. One seat's choices never move another seat's luck.
5. No file is longer than 300 lines. There are no libraries and there is no build step.
6. **No keys, passwords or personal details in any file.** This repository is public.

## Commands

    npm test                 every check, about half a minute
    npm run seasons          thousands of automated tours, with different kinds of player
    node tools/serve.js      open the game at http://localhost:8000
    node tools/replay.js R1.abc   play back a tour from the code at the end of the copied text
    node tools/ui.js 6       press everything on the real screens (needs the line above, and Playwright)
