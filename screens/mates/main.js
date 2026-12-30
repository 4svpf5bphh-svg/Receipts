import { freshRoll, localTour } from '../../mates/save.js';
import { winterBills } from '../../mates/table.js';
import { burnout } from '../../rules/table.js';
import { plan } from '../../story/debts.js';
import { BURNOUT_NAME, STATS } from '../../story/start.js';
import { statsView } from '../../story/mates/replay.js';
import { bookingReasons } from '../../story/mates/info.js';
import { hallPlace } from '../../story/mates/title.js';
import { BURDENS, HOW, REF, TOWNS, name, visitProse, who } from '../../story/mates/words.js';
import { season } from '../art.js';
import { faceSetup } from './face.js';
import { screenFor } from './screen-save.js';
import { always, snd } from '../ui.js';
import { $, backButton, call, control, goButton, head, mug, p, page, portrait, text } from './ui.js';
import { fees, firstVisit } from './first.js';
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
  if (dialog === 'how') return page('how', 'How it works', HOW.map(line => p(line)).join('') + backButton(), { back: () => multiplayer(root) }, 'board');
  if (dialog === 'replace') {
    return page('replace', 'Start another six shows?', p('The six shows you’re playing will be ended.') +
      backButton() + goButton('Start again', 'new'), { new: startSetup, back: () => multiplayer(root) }, 'stagedoor');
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
    page('side', '', backButton() + '<h2>When you come through that curtain, who are you?</h2>' +
      '<div class="side"><button data-a="side" data-v="face"><b>A babyface</b><span>They cheer you. Fight fair, or you’ll lose them.</span></button>' +
      '<button data-a="side" data-v="heel"><b>A heel</b><span>They boo you. Dirty tricks go down very well.</span></button></div>', {
      side: side => choose('burden', { side }), back: () => choose('number')
    }, 'curtain');
  } else if (d.step === 'burden') {
    page('burden', '', backButton() + '<h2>Why do you need the money?</h2>' +
      Object.entries(BURDENS).map(([id, [label]]) => control('burden', label,
        id === 'business' ? 'One Office after every match.' : plan(id)[1], id, false,
        { end: '$' + winterBills(id).reduce((sum, [, bill]) => sum + bill, 0) })).join(''),
    { burden: burden => choose('face', { burden }), back: () => choose('side') }, 'motelroom');
  } else if (d.step === 'face') {
    faceSetup(d, face => choose('face', { face }), () => choose('burden'), face => choose('name', { face }));
  } else {
    const amount = winterBills(d.burden).reduce((n, [, bill]) => n + bill, 0);
    page('name', 'What’s it going to say on the poster?',
      backButton() + '<label>Your ring name <input id="six-name" maxlength="18" type="text" autocomplete="off" placeholder="You"></label>' +
      goButton('Start six shows', 'start', `Winter bills · $${amount}`), {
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
function run(quiet = false) {
  clear();
  const { view: v, draft, screen: savedScreen } = game.current;
  const screen = screenFor(savedScreen);
  const stats = { ...statsView(v, screen) };
  if (v.visit === 1 && !['replay', 'board', 'ending'].includes(screen.page)) {
    stats.me = { ...stats.me, cash: stats.me.cash - fees(v, draft) };
  }
  topBar(stats);
  const move = (page, extra = {}, sheet = draft, softly = false) => { game.update({ ...extra, page }, sheet); run(softly); };
  const write = (sheet, page = screen.page, extra = {}) => move(page, extra, sheet);
  const seal = sheet => { game.seal(sheet); run(); };
  const leave = () => multiplayer(root);
  snd.tune(screen.page === 'replay' ? 'ring' : v.done ? 'title' : 'locker');
  const remember = fields => game.update({ ...screen, ...fields }, draft);
  const common = { v, draft, screen, move, write, seal, leave, remember, answer: action => game.answer(action) };
  if (screen.page === 'you') {
    aboutYou({ v: stats, draft, back: () => { game.update(savedScreen.prev || { page: v.visit === 1 ? 'first' : 'changed' }, draft); run(); } });
  } else if (screen.page === 'company') {
    page('company', 'Who’s here', v.humans.map(id => portrait(v, id, v.roster[id].bot ? 'Played by the computer' : 'Your seat')).join('') +
      goButton('Tonight’s card'), { next: () => move('card') }, hallPlace(v));
  } else if (screen.page === 'card') {
    const town = TOWNS[v.card.town];
    const my = v.myBout;
    const title = v.card.bouts.find(b => b.title);
    const bout = my || title;
    const opponent = my && (my.a === v.seat ? my.b : my.a);
    const pair = my ? [v.seat, opponent] : bout ? [bout.a, bout.b] : [];
    const titleLine = title ? `${name(v, title.a)} v ${name(v, title.b)} for the belt. ${name(v, title.win)} booked to win.` : 'No title match tonight.';
    const stamp = my ? (my.win === v.seat ? 'You’re booked to win' : 'You’re booked to lose') : 'You’re off the card';
    const poster = `<div class="poster"><p class="bill">National Wrestling League presents</p>${pair.length ?
      `<div class="bout">${mug(v, pair[0])}<div><b>${text(who(v, pair[0], true))}</b><span>against</span><b>${text(who(v, pair[1], true))}</b></div>${mug(v, pair[1])}</div>` : ''}
      <p class="stamp${my?.win === v.seat ? ' win' : ''}">${stamp}</p>${p(titleLine, 'under')}</div>`;
    const notes = [v.me.place ? `You’re ${v.me.place} in line for the belt.` : 'You have the belt.',
      v.court && `${who(v, v.court.who, true)} ${v.court.who === v.seat ? 'are' : 'is'} up in court.`, ...bookingReason(v)];
    page('card', '', head(`Six shows, show ${v.show}`, v.card.date) + `<h2>${text(town.n)}</h2>` +
      p(REF[v.card.ref], 'dim') + poster + `<div class="tags">${notes.filter(Boolean).map(line => `<p><span>${text(line)}</span></p>`).join('')}</div>` +
      p(visitProse(v), 'say') + backButton('Multiplayer', 'leave') + goButton('Go in'),
    { next: () => move('first'), leave }, hallPlace(v));
  } else if (screen.page === 'replay' || screen.page === 'board') playback(common);
  else if (screen.page === 'ending') ending({ ...common, start: startSetup });
  else if (v.visit === 1) firstVisit({ ...common, screen: { ...screen, quiet } });
  else secondVisit({ ...common, quiet });
}
