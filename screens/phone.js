import { price } from '../story/plain.js';
import { place, draw, btn, snd, $ } from './ui.js';
import { T } from '../rules/table.js';
import { balance } from '../rules/state.js';
import { haul } from '../rules/cars.js';
import { N, date } from '../story/start.js';
import { left, mirror, coffees } from '../story/road.js';
const check = (yes, label, detail = '') => `<p><b>${yes ? 'Yes' : 'No'}</b>${label}<span>${detail}</span></p>`;
export function phone({ q, pg, go }) {
  const p = pg.me,
    c = q.checks;
  place('phone');
  draw(
    `<div class="head">One call</div><div class="space"></div>
    <h2>Fallow Cross</h2><div class="check">
    ${check(c.enough, 'Need $' + T.ask(pg.day), '$' + q.value)}
    ${check(c.passenger, 'Passenger', N(q.mate))}
    ${check(c.packed, 'Packed', p.packed ? date(p.packed).slice(4) : '')}
    ${check(!p.called, 'Call left')}
    ${q.can ? check(q.clear, 'It would pay what you owe', '$' + balance(p, pg.day)) + check(q.good, 'It is what you came for') : ''}</div>
    ${q.can ? '<p>If two ring, both are caught.</p>' : ''}
    <div class="two">${q.can ? btn('ring', 'Ring the National', 'Leave ' + N(q.mate) + ' here', 'red') : ''}${btn('wait', 'Get the coffees', 'Keep things as they are')}
    ${q.bank ? btn('bank', 'Ring the bank', 'Save $' + pg.tin + ' for good. Gain 1 Word.') : ''}
    ${q.sit ? btn('sit', 'Sit with the car', 'Once only. Stop a getaway or lose 2 Word and sleep here.') : ''}</div><p>${price}</p>`,
    { ring: () => go(true), wait: () => go(false), bank: () => go('bank'), sit: () => go('sit') },
    'road garage'
  );
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms));
export async function outside({ pg, go, g }) {
  const mate = pg.tonight.cars.you,
    last = (k) => pg.log.find((e) => e.k === k && e.day === pg.day);
  const gone = last('gone'),
    engaged = last('engaged')?.rang || [];
  const done = (text, kind, button = 'Drive on') => {
    document.body.dataset.outcome = kind;
    draw('<p class="say">' + text + '</p>' + btn('next', button), {
      next: () => {
        delete document.body.dataset.outcome;
        go(null);
      }
    });
  };
  draw('');
  const blocked = last('blocked'),
    sat = pg.log.find((e) => e.day === pg.day && e.k === 'sat' && e.id === 'you');
  if (blocked || sat || last('bank')?.who === 'you') {
    await place('phone');
    const line = blocked
      ? blocked.id === 'you'
        ? N(mate) + ' stopped you before you dialled. You keep your call.'
        : N(mate) + ' tried to leave you. You have a receipt.'
      : sat
        ? 'Nobody tried to go. You lose 2 Word and sleep in the car.'
        : '';
    return done((last('bank')?.who === 'you' ? 'You banked $' + last('bank').n + ' and gained 1 Word. ' : '') + line, 'guard');
  }
  if (gone?.mate === 'you') {
    await place('phone');
    snd.silence();
    await pause(3000);
    done(left[mate], 'left', 'Wait');
    $('#plate').classList.add('snow');
  } else if (gone?.id === 'you') {
    await place('phone');
    snd.signal('coin');
    snd.signal('dial');
    draw('<h2>Dialling.</h2>');
    await pause(750);
    for (const text of ['It rings.', 'Again.']) {
      snd.signal('ring');
      draw('<h2>' + text + '</h2>');
      await pause(1100);
    }
    draw('<h2>“Yes?”</h2>');
    await pause(800);
    await place('carnight');
    snd.signal('leave');
    done(mirror(mate, g.S.seats.find((x) => x.id === mate).trust.you), 'gone', 'The gate');
  } else if (engaged.includes('you')) {
    await place('phone');
    snd.silence();
    snd.signal('engaged');
    await pause(2000);
    done(
      'Engaged. ' +
        (engaged.includes(mate) ? N(mate) + ' is behind you, coins out. “After you.”' : 'Somewhere else a receiver goes down.'),
      'engaged'
    );
  } else if (gone) {
    await place('locker');
    done('In the morning, one peg is bare. Nobody has sat down.', 'morning', 'Read the paper');
  } else if (!pg.tonight.late && mate && pg.day >= T.phone && haul(pg, 'you').value >= T.ask(pg.day)) {
    await place('carnight');
    done(coffees(pg.day), 'quiet');
  } else go(null);
}
