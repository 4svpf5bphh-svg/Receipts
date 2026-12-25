# Handover

This page is for whoever picks the game up next, a person or an AI that has seen none of the conversation. It's updated with every push. If it disagrees with an older file, this page wins.

**25 December 2026.** The first playtest fixes are in. The rule book is up to date. The live game hasn't changed.

## What this is

A betrayal game for a phone, about seven wrestlers on the road in December 1984. You're one of them and the computer plays the other six. In the first week, whoever loses a match is owed one back on a big night, and the pairs go up on posters. The booker wants the company gone, and asks all seven of you, one at a time, to make one of those nights go wrong. Some say yes, some don't, and nobody can tell which. Three big nights lost and there's no company.

The owner of the game plays each version on an iPhone and says what they think. Any seat can be a person or the computer, and people never have to be there at the same time, so that friends can take the seats later. For now it's played alone, and nothing's online.

## Where things are

| | |
|---|---|
| Branch | `codex/after-8879098`, based on `claude/project-thread-00vhnt` at `8879098` |
| The rule book | `spec/1-rules.md`. The numbers in it are from `rules/table.js`, which wins |
| What happens | `rules/`. One season is one long generator. It stops at each stage, gives every seat its questions, and carries on when it has the answers |
| Who's sitting where | `table/table.js`. Seats are people or computers, answers come in any order, and the same answers always give the same season |
| How the six think | `seats/`. They only ever see `page(S, id)`, which is what somebody in that seat could know |
| Every word | `story/` |
| The phone | `screens/`, started by `screens/main.js`. `solo/` keeps the save |
| Numbers | `rules/table.js` and `seats/temper.js`, and nowhere else |
| The old version | Commit `7f2d945`, and `git show 7f2d945:<file>` for any part of it |

## Running it

Nothing to install and nothing to build. Node 22 or later.

    node tools/serve.js             the game, at http://localhost:8000. Add ?season=apple to choose the season
    node tools/play.js start apple  the real screens at a terminal, as words. Good for reading, and for an AI
    npm test                        every check
    npm run seasons -- 100          seasons played by the computer, and what happened in them
    npm run right -- 100            how often somebody wins if they're right about who signed, wrong, or guessing
    node tools/read.js one          a whole season written out, with everybody's secrets

## First playtest

`playtests/report-1.md` came from `playtest/report-1` at `35c9dd8`. It describes `80d35d5`. The button numbers in it can have changed. The first ten findings have been addressed. See `tests/playtest.test.js` for the situations and the outcomes to keep.

- At the garage, waiting still carries the one in twenty risk of leaving somebody behind by mistake. Both kinds of departure look alike. There are no coffees afterwards. Prices and loads show up before you pick a passenger. Only the holder can see inside the tin.
- Owning up ends the booker's offer. The last page remembers the signature and when the work stopped. The National can take only one caller, and a poster taken down early counts once.
- Court explains who judges, whose case had to wait and why. An admission goes straight to sentence. Evidence uses the injury people saw and the dates they could know.
- People away for Christmas can stand in the vote but can't vote. Everybody sees the tally. Earlier places for owning up stand. If several people own up together for too few places, they draw lots.
- A promise to name somebody who can't stand lapses. A favour bought just with a tin vote is earned when the vote is cast. The bank reminder follows the truck. Tag night names the teams.
- The envelope shows the cash you had then. The owner accounts for the bank, the tin, your share and any debts afterwards.

**Saves** are now version 3. An unfinished version 2 game won't resume. The same answers would lead to a different season.

## Checks on this pass

- All 33 tests passed, including 16 new ones. Automated playthroughs reached the last page on all five seeds in the brief. Four of those also ran through to the end in touch-enabled Chromium at 375 × 667 or 390 × 844. No sideways scrolling or browser errors. A save on show 4 resumed on the same screen.
- In 100 computer seasons the company folded 41 times and somebody left for the National 30 times. All four results came up.
- `npm run right -- 300` compares the same 300 starts three ways. Among players who never signed, 66% won when right about the signers, 59% when wrong and 61% when relying on clues.

## Next

1. Try this revision on an iPhone in Safari. Check the first two choices, the car rankings, the Christmas tally and the last envelope. The browser checks didn't cover Safari's bars or the keyboard.
2. Replace the old game at its existing link once the owner confirms where to publish. No live address or publishing instructions were in the project. No new hosting or accounts.
3. For a fresh playtest, use `playtests/brief.md` on this revision. Its checkout command points to the earlier branch. The report also asks for a plain way to say somebody hasn't told you, and questions the reward for reporting an innocent person's packed case. Those are still open.
4. The microphone, the police, the fire bell, ribs, keepsakes and letters from the old version are still worth having. The words are in the old commit.
5. **Waiting for the owner to decide.** Leave out the scene on a Boxing Day coach about a guest of the office who won't leave a woman alone while she works.
6. Friends in the seats can wait until the owner asks.

## Rules to keep

1. One decision on each screen. Never a paragraph with a list of answers under it.
2. Never let the words, a picture, a number or the timing give away a lie, or tell an accident from something done on purpose. Only the camera and the last page can.
3. A line that somebody says about themselves has to work when it's true and when it's a lie.
4. The six never know or do anything that a person in their seat couldn't.
5. Being right about people has to win clearly more often than being wrong. Run `npm run right` after changing any number.
6. Pills and drink are written straight. They're never a joke and never the best answer.
7. El Presidente's jokes come from his swagger. Never from his size, and never from where he's from. Nobody in the game knows who's under the mask, and the game never says.
8. Say babyface and heel, never good guy and bad guy.
9. No server, account, library, build step or analytics. No calls to other sites.
10. No keys, passwords, personal details or real people's names in any file. The repository is public.
11. Don't generate or download pictures. The owner makes them. Ask for what's missing.
12. No file over 300 lines. When the rules change, raise `VERSION` in `solo/game.js`, because a save is a list of answers and is played again from the start.
