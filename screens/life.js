// Between the shows: the microphone, trouble on the road, the police, ribs, the fire bell, the motel and the bar.
import { draw, place, btn, face, ps, held } from './ui.js';
import { back, crew, portrait, row } from './steps.js';
import { N } from '../story/start.js';
import { others } from '../rules/state.js';
import { open } from '../rules/receipts.js';
import { proof } from '../story/morning.js';
import { motelWords } from '../story/motel.js';
import { names } from '../story/plain.js';
import { allCost, barLine, bootSaid, choseLine, fireOut, heft, ownCost, cannot, ribPitch, troubles } from '../story/life.js';
import { T } from '../rules/table.js';

const L = T.life;
export function mic({ pg, q, v, view, go }) {
  place('arena');
  if (!v.kind)
    return draw(
      '<h2>Rev hands you the microphone</h2><p>They’re still in their seats. You’ve got a minute.</p>' +
        row('sell', 'Sell some tickets', '$' + L.sell + ' for the tin', '›') +
        row('kind', 'Talk somebody up', 'They go up ' + L.promo + ' Over, and they’ll remember it', '›', 'over') +
        (q.targets.length ? row('kind', 'Say what somebody did', 'Uses up a receipt', '›', 'shoot') : ''),
      { sell: () => go({ kind: 'sell' }), kind: (kind) => view({ kind }) },
      'steps'
    );
  if (v.who) {
    const r = open(pg, 'you', v.who)[0];
    return draw(
      back() +
        face(v.who, '<p class="say">' + proof(r) + '</p>') +
        '<p>' + N(v.who) + ' loses ' + T.pinned + ' Word and ' + L.promo + ' Over. You go up ' + L.promo + ' Over. They won’t forgive you.</p>' +
        btn('say', 'Say it into the microphone'),
      { back: () => view({ kind: v.kind }), say: () => go({ kind: 'shoot', who: v.who }) },
      'steps'
    );
  }
  const shoot = v.kind === 'shoot';
  draw(
    back() +
      '<h2>' + (shoot ? 'Who did something?' : 'Who do they need to see?') + '</h2>' +
      crew(shoot ? q.targets : others('you'), (id) => portrait(id, 'who', pg.seats.find((x) => x.id === id).over + ' Over')),
    { back: () => view({}), who: (who) => (shoot ? view({ kind: v.kind, who }) : go({ kind: 'over', who })) },
    'steps'
  );
}

export function trouble({ q, go }) {
  place(q.truck ? 'drive' : 'carnight');
  const { line, own, all } = troubles[q.kind];
  if ('chose' in q)
    return draw(face(q.mate, ps([line])) + '<p class="say">' + choseLine(q) + '</p>' + btn('on', 'Drive on'), { on: () => go(null) }, 'steps');
  draw(
    '<p class="say">' + line + '</p>' + (q.mate ? '<p>' + N(q.mate) + ' looks at you.</p>' : '') +
      row('own', own, q.can ? ownCost(q.own) : cannot(q.own), '›', '', false, !q.can) +
      row('all', all, allCost(q.truck)),
    { own: () => go({ self: true }), all: () => go({ self: false }) },
    'steps'
  );
}

export function boot({ pg, q, go }) {
  place('drive');
  const mate = N(q.mate);
  if (q.opened) {
    const said = (id) => pg.log.findLast((e) => e.k === 'bootSaid' && e.by === id).theirs;
    return draw(
      '<h2>' + bootSaid(q.mate, !said('you'), said(q.mate)) + '</h2>' +
        ps(q.opened.map((x) => (x.who === 'you' ? 'He opens yours. ' : 'He opens ' + mate + '’s. ') + (x.packed ? 'It’s packed.' : 'It isn’t packed.') + (x.who === 'you' ? ' ' + mate + ' sees it too.' : ''))) +
        btn('on', 'Drive on'),
      { on: () => go(null) },
      'steps'
    );
  }
  draw(
    face(q.mate, '<h2>A torch at the window</h2><p class="say">“I’ll have a look in a case,” says the policeman. “Whose?” He asks you both.</p>') +
      row('say', '“Mine.”', 'Yours is ' + (pg.me.packed ? 'packed' : 'open') + '. ' + mate + ' will see it', '›', 'mine') +
      row('say', '“' + mate + '’s.”', 'You’ll see in it. They won’t thank you', '›', 'theirs'),
    { say: go },
    'steps'
  );
}

