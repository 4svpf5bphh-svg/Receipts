# Working on this

Read `HANDOVER.md`, then `spec/1-rules.md`.

- Plain files. No build step, no libraries, no server, no database, no analytics.
- This repository is public. No keys, no personal details, and no real people's names, in any file.
- No file over 300 lines or so. Numbers go in `rules/table.js` or `seats/temper.js`. Words go in `story/`.
- Every change to the game goes through `act()`. The rules never look at the screen, and never use `Math.random`.
- Run `npm test` and `node tools/ui.js 1` before you push. Keep `HANDOVER.md` true.

## Keep GitHub up to date
The owner's rule, for every builder. Usage can run out without warning, and another account has to be able to carry on from GitHub alone.
- Make your branch and push it before you build anything.
- Commit and push after every finished section, with the tests passing. On a long section, push at least every half an hour. If it's half done, say so in the commit message.
- Keep a short list at the top of `HANDOVER.md`: what's finished, half done and not started, and what to do next. Update it with every push.
- Work that's only on your machine doesn't count as done. If you're running low, stop building, push, and bring the list up to date.

## Who does what
The owner's rule, 28 December.
- The builder runs every check and fixes what fails before saying that it's finished. `spec/10-five.md` lists them.
- Claude reads the result and doesn't repair it. Faults go back to the builder as a short list in `spec/`.
- Only Claude can update the game that people play. The page is private to the owner, so a builder never tries.

## How it's written
- British spelling. Short, dry and exact. The narrator never lies.
- The joke stands next to the dark thing, never on top of it. Pills and drink are written straight: no jokes, and no amounts.
- "Babyface" and "heel", never good guy and bad guy.
- El Presidente is funny because of how sure he is of himself. Never his size, never where he's from. Nobody knows who's under the mask, and nobody finds out.
- Never a paragraph with a long list of answers under it.
- Which face is shown depends on how they feel about you. It must never depend on whether they're telling the truth.
