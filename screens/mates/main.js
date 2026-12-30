import { freshRoll, localTour } from '../../mates/save.js';
import { winterBills } from '../../mates/table.js';
import { burnout } from '../../rules/table.js';
import { plan } from '../../story/debts.js';
import { BURNOUT_NAME, STATS } from '../../story/start.js';
import { statsView } from '../../story/mates/replay.js';
import { bookingReasons } from '../../story/mates/info.js';
import { hallPlace } from '../../story/mates/title.js';
import { BURDENS, HOW, REF, TOWNS, name } from '../../story/mates/words.js';
import { season } from '../art.js';
import { pick } from '../faces.js';
import { always, snd } from '../ui.js';
import { $, backButton, call, control, goButton, labels, p, page, portrait, text } from './ui.js';
import { firstVisit } from './first.js';
import { secondVisit } from './second.js';
import { playback, ending } from './replay.js';
import { aboutYou } from './you.js';

const game = localTour();
let root = () => {};
const ORDER = ['over', 'office', 'word', 'body', 'burn', 'cash'];
export function tourPosition() {
  const v = game.current?.view;
  if (!v) return 'Six shows, one belt';
  if (v.done) return 'The six shows are over';
  return `Show ${v.show} of 6 · ${TOWNS[v.card.town].n}`;
}
const startSetup = () => setup({ step: 'number', count: 3, seed: freshRoll() });
function clear() {
  $('#top').textContent = '';
  call('');
  season(1);
  snd.hush(false);
  snd.hold(false);
}
function topBar(v) {
  const me = v.me, tired = burnout(me.burn).key, level = BURNOUT_NAME[tired];
  const style = { body: me.body < 35 ? 'bad' : '', burn: tired, cash: me.cash < 12 ? 'bad' : '' };
  $('#top').innerHTML = `<button class="stats" data-a="six-you" aria-label="About you"${level ? ` aria-description="Burnout ${text(level)}"` : ''}>${ORDER.map(k => `<i class="${style[k] || ''}"><span>${text(STATS[k][0])}</span><b>${k === 'cash' ? '$' : ''}${me[k]}</b></i>`).join('')}</button>`;
}
always['six-you'] = () => {
  if (!game.active || !game.current) return;
  const { screen, draft } = game.current;
  if (screen.page === 'you') return;
  game.update({ page: 'you', prev: screen }, draft);
  run();
};
export function multiplayer(back, dialog = 'lobby') {
  root = back;
  game.activate(false);
  clear();
  snd.tune('title');
  globalThis.history?.replaceState?.({ receipts: 'mates', dialog }, '');
  const v = game.current?.view;
  if (dialog === 'how') return page('how', 'How it works', HOW.map(p).join('') + backButton(), { back: () => multiplayer(root) }, 'board');
  if (dialog === 'replace') {
    return page('replace', 'Start another six shows?', p('The six shows you’re playing will be ended.') +
      control('new', 'Start again') + backButton(), { new: startSetup, back: () => multiplayer(root) }, 'stagedoor');
  }
  page('lobby', 'Multiplayer', p('For now, the computer plays your mates.') +
    (v ? control('continue', v.done ? 'Read the last page' : 'Carry on', tourPosition()) : '') +
    control('new', 'Start six shows') + control('how', 'How it works') + backButton(), {
    continue: () => { game.activate(true); run(); },
    new: () => {
      if (!v || v.done) return startSetup();
      return multiplayer(root, 'replace');
    },
    how: () => multiplayer(root, 'how'),
    back: root
  }, 'stagedoor');
}
export function resumeMultiplayer(back) {
  root = back;
  if (globalThis.history?.state?.setup) { setup(globalThis.history.state.setup); return true; }
  if (!game.active) { multiplayer(back, globalThis.history?.state?.dialog); return true; }
  run();
  return true;
}
function setup(d) {
  globalThis.history?.replaceState?.({ receipts: 'mates', setup: d }, '');
  clear();
  const choose = (step, changes = {}) => setup({ ...d, ...changes, step });
  const toLobby = () => multiplayer(root);
  if (d.step === 'number') {
    page('number', 'How many of you?', [3, 2, 4].map(n => control('n', `${n} wrestlers`, n === 3 ? 'The usual table' : '', n)).join('') +
      backButton(), { n: n => choose('side', { count: Number(n) }), back: toLobby }, 'stagedoor');
  } else if (d.step === 'side') {
    page('side', 'Who comes through the curtain?', control('side', 'A babyface', 'They cheer you.', 'face') +
      control('side', 'A heel', 'They boo you.', 'heel') + backButton(), {
      side: side => choose('burden', { side }), back: () => choose('number')
    }, 'curtain');
  } else if (d.step === 'burden') {
    page('burden', 'Why do you need the money?', Object.entries(BURDENS).map(([id, [label]]) =>
      control('burden', label, id === 'business' ? 'One Office after every match.' : plan(id)[1], id)).join('') + backButton(),
    { burden: burden => choose('face', { burden }), back: () => choose('side') }, 'motelroom');
  } else if (d.step === 'face') {
    pick({ why: 'start', now: d.face, seed: parseInt(d.seed.slice(0, 6), 16), leave: [[], () => choose('burden')],
      done: face => choose('name', { face }) });
  } else {
    const amount = winterBills(d.burden).reduce((n, [, bill]) => n + bill, 0);
    page('name', 'What’s it going to say on the poster?',
      '<label>Your ring name <input id="six-name" maxlength="18" type="text" autocomplete="off" placeholder="You"></label>' +
      control('start', 'Start six shows', `Winter bills · $${amount}`) + backButton(), {
      start: () => {
        const nickname = $('#six-name').value.trim() || 'You';
        const players = [{ name: nickname, face: d.face, side: d.side, burden: d.burden }];
        while (players.length < d.count) players.push({ bot: true });
        game.start({ seed: d.seed, players });
        globalThis.history?.replaceState?.({ receipts: 'mates' }, '');
        run();
      },
      back: () => choose('face')
    }, 'hall-gym');
    const input = $('#six-name');
    input.value = d.nickname || '';
    input.addEventListener('input', () => {
      globalThis.history?.replaceState?.({ receipts: 'mates', setup: { ...d, nickname: input.value } }, '');
    });
  }
}
export function cardLines(v) {
  return v.card.bouts.map(b => `${b.title ? 'Belt · ' : ''}${name(v, b.a)} v ${name(v, b.b)} · ${name(v, b.win)} to win${b.changed ? ' · changed' : ''}`);
}
export function bookingReason(v) {
  return bookingReasons(v);
}
function run() {
  clear();
  const { view: v, draft, screen } = game.current;
  const stats = statsView(v, screen);
  topBar(stats);
  const move = (page, extra = {}, sheet = draft) => { game.update({ page, ...extra }, sheet); run(); };
  const write = (sheet, page = screen.page, extra = {}) => move(page, extra, sheet);
  const seal = sheet => { game.seal(sheet); run(); };
  const leave = () => multiplayer(root);
  snd.tune(screen.page === 'replay' ? 'ring' : v.done ? 'title' : 'locker');
  const remember = fields => game.update({ ...screen, ...fields }, draft);
  const common = { v, draft, screen, move, write, seal, leave, remember, answer: action => game.answer(action) };
  if (screen.page === 'you') {
    aboutYou({ v: stats, draft, back: () => { game.update(screen.prev || { page: v.visit === 1 ? 'first' : 'changed' }, draft); run(); } });
  } else if (screen.page === 'company') {
    page('company', 'Who’s here', v.humans.map(id => portrait(v, id, v.roster[id].bot ? 'Played by the computer' : 'Your seat')).join('') +
      goButton('Tonight’s card'), { next: () => move('card') }, hallPlace(v));
  } else if (screen.page === 'card') {
    const town = TOWNS[v.card.town];
    const my = v.myBout;
    const other = my && (my.a === v.seat ? my.b : my.a);
    page('card', town.n, p(`Show ${v.show} of 6 · ${v.card.date} · ${REF[v.card.ref]}`) +
      (other ? portrait(v, other, `Booked winner · ${name(v, my.win)}`) : p('You’re off the card.')) +
      labels(cardLines(v)) + labels(bookingReason(v)) +
      goButton('Before the doors') + backButton('Multiplayer', 'leave'), { next: () => move('first'), leave }, hallPlace(v));
  } else if (screen.page === 'replay' || screen.page === 'board') playback(common);
  else if (screen.page === 'ending') ending({ ...common, start: startSetup });
  else if (v.visit === 1) firstVisit(common);
  else secondVisit(common);
}
