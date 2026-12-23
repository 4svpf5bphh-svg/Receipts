# Receipts: start here

A betrayal game about wrestlers on the road in December 1984. Solo for now, on a phone, against NPCs whose seats friends can take later.

**The job is to build the game in `spec/`.** Read it in this order:

1. `spec/1-rules.md`: the whole game. It wins if anything disagrees
2. `spec/2-seats.md`: how the five decide
3. `spec/3-screens.md`, with `spec/mock/index.html`: what the player sees and does
4. `spec/4-build.md`: what to keep, the steps, the tests, and what we will check
5. `spec/5-features.md`: what is in, and what was turned down
6. `spec/6-words.md`: how it sounds, and the writing that can be reused

**Step 1 is built, and the owner has played it. What is left of it, one round at a time:**

7. `spec/7-fixes.md`: what they didn't understand, the last page, and the humour. **Done, and reviewed**
8. `spec/8-more-ways.md`: more ways to play. **Done, and reviewed**
9. `spec/9-el-presidente.md`: a seventh wrestler. **Done, and reviewed**
10. `spec/10-third-round.md`: faults, the balance and the last page. **This is the round to do now**
11. `spec/11-ring-and-profiles.md`: the count, real wrestling moves, and a page for everybody. **In the same round**

Where files 8 to 11 differ from files 1 to 5, they win, and the later one wins over the earlier. When both are in, update pull request 3, and stop.

**Next, and not yet.** Don't start either of these until the owner sends you to it by name:

12. `spec/12-one-thing-at-a-time.md`, with `spec/mock/round-4.html`: one decision on each screen, and a notice board
13. `spec/13-court.md`: wrestlers' court, ahead of the cupboard and the money

Don't start step 2 of `spec/4-build.md` until the owner has played this round.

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
