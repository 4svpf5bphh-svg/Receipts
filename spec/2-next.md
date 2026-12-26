# What to build next

Two jobs, in this order: four fixes, and then the summer tour. Read `AGENTS.md`, `HANDOVER.md` and `spec/1-rules.md` first. The writing rules in `AGENTS.md` matter as much as the code does.

Where this page gives a rule, build that rule. Where it gives an idea, a better one is welcome, as long as it does the same job and you say what you changed.

## Before anything else
- **A year in progress has to keep loading.** Somebody is halfway through spring, on the tag night at Kettle Point. New fields are optional. If a rule changes something that a saved year already holds, put it right in `rules/mend.js`. Test years saved at every stage of a night, in both tours, and one saved on the very last page of spring, which now has to be able to go on to summer. Don't change `VERSION` or the save key.
- **It has to work like real wrestling.** The owner knows wrestling, and spots at once when a rule doesn't. Titles change hands on a pin, a submission or a stoppage, one against one. A pin is always counted, one, two, three, and the player waits for it (see “The count” in `HANDOVER.md`).

## Job 1: four things that real wrestling wouldn't do
1. **Nobody's disqualified in a bull rope match.** A dirty move early in one can still get you thrown out: `caught()` in `rules/match.js` only lets the cage and the collars off. Make it no disqualification for both of you, and say so where the screen says what the referee's like.
2. **All four corners of a bull rope match have to be touched in a row.** At the moment each of you keeps every corner that you've touched. Instead, there's one run of corners at a time: whoever's dragging builds it, and if the other one stops them, it goes back to none. The three choices stay: drag them, follow and touch each one quietly on the way past, or the cowbell, which stops a run. A quiet touch builds your own run alongside theirs, which is the famous finish, so that stays the clever way to win one that you were booked to lose. Whoever's booked to win should arrive at the end with three in a row, so that the last corner's still the moment that matters. The page always shows how many each of you has.
3. **Tag matches need partners who do something.** In a real fight at the end, your partner might break up a pin on you at two, and theirs might break up yours. It goes by what they think of you, with the same `trust()` that decides if they'll take a tag. A broken pin is counted, one, two, and then somebody lands on you. And only the one who's been tagged in can wrestle: after your partner takes the tag, something has to tell you that you're back in before you do anything else.
4. **A champion who's stopped by the referee loses the belt.** When Dot stops a title match because the champion's too hurt, the challenger's the new champion, and the old one's owed a return match. `crown()` in `rules/result.js` isn't called for `stop`. The result, the paper and the verdict all have to say it. It doesn't apply in a tag match, where the belt's never on the line.

Each one needs a test that fails without it, and `spec/1-rules.md` brought up to date.

## Job 2: summer
Six shows, which are shows 13 to 18 of the year, in July 1984. These dates are the right days of the week: Friday 13, Saturday 14, Tuesday 17, Friday 20, Saturday 21 and Friday 27 July. The same six towns, in a different order from spring. The last one's Halloway, and it's the big one.

**What it's about: you've got to live with what you've done.** Two people played the first half, and both said that it needs no more big systems, and that what you did earlier ought to matter more. Everything in summer should cash in something that's already there: who likes you, who owes you, who's got a receipt, and what state your body's in.

### Apollo Grant
He joins at show 13 (`JOINS` in `rules/tours.js`). His id is `apollo`, and his three pictures are in `art/faces`. He's a babyface, fifty or so, going grey, with an enormous smile and a gold jacket that's coming to bits, because people pull threads off it to keep. He's been a star everywhere. The big company has lent him out for the summer. He's kind, he remembers the name of everybody's mother, and he hasn't lain down for anybody in nine years. He isn't pompous, and he isn't a joke. His looks and his background never come into it.

