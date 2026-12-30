# Six shows: the look of the solo game

The owner played the first night with the computer’s mates. The game’s right, and it’s lost its looks: “There’s a lot more banners now, rather than the wrestlers’ pictures where you can go and tap on them.”

That’s fair. The solo game uses the bone ticket (`.tk`) once a page, to move on. The six shows use it for every answer, so there’s a wall of them where the faces ought to be, and one night is a queue of about twenty forms. This puts the wrestlers back in the room. **The owner has seen the mock-up and likes it.** It’s the target.

- **The mock-up** is `spec/look/`. Run `node tools/serve.js`, open `http://localhost:8000/spec/look/` at 390×844, and play its night through before you write anything. `spec/look/pages.jpg` has sixteen of its pages.
- It’s a drawing. Its people, words and sums are samples, and some of it isn’t possible in the real rules. Section 7 lists where. **Where they differ, the rules win, and the layout stays.**

**Branch.** `codex/look`, from the latest `claude/project-thread-zoc9u0`. If it’s already there, carry on with it. **BASE** is the commit you branch from: write it at the top of `HANDOVER.md`. Push before you build. After each section: tests pass, commit, push, and bring the list at the top of `HANDOVER.md` up to date.

**What changes.** `screens/mates/`, a few new classes, a few short labels in `story/mates/`, and the tests and tools that walk through the pages. **What doesn’t:** `mates/`, every number, what each choice does, the lines already written, and the whole of the solo game. No sheet has anything on it that it couldn’t have had at BASE.

## 1. Four rules for every page
1. **One ticket at most**, last on the page, and it only ever moves you on. Answers are `.row`, faces, or the split bar (`.pick` in the mock-up).
2. **If a choice is a person, it’s their face.** Never a list of names. No “More names” button.
3. **The solo game’s own pieces**: `.head`, `.poster`, `.crew`, `.spots`, `.pips`, `.who`, `.goal`, `.rem`, `.say`, `.beats`, `.bars`, `.paper`, `.sum`, `.table`, `.meter`. `.six-list` goes. The new ones are in `spec/look/look.css`. Copy them in so that they can’t reach a solo page: `.car`, `.note`, `[aria-pressed]` and the rest only count inside the six shows.
4. **Picking doesn’t jump.** Tap a split bar, a bed or a bid, and the page is drawn again without the slide, at the same scroll.

## 2. The night, in order
**Tonight** (`card`). The poster: you against them, both faces, the stamp for how you’re booked, the belt match underneath. Two or three `.tags` under it: where you are in the line, who’s in court, why the belt match is what it is (`bookingReasons`). The line of prose for the visit goes here. If you’re off the card, the belt match gets the poster. Ticket: “Go in”.

**The room, before the doors** (`first`). One room, and everybody’s in the same place in it all tour.
- Your mates across the top, big. One takes the whole width; two are side by side, as drawn; three are three columns, with the name under the face. Whole names, wrapped and never cut.
- The five computer wrestlers under them. “Champion” on whoever has the belt, mates as well.
- Under each face, one true thing that you’re allowed to know, first that fits: you’ve written to them, you’ve got them tonight, up in court, what you’ve done with them tonight. Otherwise nothing.
- `.spots`: Booker, Microphone, Referee (only when `canBuyRef`), Board. Then Mrs Lamb as a row, and Strapping as a row if you’re hurt.
- The pips, for three things. Money in the bar at the top is what’s left after tonight’s envelopes and bids.
- Ticket: “That’s me”. In the darker colour while you’ve still got time.
- Funeral, doctor and sitting out come first, as now, with rows. If you’re out, the faces are dimmed and the ticket works.

**A person** (`person`). Their face, what they are to you tonight, and a line. Then the four talking buttons, always the same four in the same order: Hang Out, Talk Business, Stir It Up, Money & Favours. Each says what it’d actually do with this person tonight, or why it can’t.
- What’s behind each one comes from `envelopeChoices` and `npcOptions`, grouped as they are now. If there’s one thing behind it, it does it. If there’s more, a page of rows, four at most.
- A computer wrestler answers there and then, on the same page, in place of their line. No page of its own.
- Calling in a favour: choose what (stay down, vote, ride and so on), and any detail on the paper.

