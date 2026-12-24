import { back, row } from './steps.js';
import { aimName } from '../story/start.js';
import { place, draw, btn, snd, $, item } from './ui.js';
import { T } from '../rules/table.js';
import { balance } from '../rules/state.js';
import { haul } from '../rules/cars.js';
import { N, date } from '../story/start.js';
import { left, mirror, coffees } from '../story/road.js';
import { afterDeparture, keepsakeNames } from '../story/keepsakes.js';
import { film } from './film.js';
const check = (yes, label, detail = '') => `<p><b>${yes ? 'Yes' : 'No'}</b>${label}<span>${detail}</span></p>`;

export function phone({ q, pg, go }) {
  const p = pg.me,
    c = q.checks,
    m = q.mate ? N(q.mate) : null;
  place('garageCar');
  const garage = () => {
    place('garageCar');
    draw(
      '<h2>Fallow Cross garage</h2><p class="say">' +
        (m ? m + ' goes in for the coffees. ' : '') +
        'There’s $' +
        q.value +
        ' in the car.</p>' +
        row('walk', 'Walk over to the phone', p.called ? 'Call spent' : 'One call left') +
        row('wait', m ? 'Go in and help' : 'Get the coffees') +
        (q.sit ? row('sit', 'Sit with the car', 'Stop a getaway or lose 2 Word and sleep here', 'Once') : ''),
      { walk: numbers, wait: () => go(false), sit: () => go('sit') },
      'steps'
    );
  };
  const reason = p.called
    ? 'Call spent'
    : p.caught
      ? 'Caught'
      : p.aim === 'company'
        ? 'You came to stay'
        : !c.passenger
          ? 'No passenger'
          : !c.enough
            ? 'You need $' + T.ask(pg.day, p.over)
            : !c.packed
              ? 'Pack the night before'
              : 'Leave ' + m + ' behind';
  const numbers = () => {
    place('phone').then(() => film('phonebox-rain', true));
    draw(
      back('Walk away') +
        '<h2>One call. Who to?</h2>' +
        row('national', 'The National', reason, q.can ? '›' : 'Closed', '', false, !q.can) +
        row(
          'bank',
          'The bank',
          q.bank ? 'Save $' + pg.tin + ' for good. Gain 1 Word.' : p.called ? 'Call spent' : 'Only the tin holder can bank it',
          q.bank ? '›' : 'Closed',
          '',
          false,
          !q.bank
        ),
      {
        back: garage,
        national: confirm,
        bank: () =>
          draw(
            back('Put it down') +
              '<h2>Ring the bank?</h2><p>Save $' +
              pg.tin +
              ' and gain 1 Word. This spends your only call.</p>' +
              btn('spend', 'Ring the bank', '', 'red'),
            { spend: () => go('bank'), back: numbers },
            'steps'
          )
      },
      'steps'
    );
  };
  const confirm = () =>
    draw(
      back('Put it down') +
        '<h2>Ring the National?</h2><div class="check">' +
        check(c.enough, 'Need $' + T.ask(pg.day, p.over), '$' + q.value) +
        check(c.packed, 'Packed', date(p.packed)) +
        check(q.clear, 'Pays what you owe', '$' + balance(p, pg.day)) +
        check(q.good, 'Your aim', aimName(p)) +
        '</div><p>' +
        m +
        ' is left here. If two ring, both are caught.</p>' +
        btn('ring', 'Ring the National', '', 'red'),
      { back: numbers, ring: () => go(true) },
      'steps'
    );
  garage();
}
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
export async function outside({ pg, go, g, v, view }) {
  const mate = pg.tonight.cars.you,
    last = (k) => pg.log.find((e) => e.k === k && e.day === pg.day);
  const gone = last('gone'),
    engaged = last('engaged')?.rang || [];
  const done = (text, kind, button = 'Drive on', next) => {
    document.body.dataset.outcome = kind;
    draw('<p class="say">' + text + '</p>' + btn('next', button), {
      next: () => {
        delete document.body.dataset.outcome;
        if (next) next();
        else go(null);
      }
    });
  };
  const departure = gone && (gone.id === 'you' || gone.mate === 'you');
  if (departure && v.departure) {
    const { gift, keepsake, rescue } = afterDeparture(pg, gone);
    place(gone.id === 'you' ? 'mirror' : 'garage');
    return draw((gift ? '<div class="keepsake">' + item(gift, 'big') + '<h2>' + keepsakeNames[gift] + '</h2></div>' : '') +
      (keepsake ? '<p class="say">' + keepsake + '</p>' : '') + (rescue ? '<p class="say">' + rescue + '</p>' : '') +
      btn('next', 'The letter'), { next: () => go(null) }, 'steps');
  }
  const follow = departure ? () => view({ departure: true }) : null;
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
    await place('garageCar');
    snd.silence();
    void film('garage-leaving');
    await pause(4000);
    await place('garage');
    done(left[mate], 'left', 'Wait', follow);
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
    await place('mirror');
    snd.signal('leave');
    done(mirror(mate, g.S.seats.find((x) => x.id === mate).trust.you), 'gone', 'The gate', follow);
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
  } else if (!pg.tonight.late && mate && pg.day >= T.phone && haul(pg, 'you').value >= T.ask(pg.day, pg.me.over)) {
    await place('carnight');
    done(coffees(pg.day), 'quiet');
  } else go(null);
}
