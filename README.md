# Receipts

December 1984. Seven wrestlers, ten shows and one job at the National. You have until Christmas to pay $270. To leave, you need a passenger, a case packed on an earlier night and enough company property in the car. The National wants $450 on nights 3 and 4 and $350 from night 5, less $10 for each point of Over you have. Your passenger can make the same call.

## Play The Call

Use a recent Node.js (tested with Node 24). From this directory run

```sh
node tools/serve.js
```

Open [localhost:8000](http://localhost:8000) in a browser. If that port is busy, run `PORT=3100 node tools/serve.js` and open [localhost:3100](http://localhost:3100). The helper only serves static files on this computer. The game itself is plain HTML, CSS and JavaScript with relative paths, local art and fonts, and synthesised sound. There is no install or build.

Pick who you owe and keep one of the two envelopes. Choose your finisher. The ring name, hometown and move name are optional. Open **You** and **Who’s who** or tap a portrait during a conversation to check the programme without spending a visit. Tap Vic on the first evening. Tap a slot to change the deal or ask him a question. Tap your match or the money bar to see the card. Your last pick submits it. Check **The cars** for rides and **The board** for signed notes. At bedtime you can go back through your choices until the last answer. Closing the game mid-draft returns you to the first bedtime question.

Cars and packing arrive after the first show. Agree a ride before the bell. On nights three to nine, one call takes everything in the car. Two calls to the National catch everybody who rang it. Spend your one call at the bank to protect the tin or ring the office at night to have a case opened. Sitting with the car once or taking the long way in the truck can stop a departure without spending a call. Use **What went wrong** to compare who was nearby.

## How a season ends

There are three things to do: owe nobody, finish on your feet, and get what you came for. All three is a major victory. The first two are a victory. Only what you came for is a minor victory. Anything else is a defeat. If you stay, finishing on your feet means that nobody left you behind and that the company reached what the bank wanted.

The last page ticks off all three. Finished seasons are kept on the phone under **Past seasons**, with the best that you've done with each reason.

## Fans

Each point of Over is $5 in every envelope and $10 off what the National wants from you. Something big is up 1 Over if they catch you and down 2 if they drop you. Two safe matches running cost 1.

## Wrestlers’ court

After shows five and eight Rev hears a minor charge. Both pleas cost $5. Pleading guilty adds 1 Word. Write a name after voting for the tin, or pass. Two nominations can bring somebody to court the next morning. Ties go to the lowest Word. If the office caught that wrestler overnight, the trial is off.

Tap the court line in the room to review the defence and testimony. A receipt on the bench is spent without costing anyone Word. You can bargain for votes before the show. Everyone except the accused votes with their match card. The hands become public afterwards. Three open the case. A packed case costs the accused all Word and the chance to leave. Each raised hand earns 1 Word. If it’s empty, the accused gains 1 Word and everybody with a hand up loses 1. The accused can sentence the witness who spoke against them.

The ending reveals the names and the contents of cases that stayed shut. Where a false statement changed a computer juror’s hand, the report compares that decision with the same juror voting without that statement.

## The cupboard and the ring

The cupboard opens after shows 2, 4, 6 and 7. The razor and pictures to sign are always there, with four other things. A robe, a tape, boots, pictures or a padlock can be bought for somebody else. After the envelopes, seal one bid or keep your cash for the next payment. Your programme records what you wear and what you’ve learned. Your own page also has your bag. On training mornings, look for Rev’s mattress in the room. You can ask your opponent to put a cage or a dog collar on the poster from show 4. At Dry Fork, each wrestler writes a name for the finish in the barn.

## The man from the office

On shows three and six you can spend 1 Office to recommend a push or a burial. The slate lends $20 at a time when you’re short, with $10 coming out of each envelope. You can choose what the crowd calls you after the first envelope, then turn once after stealing a win. When the company is close to the bank’s mark, you may be asked to put money in the hat.

## The nights that come once

Show 7 is tag night: your partner reaches for you, and you can take the tag or let them reach. After show 8 you can ask to go home for show 9. After show 9 everybody writes a name, and the two with the most are in Loser Leaves Town on the last night. When a winter season is over, “Carry on in the spring” starts a second one with the same people, the same grudges and up to $150 of what you owe.

## Save and replay

The browser saves locally at each choice under `receipts-call-11`. Reopen the same address to resume. An older save restarts with a notice. Replay codes start with C11. or R11. Private browsing may discard the save.

**Copy the season** on the last page includes a code on the last line. Replay that line using the same version of the game.

```sh
node tools/replay.js CODE
```

The code contains the seed, setup and answers. It keeps the chosen move and omits custom programme text. **Go again** asks first, then starts another season. For a repeatable opening, use a fresh browser profile with a seed such as `/?season=1`.

## Checks

- `npm test` checks the rules, privacy, NPC replacement, dialogue, replay, four reachable garage outcomes and 2,000 random seasons.
- `npm run seasons` plays 4,000 seasons per player strategy against the six seats. It prints outcomes, the eight aims and a sample of first decisions. The careful strategies use controlled readings of the cases for comparison. The game never gives the six these readings.
- `node tools/garages.js` replays the same garages on nights four, six and eight for each available decision.
- `node spec/sim.mjs step1` runs the design's reference model for The Call. `node spec/sim.mjs` runs its full reference model. Both are independent of the playable game.
- With the static helper running, `node tools/ui.js review` plays four seasons and a muted missed-payment scenario by touch in Chromium at 390 × 664 and 420 × 790 and writes the review pictures. Omit the directory to leave the pictures alone. The test host needs Playwright and Chromium. Use `NODE_PATH` for an external Playwright installation, `CHROMIUM` for a browser executable and `URL` for a different local address.

- Run `node tools/office-ui.js` for the office screens, or `node tools/money-ui.js` for the cupboard and match screens. Run `RECEIPTS_ROUND=office npm run seasons -- 4000` for the office balance comparisons.
- Pass an output directory to either touch script to save screenshots at phone size. Use `RECEIPTS_ROUND=money npm run seasons -- 4000 'money: buy what you can' 'money: buy nothing'` for the paired spending comparison.

## Source

The design and build order live in [spec](spec/4-build.md). `rules/tour.js` asks one seat at a time. Each seat sees its own page. `seats/` supplies the other six answers, `solo/` handles saves, `story/` supplies the words and `screens/` handles the phone. The tuning tables are `rules/table.js` and `seats/temper.js`. The three typefaces retain their licences in `screens/fonts/`.