**The envelope** (`write`). A sheet of paper with what you’re asking written on it in a sentence. Under it, split bars:
- The detail, if there is one: which vote, how much, how you’ll work it.
- “What’s in it for him?” Nothing, a favour, $10, $20, $30. What you can’t afford is off. Leave the bar out when you’re paying somebody back or calling in a favour. Asking somebody to lie down can’t be for nothing: no “Nothing”, none chosen for you, and the ticket’s off until you choose.
- The paper changes as you tap. One line under each bar says what it means.
- Ticket: “Seal the envelope”. Then the room, with a small envelope on their face.

**Stir It Up.** From the person who’ll hear it. First, the others’ faces: who’s it about? One that you know something true about is lit. Then three or four rows, with “True. You found this out.” under the true one, as now.

**Booker, microphone, referee, Mrs Lamb.** Their place, a line, and rows. The tin as it’s drawn, with the lot’s picture.

**What’s changed** (`changed`). One page at the start of the second visit: the visit’s prose, then the news, each with the face it’s about. Ticket: “Back in”.

**The room, before the bell** (`second`). The same room. Anybody who’s written to you is lit, with an envelope on them and “Has written to you”. When you’ve answered, it says what you said.
- `.spots`: Court, Your match, Tonight, Board. Lit until they’re settled, then ticked. Leave out what you haven’t got tonight.
- The ticket names the next thing that isn’t settled and takes you there: “Open Dora’s envelope”, “Then 4 more”. When everything’s settled it’s “Ring the bell”. So somebody in a hurry can do the whole visit with one thumb, and somebody who isn’t can go round the room in any order.
- Computer wrestlers have a line for you, and no buttons.

**Their envelope** (`reply`). Face, their line, the letter on paper, what it costs or gives you in a `.rem`, and rows for the answers. Then the room.

**Court.** Whoever’s up, by face, the charge, and rows.

**Your match** (`plan`). One page in place of four. Four split bars: how you’ll work it, how rough, the finish, if they cross you. It opens filled in with the defaults there are now. One line under each says what the chosen one does, with its numbers. At the top, their face, how you’re booked, and what you’ve told people: “You told Walt you’d stay down.” Ticket: “That’s the plan”.

**Tonight** (`night`). One page in place of three. Your Body, three beds as rows with the price on the right, then who’s in the car, by face, with “Just you” last. Four faces go two and two. The bill, if one’s due: what you do if you can’t cover it. You only share if you pick each other, so say that, and give both prices: never promise the lower one. The ticket’s off until there’s a bed and a car.

**The match.** The same pages, the same words and the same count, in `.beats`, with both faces and the crowd across the top (`.bars`). See section 4. The answer to “who won” is big (`.wide`).

**The paper** (`pay`). A headline about the belt, every result with its stars, yours in bold. Under it, your money as `.sum`, what they said to your envelopes, court, the tin, the night and what you learned, each in a `.goal`, and only the ones that happened.

**The Board.** Nights as champion, by face. The line. Next show in a `.goal`. “Copy the show” is a row. From the room, the same place shows tonight’s card and the line.

**The rest.** The lobby, setting up, who’s here, About you and the last page follow section 1. Babyface or heel, and why you need the money, look as they do when a solo year starts. The last page has the winner’s face, everybody’s nights by face, then the lies.

## 3. Answers in any order
Now you can open envelopes in any order, and change your mind.
- What you can say to one depends on every other one you’ve said yes to, whichever came first: `optionsForReply` with all of the others. An answer that’s off says why: “You’ve promised Walt the opposite.”
- Changing an answer keeps the rest. Only what it’s made impossible is cleared (a vote, a finish, a car), and that spot lights up again.
- A promise that you mean fixes the vote, the finish, the plan or the car, as now. Show it chosen, with the others off, and say who you promised. A promise you don’t mean leaves you free, and the page still reminds you that you made it.
- **Settled** comes from the sheet that’s already saved: all four parts of `plan`, `vote`, a bed, and `ride` (null is “just you”; missing is unsettled). No new fields go to `seal()`.