export function rib({ pg, v, view, go }) {
  place('locker');
  if (!v.name)
    return draw(
      face('dutch', '<p class="say">' + ribPitch[L.ribs.indexOf(pg.day)] + '</p>') +
        btn('name', 'Give him a name', 'He won’t say what it’s for') +
        btn('pass', 'Leave me out of it', '', 'alt'),
      { name: () => view({ name: true }), pass: () => go(null) },
      'steps'
    );
  draw(
    back() +
      '<h2>Whose name?</h2><p>If he uses yours, it’s $' + L.ribPay + '. They’ll hear that you were laughing. You and one other.</p>' +
      crew(others('you'), (id) => portrait(id, 'who')),
    { back: () => view({}), who: (who) => go({ who }) },
    'steps'
  );
}

export function fire({ pg, q, go }) {
  place('fire');
  if (q.left) {
    const saw = pg.log.filter((e) => e.k === 'heft' && e.how === 'fire' && e.day === pg.day);
    return draw(
      '<h2>It was toast</h2>' + ps([fireOut(q.left), ...saw.map(heft)]) + btn('on', 'Go back in'),
      { on: () => go(null) },
      'steps'
    );
  }
  draw(
    '<h2>The fire bell</h2><p class="say">You’ve only just put your case down. Everybody has to stand on the pavement.</p>' +
      row('bring', 'Carry your case down', 'It’s ' + (pg.me.packed ? 'packed' : 'open') + '. Two of them will notice which', '›', 'yes') +
      row('bring', 'Leave it upstairs', 'All of them will see that you left it', '›', ''),
    { bring: (x) => go({ bring: !!x }) },
    'steps'
  );
}

export function scene({ q, go }) {
  place('motel');
  const { who, line, choices, hints = [], answers } = motelWords[q.key];
  if ('reply' in q)
    return draw(face(who, '<p class="say">' + answers[q.reply] + '</p>') + btn('on', 'Go on'), { on: () => go(null) }, 'steps');
  draw(
    face(who, '<p class="say">' + line + '</p>') + choices.map((x, i) => btn('reply', x, hints[i], '', i)).join(''),
    { reply: (i) => go({ reply: Number(i) }) },
    'steps'
  );
}

export function bar({ pg, q, v, view, go }) {
  place('bar');
  const e = pg.log.findLast((x) => x.k === 'bar' && x.to === 'you');
  const company = q.with.filter((id) => id !== e.by);
  if (!v.heard) {
    const line = '<p class="say">' + barLine(e) + '</p>';
    return draw(
      (e.by ? face(e.by, line) : line) +
        (company.length ? '<p>' + names(company) + (company.length > 1 ? ' are' : ' is') + ' out as well.</p>' : '') +
        (pg.me.burden === 'drink' ? '<p>You have a coffee. You keep both hands on it.</p>' : '') +
        btn('on', q.dare ? 'Go to the bar' : 'Go home'),
      { on: () => (q.dare ? view({ heard: true }) : go(null)) },
      'steps'
    );
  }
  draw(
    held('gloves', '<h2>A man at the bar</h2><p class="say">“It’s all fake, though,” he says. “Isn’t it?” He’s asking you, because you look as if you’d tell him.</p>') +
      row('show', 'Show him', 'Up ' + L.promo + ' Over. One box off your hands', '›', 'yes') +
      row('show', 'Let him think so', '', '›', ''),
    { show: (x) => go({ show: !!x }) },
    'steps'
  );
}
