# 12. The fourth round: one decision at a time

**Files 10 and 11 are built and reviewed, and they are good. This is the round to do now,** and then `13-court.md`. The owner has tapped through the drawings, and likes them. Where it differs from files 1 to 11, it wins.

The owner, with five screenshots of round two: *"We're trying to fit too much into 1 screen. We should separate decisions out into screens within reason so they aren't cramped so much. Also with the court notice, they can be removed (I want wrestlers court back though!) and the receipts on the wall, I think should be a handwritten message stuck to a notice board or something."*

**The drawings are in `mock/round-4.html`.** Open it and tap through it, or add `#all` to see every screen side by side. Copy its layout and its styles. The words in it are examples: take the real ones from the season.

**This round changes no rule and no number.** The seats answer the same questions, with the same answers, and an old replay code plays the same season. Court is the round after, in `13-court.md`.

## 1. The rule for every screen

1. **One question on each screen.** If there are two headings that ask something, it is two screens.
2. **Nothing scrolls** at 390 × 664, except "How it works", the whole list on the last page and a long list of old notes. Take *Scroll down* out everywhere else, by making it fit.
3. **No more than four answers, or six faces.** One answer to a row, with its price on the right. No rows of three small boxes with text in them.
4. **A tap on an answer goes on to the next question.** No answer has to be chosen and then confirmed, apart from the ones that can't be undone: a call, and pinning a note up. Every step has *Back*, and going back shows what was chosen.
5. **What an answer costs is next to it,** in one line, and nowhere else.
6. **An ordinary day has no more than three taps more than it has now.** Count them in the same season before and after, and put both numbers in the pull request.
7. The picture shows. At least a quarter of the screen is the place, and not words. The room and a screen of six faces are let off.

## 2. The morning

It was one long page. It is up to three short ones.

| Screen | What is on it |
|---|---|
| **Where you woke up** | The bed, the car or the shared room, and one thing that happened there. Then only what is about you: your case has been moved, or what was in theirs |
| **The Courier** | One headline and no more than two lines. The headline is the biggest thing that everybody knows: somebody gone, caught, dropped, the belt, the truck. Last, one line about the town |
| **The notice board** | Only when somebody has put something up since you last looked |

- **Take the small court notices out,** with `notices` in `story/match.js`. Keep the list. Court will use it.
- Nothing is said twice. If Silk's note says that you hurt him, the paper doesn't.
- What you notice about somebody (`sight()`) goes under their face when you talk to them, in *You remember*. It isn't news.
- The page about the call, on the night it starts, stays.

## 3. The room

**This replaces section 1, number 4 of file 10.** It doesn't squeeze the faces in. It moves everything else out.

| Stays in the room | Where the rest goes |
|---|---|
| Your match, in one sentence, with who counts it | **The card,** on the blackboard in `board.jpg`: every match and who counts. Under it, the tin, the bank and what is wanted tonight. *What went wrong* is one tap further |
| The money, as one line and a bar | |
| **Six faces,** twice the size that they are now, with one short line each | |
| A label on the picture of whoever has the tin, the keys, the belt or the shirt. If it is you, it is in the *You* box | It replaces the row of three boxes |
| Three boxes: **The cars, The board, You.** Each says what is new in it, in two to five words | Everything about cars; pinned notes; your scores, body, cash, debt, case, call, receipts and what you came for |
| Go to the ring | *How it works* and *Start a new season* go at the bottom of *You* |

- The town and the jokes about what people are doing go under a face, in the paper or on the road. They don't go in the room.
- A dot by somebody's name means that they want a word.
- **The cars** asks one thing: *Who rides with you?* It shows your car, the people who are free, and what each of them would bring. Tapping one goes to them with the ride already offered. Once you have somebody, it only shows who is with whom.
- What the National wants tonight is on the card, and at the garage.

## 4. Talking

First the face, what they say, and four rows: **Hear his offer** (only if he has one), **Offer him something, Ask him something, Tell him something.** The page with the two sides of a deal comes after *Offer* or *Hear*, and has nothing on it about asking and telling. Their profile opens from the face.

Asking and telling already go one question at a time. Give them rows in place of boxes. Tapping the wrong row and going back never costs a conversation.

## 5. Turning in

It was one page with five decisions on it. Each of these is a screen, and each is left out when it doesn't apply:

