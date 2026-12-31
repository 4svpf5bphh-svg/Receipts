// Used by the tour audit and by the offline Chromium page checks.
import assert from 'node:assert/strict';

export const sentences = text => text
  .replace(/([.!?]["”’]?)\s+(?=[A-Z“"‘])/g, '$1\n')
  .split('\n')
  .map(s => s.trim())
  .filter(Boolean);

const doubleArticle = /\b(?:a the|the the|the a|(?:crisp|clean|sharp) the)\b/i;
const impossibleLastNight = /\b(?:another (?:night on the tour|hall down the road|show)|(?:the )?next (?:town|show|hall|night|defen[cs]e)|(?:save|saving) [^.]* for the drive|tomorrow|in (?:one|two|three|\d+) (?:shows?|nights?)|due after show [7-9])\b/i;
const weekdays = /\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi;

export function checkWords(text, { show, date, context, label = false }) {
  const message = `${context}, show ${show}: ${text}`;
  assert.doesNotMatch(text, doubleArticle, message);
  assert.doesNotMatch(text, /\b1 nights\b/, message);
  assert.doesNotMatch(text, /[—–]/, message);
  assert.doesNotMatch(text, /[a-z’][.!?] [a-z]/, message);
  assert.doesNotMatch(text, /It’s (?:her|his) now\b/, message);
  assert.doesNotMatch(text, /\{[A-Za-z]+\}|\bundefined\b/, message);
  assert.doesNotMatch(text, /\bbout of the night\b|\bloudest reaction of the tour\b/i, message);
  if (show === 6) assert.doesNotMatch(text, impossibleLastNight, message);
  for (const day of text.matchAll(weekdays)) {
    assert.ok(date?.toLowerCase().includes(day[0].toLowerCase()), message);
  }
  if (!label) {
    // A sentence can start inside somebody's quotation marks: El Presidente: “You’re just in time.”
    for (const line of sentences(text)) {
      assert.doesNotMatch(line.replace(/^(?:[^:“]+: “|["“‘']?)You\b/, ''), /\bYou\b/, message);
    }
  }
}
