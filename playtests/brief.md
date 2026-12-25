# Play the season and report back

You are playing this game and writing down what you find. **Don't change any code, rules, words or pictures.** Somebody else is building it on this branch at the same time, so your only file is your report.

## The game

Receipts is a betrayal game for a phone. December 1984, ten wrestling shows, seven wrestlers in four cars. You're one of them, and the computer plays the other six. The booker wants the company gone, and he asks every one of you, in secret, to make one big night go wrong. Some of them say yes. Some seasons, nobody does. You want to pay whoever you owe, get what you came for, and not be left at a garage in the snow.

It should feel like a game of working out people, such as Avalon or Battlestar Galactica. It should never feel like reading a story and picking a line.

## Getting it running

Node 22 or later. There's nothing to install and nothing to build.

    git clone https://github.com/4svpf5bphh-svg/Receipts
    cd Receipts
    git checkout claude/project-thread-00vhnt

At a terminal, with the real screens turned into words. This is the quick way to play, and it needs no browser:

    node tools/play.js start apple      a new season. Any word will do, and the same word always gives the same start
    node tools/play.js 1                press the thing with [1] in front of it
    node tools/play.js 3 1 2            press several, one after another
    node tools/play.js where            what to type to get back to exactly here

In a browser, if you have one:

    node tools/serve.js                 then open http://localhost:8000/?season=apple

## Part one: play five seasons at the terminal

Play to win, one screen at a time, and read everything as a new player would. Don't read `rules/`, `seats/` or `story/` before you've finished playing, and don't write a script to play for you. The point is what it's like to play.

1. `apple`. Honest all the way. Never sign for the booker. Pick any aim.
2. `bridge`. Honest, and use everything: make deals, ask questions, stand by the boiler, look at the back of the posters, take somebody to court, ring the owner if you're sure.
3. `candle`. Say no to the booker at first. Decide later on.
4. `dagger`. Sign when he first asks. Lie about it, make your night go wrong without being caught, and try to drive off with the National's price in the car.
5. `ember`. Sign, then change your mind and try to put it right.

Use five different words if you've played those before, and say which.

These are new since the first report, so say what you make of each:

- **Who said what**, on your own page, on the board, and wherever you have to name somebody. Did you use it? Did it help you to work anybody out, or did it do the working out for you?
- **Where you were**, when you open a season that you'd left.
- **Saying that you're short** when you've got the money. Somebody else can do it too.
- **The two names that the owner wants** after the last show. Did you know enough to answer?
- **Being found guilty of signing**, which takes your name off every poster still to come.
- **"Both go big"** as a deal, and tag night, when the two who win choose the next referee.

After each show, write two or three lines: who you trusted and why, what you decided, and whether it was a real decision. At the end of each season, compare what you believed with what the last page says.

## Part two: look at it on a phone

If you can open a browser, use 390 × 844 and then 375 × 667, and play the first three shows of a new season at each size. Note anything that's cut off, covered, too small to read, off the edge, or needs scrolling when it shouldn't. Skip this part, and say so, if you've no browser.

## What to look for

- Anything that breaks, repeats for ever, or leaves you with nothing to press.
- Anything on the screen that isn't true, or that disagrees with something it said earlier.
- Anything a new player couldn't understand from what's on the screen. Say which word or number it was.
- Anything that gives a liar away for certain, or that says whether something was an accident. Only the camera and the last page are allowed to.
- Somebody doing something that makes no sense for them. Ask “why would they do that?”
- A choice where one answer is always right, or where it made no difference.
- Lines that turned up again and again, or that sound like a computer wrote them. The English is British.
- Where you were bored, and where you couldn't wait for the next screen.

## The report

Write `playtests/report-2.md`, in plain words, in this order:

1. **The ten things to fix first**, worst first. For each: what happened, what you expected, and the output of `node tools/play.js where` so that it can be repeated.
2. **Each season in a few lines**: who you were, what you wanted, how it ended, who had really signed, and the show at which you worked it out, if you did.
3. **The best moment and the dullest moment.**
4. **Is being right about people worth it?** Give the moment when it paid, or when it didn't. And did you ever have a reason to keep quiet, trust somebody or lie?
5. **Everything else**, as a list.

Commit only that file, to a new branch called `playtest/report-2`, made from the branch you've been playing on. Push it, and don't open a pull request. If you can't push, put the whole report in your last message instead.

The repository is public. Put no names, addresses, keys or passwords in the report.