1. **Where will you sleep?** Up to three rows, with prices.
2. **When Vic is asleep.** Only if you chose to share. Look in his case, or leave it.
3. **Your case.** Only when packing is allowed.
4. **Who gets the tin tomorrow?** The faces, with their Word. Say who can't have it, and why.
5. **Anything else?** The big button is **Lights out.** Under it, *Ring the office*, if you have your call, and *Write a note*, if you have a receipt. If you have neither, there is no such screen, and the last answer ends the day.

- **Ring the office** opens a screen that asks whose case is packed, and then one that says what happens if you are right and if you are wrong. Only that one has the red button. *Put the phone down* costs nothing. It is never on the same screen as anything else.
- **Write a note** shows the note before you put it up. See section 7.
- Everything is still sealed as one answer when the day ends, so a save opens where it did before. If the game is closed halfway through, it opens at the first of these again. That is all right.

## 6. The garage

It has up to six lines to read and four buttons. Make it three steps:

1. **The garage.** They go in for the coffees. *Walk over to the phone. Go in and help. Sit with the car.*
2. **One call. Who to?** The National, or the bank. A number that can't be rung tonight is there, with the reason on it.
3. **Ring the National?** What he wants, your case, what you owe, what you came for, and who is left here. The red button is on this screen and on no other.

*Walk away* and *Put it down* go back, for nothing. The clock doesn't run.

## 7. The notice board

**A receipt that is pinned up is a handwritten note, on a cork board, in the words of whoever wrote it.** It isn't a sentence from the game about a note.

- One to three on the screen, the newest at the top and the biggest. Tap a small one and it changes places with the big one, as in the drawing. The big one is never under 18 pixels, and the small ones can be. Older ones are behind *Older notes*.
- Under them, in the game's own words, only what it did, and only if it is new: *Silk's note cost you 2 Word. The boys believe you less now.*
- **Everybody has their own handwriting.** The seven are in `screens/fonts/hand/`, with their licences: Vic, Nothing You Could Do. Silk, Homemade Apple. Colt, Gochi Hand. Birdie, Shadows Into Light. Ox, Just Me Again Down Here. El Presidente, Permanent Marker. You, Reenie Beanie. Dark brown on pale paper.
- Every note is signed. The handwriting is never a clue to something that isn't.
- For a screen reader, a note is ordinary text.
- **Pictures.** The owner may make a cork board, for `art/places/corkboard.jpg`. If it is there, use it. If it isn't, use the plain one in the drawing.
- **The paper is the owner's own torn slip, with the thumbprint:** `art/items/note.webp`, cut out of `art/items/receipt.jpg`. Every note is written on it. The words go above the thumbprint and the name goes beside it, and nothing covers it. The picture is 600 by 601. The print starts 360 rows down, so the writing ends above that. If a note is long, stretch only the plain middle: keep the top 180 rows and the bottom 261 (`border-image-slice: 180 0 261`). Never squeeze it: for a small note, make the whole slip smaller. If a hairline shows where the parts meet, overlap them by a pixel. If it still doesn't fit, cut the words. The print is the same on every note, so it is never a clue.

**The words.** `{X}` is who it is about, or *You*, when it is about the player. Everything is in the past tense, so that one sentence does for both. `{said}` and `{did}` are in the second table. These can be edited, but a note can only say what the receipt proves, and add a joke about the person writing it.

