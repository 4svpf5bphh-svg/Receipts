// The recorded sounds, where there are any. Without them, sound.js makes its own noise instead.
// The recordings can't go in the repository, so list.json is empty there. The game that people play has the full one.
const HOME = 'art/sounds/';
const got = {}, live = {};
export async function load(A) {
  try {
    const list = await fetch(HOME + 'list.json').then((r) => r.json());
    await Promise.all(list.map(async (k) => {
      const b = await fetch(`${HOME}${k}.mp3`).then((r) => r.arrayBuffer());
      got[k] = await A.decodeAudioData(b);
    }));
  } catch {
    // Whatever didn't arrive is made in the browser.
  }
}
// Says whether there was a recording to play.
export function sample(A, out, k, after = 0) {
  if (!got[k]) return false;
  const s = A.createBufferSource();
  s.buffer = got[k];
  s.connect(out);
  s.start(A.currentTime + after);
  (live[k] ??= new Set()).add(s);
  s.onended = () => live[k].delete(s);
  return true;
}
// One of several, bump-1, bump-2 and so on, and never the same one twice running.
const said = {};
export function some(A, out, k) {
  const all = Object.keys(got).filter((n) => n === k || n.startsWith(k + '-')), list = all.length > 1 ? all.filter((n) => n !== said[k]) : all;
  said[k] = list[Math.floor(Math.random() * list.length)];
  return !!said[k] && sample(A, out, said[k]);
}
export function cut(k) {
  for (const s of live[k] || []) s.stop();
}
