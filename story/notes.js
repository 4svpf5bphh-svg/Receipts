import { pictureText } from './cupboard.js';
import { N, date } from './start.js';
import { WHO, cap } from './people.js';
import { cashOf } from '../rules/deals.js';
import { T } from '../rules/table.js';

// Keep the joke with the writer. Only the receipt supplies the facts.
const voices = {
  vic: [
    'I looked in {case} for a pen. {He} had packed. Found a pen too.',
    '{X} hurt me on purpose on {day}. I’ve been hurt by professionals.',
    '{X} tried to leave me at a garage on {day}. I noticed sooner this time.',
    '{X} had my case searched. I hadn’t packed. They folded my shirts better than I do.',
    'I’ve been married. I kept the date.'
  ],
  silk: [
    '{X} had packed. I saw it. The folding was a disgrace.',
    '{X} hurt me on purpose on {day}. Ask me anything.',
    '{X} tried to leave me on {day}. Me. At a garage.',
    '{X} sent the office. I hadn’t packed. Just hair lacquer. Lots.',
    'In my good shirt.'
  ],
  colt: [
    'Sorry. {case} was packed when I looked. Sorry for looking.',
    '{X} hurt me on {day} and {he} meant it. I said thank you. I don’t know why.',
    '{X} tried to go without me on {day}. I’d thought of a good story.',
    '{X} told the office I’d packed. I hadn’t. I’ve only got two shirts and I was wearing them.',
    'We’d shaken on it and everything.'
  ],
  birdie: [
    '{case}. Packed. I’m not cross. I’m just telling everybody.',
    '{X} hurt me on purpose on {day}. My turn next.',
    '{X} tried to drive off without me on {day}. I know the car. I own a spanner.',
    '{X} had my case opened. Empty. I’ll take an apology or a match.',
    'Next.'
  ],
  ox: [
    '{case} was packed. I saw.',
    '{X} hurt me on {day}. On purpose. It worked.',
    '{X} tried to leave me on {day}. I’d got {him} a coffee once.',
    '{X} said I’d packed. I hadn’t. They looked. It didn’t take long.',
    'I don’t say much. I’m saying this.'
  ],
  presidente: [
    'Citizens. {X} had packed. I saw it through both holes.',
    '{X} hurt El Presidente on purpose on {day}. There will be a plaque.',
    '{X} tried to leave me on {day}. The garage asked me back to open it.',
    '{X} had my case searched. Empty. I forgive the office. I’m thinking about {him}.',
    'That is a crime.'
  ],
  you: [
    '{case} was packed. I looked.',
    '{X} hurt me on {day}. {He} meant it.',
    '{X} tried to leave me at the garage on {day}.',
    '{X} told the office that I’d packed. I hadn’t.',
    ''
  ]
};
const broken = {
  putInWord: ['put in a word for me', 'didn’t'],
  name: ['write my name', 'wrote another'],
  tag: ['take the tag', 'didn’t'],
  open: ['vote to open it', 'didn’t'],
  shut: ['vote to leave it shut', 'didn’t'],
  care: ['look after me', 'dropped me'],
  stay: ['stay down', 'got up'],
  light: ['cover me light', 'held me down'],
  quiet: ['keep quiet', 'put it up here'],
  straight: ['count it straight', 'bent it'],
  bend: ['bend it my way', 'didn’t'],
  vote: ['vote for me', 'didn’t'],
  favour: ['do me a favour', 'didn’t']
};
export function writing(r) {
  const { by, on, why, proof } = r,
    who = WHO[on],
    day = date(proof?.day || r.earned || r.day).split(' ')[0];
  const words = {
    X: who.n,
    he: who.he,
    He: cap(who.he),
    him: who.him,
    case: (on === 'you' ? 'your' : N(on) + '’s') + ' case',
    day
  };
  const voice = voices[by];
  let line = voice[['case', 'hurt', 'attempt', 'named'].indexOf(why)];
  if (why === 'left') line = '{X} left me at Fallow Cross in December. I got home. I’m not saying how.';
  if (why === 'robe') line = '{X} ruined my robe on {day}.';
  if (why === 'photo') line = pictureText(proof);
  if (why === 'caseClaim') line = 'What ' + who.n + ' told me about ' + N(proof.who) + '’s case.';
  if (why === 'word') {
    const [said, did] = broken[proof.term] || ['pay me $' + cashOf(proof.term), 'didn’t'];
    line = '{X} said {he}’d ' + said + (by === 'you' ? ' on {day}' : '') + '. {He} ' + did + '.';
    if (line.length + voice[4].length < (by === 'silk' ? 67 : by === 'ox' ? 78 : 90)) line += ' ' + voice[4];
  }
  return cap(
    line
      .trim()
      .replace(/\{(\w+)\}/g, (_, k) => words[k])
      .replace(/\. your/, '. Your')
  );
}
export const effect = (r) =>
  (r.by === 'you' ? 'Your' : N(r.by) + '’s') +
  ' note ' +
  (r.why === 'case' ? 'caught ' + WHO[r.on].n + '. All Word gone.' : 'cost ' + WHO[r.on].n + ' ' + T.pinned + ' Word.');
