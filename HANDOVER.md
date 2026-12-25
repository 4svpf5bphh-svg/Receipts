# Handover

> **Being rebuilt, 25 December 2026.** This branch is the new version of the game, half way through. `spec/1-rules.md` is its rule book. `rules/`, `table/` and `seats/` are new. `screens/`, `story/` and the rest of this page still belong to the old version, which is finished and playable at commit `7f2d945`.

This page is for whoever picks the game up next, a person or an AI that has seen none of the conversation. It is updated with every push. If it disagrees with an older file, this page wins.

**Last updated:** 24 December 2026, after the owner's fifth season. All three stages are built, and the faults they found are fixed.

## What this is

A solo betrayal game about seven wrestlers on the road in December 1984 (and then the spring of 1985), played on a phone. You are one of them and the computer plays the other six. Each of you has one job at the National that you can ring for, once, on a night when your car holds enough of the company's property. Whoever rings leaves their passenger behind. Everything else in the game is there to make you wonder who is about to ring.

The owner plays each version on an iPhone and says what they think. Then the next stage is built.

## Where things are

| | |
|---|---|
| Branch | `claude/project-thread-bekhcl`, pull request 2. **This is the branch to work on.** It holds everything that was on `codex/step-1` (pull request 3), so don't work there |
| The game | `index.html`, `rules/` (what happens), `seats/` (how the six decide), `story/` (every word), `screens/` (the phone), `solo/` (saves), `art/` |
| Numbers | `rules/table.js` and `seats/temper.js`, and nowhere else |
| The rules in words | `spec/1-rules.md`, then the rounds in `spec/7` to `spec/17`. The later file wins |
| How it has to sound | `spec/6-words.md` |

## Running it

There is nothing to install and nothing to build. Node 22 or later.

    node tools/serve.js            the game, at http://localhost:8000
    npm test                       every check, about a minute
    npm run seasons -- 1000        automated seasons for each kind of player (4,000 takes ten minutes)
    node tools/ui.js               plays it in a real browser at phone size. Start tools/serve.js first. Needs Playwright

## Done

- The whole season of ten shows: matches, deals and lies, cars, the phone, court, the cupboard, the man from the office, the six talking among themselves, keepsakes and letters.
- **Stage 1 (`spec/17-stages.md`, section 1):** four ways for a season to end, three things ticked off on the last page, past seasons kept on the phone, "Go again" asks first, the office's list says what it is for, babyface and heel, fans are worth something, new things in the cupboard, buying for somebody else, and people you have seen packing are marked.
- **Stage 2, life on the road (section 2):** the microphone, trouble on the road that costs you or the company, ribs, the police, the fire bell, ten scenes at the motel, and nights out.
- **Stage 3, the full season (section 3):** tag night, going home for Christmas, Loser Leaves Town, an ending for each of the six reasons, and a second season that carries on from the first.

How the second season works in the code: `carry(S)` in `rules/season.js` takes what is left at the end, `newTour(seed, { carry })` starts from it, and it is kept in the save's `setup`, so that a replay code still works. Words about snow and Christmas are swapped on their way to the page by `inSeason` (`story/calendar.js`), from the list in `story/spring.js`. If you change a December line that is on that list, change it there as well. A test will tell you.

- **Fixes after the fifth season:** a job (tin, keys or shirt) goes to somebody who wrestled at the last show, so nobody is kept out of the ring for long (`rested` and `eligible` in `rules/jobs.js`). Four who can stand up always make two matches. The names for court are written straight after the fine (`accuse`), and no longer at bedtime. A message that you are asked to carry is shown. Labels hang off the bottom or the top of a picture, and never cover a face. Saves and codes are now version 11.

## Half done

- Nothing. These would help when the owner has painted them: a torch at a car window (`screens/life.js`, `boot`), a microphone (`mic`), a motel corridor (`scene`), a broken-down car (`trouble`), a letter with a round crest (`screens/night.js`), two people reaching for a tag, a front room at Christmas (`screens/season.js`), and the town in the spring. Until then those screens use the nearest picture that there is.

## Next

1. **An idea being tested on paper only, and not to be built until the owner decides:** a secret loyalty card for everybody in place of the big aims, a call from the National halfway through that can turn somebody, and a judge who changes each time instead of Rev. If they want it, Rev and Dutch also need introducing properly to a new player.
2. **Waiting for the owner:** a scene on a Boxing Day coach, about a guest of the office who won't leave a woman alone while she works. Leave it out until they have decided.
3. Later: the wrestlers' union, and friends in the seats.

## Rules to keep

1. Never a screen that is a paragraph with a list of answers under it. One decision on each screen.
2. Never let the words, a picture, a number or the timing give away a lie, or tell an accident from something done on purpose. Only the camera and the last page can.
3. A line that somebody says about themselves has to work when it is true and when it is a lie.
4. The six never know or do anything that a person in their seat couldn't.
5. Being right about people has to win clearly more often than being wrong. Run the seasons after changing any number.
6. Pills and drink are written straight. They are never a joke and never the best answer.
7. El Presidente's jokes come from his swagger. Never from his size, and never from where he is from. Nobody in the game knows who is under the mask, and the game never says.
8. Say babyface and heel, never good guy and bad guy.
9. No server, account, library, build step or analytics. No calls to other sites.
10. No keys, passwords, personal details or real people's names in any file. The repository is public.
11. Don't generate or download pictures. The owner makes them. Ask for what is missing.
12. No file over 300 lines. When the rules change, raise the number in the save key and in the replay codes (`solo/game.js`), so that an old season restarts with a notice.
