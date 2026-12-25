# Handover

This page is for whoever picks the game up next, a person or an AI that has seen none of the conversation. It's updated with every push. If it disagrees with an older file, this page wins.

**Last updated:** 25 December 2026. The new version can be played from start to finish. It's being played and corrected now.

## What this is

A betrayal game for a phone, about seven wrestlers on the road in December 1984. You're one of them and the computer plays the other six. In the first week, whoever loses a match is owed one back on a big night, and the pairs go up on posters. The booker wants the company gone, and asks all seven of you, one at a time, to make one of those nights go wrong. Some say yes, some don't, and nobody can tell which. Three big nights lost and there's no company.

The owner of the game plays each version on an iPhone and says what they think. Any seat can be a person or the computer, and people never have to be there at the same time, so that friends can take the seats later. For now it's played alone, and nothing's online.

## Where things are

| | |
|---|---|
| Branch | `claude/project-thread-00vhnt` |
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

## Next

1. Play whole seasons and correct what's wrong. `playtests/brief.md` is the brief for somebody else doing that, and `playtests/report-*.md` is what they found.
2. Catch `spec/1-rules.md` up with the code.
3. Publish it at the game's link in place of the old version.
4. Things from the old version that aren't in this one yet, all of which are worth having: the microphone, the police, the fire bell, ribs, keepsakes and letters. The words are in the old commit.
5. **Waiting for the owner to decide:** a scene on a Boxing Day coach, about a guest of the office who won't leave a woman alone while she works. Leave it out until they have.
6. Later: friends in the seats. Nothing to do with hosting or accounts is to be set up until the owner says so.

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
