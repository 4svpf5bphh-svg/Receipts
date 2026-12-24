import { draw, place, btn, face } from './ui.js';
import { back, crew, portrait, row, pages } from './steps.js';
import { N } from '../story/start.js';
import { open } from '../rules/receipts.js';
import { others, seatOf } from '../rules/state.js';
import { T } from '../rules/table.js';
import { nationalLetter } from '../story/life.js';
import { slip } from './notes.js';
import { effect } from '../story/notes.js';
import { WHO } from '../story/people.js';

// The draft stays here until the last applicable answer.
export function night({ pg, q, go }) {
  const p = pg.me,
    mate = pg.tonight.cars.you,
    receipts = open(pg, 'you');
  const a = { bed: null, look: false, pack: !!p.packed, vote: null, office: null, pin: null };
  const letter = pg.log.some((e) => e.k === 'letter' && e.day === pg.day);
  const steps = ['bed', 'look', 'letter', 'pack', 'vote', 'nominate', 'extras'];
  function show(step) {
    const extras = q.office || receipts.length;
    const order = steps.filter((k) => ({ nominate: !!q.court, look: a.bed === 'half', letter, pack: q.pack, extras })[k] ?? true);
    const i = order.indexOf(step);
    const next = () =>
      step === 'bed'
        ? show(a.bed === 'half' ? 'look' : letter ? 'letter' : q.pack ? 'pack' : 'vote')
        : i + 1 === order.length
          ? go(a)
          : show(order[i + 1]);
    const pick = (k) => (v) => {
      a[k] = ['pack', 'look'].includes(k) ? v === 'true' : v;
      if (k === 'bed' && v !== 'half') a.look = false;
      next();
    };
    const panel = (title, h, acts, prev = i > 0 ? order[i - 1] : null, label = 'Back') =>
      draw((prev ? back(label) : '') + '<h2>' + title + '</h2>' + h, { back: () => show(prev), ...acts }, 'steps');
    place(step === 'bed' ? 'motel' : step === 'name' ? 'phone' : 'room');
    if (step === 'bed')
      return panel(
        'Where will you sleep?',
        '<p>You have $' +
          p.cash +
          '.</p>' +
          Object.entries(q.prices)
            .map(([k, n]) =>
              row(
                'bed',
                { half: 'Share with ' + N(mate), bed: 'A room on your own', out: 'Go out', car: 'In the car' }[k],
                {
                  half: 'If they won’t, you get the car',
                  bed: 'Mends you. Nobody sees your case.',
                  out: 'Mends nothing. You’ll hear why somebody came' + (mate ? '. Your case stays with ' + N(mate) : ''),
                  car: 'Mends nothing'
                }[k],
                n ? '$' + n : 'Free',
                k,
                a.bed === k
              )
            )
            .join(''),
        { bed: pick('bed') }
      );
    if (step === 'look')
      return panel(
        'When ' + N(mate) + ' is asleep',
        row('look', 'Look in ' + WHO[mate].his + ' case', 'They’ll see it’s been moved', '›', true, a.look) +
          row('look', 'Leave it alone', '', '›', false, !a.look),
        { look: pick('look') }
      );
    if (step === 'letter')
      return panel('A letter', '<p class="say">' + nationalLetter + '</p>' + btn('keep', 'Put it in your pocket'), { keep: next });
    if (step === 'pack')
      return panel(
        'Your case',
        '<p>Pack the night before you go. Anybody who looks inside will know.</p>' +
          row('pack', p.packed ? 'Unpack' : 'Leave it unpacked', '', '›', false, !a.pack) +
          row('pack', p.packed ? 'Keep it packed' : 'Pack it', 'Ready to go from tomorrow', '›', true, a.pack),
        { pack: pick('pack') }
      );
    if (step === 'vote') {
      const excluded = others('you')
        .filter((x) => !q.names.includes(x))
        .map(
          (x) =>
            N(x) +
            (seatOf(pg, x).caught
              ? ' was caught'
              : x === pg.tonight.tin
                ? ' has it tonight'
                : x === pg.belt && T.titles.includes(pg.day + 1)
                  ? ' defends the belt'
                  : pg.pair?.includes(x) ? ' is in Loser Leaves Town' : ' is out')
        );
      return panel(
        'Who gets the tin tomorrow?',
        '<p>Most votes win. ' +
          excluded.join('. ') +
          (excluded.length ? '.' : '') +
          '</p>' +
          crew(q.names, (x) => portrait(x, 'vote', seatOf(pg, x).word + ' Word', a.vote === x)) +
          (!q.names.length ? btn('pass', 'Nobody eligible') : ''),
        { vote: pick('vote'), pass: next }
      );
    }
    if (step === 'nominate') {
      place('court');
      return panel(
        'Who is leaving us?',
        '<p>One name each, folded. Two names bring a charge tomorrow.</p>' +
          crew(others('you'), (x) => portrait(x, 'nominate', '', a.nominate === x)) +
          row('pass', 'I don’t know'),
        {
          nominate: pick('nominate'),
          pass: () => {
            a.nominate = null;
            next();
          }
        }
      );
    }
    const office = q.office && !a.office,
      note = receipts.length && a.pin === null;
    const done = () => show('extras');
    if (step === 'extras')
      return panel(
        'Anything else?',
        (a.office ? '<p>Office · ' + N(a.office) + '</p>' : '') +
          (a.pin !== null ? '<p>Note · ' + N(receipts[a.pin].on) + '</p>' : '') +
          btn('seal', 'Lights out') +
          (office ? row('office', 'Ring the office', '', 'One call') : '') +
          (note ? row('note', 'Write a note', '', 'Receipt') : ''),
        {
          seal: () => {
            delete a.target;
            go(a);
          },
          office: () => show('office'),
          note: () => show('note')
        }
      );
    if (step === 'office')
      return panel(
        'Whose case is packed?',
        '<p>The office will open it tonight.</p>' + crew(others('you'), (x) => portrait(x, 'person', '', x === a.target)),
        {
          person: (x) => {
            a.target = x;
            show('name');
          }
        },
        'extras'
      );
    if (step === 'name')
      return panel(
        'Name ' + N(a.target) + ' to the office?',
        face(a.target, '<p>If packed, they’re caught. You gain 1 Word and 1 Office.</p>') +
          '<p>Wrong? You lose ' +
          T.penalty +
          ' Word. They get a receipt on you.</p>' +
          btn('use', 'Use my one call', '', 'red'),
        {
          use: () => {
            a.office = a.target;
            delete a.target;
            done();
          }
        },
        'office',
        'Put the phone down'
      );
    const preview = (i) => {
      const r = receipts[i];
      draw(
        back('Keep it in your pocket') +
          slip(r, 0, true) +
          '<p>Everybody will read it. ' +
          effect(r) +
          ' Receipt spent.</p>' +
          btn('pin', 'Pin it up'),
        {
          back: () => show(receipts.length > 1 ? 'note' : 'extras'),
          pin: () => {
            a.pin = i;
            done();
          }
        },
        'steps'
      );
    };
    if (receipts.length === 1) return preview(0);
    pages(
      back() + '<h2>Which receipt?</h2>',
      receipts.map((_, i) => i),
      (i) =>
        row(
          'pick',
          N(receipts[i].on),
          { case: 'Packed', word: 'Broken promise', hurt: 'Hurt', attempt: 'Tried to leave', named: 'False report', caseClaim: 'What they said about the case', photo: 'The picture', left: 'Left me at the garage', robe: 'Ruined the robe' }[
            receipts[i].why
          ],
          '›',
          i
        ),
      { pick: (i) => preview(+i), back: () => show('extras') }
    );
  }
  show('bed');
}