## 4. What the match may show
- **The crowd.** You only know the stars it ends with. One star at the opening. Halfway there on every page before the first cover. Half a star short from the first cover on. All of them with the result. It goes by the kind of page, never by who’s winning.
- **No body bars in the ring.** The mock-up has them. A mate’s Body is private, and yours isn’t worked out page by page. Leave them out.
- The bar at the top keeps to section 1.4 of `spec/24-six-words.md`: what you walked in with, until the pay.

## 5. The tour that’s under way
The owner’s in the middle of one. A save from BASE, on any page at all, opens on the nearest new one with nothing lost: `people`, `ask`, `value`, `give`, `cash-offer`, `npc`, `npc-work`, `answer`, `booker`, the stirring pages and so on to `first` or the person; `work`, `rough`, `finish`, `cross`, `bed`, `ride`, `bill`, `review` to `second`; `reply` and `court` to themselves. `you` keeps where it came from. The draft’s kept. Every new page reloads where it was, with the picks that were on it.

## 6. Size
- At 390×844 with three of you, both rooms fit without scrolling. At 375×667 they may scroll a little, and the ticket stays in sight (`keep-action` does that in the solo game). The plan and the night can scroll: same again.
- Nothing scrolls sideways, with four of you, 18 capital Ws for a name and El Presidente in the room. Everything you tap is 44 high.
- Taps: half of visits 14 or fewer, none over 25, as before. It ought to come down.
- Faces have a name for a screen reader. Split bars say which one’s pressed.

## 7. Where the mock-up isn’t true
- It shows Walt’s Body, and says that Dora bought the tin. The game only tells you if **you** did: “It went for $14. Not to you.”
- It drops the motel to $6 as soon as you pick somebody. They might not pick you.
- It lets you say yes to two promises that can’t both be kept.
- Asking for a vote is under Talk Business. It stays under Money & Favours.
- Its story page has one story each about four people. The real one is section 2.
- Its money adds up to a total. Yours might not, with loans and envelopes coming back. “In your pocket” goes in a box of its own unless the lines really add up to it.
- No $30, no strapping, no doctor, no bill, no favour called in, nobody hurt. They all need a place.

## 8. Checks
You run these, look at the pictures, and fix what’s wrong before you say that it’s finished.
1. `node tools/check.js BASE`: all of it, with `tools/mates-browser.js` and `tools/mates-page-cases.js` walking the new pages. Don’t loosen anything that they check now.
2. **New, on every page they reach:** one `.tk` at most, and last. No `.six-list`. Every button that names a wrestler has their picture. No button under 44 high.
3. **Solo hasn’t moved.** Pictures of thirty solo pages at BASE and now, at both sizes, the same to the pixel.
4. **`git diff BASE -- mates rules seats solo` is empty.**
5. **Any order.** 500 second visits with two or three envelopes, answered in every order and with one answer changed: every sheet passes `validateSheet`, and the same answers make the same sheet.
6. **Old saves.** One from BASE on every kind of page, at two, three and four of you. Each opens, loses nothing and finishes the tour.
7. **Nobody’s secrets.** The room, the match and the paper use only `view`. A mate’s hidden numbers change and the page doesn’t.
8. **Look at it.** Every kind of page at both sizes, with two, three and four of you, beside the mock-up. Look at every picture yourself. If it looks like a form, it isn’t finished.
9. Then play a whole tour by hand, at 390×844, and read it.

The order to build in: sections 1 and 2 as far as the first room and the envelope; the second room with section 3; the match, the paper and the Board; the rest with section 5; then the checks. No file over 300 lines. The report goes at the top of `HANDOVER.md`, under forty lines, with the taps, the page files to update, and anything here that turned out wrong.
