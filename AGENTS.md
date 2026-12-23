# Receipts: start here

A betrayal game about wrestlers on the road in December 1984. Solo for now, on a phone, against five NPCs whose seats friends can take later.

**The job is to build the game in `spec/`.** Read it in this order:

1. `spec/1-rules.md`: the whole game. It wins if anything disagrees
2. `spec/2-seats.md`: how the five decide
3. `spec/3-screens.md`, with `spec/mock/index.html`: what the player sees and does
4. `spec/4-build.md`: what to keep, the steps, the tests, and what we will check
5. `spec/5-features.md`: what is in, and what was turned down
6. `spec/6-words.md`: how it sounds, and the writing that can be reused

**Do step 1 of `spec/4-build.md`, open a pull request into `main`, and stop.** Don't start step 2 until the owner has played step 1.

## Never

- Never build a screen that is a paragraph with a list of answers under it. That is what has gone wrong every time so far.
- Never let the words, the picture, the numbers or the timing give away a lie, or tell a liberty from an accident.
- Never let an NPC know or do something that a person in its seat couldn't.
- Never add a server, a database, an account, a library, a build step or analytics.
- Never put a key, a password, a personal detail or a real person's name in this repository. It is public.
- Never generate or download pictures. Use `art/`, and ask for what is missing.

## Commands

    npm test                    every check
    npm run seasons             thousands of automated seasons, with different kinds of player
    node spec/sim.mjs           the simulation that the numbers in the spec came from
    node tools/serve.js         open the game at http://localhost:8000

The game that is on this branch now is an older one. `README.md` describes it, and has to be rewritten in step 1.
