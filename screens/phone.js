import { place, draw, btn, snd, $ } from './ui.js';
import { T } from '../rules/table.js';
import { balance } from '../rules/state.js';
import { haul } from '../rules/cars.js';
import { N, date, aimName } from '../story/start.js';
import { left, mirror, coffees } from '../story/road.js';
const check = (yes, label, detail = '') => `<p><b>${yes ? 'Yes' : 'No'}</b>${label}<span>${detail}</span></p>`;
export function phone({ q, pg, go }) {
  const p = pg.me,
    c = q.checks;
  place('phone');
  draw(
    `<div class="head">Fallow Cross garage</div><div class="space"></div>
    <h2>One job. One call.</h2><div class="check">
    ${check(c.open, 'He answers', pg.day === T.lastCall ? 'Last chance' : 'Night ' + pg.day)}
    ${check(c.enough, '$' + q.value + ' aboard', '$' + T.ask + ' minimum')}
    ${check(c.passenger, 'Passenger', N(q.mate))}
    ${check(c.packed, 'Packed since', date(p.packed))}
    ${check(c.call, 'Call unused')}
    ${check(q.clear, 'Covers debt', '$' + balance(p, pg.day))}
    ${check(q.good, aimName(p))}</div>
    <div class="two">${btn('ring', 'Ring him', 'Leave ' + N(q.mate) + ' here', 'red')}${btn('wait', 'Not tonight', 'Get the coffees')}</div>
    <p>If two ring, both are caught.</p>`,
    { ring: () => go(true), wait: () => go(false) },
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
  if (gone?.mate === 'you') {
    await place('car');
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
  } else if (mate && pg.day >= T.phone && haul(pg, 'you').value >= T.ask) {
    await place('carnight');
    done(coffees(pg.day), 'quiet');
  } else go(null);
}