| | A packed case | Hurt on purpose | Tried to leave them | Named them to the office |
|---|---|---|---|---|
| **Vic** | I looked in {X's} case for a pen. {He} had packed. There was a pen as well. | {X} hurt me on purpose on {day}. I have been hurt by professionals. | {X} tried to leave me at a garage on {day}. I noticed sooner than I did the last time. | {X} had the office go through my case. It was empty. They folded my shirts better than I do. |
| **Silk** | {X} had packed. I saw it myself. The folding was a disgrace. | {X} hurt me on purpose on {day}. I do not wish to discuss it. Ask me anything. | {X} tried to leave me at a garage on {day}. Me. At a garage. | {X} sent the office to look in my case. They found hair lacquer. They found a lot of hair lacquer. |
| **Colt** | Sorry to put this up. {X's} case was packed when I looked. Sorry for looking. | {X} hurt me on {day} and {he} meant it. I said thank you afterwards. I don't know why. | {X} tried to go without me on {day}. I had thought of something to talk about and everything. | {X} told the office that I'd packed. I hadn't. I've only got two shirts and I was wearing them. |
| **Birdie** | {X's} case. Packed. I'm not cross. I'm just telling everybody. | {X} hurt me on purpose on {day}. My turn next. | {X} tried to drive off without me on {day}. I know which car it is, and I own a spanner. | {X} had my case opened. Empty. I'll take an apology or a match. |
| **Ox** | {X's} case was packed. I saw. | {X} hurt me on {day}. On purpose. It worked. | {X} tried to leave me on {day}. I'd got {him} a coffee once. | {X} said I'd packed. They took everything out to look. It didn't take long. |
| **El Presidente** | Citizens. {X} had packed. El Presidente saw it with both eyes, through both holes. | {X} hurt El Presidente on purpose on {day}. There will be a plaque. | {X} tried to leave El Presidente at a garage on {day}. The garage has asked him back to open it. | {X} had the case of El Presidente searched. It was empty. He has forgiven the office. He is thinking about {X}. |
| **You** | {X's} case was packed. I looked. | {X} hurt me on {day}. {He} meant it. | {X} tried to leave me at the garage on {day}. | {X} told the office that I'd packed. I hadn't. |

| A broken promise | |
|---|---|
| **Vic** | {X} said {he}'d {said}. {He} {did}. I've been married, so I kept the date. It was {day}. |
| **Silk** | {X} said {he}'d {said}. {He} {did}. And I was wearing my good shirt. |
| **Colt** | {X} said {he}'d {said}, and then {he} {did}. We'd shaken on it and everything. |
| **Birdie** | {X} said {he}'d {said}. {He} {did}. Next. |
| **Ox** | {X} said {he}'d {said}. {He} {did}. I don't say much. I'm saying this. |
| **El Presidente** | {X} said {he}'d {said}. {He} {did}. Under this government, that is a crime. |
| **You** | {X} said {he}'d {said} on {day}. {He} {did}. |

| The promise | {said} | {did} |
|---|---|---|
| care | look after me | dropped me |
| stay | stay down | got up |
| light | cover me light | held me down |
| quiet | keep it between us | put it on this board |
| straight | count it straight | bent it |
| bend | bend it my way | didn't |
| pay | pay me ${n} | didn't |

Any other promise in the game that can be broken needs a row. When a note is about the player, it is *you, your* and *you'd*.

## 8. Everywhere else

Go through every screen with section 1. These don't pass now: the board, *You give* and *You get*, the page about a car, the road when its details are open, the route, and "Why it ended this way". The match itself already asks one thing at a time.

## 9. Left over from the third round

1. **A saved season changes when the rules do.** The third round kept the key `receipts-call-2`, so a season from the round before was played again under the new rules. In a check of 40 seasons stopped on night 5, 24 came back with different results, or with nights missing, and nothing said so. **Whenever a round changes a rule or a number, change the key, and offer a new season.** The copy that the owner plays already uses `receipts-call-3`, so keep that for this file, and use `receipts-call-4` for court. A replay code needs the same: an old one should say that it is from an older game.
2. **The count of three shows the table where the money is counted.** `count.jpg` is for the tin. Stay on `ring.jpg` for the referee's count.
3. **How it lands has to fit the move.** *Vic's headlock. Both feet down quietly* is a landing, and nobody has left the ground. Give holds and strikes their own lines, apart from throws and dives. The rule stays: a liberty and an accident have the same line.
4. **Put back the look, after a kick-out,** when they had promised to stay down: *Vic looks at the shirt. He looks at you. This wasn't what you said.*
5. **The page about the call** is one paragraph of 80 words. Say it in two short screens: what the job is, and what you need for it.

## 10. The checks

Add these to `tools/ui.js`, at 390 × 664 and 420 × 790:

1. No screen scrolls, apart from the three in section 1.
2. No screen has more than one heading that ends in a question mark, more than four rows, or more than six faces.
3. The red button that spends the call is never on a screen with any other choice, apart from going back.
4. *Back* from every step at night and at the garage gives the same screen, the same choice and the same page of what everybody knows.
5. A replay code made before this round gives the same season after it.
6. Every note in section 7, about each of the six and about the player: right words, nothing left in curly brackets, under 30 words, and it fits on the paper.
7. No note says anything that the receipt doesn't prove. The page of somebody who isn't told about a receipt is the same as before.

Then play one night, and answer from the screen alone: who has the tin, who is free to ride with you, what does Silk say you did, and what will the call to the office cost if you are wrong?

Put pictures of each new screen in the pull request. Then go on to `13-court.md`.
