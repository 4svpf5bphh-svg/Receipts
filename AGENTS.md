# Receipts: start here

Read `HANDOVER.md` before you do anything. It says what this is, where everything is, what comes next and the rules to keep. Update it with every push.

If you've been asked to play the game and report back, read `playtests/brief.md` and do only what it says.

## Never

- Never build a screen that's a paragraph with a list of answers under it.
- Never let the words, the picture, the numbers or the timing give away a lie, or tell a liberty from an accident.
- Never let a computer's seat know or do something that a person in it couldn't.
- Never add a server, a database, an account, a library, a build step or analytics.
- Never put a key, a password, a personal detail or a real person's name in this repository. It's public.
- Never generate or download pictures. Use `art/`, and ask for what's missing.

## Commands

    npm test                          every check
    npm start                         the game, at http://localhost:8000
    node tools/play.js start apple    the game at a terminal, as words
    npm run seasons -- 100            seasons played by the computer
    npm run right -- 100              is being right about people worth it?