**You can't beat him alone.**
- The crowd's there for him, so he's in line for the belt at once. He should usually have it by the third or fourth show, whoever has it when he arrives.
- He's never booked to lose before the last night of the tour. It's in his contract.
- In a real fight, on your own, your chance is next to nothing: 5% or less, and the button says so.
- **Help is what beats him.** Anybody who'll be there for you at the end makes a big difference, and two of them give you about an even chance. `vows` with `help`, and `rules/callers.js`, already do this for one person who offers. Let the player ask: one more thing that Talk Business can be about, when you're facing him, and never a fifth button. Whether they say yes goes by what they think of you, by favours owed, and by receipts. It costs a favour. They might not turn up, and somebody who can't stand you might turn up for him.
- If it's done with help, he takes it well, and he tells everybody that it took three of you. If you did it with somebody's help and then don't pay the favour back, they remember.
- **He never leaves with the belt.** On his way out, a star loses to somebody who's staying. So if he's champion on the last night, he's booked to lose it, and he does as he's told. That makes everybody want to be the one who faces him, and everybody should know it by the fourth show. If he's somehow still got it at the end, he hands it back to the booker, and autumn opens with the belt vacant and the top two in the line wrestling for it at the first show. Nobody waits longer than that for a champion.
- He's gone when summer's over. Anything between him and anybody else is settled or dropped, and nothing in a saved year may break because he isn't there.
- The computer wrestlers live by the same rules. They can ask each other, and ask you, and then you've got to decide.
- He needs all that the others have: a temper, likes, aims, a move that he'll teach, a finisher, voices, things that he does in the middle of a match, two or three things on the road, and what the others say about him. Look at everywhere `matron` appears.

### Injuries that stay
At the moment, everything's healed by the next tour. Wrestle twice on the same injury, and it stays for the rest of the year: it never quite heals, and moves that use it are worth less and riskier. The doctor says so before it happens, never afterwards. The player's page shows it. It's the same for everybody. This is the one that makes somebody change how they wrestle, so there has to be a way to win with bad knees.

### Two different matches
One show in the middle of the tour is **falls count anywhere**, for your own match. There's no ring to stay in and nobody's thrown out. You choose where it goes, from three places in that hall, and each of them asks something different: what it does to the crowd, to your body and to theirs, and who's standing there. The pin's counted wherever you end up.

The last night's main event is **the best of three falls**. The question is what you do with the first two: whether you save yourself, and whether you let one go. Each fall gets a proper count. Think about how it goes with being booked to lose, and with not being able to beat Apollo alone.

Put each of them in the rules the way the others are (`mine` for your own match, and a flag for the main event, in `SHOWS`), and give each of them its name on the poster (`billing()` in `story/kinds.js`). Work out a real wrestling answer for the finish, the referee and the belt before you write any of it.

### The rest of a tour
- `HANDOVER.md`, “Another tour”, lists what a new tour needs.
- The gap between spring and summer: what you do with fifteen weeks off. The four choices can stay, with new words. One of them should be able to look after an injury.
- Summer needs its own road: at least eight new things that can happen, in the way that `rules/spring.js` and `story/spring.js` do it. It's hot. There are fairs, and outdoor shows, and people on holiday. At least three of them should only happen because of something that you did earlier in the year.
- Each of the six reasons (dad, the ex, drink, pills, the business and family) needs its bill for summer, and its line at the end of the tour. What's been lost stays lost.
- Towns remember what you did in spring.
- **Pictures.** There aren't any for summer yet. Use the spring ones wherever there is one, never the ones with snow in, and the calm spring rain for the night drive. Don't make or download any pictures. At the end, write a list of which places would be better with a summer picture.
- **Being champion mustn't run away with itself.** Somebody who goes for the belt should have it for about two or three of the six nights, somebody muddling through for one or two, and somebody who does nothing almost never. `npm run tours` and `play()` in `tools/bots.js` measure it. The bots have to learn to ask for help.

### Leave alone
All of this is wanted, but it's for autumn, so don't start it. Don't build anything in summer that would get in its way.
- **A barn fight,** at Dry Fork.
- **A triple threat,** once, as something the booker's made up.
- **A record of past years,** kept on the phone: who was champion the longest, and how you did.
- **Crews that vote together in court.** Only if it doesn't break the game, so it gets measured before it stays.

Not wanted for now: Loser Leaves Town. Also leave alone playing with friends, and anything on the branch `antigravity/post-office`.

## When it's done
- `npm test`, and `node tools/ui.js 1,4` and `node tools/ui.js 3,6 "" 375 667` if there's a browser to run it in. If there isn't, say so.
- Play it: `node tools/text.js`. Read twenty matches and a whole tour from start to finish, and look for a line that comes round twice, and for anything that a wrestling fan would laugh at for the wrong reason.
- `HANDOVER.md` and `spec/1-rules.md` say what's true now, including the measurements. Take out of this page whatever's been built.
