# Handover

This page is for whoever picks the game up next, a person or an AI that has seen none of the conversation. It's updated with every push. If it disagrees with an older file, this page wins.

**25 December 2026.** Two sets of fixes for the first playtest have been joined, and the plan that came out of them is built: being right about people counts for more, there's a page that shows who said what, and the rule book is up to date. Next is a second playtest, with `playtests/brief.md`.

## What this is

A betrayal game for a phone, about seven wrestlers on the road in December 1984. You're one of them and the computer plays the other six. In the first week, whoever loses a match is owed one back on a big night, and the pairs go up on posters. The booker wants the company gone, and asks all seven of you, one at a time, to make one of those nights go wrong. Some say yes, some don't, and nobody can tell which. Three big nights lost and there's no company.

The owner of the game plays each version on an iPhone and says what they think. Any seat can be a person or the computer, and people never have to be there at the same time, so that friends can take the seats later. For now it's played alone, and nothing's online.

## Where things are

| | |
|---|---|
| Branch | `claude/project-thread-00vhnt`. `codex/after-8879098` has been joined to it, and is finished with |
| The game to play | https://claude.ai/artifact/TLmHM68FgLBQs2ACuNVhZa. Its files are `index.html`, `rules/`, `screens/`, `seats/`, `solo/`, `story/`, `table/` and `art/`, and nothing else |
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

## What's new in this version

Each one is there because somebody asked "why would he do that?" or because being right about people wasn't worth enough. See `tests/being-right.test.js` and `tests/playtest.test.js`.

- **At the door.** On top of a big night, with the money in your pocket, you can say that you're short. The night falls through. Somebody might see the notes in your coat.
- **Court.** Found guilty of signing, and you come off every poster still to come. Found not guilty, and whoever accused you pays you.
- **The last night.** The owner wants two names from everybody, for the spring. If either of them signed, you've no job. So the last thing you do is say who you believe. The first name is your first match next season.
- **Holding somebody down** costs you 1 Over, whatever else happened. It used to be free if you went big as well.
- **Tag night** matters, because the two who win choose the next referee. **"Both go big"** is a deal that you can make.
- **A letter** for whoever has been locked out by their ex, so nobody loses anything because of it and nobody's paid for it.
- **Waiting at the garage** is waiting. Now and then you miss each other at the doors, and the game tells you that's what happened. The others can't tell the difference.
- **Pills** can be worth it late, and then you owe the man in the alley in the spring.
- **Who said what** (`screens/wall.js`, `story/wall.js`): every face against the five big nights. It holds what you've been told and seen, and never what it means. **Where you were** (`story/recap.js`) comes up when you open a season that you'd left.
- Two or three people with the same bit of news come together, once.
- People can say that they don't know, or that somebody hasn't told them.
- Fewer accidents. The aims were evened out.

- **Copy the season** is on the last page. It used to be hidden behind "Go again". It says what somebody told you in proper English now, and why somebody was hurt.

**Saves** are version 4. An unfinished game from version 3 won't open, because the same answers would lead to a different season.

## Measured on this version

| | |
|---|---|
| Right about who signed, and never signed yourself | 73 won in 100 |
| Just as sure, and always wrong | 51 in 100. About 490 seasons of each. The target was a gap of 25, and it's 22 |
| Convicted of signing when they hadn't | 14 to 17 in 100 convictions. The target was under 25 |
| Aims met | Shepherd 47, Belt 47, Outlaw 42, Company Man 40, Receipt 40, Draw 32, Last Run 26, Kingmaker 26. The target was 25 to 50 |
| The company folds | 30 in 100. Never when nobody signed. 9 with one, 26 with two, 64 with three |
| Somebody leaves for the National | 28 in 100 |

One sample of 100 can be ten either way, so measure 300 or more before believing a change.

## Next

1. The second playtest, and the owner of the game's own season on an iPhone.
2. Three more seasons in 100 on the gap between right and wrong, if it can be had without making clues certain.
3. Before anything goes online: talking during the day has to become one round of messages and one of replies, or whoever's awake most does best. Design only. No hosting and no accounts until the owner asks.
4. The microphone, the police, the fire bell, ribs, keepsakes and letters from the old version are still worth having. The words are in the old commit.
5. **Waiting for the owner to decide.** Leave out the scene on a Boxing Day coach about a guest of the office who won't leave a woman alone while she works.

## Rules to keep

1. One decision on each screen. Never a paragraph with a list of answers under it.
2. Never let the words, a picture, a number or the timing give away a lie, or tell an accident from something done on purpose. Only the camera and the last page can.
3. A line that somebody says about themselves has to work when it's true and when it's a lie.
4. The six never know or do anything that a person in their seat couldn't.
5. Being right about people has to win clearly more often than being wrong. Run `npm run right` after changing any number.
6. Pills and drink are written straight. They're never a joke. They can be worth it on the last nights, and then they cost you the spring.
7. El Presidente's jokes come from his swagger. Never from his size, and never from where he's from. Nobody in the game knows who's under the mask, and the game never says.
8. Say babyface and heel, never good guy and bad guy.
9. No server, account, library, build step or analytics. No calls to other sites.
10. No keys, passwords, personal details or real people's names in any file. The repository is public.
11. Don't generate or download pictures. The owner makes them. Ask for what's missing.
12. No file over 300 lines. When the rules change, raise `VERSION` in `solo/game.js`, because a save is a list of answers and is played again from the start.
