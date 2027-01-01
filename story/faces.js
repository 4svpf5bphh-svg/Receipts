// The faces that a player can pick. The picture is art/faces/<id>.jpg. A new one goes at the end, and FACES in rules/table.js goes up by one.
// Any of them can have any ring name, and be a babyface or a heel. `he` is what the others would call them, and it has to match the picture.
export const FACE = {
  you1: { he: 'he', looks: 'Long at the back, with a leather waistcoat', line: 'The waistcoat’s leather. It’s starting to look as if you are.' },
  you2: { he: 'she', looks: 'Dark curls, and a shiny blue jacket', line: 'They can see the jacket from the back row. That’s what it’s for.' },
  you3: { he: 'he', looks: 'Shaved head, black beard and a yellow vest', line: 'The vest used to be white. Nobody’s sure when.' },
  you4: { he: 'she', looks: 'Long blonde hair, dark eyes and black leather', line: 'The eyes take an hour. They’re still there in the morning.' },
  you5: { he: 'he', looks: 'Black hair, and a blue tracksuit', line: 'The tracksuit’s for warming up. Nobody has ever seen you cool down.' },
  you6: { he: 'she', looks: 'A long plait, and a strapped neck', line: 'The strapping was only for one night. That was in October.' },
  you7: { he: 'he', looks: 'A flat-top, and an orange jacket', line: 'The jacket’s orange, so that they can find you if the lights go.' },
  you8: { he: 'she', looks: 'A black fringe, and a red checked shirt', line: 'The sleeves came off in a match. It wasn’t your match.' },
  you9: { he: 'he', looks: 'Slicked back hair, an earring and a green shirt', line: 'The hair went in on Monday. It’ll come out on Sunday.' },
  you10: { he: 'she', looks: 'Short spikes with a white streak, and a silver jacket', line: 'The streak’s on purpose. So is the look.' },
  you11: { he: 'he', looks: 'Grey hair, and an eyepatch', line: 'You’ve told four people how it happened. That’s four different ways.' },
  you12: { he: 'she', looks: 'Big curls, a headband and a pink jacket', line: 'You take a class on Tuesdays. Nobody has finished it yet.' },
  you13: { he: 'he', looks: 'Brown beard, a leather waistcoat and a towel', line: 'They asked you to smile for the photograph. This is the one they kept.' }
};
export const PICK = {
  start: ['And what do you look like?', 'Any of them can be a babyface or a heel. You can change your mind later, on the page about you.'],
  late: ['What do you look like?', 'There are faces to pick from now. Nothing else about your year changes.'],
  change: ['What do you look like?', 'It’s only the picture. They’ll all remember what you did.']
};
