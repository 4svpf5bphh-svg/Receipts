import { draw, btn, face, place, ps, item } from './ui.js';
import { row, pages, back, crew, portrait } from './steps.js';
import { N, date } from '../story/start.js';
import { obj } from '../story/plain.js';
import { T } from '../rules/table.js';
import { silly, defence, witness, punish, unpack, hands, verdict } from '../story/court.js';
import { writing } from '../story/notes.js';

const caseName = (id) => (id === 'you' ? 'your' : N(id) + '’s');
export function hearing(pg, close, again = false) {
  place('court');
  const today = pg.log.filter((e) => e.day === pg.day);
  const charge = today.find((e) => e.k === 'charge');
  const reply = today.find((e) => e.k === 'defence');
  const lines = today.filter((e) => e.k === 'witness').map((e) => '<p><b>' + N(e.by) + '</b> “' + witness(e) + '”</p>');
  const proofs = today.filter((e) => e.k === 'bench');
  const proof = () =>
    pages(
      back('Charge') + '<h2>On the bench</h2>',
      proofs,
      (e) => '<p class="say">' + writing(e) + ' — ' + N(e.by) + '</p>',
      { back: open },
      2,
      'entries'
    );
  const open = () =>
    draw(
      '<p class="lab">Court · ' +
        charge.count +
        ' of 7 wrote ' +
        obj(charge.who) +
        '</p>' +
        (charge.who === 'you'
          ? '<p class="say">' + defence(reply) + '</p>'
          : face(charge.who, '<p class="say">' + defence(reply) + '</p>')) +
        lines.join('') +
        (proofs.length ? row('proof', 'On the bench', proofs.map((e) => N(e.by)).join(' · '), proofs.length) : '') +
        btn('next', again ? 'Back to the room' : 'Into the room'),
      { next: close, proof },
      'steps hearing'
    );
  open();
}
// One name each, while the towel is still on.
export function accuse({ q, go }) {
  place('court');
  draw(
    '<h2>Who is leaving us?</h2><p>That’s the other thing. Write one name, and fold it. Two the same, and they’re in court tomorrow.</p>' +
      crew(q.names, (x) => portrait(x, 'who')) +
      row('pass', 'I don’t know'),
    { who: (who) => go({ who }), pass: () => go(null) },
    'steps'
  );
}
export function court({ q, pg, go, v, view }) {
  place('court');
  const today = pg.log.filter((e) => e.day === pg.day),
    last = (k) => today.find((e) => e.k === k);
  const next = () => go(null),
    who = pg.tonight.trial;
  const stage = (h, t = 'Go on') => draw(h + btn('next', t), { next }, 'steps');
  if (q.ask === 'silly' || q.ask === 'plea') {
    const e = last('small');
    if (v.plea !== undefined)
      return draw(
        face('rev', '<p class="say">“Guilty.”</p>') +
          '<p>You paid $' +
          T.fine +
          '. ' +
          (v.plea ? 'The boys like an admission.' : 'Rev has never found anybody not guilty.') +
          '</p>' +
          btn('next', 'And the other thing?'),
        { next: () => go(v.plea) },
        'steps'
      );
    const top =
      '<h2>Sunday · The boiler room</h2>' +
      face('rev', '<p>Rev wears a towel on his head. Nobody may mention it.</p>') +
      '<p class="say">“' +
      silly(e) +
      '”</p>';
    if (q.ask === 'plea')
      return draw(
        top +
          row('guilty', 'Guilty', 'Gain 1 Word', '$' + T.fine) +
          row('deny', 'Not guilty', 'Rev has never agreed', '$' + T.fine),
        { guilty: () => view({ plea: true }), deny: () => view({ plea: false }) },
        'steps'
      );
    return stage(top + '<p>“Guilty. Five dollars.”</p>', 'And the other thing?');
  }
  if (q.ask === 'folded')
    return stage(
      face(
        'rev',
        '<p class="say">' + (last('folded').who ? 'The office got there first.' : 'No name twice.') + ' Rev folds the towel up.</p>'
      ),
      'Into the room'
    );
  if (q.ask === 'defend') {
    if (v.point)
      return pages(
        back() + '<h2>Ask whom?</h2>',
        q.points.map((_, i) => i),
        (i) => row('pick', N(q.points[i].who), date(q.points[i].when), '›', i),
        { back: () => view({}), pick: (i) => go({ point: +i }) },
        4,
        'options'
      );
    return draw(
      '<h2>' +
        last('charge').count +
        ' wrote your name</h2>' +
        face('rev', '<p>Rev sits on your case. You swear on a road atlas. The laughing stops.</p>') +
        row('open', 'Open it, then.', 'The unsure may leave it shut') +
        (q.points.length ? row('point', 'Ask somebody else.', 'They’ll want it opened') : '') +
        row('silent', 'I’ve got nothing to say.'),
      { open: () => go('open'), point: () => view({ point: true }), silent: next },
      'steps'
    );
  }
  if (q.ask === 'testify') {
    const title =
      '<p class="lab">Sworn on the road atlas</p><h2>Speak ' +
      (q.against ? 'against ' : 'for ') +
      N(who) +
      '?</h2><p>' +
      defence(last('defence')) +
      '</p>';
    return pages(
      title,
      [-1, ...q.facts.map((_, i) => i)],
      (i) =>
        i < 0
          ? row('pass', 'Let somebody else speak')
          : row('say', witness({ ...q.facts[i], against: q.against }, who), '', q.facts[i].against === q.against ? '›' : 'Lie', i),
      { pass: next, say: (i) => go(+i) },
      3,
      'options'
    );
  }
  if (q.ask === 'bench')
    return pages(
      '<h2>Put a receipt on the bench?</h2><p>Everybody hears it. No Word lost.</p>',
      [-1, ...q.receipts.map((_, i) => i)],
      (i) => (i < 0 ? row('pass', 'Keep it') : row('put', writing(q.receipts[i]), '', 'Spend', i)),
      { pass: next, put: (i) => go(+i) },
      3,
      'options'
    );
  if (q.ask === 'hearing') return hearing(pg, next);
  if (q.ask === 'sentence')
    return draw(
      '<h2>Sentence ' +
        N(q.speaker) +
        '</h2><p>At the next show, ' +
        N(q.speaker) +
        ' will…</p>' +
        q.choices.map((k) => row('task', punish[k], '', '›', k)).join(''),
      { task: go },
      'steps'
    );
  const result = last('hands');
  if (result.opened) place('votes');
  const items = result.opened ? unpack(result.who, result.packed) : [];
  const i = v.item || 0;
  if (i) {
    const end = i === items.length;
    return draw(
      '<p class="lab">In ' +
        caseName(result.who) +
        ' case · ' +
        i +
        ' of ' +
        items.length +
        '</p>' + (result.packed ? item('packed', 'big') : '') + '<h2>' +
        items[i - 1] +
        '</h2>' +
        (end ? '<p>' + verdict(result) + '</p>' : '') +
        btn('next', end ? 'Go on' : 'Underneath'),
      { next: end ? next : () => view({ item: i + 1 }) },
      'steps'
    );
  }
  draw(
    '<h2>' +
      result.hands.length +
      ' of 6 to open it</h2>' +
      ps(hands(result)) +
      (result.opened ? '' : '<p class="say">' + verdict(result) + '</p>') +
      btn('next', result.opened ? 'Open the case' : 'Go on'),
    { next: result.opened ? () => view({ item: 1 }) : next },
    'steps'
  );
}
export function hand(pg, go, prev, notice) {
  place('court');
  const who = pg.tonight.trial;
  draw(
    (prev ? back() : '') + (notice ? '<p>' + notice + '</p>' : '') +
      '<h2>Open ' +
      caseName(who) +
      ' case?</h2><p>Rev is sitting on it. ' +
      T.hands +
      ' hands open it after the show. Everybody sees who voted.</p>' +
      row('open', 'Open it', 'If it’s empty', '−1 Word') +
      row('shut', 'Leave it shut', 'They could still go tonight'),
    { back: prev, open: () => go(true), shut: () => go(false) },
    'steps'
  );
}
