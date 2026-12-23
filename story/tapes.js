// The three entrance tapes. They all do the same for you. It is only what the crowd hears.
export const TAPES = {
  fast: { n: 'The fast one', t: 'Dutch\'s cousins are a brass band. On the day that they recorded it, they had a train to catch.', in: ['Your music comes on, and you have to walk quicker than you meant to. You are in the ring before they have finished looking round.', 'They know your music now. They clap along, and they get faster, and so do you.'] },
  slow: { n: 'The slow one', t: 'The same band, at a funeral. By the end, people take their hats off.', in: ['Your music comes on. It is so slow that you have to stop twice on the way, and wait for it. Somebody takes his hat off.', 'Your music comes on, and the hall goes quiet by itself. Two old men stand up, and then can\'t think why.'] },
  nasty: { n: 'The nasty one', t: 'The same tape as the fast one, but somebody trod on it. It sounds like a brass band being chased.', in: ['Your music comes on. It has been trodden on, and it sounds like it. A dog outside starts up, and doesn\'t stop.', 'Your music comes on, backwards for a bit, and then forwards. Two children go and stand behind their dad.'] }
};
/* the one that you bought, from the answers that you gave. The rules don't need to know which it was */
export const tuneOf = save => save.answers.filter(a => a[0] === 'morning' && a[1]?.tune).at(-1)?.[1].tune || 'fast';
